import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";

const mobile = z.string().max(20).transform((v) => v.replace(/[\s-]/g, "")).refine((v) => /^05\d{8}$/.test(v), "מספר נייד לא תקין");

// Therapist application. The applicant signs in with Google first, so the
// application email is the Google account they'll use later as a therapist.
export const submitTherapistApplication = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      full_name: z.string().trim().min(2).max(80),
      phone: mobile,
      method_ids: z.array(z.string().max(64)).max(20),
      other_method_text: z.string().trim().max(200).optional(),
      years_experience: z.number().int().min(0).max(70),
      certificate_urls: z.array(z.string().max(500)).min(1).max(5),
      hours_per_week: z.number().min(1).max(60),
      motivation: z.string().trim().min(10).max(1500),
    }),
  )
  .handler(async ({ data, context }) => {
    if (!data.method_ids.length && !data.other_method_text) throw new Error("יש לבחור לפחות שיטה אחת או לכתוב שיטה אחרת");
    const sr = context.getBase44().asServiceRole;
    const email = context.user.email;
    const open = await sr.entities.TherapistApplication.filter({ email, status: "new" });
    if (open.length) throw new Error("כבר קיבלנו ממך מועמדות, והיא בבדיקה. נחזור אליך תוך 7 ימים.");
    await sr.entities.TherapistApplication.create({ ...data, phone: "972" + data.phone.slice(1), email, status: "new" });
    return { ok: true };
  });

// Public contact form → email to every admin.
export const sendContactMessage = createServerFn({ method: "POST" })
  .validator(
    z.object({
      name: z.string().trim().min(2).max(80),
      email: z.string().trim().email().max(120),
      message: z.string().trim().min(5).max(1500),
    }),
  )
  .handler(async ({ data, context }) => {
    const sr = context.getBase44().asServiceRole;
    const admins = await sr.entities.User.filter({ role: "admin" });
    await Promise.all(
      admins.map((a) =>
        sr.integrations.Core.SendEmail({
          to: a.email,
          template_name: "ContactMessage",
          category: "transactional",
          variables: { name: data.name, email: data.email, message: data.message },
        }),
      ),
    );
    return { ok: true };
  });