import { WA_TEXT, sendWhatsApp } from "@/lib/whatsapp.server";

// Sends an app email template to every admin.
export async function emailAdmins(sr, templateName, variables = {}) {
  const admins = await sr.entities.User.filter({ role: "admin" });
  await Promise.all(
    admins.map((a) =>
      sr.integrations.Core.SendEmail({ to: a.email, template_name: templateName, category: "transactional", variables }),
    ),
  );
}

const firstName = (name) => (name || "").trim().split(/\s+/)[0] || "";

// WhatsApp goes to a verified phone unless the user chose email-only reminders.
export const waPhone = (user) => (user?.phone && user.phone_verified && user.whatsapp_enabled !== false ? user.phone : null);

// One notice to one app user: email always, plus WhatsApp when `phone` is set.
// Never throws: a failed notice is logged and must not undo the action that triggered it.
export async function sendNotice(sr, { to, name, userId, phone }, template, variables, relatedId) {
  const vars = { first_name: firstName(name), ...variables };
  const log = (channel, status, error) =>
    sr.entities.NotificationLog.create({ user_id: userId, channel, template, related_id: relatedId, status, error, at: new Date().toISOString() }).catch(() => {});
  if (phone && WA_TEXT[template]) {
    const wa = await sendWhatsApp(phone, WA_TEXT[template](vars)).catch((e) => ({ ok: false, error: String(e?.message || e) }));
    await log("whatsapp", wa.ok ? "sent" : "failed", wa.error);
  }
  if (!to) return;
  try {
    const res = await sr.integrations.Core.SendEmail({ to, template_name: template, category: "transactional", variables: vars });
    await log("email", res?.success === false ? "failed" : "sent", res?.success === false ? res.reason : undefined);
  } catch (e) {
    await log("email", "failed", String(e?.message || e).slice(0, 300));
  }
}

import { SITE_URL as SITE } from "@/lib/site.server";

// Both sides of an appointment: the client (by user id) and the therapist (by profile).
export async function appointmentParties(sr, appointment) {
  const getUser = (id) => (id ? sr.entities.User.get(id).catch(() => null) : null);
  const client = await getUser(appointment.client_id);
  const profile = await sr.entities.TherapistProfile.get(appointment.therapist_id).catch(() => null);
  const tUser = await getUser(profile?.user_id);
  const out = [];
  if (client?.email) {
    out.push({ to: client.email, name: client.full_name, userId: client.id, phone: waPhone(client), other: profile?.display_name || "המטפל/ת", url: `${SITE}/my`, role: "client" });
  }
  if (profile?.email) {
    out.push({ to: profile.email, name: profile.display_name, userId: profile.user_id, phone: waPhone(tUser), other: firstName(client?.full_name) || "המטופל/ת", url: `${SITE}/therapist`, role: "therapist" });
  }
  return out;
}