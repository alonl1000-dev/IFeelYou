import { setResponseStatus } from "@tanstack/react-start/server";

// Every admin handler: the caller must be an admin (app_role + built-in role). Returns the service-role client.
export function adminClient(context) {
  const u = context.user;
  if (u.app_role !== "admin" || u.role !== "admin") {
    setResponseStatus(403);
    throw new Error("אין הרשאה לאזור הניהול");
  }
  return context.getBase44().asServiceRole;
}

export async function audit(sr, context, action, entity, entityId, details) {
  await sr.entities.AuditLog.create({
    actor_id: context.user.id,
    action,
    entity,
    entity_id: entityId,
    details: typeof details === "string" ? details : JSON.stringify(details ?? {}),
    at: new Date().toISOString(),
  });
}

export const byId = (list) => Object.fromEntries(list.map((x) => [x.id, x]));
export const ids = (list, key) => [...new Set(list.map((x) => x[key]).filter(Boolean))];

// Users by id ({} when none)
export async function usersById(sr, userIds) {
  if (!userIds.length) return {};
  return byId(await sr.entities.User.filter({ id: { $in: userIds } }));
}

// Sets app role and the matching built-in role together.
export async function setRole(sr, userId, appRole) {
  await sr.entities.User.update(userId, { app_role: appRole, role: appRole === "admin" ? "admin" : "user" });
}