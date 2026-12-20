// Hebrew date/time formatting, always in Asia/Jerusalem.
const TZ = "Asia/Jerusalem";

const dayFmt = new Intl.DateTimeFormat("he-IL", { weekday: "short", day: "numeric", month: "long", timeZone: TZ });
const timeFmt = new Intl.DateTimeFormat("he-IL", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: TZ });
const keyFmt = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", day: "2-digit", timeZone: TZ });

// "יום ג׳, 2 בדצמבר"
export const formatDay = (d) => dayFmt.format(new Date(d));
// "14:30"
export const formatTime = (d) => timeFmt.format(new Date(d));
// "יום ג׳, 2 בדצמבר · 14:30"
export const formatDateTime = (d) => `${formatDay(d)} · ${formatTime(d)}`;
// "2026-12-02" (Israel calendar day) — for grouping
export const dayKey = (d) => keyFmt.format(new Date(d));