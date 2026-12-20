import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { adminClient, audit, byId, setRole } from "@/lib/admin.server";
import { pageItems } from "@/lib/public-data.server";

const ID = z.string().min(1).max(64);
const DAY = 86400000;

export const listApplications = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = adminClient(context);
    const [apps, methods] = await Promise.all([
      s.entities.TherapistApplication.list({ sort: "-created_date", limit: 100 }).then(pageItems),
      s.entities.Method.list(),
    ]);
    const M = byId(methods);
    return apps.map((a) => ({
      id: a.id, created_date: a.created_date, full_name: a.full_name, email: a.email, phone: a.phone, status: a.status,
      methods: (a.method_ids || []).map((m) => M[m]?.name).filter(Boolean), other_method_text: a.other_method_text || "",
      years_experience: a.years_experience, hours_per_week: a.hours_per_week, motivation: a.motivation, certificate_urls: a.certificate_urls || [],
    }));
  });

// Links an existing user with that email: role → therapist, profile.user_id set.
async function linkUser(s, email, profileId) {
  const [user] = await s.entities.User.filter({ email });
  if (!user) return false;
  if (user.app_role !== "admin") await setRole(s, user.id, "therapist");
  await s.entities.TherapistProfile.update(profileId, { user_id: user.id });
  return true;
}

async function profileFor(s, email, name) {
  const [existing] = await s.entities.TherapistProfile.filter({ email });
  return existing ?? s.entities.TherapistProfile.create({ email, display_name: name, status: "pending" });
}

async function sendMail(s, to, template, variables) {
  const r = await s.integrations.Core.SendEmail({ to, template_name: template, category: "transactional", variables }).catch(() => null);
  return r?.success !== false && !!r;
}

export const approveApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const app = await s.entities.TherapistApplication.get(data.id);
    if (app.status !== "new") throw new Error("המועמדות כבר טופלה");
    const email = app.email.toLowerCase();
    const profile = await profileFor(s, email, app.full_name);
    const now = new Date().toISOString();
    if (app.method_ids?.length) {
      await s.entities.TherapistMethod.bulkCreate(app.method_ids.map((m) => ({
        therapist_id: profile.id, method_id: m, certificate_url: app.certificate_urls?.[0], status: "approved", reviewed_by: context.user.id, reviewed_at: now,
      })));
    }
    await linkUser(s, email, profile.id);
    await s.entities.TherapistApplication.update(app.id, { status: "approved", reviewed_by: context.user.id, reviewed_at: now });
    await audit(s, context, "application_approve", "TherapistApplication", app.id, { email });
    const emailed = await sendMail(s, email, "TherapistApproved", { first_name: app.full_name.split(" ")[0] });
    return { emailed };
  });

export const rejectApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, message: z.string().trim().min(10).max(2000) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const app = await s.entities.TherapistApplication.get(data.id);
    if (app.status !== "new") throw new Error("המועמדות כבר טופלה");
    await s.entities.TherapistApplication.update(app.id, { status: "rejected", reviewed_by: context.user.id, reviewed_at: new Date().toISOString() });
    await audit(s, context, "application_reject", "TherapistApplication", app.id, { email: app.email });
    const emailed = await sendMail(s, app.email, "TherapistRejected", { first_name: app.full_name.split(" ")[0], message: data.message });
    return { emailed };
  });

// "Other" method from an application → added to the methods list and to the application.
export const addOtherMethod = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, name: z.string().trim().min(2).max(80) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const app = await s.entities.TherapistApplication.get(data.id);
    const method = await s.entities.Method.create({ name: data.name, is_active: true });
    await s.entities.TherapistApplication.update(app.id, { method_ids: [...(app.method_ids || []), method.id], other_method_text: "" });
    await audit(s, context, "method_add", "Method", method.id, { name: data.name, from_application: app.id });
    return { ok: true };
  });

export const listTherapistsAdmin = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = adminClient(context);
    const monthAgo = new Date(Date.now() - 30 * DAY).toISOString();
    const [profiles, tms, methods, appts, fb] = await Promise.all([
      s.entities.TherapistProfile.list({ sort: "display_name", limit: 200 }).then(pageItems),
      s.entities.TherapistMethod.list({ limit: 500 }).then(pageItems),
      s.entities.Method.list(),
      s.entities.Appointment.aggregate({ query: { start_at: { $gte: monthAgo }, status: { $in: ["booked", "confirmed", "completed", "pending_mark", "no_show"] } }, groupBy: "therapist_id" }),
      s.entities.Feedback.aggregate({ query: {}, groupBy: "therapist_id", avg: ["rating"] }),
    ]);
    const M = byId(methods);
    const count = Object.fromEntries(appts.rows.map((r) => [r.therapist_id, r.count]));
    const avg = Object.fromEntries(fb.rows.map((r) => [r.therapist_id, r.avg_rating]));
    return profiles.map((p) => ({
      id: p.id, name: p.display_name, email: p.email || "", status: p.status, is_paused: !!p.is_paused, google: !!p.google_connected,
      monthSessions: count[p.id] ?? 0, avgFeedback: avg[p.id] ?? null,
      methods: tms.filter((t) => t.therapist_id === p.id).map((t) => ({ id: t.id, name: M[t.method_id]?.name ?? "שיטה", status: t.status, certificate: t.certificate_url || null })),
    }));
  });

export const setTherapistStatus = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, status: z.enum(["active", "frozen"]) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    await s.entities.TherapistProfile.update(data.id, { status: data.status });
    await audit(s, context, data.status === "active" ? "therapist_activate" : "therapist_freeze", "TherapistProfile", data.id);
    return { ok: true };
  });

export const reviewTherapistMethod = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, status: z.enum(["approved", "rejected"]) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    await s.entities.TherapistMethod.update(data.id, { status: data.status, reviewed_by: context.user.id, reviewed_at: new Date().toISOString() });
    await audit(s, context, `method_${data.status === "approved" ? "approve" : "reject"}`, "TherapistMethod", data.id);
    return { ok: true };
  });

export const addTherapistManually = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ email: z.string().trim().toLowerCase().email().max(120), name: z.string().trim().min(2).max(60) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const profile = await profileFor(s, data.email, data.name);
    const linked = await linkUser(s, data.email, profile.id);
    await audit(s, context, "therapist_add_manual", "TherapistProfile", profile.id, { email: data.email });
    return { linked };
  });