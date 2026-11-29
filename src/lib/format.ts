const TZ = "Asia/Jerusalem";

export function fmtDay(iso: string) {
  return new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", timeZone: TZ }).format(new Date(iso));
}
export function fmtTime(iso: string) {
  return new Intl.DateTimeFormat("he-IL", { hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso));
}
export function fmtShort(iso: string) {
  return new Intl.DateTimeFormat("he-IL", { weekday: "short", day: "numeric", month: "numeric", hour: "2-digit", minute: "2-digit", timeZone: TZ }).format(new Date(iso));
}
export function fmtDate(iso: string) {
  return new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "numeric", year: "numeric", timeZone: TZ }).format(new Date(iso));
}
export const STATUS_LABEL: Record<string, string> = {
  booked: "נקבעה",
  attended: "התקיימה",
  cancelled_on_time: "בוטלה",
  cancelled_late: "בוטלה באיחור",
  no_show: "לא הגיע/ה",
};
export const WEEKDAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

export function errorText(message: string | undefined) {
  if (!message) return "משהו השתבש. נסו שוב.";
  if (message.includes("slot_unavailable")) return "המועד הזה נתפס הרגע. בחרו מועד אחר.";
  if (message.includes("already_booked")) return "כבר יש לך פגישה עתידית. אפשר לקבוע פגישה חדשה אחריה, או לבטל את הקיימת.";
  if (message.includes("blocked_until")) return "בעקבות שתי פגישות שלא התקיימו, אי אפשר לקבוע פגישה חדשה כרגע.";
  if (message.includes("terms_required")) return "צריך להשלים פרטים ולאשר את התנאים לפני קביעת פגישה.";
  if (message.includes("not_started")) return "אפשר לסמן הגעה רק אחרי מועד הפגישה.";
  return "משהו השתבש. נסו שוב.";
}
