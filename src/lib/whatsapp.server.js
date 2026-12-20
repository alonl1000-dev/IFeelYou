// WasenderAPI text message. `phone` is stored as 9725XXXXXXXX. Returns { ok, error? }.
export async function sendWhatsApp(phone, text) {
  const key = process.env.WASENDER_API_KEY;
  if (!key) return { ok: false, error: "WASENDER_API_KEY not set" };
  const res = await fetch("https://www.wasenderapi.com/api/send-message", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ to: `+${phone}`, text }),
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok || body.success === false) return { ok: false, error: `${res.status} ${body.message || ""}`.trim().slice(0, 300) };
  return { ok: true };
}

const STOP = "\n\nבמצב חירום: מד״א 101, ער״ן 1201.";

// Plain-text WhatsApp versions of the email templates.
export const WA_TEXT = {
  AppointmentBooked: (v) => `שלום ${v.first_name}, הפגישה עם ${v.with_name} נקבעה ל${v.when} (45 דקות, שיחת וידאו באתר).\nפרטים וקישור: ${v.manage_url}${STOP}`,
  AppointmentCancelled: (v) => `שלום ${v.first_name}, הפגישה עם ${v.with_name} ב${v.when} בוטלה.\nלפגישות: ${v.manage_url}`,
  SessionReminder: (v) => `שלום ${v.first_name}, תזכורת: הפגישה עם ${v.with_name} ${v.lead}, ${v.when}.\nכפתור ההצטרפות: ${v.manage_url}${STOP}`,
  FeedbackRequest: (v) => `שלום ${v.first_name}, איך הייתה הפגישה? נשמח למשוב קצר: ${v.feedback_url}`,
};