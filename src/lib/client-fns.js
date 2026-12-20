import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { loadSettings } from "@/lib/slots.server";
import { activeCommitmentCount, addCommitmentRecord } from "@/lib/commitment.server";
import { cancelCalendarEvent, notifyAppointmentCancelled } from "@/lib/integrations.server";
import { sendNotice } from "@/lib/notify.server";
import { satisfactionOption } from "@/lib/satisfaction";
import { formatDateTime } from "@/lib/format";

const ID = z.string().min(1).max(64);
const sr = (context) => context.getBase44().asServiceRole;
const OPEN = ["booked", "confirmed"];

async function ownAppointment(s, id, userId) {
  const a = await s.entities.Appointment.get(id).catch(() => null);
  if (!a || a.client_id !== userId) throw new Error("הפגישה לא נמצאה");
  return a;
}

export const getMyAppointments = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = sr(context);
    const user = context.user;
    const [appts, feedback, settings, active] = await Promise.all([
      s.entities.Appointment.filter({ client_id: user.id }, { sort: "-start_at", limit: 50 }).then((p) => p.items),
      s.entities.Feedback.filter({ client_id: user.id }),
      loadSettings(s),
      activeCommitmentCount(s, user.id),
    ]);
    const ids = [...new Set(appts.map((a) => a.therapist_id))];
    const profiles = ids.length ? await s.entities.TherapistProfile.filter({ id: { $in: ids } }) : [];
    const byId = Object.fromEntries(profiles.map((p) => [p.id, p]));
    const rated = new Set(feedback.map((f) => f.appointment_id));
    const now = Date.now();
    const shape = (a) => ({
      id: a.id, start_at: a.start_at, end_at: a.end_at, status: a.status, meet_link: a.meet_link || null,
      therapist: { id: a.therapist_id, name: byId[a.therapist_id]?.display_name ?? "מטפל/ת", photo_url: byId[a.therapist_id]?.photo_url || null },
      has_feedback: rated.has(a.id),
    });
    const upcoming = appts.filter((a) => OPEN.includes(a.status) && Date.parse(a.end_at) > now).reverse().map(shape);
    const past = appts.filter((a) => !(OPEN.includes(a.status) && Date.parse(a.end_at) > now)).map(shape);
    const blocked = user.booking_blocked_until && Date.parse(user.booking_blocked_until) > now ? user.booking_blocked_until : null;
    return { upcoming, past, commitment: { active, blocked_until: blocked }, cancel_window_hours: settings.cancel_window_hours };
  });

export const cancelAppointment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const a = await ownAppointment(s, data.id, context.user.id);
    if (!OPEN.includes(a.status) || Date.parse(a.start_at) < Date.now()) throw new Error("אי אפשר לבטל את הפגישה הזו");
    const settings = await loadSettings(s);
    const late = Date.parse(a.start_at) - Date.now() < settings.cancel_window_hours * 3600000;
    const status = late ? "cancelled_late" : "cancelled_on_time";
    const updated = await s.entities.Appointment.update(a.id, { status, cancelled_by: "client", cancelled_at: new Date().toISOString() });
    await cancelCalendarEvent(s, { appointment: a });
    await notifyAppointmentCancelled(s, { appointment: updated });
    if (late) await addCommitmentRecord(s, { clientId: a.client_id, appointmentId: a.id, type: "late_cancel", settings });
    return { status };
  });

export const getFeedbackContext = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const a = await ownAppointment(s, data.id, context.user.id);
    const [p] = await s.entities.TherapistProfile.filter({ id: a.therapist_id });
    const existing = await s.entities.Feedback.filter({ appointment_id: a.id });
    return { therapist_id: a.therapist_id, therapist_name: p?.display_name ?? "המטפל/ת", start_at: a.start_at, already: existing.length > 0 };
  });

export const submitFeedback = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, satisfaction: z.enum(["very_satisfied", "satisfied", "unsatisfied"]) }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const a = await ownAppointment(s, data.id, context.user.id);
    if (Date.parse(a.start_at) > Date.now() || a.status.startsWith("cancelled")) throw new Error("אפשר לתת משוב רק אחרי פגישה שהתקיימה");
    const existing = await s.entities.Feedback.filter({ appointment_id: a.id });
    if (existing.length) throw new Error("כבר קיבלנו ממך משוב על הפגישה הזו. תודה!");
    const option = satisfactionOption(data.satisfaction);
    await s.entities.Feedback.create({
      appointment_id: a.id, client_id: a.client_id, therapist_id: a.therapist_id,
      satisfaction: data.satisfaction, rating: option.rating, wants_another_session: false,
    });

    // The therapist is told about the feedback and sees it in "המשובים שלי".
    const [profile] = await s.entities.TherapistProfile.filter({ id: a.therapist_id });
    if (profile?.email) {
      const clientName = (context.user.full_name || "").trim().split(/\s+/)[0] || "מטופל/ת";
      await sendNotice(
        s,
        { to: profile.email, name: profile.display_name, userId: profile.user_id },
        "FeedbackReceived",
        { client_name: clientName, satisfaction: option.label, session_date: formatDateTime(a.start_at) },
        a.id,
      );
    }
    return { therapist_id: a.therapist_id };
  });