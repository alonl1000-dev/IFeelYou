import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { adminClient, audit, ids, usersById } from "@/lib/admin.server";
import { pageItems } from "@/lib/public-data.server";

const ID = z.string().min(1).max(64);

export const listSafetyCases = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = adminClient(context);
    const cases = pageItems(await s.entities.SafetyCase.list({ sort: "-created_date", limit: 100 }));
    const users = await usersById(s, [...ids(cases, "client_id"), ...ids(cases, "handled_by")]);
    const admins = await s.entities.User.filter({ app_role: "admin" });
    return {
      cases: cases.map((c) => ({
        id: c.id, created_date: c.created_date, source: c.source, status: c.status, notes: c.notes || "",
        client_name: users[c.client_id]?.full_name ?? "משתמש/ת שנמחק/ה",
        handled_by: c.handled_by || "", handler_name: users[c.handled_by]?.full_name ?? null,
      })),
      admins: admins.map((a) => ({ id: a.id, name: a.full_name || a.email })),
    };
  });

// Opening a case shows the full intake and phone. Only while the case is open; always audited.
export const openSafetyCase = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const c = await s.entities.SafetyCase.get(data.id);
    if (c.status === "closed") throw new Error("הפנייה סגורה. אפשר לפתוח פרטים רק בפנייה פתוחה.");
    const [client, intake] = await Promise.all([
      s.entities.User.get(c.client_id).catch(() => null),
      c.intake_id ? s.entities.Intake.get(c.intake_id).catch(() => null) : s.entities.Intake.filter({ client_id: c.client_id }, { sort: "-created_date", limit: 1 }).then((p) => p.items[0]),
    ]);
    const [topic, method] = await Promise.all([
      intake?.topic_id ? s.entities.Topic.get(intake.topic_id).catch(() => null) : null,
      intake?.preferred_method_id ? s.entities.Method.get(intake.preferred_method_id).catch(() => null) : null,
    ]);
    await audit(s, context, "safety_case_open", "SafetyCase", c.id, { client_id: c.client_id });
    return {
      details: c.details || "",
      client: client ? { name: client.full_name, email: client.email, phone: client.phone || null } : null,
      intake: intake && {
        topic: topic?.name ?? null, intensity: intake.intensity, method: method?.name ?? null,
        gender: intake.preferred_therapist_gender, times: intake.preferred_times || [], free_text: intake.free_text || "",
      },
    };
  });

export const updateSafetyCase = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, status: z.enum(["open", "in_progress", "closed"]), handled_by: z.string().max(64), notes: z.string().max(3000) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const { id, ...patch } = data;
    await s.entities.SafetyCase.update(id, patch);
    await audit(s, context, "safety_case_update", "SafetyCase", id, { status: data.status, handled_by: data.handled_by });
    return { ok: true };
  });