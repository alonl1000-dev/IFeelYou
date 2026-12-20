import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

// Saves the "complete your details" screen. Validated on the server; protected
// User fields (phone, phone_verified, terms) are written with the service role.
export const completeProfile = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      phone: z.string().max(20),
      gender: z.enum(["male", "female", "other"]),
      is_adult_confirmed: z.literal(true),
      terms_accepted: z.literal(true),
    }),
  )
  .handler(async ({ data, context }) => {
    const local = data.phone.replace(/[\s-]/g, "");
    if (!/^05\d{8}$/.test(local)) {
      throw new Error("מספר הנייד צריך להתחיל ב-05 ולהכיל 10 ספרות");
    }
    const phone = "972" + local.slice(1);
    const sr = context.getBase44().asServiceRole;
    const [settings] = await sr.entities.Settings.list();
    const user = context.user;

    // A therapist added by email before ever signing in becomes a therapist on first profile completion.
    let appRole = user.app_role || "client";
    if (appRole === "client" && user.email) {
      const [invited] = await sr.entities.TherapistProfile.filter({ email: user.email.toLowerCase() });
      if (invited && !invited.user_id) {
        await sr.entities.TherapistProfile.update(invited.id, { user_id: user.id });
        appRole = "therapist";
      }
    }

    await sr.entities.User.update(user.id, {
      phone,
      phone_verified: user.phone === phone ? !!user.phone_verified : false,
      gender: data.gender,
      is_adult_confirmed: true,
      terms_version: settings?.current_terms_version ?? "1.0",
      terms_accepted_at: new Date().toISOString(),
      app_role: appRole,
      last_active_at: new Date().toISOString(),
    });
    return { ok: true };
  });