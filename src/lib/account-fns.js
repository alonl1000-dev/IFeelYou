import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { cancelCalendarEvent, notifyAppointmentCancelled } from "@/lib/integrations.server";

const sr = (context) => context.getBase44().asServiceRole;

export const updateMyPhone = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ phone: z.string().max(20) }))
  .handler(async ({ data, context }) => {
    const local = data.phone.replace(/[\s-]/g, "");
    if (!/^05\d{8}$/.test(local)) throw new Error("מספר הנייד צריך להתחיל ב-05 ולהכיל 10 ספרות");
    const phone = "972" + local.slice(1);
    if (phone === context.user.phone) return { ok: true };
    await sr(context).entities.User.update(context.user.id, { phone, phone_verified: false });
    return { ok: true };
  });

export const updateMyPreferences = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ whatsapp_enabled: z.boolean() }))
  .handler(async ({ data, context }) => {
    await sr(context).entities.User.update(context.user.id, { whatsapp_enabled: data.whatsapp_enabled });
    return { ok: true };
  });

// Cancels future appointments, deletes intake, tool results and identifying details, then the account.
export const deleteMyAccount = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ confirm: z.literal("מחיקה") }))
  .handler(async ({ context }) => {
    const s = sr(context);
    const id = context.user.id;
    const nowIso = new Date().toISOString();
    const future = await s.entities.Appointment.filter({ client_id: id, status: { $in: ["booked", "confirmed"] }, start_at: { $gt: nowIso } });
    for (const a of future) {
      const updated = await s.entities.Appointment.update(a.id, { status: "cancelled_on_time", cancelled_by: "client", cancelled_at: nowIso });
      await cancelCalendarEvent(s, { appointment: a });
      await notifyAppointmentCancelled(s, { appointment: updated });
    }
    await s.entities.Intake.deleteMany({ client_id: id });
    await s.entities.ToolResult.deleteMany({ client_id: id });
    await s.entities.WaitlistEntry.updateMany({ client_id: id, status: { $in: ["waiting", "offered"] } }, { $set: { status: "removed" } });
    await s.entities.User.update(id, { phone: "", phone_verified: false, is_adult_confirmed: false, terms_version: "", whatsapp_enabled: false });
    await s.entities.User.delete(id);
    return { ok: true };
  });