import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { firstName, requireProfile } from "@/lib/therapist.server";
import { pageItems } from "@/lib/public-data.server";
import { LIFE_WHEEL_KEYS, VALUES } from "@/lib/tools";

const ID = z.string().min(1).max(64);
const DAY = 86400000;
const sr = (context) => context.getBase44().asServiceRole;
const TYPE = z.enum(["life_wheel", "values"]);

const LifeWheel = z.object({ scores: z.object(Object.fromEntries(LIFE_WHEEL_KEYS.map((k) => [k, z.number().int().min(1).max(10)]))) });
const Values = z.object({
  selected: z.array(z.enum(VALUES)).length(10),
  top5: z.array(z.enum(VALUES)).length(5),
});

// Therapist: their recent and upcoming appointments with the tool results already filled.
export const getTherapistTools = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const now = Date.now();
    const appts = pageItems(await s.entities.Appointment.filter(
      { therapist_id: p.id, status: { $in: ["booked", "confirmed", "completed", "pending_mark"] }, start_at: { $gte: new Date(now - 30 * DAY).toISOString(), $lte: new Date(now + 21 * DAY).toISOString() } },
      { sort: "-start_at", limit: 60 },
    ));
    const ids = appts.map((a) => a.id);
    const clientIds = [...new Set(appts.map((a) => a.client_id))];
    const [results, users] = await Promise.all([
      ids.length ? s.entities.ToolResult.filter({ appointment_id: { $in: ids } }) : [],
      clientIds.length ? s.entities.User.filter({ id: { $in: clientIds } }) : [],
    ]);
    const name = Object.fromEntries(users.map((u) => [u.id, firstName(u.full_name)]));
    return appts.map((a) => ({
      id: a.id, start_at: a.start_at, client_name: name[a.client_id] ?? "מטופל/ת",
      results: Object.fromEntries(results.filter((r) => r.appointment_id === a.id).map((r) => [r.tool_type, r.data])),
    }));
  });

async function clientAppointment(s, user, id) {
  const a = await s.entities.Appointment.get(id).catch(() => null);
  if (!a || a.client_id !== user.id) throw new Error("הקישור לא תקין או לא שייך לחשבון הזה");
  return a;
}

// Client: context for filling a tool sent by the therapist.
export const getToolContext = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ appointment_id: ID, tool_type: TYPE }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const a = await clientAppointment(s, context.user, data.appointment_id);
    const [p] = await s.entities.TherapistProfile.filter({ id: a.therapist_id });
    const [existing] = await s.entities.ToolResult.filter({ appointment_id: a.id, tool_type: data.tool_type });
    return { therapist_name: p?.display_name ?? "המטפל/ת", data: existing?.data ?? null };
  });

export const saveToolResult = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ appointment_id: ID, tool_type: TYPE, data: z.unknown() }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const a = await clientAppointment(s, context.user, data.appointment_id);
    const parsed = (data.tool_type === "life_wheel" ? LifeWheel : Values).parse(data.data);
    if (data.tool_type === "values" && parsed.top5.some((v) => !parsed.selected.includes(v))) throw new Error("חמשת הערכים צריכים להיות מתוך העשרה שנבחרו");
    const [existing] = await s.entities.ToolResult.filter({ appointment_id: a.id, tool_type: data.tool_type });
    if (existing) await s.entities.ToolResult.update(existing.id, { data: parsed });
    else await s.entities.ToolResult.create({ client_id: a.client_id, appointment_id: a.id, tool_type: data.tool_type, data: parsed });
    return { ok: true };
  });