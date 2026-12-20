// Visitors sign in with Supabase Auth (Google). The app's User record (app_role, phone, …) is an
// entity record whose id is the Supabase auth user id, created on first sign-in.
import { makeEntities, supabaseAdmin } from "@/lib/b44/db.server";

// The first-login rule Base44 ran as a workflow: the owner becomes admin, everyone else a client.
const OWNER_EMAILS = (process.env.ADMIN_EMAILS || "").toLowerCase().split(/[,\s]+/).filter(Boolean);

class AuthError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export function bearerToken(request) {
  const h = request?.headers?.get?.("authorization") || "";
  const m = /^Bearer\s+(.+)$/i.exec(h);
  return m ? m[1].trim() : null;
}

// The signed-in visitor's User record, or throws { status: 401 }.
export async function userFromToken(token) {
  if (!token) throw new AuthError("Unauthorized", 401);
  const { data, error } = await supabaseAdmin().auth.getUser(token);
  if (error || !data?.user) throw new AuthError("Unauthorized", 401);
  const au = data.user;
  const entities = makeEntities();
  const email = (au.email || "").toLowerCase();
  let record = await entities.User.get(au.id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
  if (!record) {
    // A user imported from Base44 keeps their old record: adopt it under the new auth id.
    const [old] = email ? await entities.User.filter({ email }) : [];
    const meta = au.user_metadata || {};
    const fullName = meta.full_name || meta.name || old?.full_name || email.split("@")[0];
    if (old) {
      const { id: oldId, created_date: _c, updated_date: _u, created_by: _b, ...fields } = old;
      record = await entities.User.create({ ...fields, id: au.id, legacy_id: oldId, full_name: fields.full_name || fullName });
      await entities.User.delete(oldId);
      await relinkUser(entities, oldId, au.id);
    } else {
      const isOwner = OWNER_EMAILS.includes(email);
      record = await entities.User.create({
        id: au.id,
        email,
        full_name: fullName,
        role: isOwner ? "admin" : "user",
        app_role: isOwner ? "admin" : "client",
      });
    }
  }
  return record;
}

// After a Base44 user is adopted under a new id, point their records at it.
async function relinkUser(entities, oldId, newId) {
  const links = [
    ["Appointment", "client_id"], ["Intake", "client_id"], ["WaitlistEntry", "client_id"], ["CommitmentRecord", "client_id"],
    ["Feedback", "client_id"], ["ToolResult", "client_id"], ["SafetyCase", "client_id"], ["TherapistProfile", "user_id"],
    ["NotificationLog", "user_id"], ["PhoneVerification", "user_id"], ["AuditLog", "actor_id"], ["SafetyCase", "handled_by"],
    ["TherapistApplication", "reviewed_by"], ["TherapistMethod", "reviewed_by"], ["CommitmentRecord", "voided_by"],
  ];
  for (const [entity, field] of links) await entities[entity].updateMany({ [field]: oldId }, { $set: { [field]: newId } });
}
