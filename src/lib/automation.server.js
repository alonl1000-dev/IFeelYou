import { SITE_URL } from "@/lib/site.server";
import { notifyReminder } from "@/lib/integrations.server";
import { sendNotice } from "@/lib/notify.server";

const H = 3600000;
const iso = (ms) => new Date(ms).toISOString();
const OPEN = ["booked", "confirmed"];

// Reminders 24h and 2h before, past sessions → awaiting the therapist's mark, feedback request after completion.
export async function runScheduledTick(sr) {
  const now = Date.now();
  const A = sr.entities.Appointment;
  const stats = { reminders_24h: 0, reminders_2h: 0, pending_mark: 0, feedback: 0 };

  const due24 = await A.filter({ status: { $in: OPEN }, reminder_24h_sent_at: { $exists: false }, start_at: { $gt: iso(now + 2 * H), $lte: iso(now + 24 * H) } });
  for (const a of due24) {
    await A.update(a.id, { reminder_24h_sent_at: iso(now) });
    await notifyReminder(sr, { appointment: a, lead: "מחר" });
    stats.reminders_24h++;
  }

  const due2 = await A.filter({ status: { $in: OPEN }, reminder_2h_sent_at: { $exists: false }, start_at: { $gt: iso(now), $lte: iso(now + 2 * H) } });
  for (const a of due2) {
    await A.update(a.id, { reminder_2h_sent_at: iso(now) });
    await notifyReminder(sr, { appointment: a, lead: "בעוד כשעתיים" });
    stats.reminders_2h++;
  }

  const ended = await A.filter({ status: { $in: OPEN }, end_at: { $lt: iso(now) } });
  if (ended.length) {
    await A.bulkUpdate(ended.map((a) => ({ id: a.id, status: "pending_mark" })));
    stats.pending_mark = ended.length;
  }

  const done = await A.filter({ status: "completed", feedback_sent_at: { $exists: false }, end_at: { $gt: iso(now - 72 * H), $lt: iso(now) } });
  for (const a of done) {
    await A.update(a.id, { feedback_sent_at: iso(now) });
    const client = await sr.entities.User.get(a.client_id).catch(() => null);
    if (client?.email) {
      await sendNotice(sr, { to: client.email, name: client.full_name, userId: client.id }, "FeedbackRequest",
        { feedback_url: `${SITE_URL}/feedback/${a.id}` }, a.id);
    }
    stats.feedback++;
  }
  return stats;
}