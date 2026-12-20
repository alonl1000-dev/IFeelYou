import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { buildRtcToken } from "@/lib/agoraToken.server";

const MIN = 60000;
const OPEN_BEFORE = 10 * MIN;
const CLOSE_AFTER = 15 * MIN;
const firstName = (full) => (full || "").trim().split(/\s+/)[0] || "";

// The appointment as seen by one of its two parties; throws for anyone else.
async function loadForParty(context, id) {
  const sr = context.getBase44().asServiceRole;
  const a = await sr.entities.Appointment.get(id).catch((e) => { if (e.status === 404) return null; throw e; });
  if (!a) throw new Error("הפגישה לא נמצאה");
  const profile = await sr.entities.TherapistProfile.get(a.therapist_id).catch(() => null);
  const user = context.user;
  let role = null;
  if (a.client_id === user.id) role = "client";
  else if (profile?.user_id === user.id) role = "therapist";
  if (!role) throw new Error("הפגישה לא נמצאה");

  const now = Date.now();
  const opensAt = Date.parse(a.start_at) - OPEN_BEFORE;
  const closesAt = Date.parse(a.end_at) + CLOSE_AFTER;
  let state = "open";
  if (!["booked", "confirmed"].includes(a.status)) state = a.status.startsWith("cancelled") ? "cancelled" : "ended";
  else if (now < opensAt) state = "early";
  else if (now > closesAt) state = "ended";

  let otherName = profile?.display_name || "המטפל/ת";
  if (role === "therapist") {
    const client = await sr.entities.User.get(a.client_id).catch(() => null);
    otherName = firstName(client?.full_name) || "המטופל/ת";
  }
  return { a, role, state, otherName, closesAt };
}

export const getSessionInfo = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const { a, role, state, otherName } = await loadForParty(context, data.id);
    return { id: a.id, start_at: a.start_at, end_at: a.end_at, role, state, other_name: otherName };
  });

// Short-lived join credentials, only for a party of the appointment and only while the room is open.
export const getSessionToken = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const { a, role, state, closesAt } = await loadForParty(context, data.id);
    if (state !== "open") throw new Error(state === "early" ? "החדר ייפתח 10 דקות לפני הפגישה." : "החדר של הפגישה הזו סגור.");
    const appId = process.env.AGORA_APP_ID;
    const cert = process.env.AGORA_APP_CERTIFICATE;
    if (!appId || !cert) throw new Error("שיחות הווידאו עדיין לא הוגדרו. אפשר לפנות לצוות.");
    const channel = `ify-${a.id}`;
    const uid = role === "therapist" ? 1 : 2;
    const ttl = Math.max(60, Math.floor((closesAt - Date.now()) / 1000));
    const token = await buildRtcToken(appId, cert, channel, uid, ttl);
    return { appId, channel, uid, token };
  });