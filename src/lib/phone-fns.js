import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { sendWhatsApp } from "@/lib/whatsapp.server";

const sr = (context) => context.getBase44().asServiceRole;
const TEN_MIN = 600000;

async function hash(userId, code) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${userId}:${code}`));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Sends a 6-digit code by WhatsApp to the user's saved phone. One send per minute.
export const sendPhoneCode = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const u = context.user;
    if (!u.phone) throw new Error("קודם צריך לשמור מספר נייד");
    if (u.phone_verified) return { ok: true, already: true };
    const V = sr(context).entities.PhoneVerification;
    const [prev] = await V.filter({ user_id: u.id });
    if (prev && Date.now() - Date.parse(prev.created_date) < 60000) throw new Error("קוד נשלח לפני רגע. אפשר לבקש קוד חדש בעוד דקה.");
    await V.deleteMany({ user_id: u.id });
    const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1000000).padStart(6, "0");
    await V.create({ user_id: u.id, phone: u.phone, code_hash: await hash(u.id, code), expires_at: new Date(Date.now() + TEN_MIN).toISOString(), attempts: 0 });
    const wa = await sendWhatsApp(u.phone, `קוד האימות שלך ל-IFeelYou: ${code}\nהקוד תקף ל-10 דקות. לא לשתף אותו עם אף אחד.`);
    if (!wa.ok) {
      await V.deleteMany({ user_id: u.id });
      throw new Error("לא הצלחנו לשלוח את הקוד בוואטסאפ. כדאי לבדוק שהמספר נכון ולנסות שוב.");
    }
    return { ok: true };
  });

export const verifyPhoneCode = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ code: z.string().regex(/^\d{6}$/) }))
  .handler(async ({ data, context }) => {
    const u = context.user;
    const V = sr(context).entities.PhoneVerification;
    const [rec] = await V.filter({ user_id: u.id });
    if (!rec || rec.phone !== u.phone || Date.parse(rec.expires_at) < Date.now()) throw new Error("הקוד פג תוקף. אפשר לבקש קוד חדש.");
    if ((rec.attempts ?? 0) >= 5) throw new Error("יותר מדי ניסיונות. אפשר לבקש קוד חדש.");
    if ((await hash(u.id, data.code)) !== rec.code_hash) {
      await V.update(rec.id, { attempts: (rec.attempts ?? 0) + 1 });
      throw new Error("הקוד לא נכון. כדאי לבדוק ולנסות שוב.");
    }
    await sr(context).entities.User.update(u.id, { phone_verified: true });
    await V.deleteMany({ user_id: u.id });
    return { ok: true };
  });