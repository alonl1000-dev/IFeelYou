import { fmtDay, fmtTime } from "@/lib/format";

export type EmailCtx = {
  site: string;
  name: string;
  appt?: { starts_at: string; therapist_name: string; client_first_name: string; topic: string | null; meeting_link: string | null };
};

const wrap = (body: string, site: string) => `<!doctype html><html lang="he" dir="rtl"><body style="margin:0;background:#fafaf7">
<div dir="rtl" style="font-family:Arial,Helvetica,sans-serif;font-size:16px;line-height:1.6;color:#1d2a2e;max-width:520px;margin:0 auto;padding:24px">
<p style="font-weight:bold;font-size:18px;margin:0 0 16px">IFeelYou</p>
${body}
<hr style="border:none;border-top:1px solid #e4e6e1;margin:24px 0">
<p style="font-size:13px;color:#5a686c">צריכים עזרה עכשיו? ער״ן 1201 · סה״ר sahar.org.il · מד״א 101<br>
<a href="${site}/me" style="color:#0e6b6b">האזור האישי</a></p>
</div></body></html>`;

const btn = (href: string, label: string) =>
  `<p><a href="${href}" style="display:inline-block;background:#0e6b6b;color:#fff;text-decoration:none;padding:10px 20px;border-radius:8px">${label}</a></p>`;

const when = (iso: string) => `${fmtDay(iso)} בשעה ${fmtTime(iso)}`;

export function render(kind: string, c: EmailCtx): { subject: string; html: string } | null {
  const a = c.appt;
  const first = c.name.split(" ")[0] || "שלום";
  switch (kind) {
    case "booked_client":
      if (!a) return null;
      return {
        subject: `הפגישה נקבעה: ${when(a.starts_at)}`,
        html: wrap(`<p>${first}, הפגישה שלך עם ${a.therapist_name} נקבעה ל${when(a.starts_at)}, 45 דקות בווידאו.</p>
${a.meeting_link ? btn(a.meeting_link, "קישור לפגישה") : ""}
<p style="color:#5a686c">אפשר לבטל או לשנות בלי השלכות עד 12 שעות לפני, מהאזור האישי.</p>`, c.site),
      };
    case "booked_therapist":
      if (!a) return null;
      return {
        subject: `פגישה חדשה: ${a.client_first_name}, ${when(a.starts_at)}`,
        html: wrap(`<p>${first}, נקבעה לך פגישה חדשה עם ${a.client_first_name}${a.topic ? ` (${a.topic})` : ""} ב${when(a.starts_at)}.</p>
${btn(`${c.site}/therapist`, "לפרטים ולשאלון")}`, c.site),
      };
    case "reminder_24h":
    case "reminder_2h":
      if (!a) return null;
      return {
        subject: kind === "reminder_24h" ? `תזכורת: פגישה מחר ${fmtTime(a.starts_at)}` : `הפגישה שלך מתחילה בעוד שעתיים`,
        html: wrap(`<p>${first}, תזכורת לפגישה עם ${a.therapist_name} ב${when(a.starts_at)}.</p>
${a.meeting_link ? btn(a.meeting_link, "קישור לפגישה") : ""}
${kind === "reminder_24h" ? `<p style="color:#5a686c">לא תוכל/י להגיע? אפשר עוד לבטל בלי השלכות בשעות הקרובות, כדי שמישהו אחר יקבל את המקום.</p>${btn(`${c.site}/me`, "ביטול או שינוי")}` : ""}`, c.site),
      };
    case "cancelled":
      if (!a) return null;
      return {
        subject: `הפגישה ב${when(a.starts_at)} בוטלה`,
        html: wrap(`<p>${first}, הפגישה ב${when(a.starts_at)} בוטלה.</p>${btn(`${c.site}/me`, "לקביעת מועד אחר")}`, c.site),
      };
    case "feedback":
      return {
        subject: "איך הייתה הפגישה?",
        html: wrap(`<p>${first}, נשמח לדעת איך הייתה הפגישה. זה לוקח חצי דקה ועוזר לנו לשפר.</p>${btn(`${c.site}/me`, "לתת משוב")}`, c.site),
      };
    case "slot_open":
      return {
        subject: "התפנה מקום בשבילך",
        html: wrap(`<p>${first}, התפנה מקום אצל מטפל שמתאים לנושא שבחרת. המקומות מתמלאים מהר.</p>${btn(`${c.site}/start`, "לבחירת מועד")}`, c.site),
      };
    case "risk_admin":
      return {
        subject: "פנייה רגישה חדשה ב-IFeelYou",
        html: wrap(`<p>נכנסה פנייה רגישה חדשה שדורשת יצירת קשר היום.</p>${btn(`${c.site}/admin`, "ללוח הבקרה")}`, c.site),
      };
    case "stale_availability":
      return {
        subject: "עדכון זמינות לשבועות הקרובים",
        html: wrap(`<p>${first}, לא עדכנת זמינות כבר שלושה שבועות. יש אנשים שמחכים למקום, ועדכון קצר יעזור להם.</p>${btn(`${c.site}/therapist/availability`, "לעדכון הזמינות")}`, c.site),
      };
  }
  return null;
}
