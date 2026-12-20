import { addDays, israelYmd, weekKey, zonedToMs } from "@/lib/time.server";

// Appointment statuses that occupy a therapist's time
export const ACTIVE_STATUSES = ["booked", "confirmed", "completed", "pending_mark", "no_show"];
const HOUR = 3600000;
const DAY = 86400000;
const items = (page) => (Array.isArray(page) ? page : page.items);

export async function loadSettings(sr) {
  const [s] = await sr.entities.Settings.list();
  return {
    cancel_window_hours: 12, min_lead_hours: 12, max_days_ahead: 21, session_minutes: 45,
    buffer_minutes: 15, match_window_days: 14, block_days: 30, record_expiry_days: 90, ...s,
  };
}

// Free slot start times (ISO) per therapist profile id.
// Rules − blocked exceptions + extra exceptions; 45 min + 15 buffer, every 60 min from window start;
// excludes taken times, < min_lead_hours from now, > horizon days ahead, and full weeks.
export async function computeSlots(sr, profiles, settings, horizonDays = settings.max_days_ahead) {
  const ids = profiles.map((p) => p.id);
  if (!ids.length) return { slots: {}, weekLoad: {} };
  const now = Date.now();
  const today = israelYmd(now);
  const [rules, exceptions, appts] = await Promise.all([
    sr.entities.AvailabilityRule.filter({ therapist_id: { $in: ids } }, { limit: 500 }).then(items),
    sr.entities.AvailabilityException.filter({ therapist_id: { $in: ids }, date: { $gte: today } }, { limit: 500 }).then(items),
    sr.entities.Appointment.filter(
      { therapist_id: { $in: ids }, status: { $in: ACTIVE_STATUSES }, start_at: { $gte: new Date(now - 8 * DAY).toISOString() } },
      { limit: 500 },
    ).then(items),
  ]);

  const dur = settings.session_minutes * 60000;
  const buf = settings.buffer_minutes * 60000;
  const step = dur + buf;
  const minStart = now + settings.min_lead_hours * HOUR;
  const maxStart = now + horizonDays * DAY;
  const result = {};
  const weekLoad = {};
  const thisWeek = weekKey(now);

  for (const p of profiles) {
    const mine = appts.filter((a) => a.therapist_id === p.id);
    const taken = mine.map((a) => [Date.parse(a.start_at), Date.parse(a.end_at)]);
    const perWeek = {};
    for (const [s] of taken) perWeek[weekKey(s)] = (perWeek[weekKey(s)] || 0) + 1;
    const cap = p.max_sessions_per_week ?? 3;
    weekLoad[p.id] = (perWeek[thisWeek] || 0) / Math.max(cap, 1);
    const slots = new Set();
    if (p.is_paused) {
      result[p.id] = [];
      continue;
    }

    for (let i = 0; i <= horizonDays; i++) {
      const { ymd, weekday } = addDays(today, i);
      const exs = exceptions.filter((e) => e.therapist_id === p.id && e.date === ymd);
      if (exs.some((e) => e.type === "blocked" && !e.start_time)) continue;
      const windows = rules.filter((r) => r.therapist_id === p.id && r.weekday === weekday).map((r) => [r.start_time, r.end_time]);
      exs.filter((e) => e.type === "extra" && e.start_time && e.end_time).forEach((e) => windows.push([e.start_time, e.end_time]));
      const blocked = exs
        .filter((e) => e.type === "blocked" && e.start_time && e.end_time)
        .map((e) => [zonedToMs(ymd, e.start_time), zonedToMs(ymd, e.end_time)]);

      for (const [st, et] of windows) {
        const end = zonedToMs(ymd, et);
        for (let t = zonedToMs(ymd, st); t + dur <= end; t += step) {
          if (t < minStart || t > maxStart) continue;
          if (blocked.some(([bs, be]) => t < be && t + dur > bs)) continue;
          if (taken.some(([as, ae]) => t < ae + buf && t + dur + buf > as)) continue;
          if ((perWeek[weekKey(t)] || 0) >= cap) continue;
          slots.add(t);
        }
      }
    }
    result[p.id] = [...slots].sort((a, b) => a - b).map((t) => new Date(t).toISOString());
  }
  return { slots: result, weekLoad };
}