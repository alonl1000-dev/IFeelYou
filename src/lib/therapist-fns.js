import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { onboardingDone, onboardingSteps, requireProfile } from "@/lib/therapist.server";
import { pageItems } from "@/lib/public-data.server";
import { satisfactionFromRating } from "@/lib/satisfaction";

const ID = z.string().min(1).max(64);
const sr = (context) => context.getBase44().asServiceRole;

export const getTherapistHome = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const ruleCount = await s.entities.AvailabilityRule.count({ therapist_id: p.id });
    const steps = onboardingSteps(p, ruleCount);
    return {
      profile: { id: p.id, display_name: p.display_name, status: p.status, is_paused: !!p.is_paused, google_connected: !!p.google_connected },
      steps,
      done: onboardingDone(steps),
    };
  });

export const signAgreements = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ full_name: z.string().trim().min(2).max(100), ethics: z.literal(true), confidentiality: z.literal(true) }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const now = new Date().toISOString();
    await s.entities.TherapistProfile.update(p.id, { signed_name: data.full_name, ethics_signed_at: now, confidentiality_signed_at: now });
    return { ok: true };
  });

export const getTherapistProfilePage = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const [mine, methods, topics, fb] = await Promise.all([
      s.entities.TherapistMethod.filter({ therapist_id: p.id }),
      s.entities.Method.filter({ is_active: true }, { sort: "name", limit: 100 }).then(pageItems),
      s.entities.Topic.filter({ is_active: true }, { sort: "sort_order", limit: 100 }).then(pageItems),
      s.entities.Feedback.aggregate({ query: { therapist_id: p.id }, groupBy: "therapist_id", avg: ["rating"] }),
    ]);
    const name = Object.fromEntries(methods.map((m) => [m.id, m.name]));
    const row = fb.rows?.[0];
    return {
      profile: {
        display_name: p.display_name, photo_url: p.photo_url || "", bio: p.bio || "", topic_ids: p.topic_ids || [],
        languages: p.languages || [], gender: p.gender || "", max_sessions_per_week: p.max_sessions_per_week ?? 3, is_paused: !!p.is_paused,
      },
      myMethods: mine.map((m) => ({ id: m.id, method_id: m.method_id, name: name[m.method_id] ?? "שיטה", status: m.status })),
      methods: methods.map((m) => ({ id: m.id, name: m.name })),
      topics: topics.map((t) => ({ id: t.id, name: t.name })),
      feedback: { count: row?.count ?? 0, avg: row?.avg_rating ?? null },
    };
  });

export const updateTherapistProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      display_name: z.string().trim().min(2).max(60),
      photo_url: z.string().url().max(500),
      bio: z.string().trim().min(20).max(600),
      topic_ids: z.array(ID).min(1).max(20),
      languages: z.array(z.string().max(30)).min(1).max(10),
      gender: z.enum(["male", "female", "other"]),
      max_sessions_per_week: z.number().int().min(1).max(20),
    }),
  )
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    await s.entities.TherapistProfile.update(p.id, data);
    return { ok: true };
  });

// Every feedback left for this therapist, newest first — "המשובים שלי".
export const getMyFeedback = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const items = await s.entities.Feedback.filter({ therapist_id: p.id }, { sort: "-created_date", limit: 100 }).then(pageItems);
    const clientIds = [...new Set(items.map((f) => f.client_id).filter(Boolean))];
    const apptIds = [...new Set(items.map((f) => f.appointment_id).filter(Boolean))];
    const [clients, appts] = await Promise.all([
      Promise.all(clientIds.map((id) => s.entities.User.get(id).catch(() => null))),
      apptIds.length ? s.entities.Appointment.filter({ id: { $in: apptIds } }) : [],
    ]);
    const clientName = Object.fromEntries(
      clients.filter(Boolean).map((u) => [u.id, (u.full_name || "").trim().split(/\s+/)[0] || "מטופל/ת"]),
    );
    const startAt = Object.fromEntries(appts.map((a) => [a.id, a.start_at]));
    const counts = { very_satisfied: 0, satisfied: 0, unsatisfied: 0 };
    const rows = items.map((f) => {
      const satisfaction = f.satisfaction || satisfactionFromRating(f.rating);
      if (counts[satisfaction] != null) counts[satisfaction]++;
      return {
        id: f.id,
        satisfaction,
        client: clientName[f.client_id] ?? "מטופל/ת",
        start_at: startAt[f.appointment_id] || f.created_date,
      };
    });
    return { rows, counts, total: rows.length };
  });

export const setPaused = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ paused: z.boolean() }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    await s.entities.TherapistProfile.update(p.id, { is_paused: data.paused });
    return { ok: true };
  });

export const requestMethod = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ method_id: ID, certificate_uri: z.string().min(1).max(500) }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const existing = await s.entities.TherapistMethod.filter({ therapist_id: p.id, method_id: data.method_id, status: { $in: ["pending", "approved"] } });
    if (existing.length) throw new Error("השיטה הזו כבר ברשימה שלך");
    await s.entities.TherapistMethod.create({ therapist_id: p.id, method_id: data.method_id, certificate_url: data.certificate_uri, status: "pending" });
    return { ok: true };
  });