const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");

// Downloads an .ics file for one appointment (browser only).
export function downloadIcs({ id, start, end, link }) {
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//IFeelYou//HE", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    `UID:${id}@ifeelyou`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`,
    "SUMMARY:פגישת IFeelYou",
    `DESCRIPTION:${link ? `קישור לפגישה: ${link}` : "הקישור לפגישה יישלח בוואטסאפ ובמייל"}`,
    ...(link ? [`URL:${link}`] : []),
    "END:VEVENT", "END:VCALENDAR",
  ];
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "ifeelyou.ics";
  a.click();
  URL.revokeObjectURL(a.href);
}