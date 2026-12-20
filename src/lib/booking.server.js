import { ACTIVE_STATUSES, computeSlots } from "@/lib/slots.server";
import { createCalendarEvent, notifyAppointmentBooked } from "@/lib/integrations.server";
import { formatDay } from "@/lib/format";

const fail = (reason, message) => ({ ok: false, reason, message });

// Creates the appointment; if another booking for the same start landed at the same moment,
// the earlier record wins and this one is removed (returns null).
export async function insertIfFree(sr, fields) {
  const appt = await sr.entities.Appointment.create(fields);
  const clash = await sr.entities.Appointment.filter({ therapist_id: fields.therapist_id, status: { $in: ACTIVE_STATUSES }, start_at: fields.start_at });
  const winner = clash.sort((a, b) => a.created_date.localeCompare(b.created_date) || a.id.localeCompare(b.id))[0];
  if (winner && winner.id !== appt.id) {
    await sr.entities.Appointment.delete(appt.id);
    return null;
  }
  return appt;
}
const getOrNull = (entity, id) => entity.get(id).catch((e) => { if (e.status === 404) return null; throw e; });

// All server-side checks, then the appointment. Returns { ok, reason?, message?, appointment? }.
export async function bookForClient(sr, user, settings, { therapist_id, start_at, intake_id, reschedule_of }) {
  const now = Date.now();
  if (!user.phone_verified) return fail("phone", "כדי לקבוע פגישה צריך לאמת את מספר הנייד בהגדרות.");
  if (user.booking_blocked_until && Date.parse(user.booking_blocked_until) > now) {
    return fail("blocked", `אפשר לקבוע פגישה שוב החל מ${formatDay(user.booking_blocked_until)}.`);
  }

  let old = null;
  if (reschedule_of) {
    old = await getOrNull(sr.entities.Appointment, reschedule_of);
    if (!old || old.client_id !== user.id || !["booked", "confirmed"].includes(old.status)) return fail("invalid", "הפגישה לשינוי לא נמצאה.");
    if (Date.parse(old.start_at) - now < settings.cancel_window_hours * 3600000) {
      return fail("late", `אפשר לשנות מועד עד ${settings.cancel_window_hours} שעות לפני הפגישה.`);
    }
  }

  const future = await sr.entities.Appointment.filter({
    client_id: user.id, booked_by: "client", status: { $in: ["booked", "confirmed"] }, start_at: { $gt: new Date(now).toISOString() },
  });
  if (future.some((a) => a.id !== reschedule_of)) return fail("has_future", "כבר יש לך פגישה עתידית. אפשר לשנות את המועד שלה ב\"הפגישות שלי\".");

  const profile = await getOrNull(sr.entities.TherapistProfile, therapist_id);
  if (!profile || profile.status !== "active") return fail("slot_taken", "המועד הזה בדיוק נתפס");
  const start = new Date(start_at);
  const { slots } = await computeSlots(sr, [profile], settings);
  if (!slots[profile.id].includes(start.toISOString())) return fail("slot_taken", "המועד הזה בדיוק נתפס");

  let intake = intake_id ? await getOrNull(sr.entities.Intake, intake_id) : null;
  if (intake && intake.client_id !== user.id) intake = null;
  if (!intake) [intake] = (await sr.entities.Intake.filter({ client_id: user.id, status: "active" }, { sort: "-created_date", limit: 1 })).items;

  const end = new Date(start.getTime() + settings.session_minutes * 60000);
  const appt = await insertIfFree(sr, {
    client_id: user.id, therapist_id, topic_id: intake?.topic_id, intake_id: intake?.id,
    start_at: start.toISOString(), end_at: end.toISOString(), status: "booked", booked_by: "client",
  });
  if (!appt) return fail("slot_taken", "המועד הזה בדיוק נתפס");

  // A reschedule is a new event: the old one is removed from the calendar with the cancelled appointment.
  const cal = await createCalendarEvent(sr, { appointment: appt, profile, client: user });
  if (!cal.ok) {
    await sr.entities.Appointment.delete(appt.id);
    return fail("calendar", "משהו השתבש, אפשר לנסות מועד אחר.");
  }
  const saved = await sr.entities.Appointment.update(appt.id, { meet_link: cal.meet_link || undefined, google_event_id: cal.google_event_id || undefined });
  if (old) {
    await sr.entities.Appointment.update(old.id, { status: "cancelled_on_time", cancelled_by: "client", cancelled_at: new Date().toISOString() });
  }
  await notifyAppointmentBooked(sr, { appointment: saved });

  return {
    ok: true,
    appointment: { id: appt.id, start_at: appt.start_at, end_at: appt.end_at, therapist_name: profile.display_name, meet_link: cal.meet_link || null },
  };
}