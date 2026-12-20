import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { OPEN, canMark, firstName, ownAppointment, phoneVisible, requireProfile } from "@/lib/therapist.server";
import { computeSlots, loadSettings } from "@/lib/slots.server";
import { addCommitmentRecord } from "@/lib/commitment.server";
import { insertIfFree } from "@/lib/booking.server";
import { createCalendarEvent, notifyAppointmentBooked } from "@/lib/integrations.server";
import { emailAdmins } from "@/lib/notify.server";
import { pageItems } from "@/lib/public-data.server";

const ID = z.string().min(1).max(64);
const DAY = 86400000;
const sr = (context) => context.getBase44().asServiceRole;
const iso = (ms) => new Date(ms).toISOString();

export const getTherapistDashboard = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const now = Date.now();
    const appts = pageItems(await s.entities.Appointment.filter(
      { therapist_id: p.id, status: { $in: [...OPEN, "pending_mark"] }, start_at: { $gte: iso(now - 2 * DAY), $lte: iso(now + 7 * DAY) } },
      { sort: "start_at", limit: 100 },
    )).filter((a) => a.status === "pending_mark" || Date.parse(a.end_at) + DAY > now);

    const clientIds = [...new Set(appts.map((a) => a.client_id))];
    const intakeIds = [...new Set(appts.map((a) => a.intake_id).filter(Boolean))];
    const [users, intakes, topics, methods] = await Promise.all([
      clientIds.length ? s.entities.User.filter({ id: { $in: clientIds } }) : [],
      intakeIds.length ? s.entities.Intake.filter({ id: { $in: intakeIds } }) : [],
      s.entities.Topic.list(),
      s.entities.Method.list(),
    ]);
    const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
    const U = byId(users), I = byId(intakes), T = byId(topics), M = byId(methods);

    return appts.map((a) => {
      const intake = I[a.intake_id];
      const client = U[a.client_id];
      return {
        id: a.id, start_at: a.start_at, end_at: a.end_at, status: a.status, meet_link: a.meet_link || null,
        client_name: firstName(client?.full_name),
        topic: T[a.topic_id]?.name ?? null,
        intensity: intake?.intensity ?? null,
        method: M[intake?.preferred_method_id]?.name ?? null,
        free_text: intake?.free_text || null,
        risk: !!intake?.risk_flag,
        confirmed: a.status === "confirmed" || !!a.client_confirmed_at,
        phone: phoneVisible(a, now) ? client?.phone || null : null,
        can_mark: canMark(a, now),
        follow_up: a.booked_by === "therapist",
      };
    });
  });

export const markAppointment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, outcome: z.enum(["completed", "no_show"]) }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const a = await ownAppointment(s, p, data.id);
    if (!canMark(a)) throw new Error("אפשר לסמן רק מתחילת הפגישה ועד 24 שעות אחריה");
    await s.entities.Appointment.update(a.id, { status: data.outcome });
    if (data.outcome === "no_show") {
      await addCommitmentRecord(s, { clientId: a.client_id, appointmentId: a.id, type: "no_show", settings: await loadSettings(s) });
    }
    return { status: data.outcome };
  });

export const reportConcern = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ appointment_id: ID, details: z.string().trim().min(5).max(1000) }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const a = await ownAppointment(s, p, data.appointment_id);
    await s.entities.SafetyCase.create({
      client_id: a.client_id, source: "therapist_report", appointment_id: a.id, intake_id: a.intake_id, details: data.details, status: "open",
    });
    await emailAdmins(s, "SafetyAlert", { source: "דיווח של מטפל/ת" });
    return { ok: true };
  });

export const getFollowUpSlots = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ appointment_id: ID }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    await ownAppointment(s, p, data.appointment_id);
    const { slots } = await computeSlots(s, [{ ...p, is_paused: false }], await loadSettings(s));
    return slots[p.id];
  });

export const bookFollowUp = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ appointment_id: ID, start_at: z.string().max(40) }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const orig = await ownAppointment(s, p, data.appointment_id);
    const settings = await loadSettings(s);
    const start = new Date(data.start_at);
    const { slots } = await computeSlots(s, [{ ...p, is_paused: false }], settings);
    if (!slots[p.id].includes(start.toISOString())) return { ok: false, message: "המועד הזה כבר לא פנוי" };
    const appt = await insertIfFree(s, {
      client_id: orig.client_id, therapist_id: p.id, topic_id: orig.topic_id, intake_id: orig.intake_id,
      start_at: start.toISOString(), end_at: iso(start.getTime() + settings.session_minutes * 60000), status: "booked", booked_by: "therapist",
    });
    if (!appt) return { ok: false, message: "המועד הזה בדיוק נתפס" };
    const client = await s.entities.User.get(orig.client_id);
    const cal = await createCalendarEvent(s, { appointment: appt, profile: p, client });
    if (!cal.ok) {
      await s.entities.Appointment.delete(appt.id);
      return { ok: false, message: "משהו השתבש, אפשר לנסות מועד אחר" };
    }
    const saved = await s.entities.Appointment.update(appt.id, { meet_link: cal.meet_link || undefined, google_event_id: cal.google_event_id || undefined });
    await notifyAppointmentBooked(s, { appointment: saved });
    return { ok: true };
  });