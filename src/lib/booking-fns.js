import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { computeSlots, loadSettings } from "@/lib/slots.server";
import { matchForIntake } from "@/lib/match.server";
import { publicTherapists } from "@/lib/public-data.server";
import { bookForClient } from "@/lib/booking.server";
import { emailAdmins } from "@/lib/notify.server";

const ID = z.string().min(1).max(64);
const sr = (context) => context.getBase44().asServiceRole;
const latestIntake = async (s, userId) =>
  (await s.entities.Intake.filter({ client_id: userId, status: "active" }, { sort: "-created_date", limit: 1 })).items[0];

export const createIntake = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(
    z.object({
      topic_id: ID,
      free_text: z.string().trim().max(500).optional(),
    }),
  )
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const user = context.user;
    await s.entities.Intake.updateMany({ client_id: user.id, status: "active" }, { $set: { status: "closed" } });
    const intake = await s.entities.Intake.create({ ...data, client_id: user.id, status: "active" });
    return { id: intake.id };
  });

// Matching for the client's intake, or (with therapist_id) all slots of one therapist.
export const matchTherapists = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ intake_id: ID.optional(), therapist_id: ID.optional() }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const settings = await loadSettings(s);
    let intake = data.intake_id ? await s.entities.Intake.get(data.intake_id).catch(() => null) : null;
    if (!intake || intake.client_id !== context.user.id) intake = await latestIntake(s, context.user.id);
    if (data.therapist_id) {
      const [profile] = await s.entities.TherapistProfile.filter({ id: data.therapist_id, status: "active" });
      const list = profile ? await publicTherapists(s, [profile], { slotCount: 200 }) : [];
      return { status: "ok", intake_id: intake?.id ?? null, therapists: list.filter((t) => t.slots.length) };
    }
    if (!intake) return { status: "no_intake" };
    return { status: "ok", intake_id: intake.id, therapists: await matchForIntake(s, intake, settings) };
  });

// All free slots of an active therapist, up to max_days_ahead.
export const getTherapistSlots = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ therapist_id: ID }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const [profile] = await s.entities.TherapistProfile.filter({ id: data.therapist_id, status: "active" });
    if (!profile) return [];
    const { slots } = await computeSlots(s, [profile], await loadSettings(s));
    return slots[profile.id];
  });

export const joinWaitlist = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ intake_id: ID }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const intake = await s.entities.Intake.get(data.intake_id);
    if (intake.client_id !== context.user.id) throw new Error("השאלון לא נמצא");
    const existing = await s.entities.WaitlistEntry.filter({ client_id: context.user.id, status: { $in: ["waiting", "offered"] } });
    if (!existing.length) {
      await s.entities.WaitlistEntry.create({
        client_id: context.user.id, topic_id: intake.topic_id, method_id: intake.preferred_method_id,
        joined_at: new Date().toISOString(), status: "waiting",
      });
      const topic = await s.entities.Topic.get(intake.topic_id);
      await emailAdmins(s, "WaitlistNoSlots", { topic: topic.name });
    }
    return { ok: true };
  });

export const bookAppointment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ therapist_id: ID, start_at: z.string().max(40), intake_id: ID.optional(), reschedule_of: ID.optional() }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    return bookForClient(s, context.user, await loadSettings(s), data);
  });