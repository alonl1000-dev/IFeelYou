import "server-only";

/** Thrown when WasenderAPI rate-limits us; the cron run should stop and retry next time. */
export class RateLimited extends Error {}

/** Israeli local numbers (05X...) become +9725X...; anything else is passed through in E.164 form. */
export function toE164(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return null;
  if (digits.startsWith("972")) return `+${digits}`;
  if (digits.startsWith("0")) return `+972${digits.slice(1)}`;
  return phone.trim().startsWith("+") ? `+${digits}` : null;
}

/** Turns one of our email bodies into plain WhatsApp text: links become "label: url", tags are dropped. */
export function htmlToWhatsApp(subject: string, html: string): string {
  const body = html
    .replace(/^[\s\S]*?<p style="font-weight:bold[^>]*>IFeelYou<\/p>/, "")
    .replace(/<hr[\s\S]*$/, "");
  const text = body
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, "$2: $1")
    .replace(/<\/p>|<br\s*\/?>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n\n")
    .trim();
  return `*${subject}*\n\n${text}\n\nצריכים עזרה עכשיו? ער״ן 1201 · מד״א 101`;
}

export async function sendWhatsApp(phone: string, text: string): Promise<void> {
  const key = process.env.WASENDER_API_KEY;
  const to = toE164(phone);
  if (!key) throw new Error("no whatsapp provider configured");
  if (!to) throw new Error(`bad phone: ${phone}`);
  const r = await fetch("https://www.wasenderapi.com/api/send-message", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ to, text }),
  });
  if (r.status === 429) throw new RateLimited(await r.text());
  if (!r.ok) throw new Error(`wasender ${r.status}: ${await r.text()}`);
}
