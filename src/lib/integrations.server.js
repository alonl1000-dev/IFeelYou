// Meetings run as in-app Agora video rooms: each appointment gets its own room page.
import { formatDateTime } from "@/lib/format";
import { appointmentParties, sendNotice } from "@/lib/notify.server";

import { SITE_URL as SITE } from "@/lib/site.server";

export async function createCalendarEvent(_sr, { appointment }) {
  return { ok: true, meet_link: `${SITE}/session/${appointment.id}`, google_event_id: null };
}

export async function cancelCalendarEvent(_sr, { appointment: _a }) {
  return { ok: true };
}

async function notifyBoth(sr, appointment, template, extra = {}) {
  const parties = await appointmentParties(sr, appointment);
  const when = formatDateTime(appointment.start_at);
  await Promise.all(
    parties.map((p) => sendNotice(sr, p, template, { when, with_name: p.other, manage_url: p.url, ...extra }, appointment.id)),
  );
}

export const notifyAppointmentBooked = (sr, { appointment }) => notifyBoth(sr, appointment, "AppointmentBooked");

export const notifyAppointmentCancelled = (sr, { appointment }) => notifyBoth(sr, appointment, "AppointmentCancelled");

export const notifyReminder = (sr, { appointment, lead }) => notifyBoth(sr, appointment, "SessionReminder", { lead });