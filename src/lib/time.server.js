// Asia/Jerusalem calendar helpers for server code (Workers run in UTC).
const TZ = "Asia/Jerusalem";
const partsFmt = new Intl.DateTimeFormat("en-US", {
  timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit",
  hour: "2-digit", minute: "2-digit", second: "2-digit",
});

function israelParts(ms) {
  const p = Object.fromEntries(partsFmt.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, mi: +p.minute, s: +p.second };
}

function offsetMs(ms) {
  const p = israelParts(ms);
  return Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi, p.s) - Math.floor(ms / 1000) * 1000;
}

const pad = (n) => String(n).padStart(2, "0");
const ymdOfUtcDate = (utcMs) => {
  const d = new Date(utcMs);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
};

// Israel local hour (0-23) of an instant
export const israelHour = (ms) => israelParts(ms).h;

// Israel calendar date "YYYY-MM-DD" of an instant
export function israelYmd(ms) {
  const p = israelParts(ms);
  return `${p.y}-${pad(p.m)}-${pad(p.d)}`;
}

// The Israel calendar day `offsetDays` after the given one, with its weekday (0 = Sunday)
export function addDays(ymd, offsetDays) {
  const [y, m, d] = ymd.split("-").map(Number);
  const utc = Date.UTC(y, m - 1, d + offsetDays);
  return { ymd: ymdOfUtcDate(utc), weekday: new Date(utc).getUTCDay() };
}

// Israel local "YYYY-MM-DD" + "HH:mm" → epoch ms
export function zonedToMs(ymd, hhmm) {
  const [y, m, d] = ymd.split("-").map(Number);
  const [h, mi] = hhmm.split(":").map(Number);
  const guess = Date.UTC(y, m - 1, d, h, mi);
  let t = guess - offsetMs(guess);
  const second = guess - offsetMs(t);
  if (second !== t) t = second;
  return t;
}

// Sunday that starts the Israel week of an instant, as "YYYY-MM-DD"
export function weekKey(ms) {
  const ymd = israelYmd(ms);
  const { weekday } = addDays(ymd, 0);
  return addDays(ymd, -weekday).ymd;
}