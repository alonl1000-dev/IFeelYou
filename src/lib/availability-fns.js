import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { requireProfile } from "@/lib/therapist.server";
import { computeSlots, loadSettings } from "@/lib/slots.server";
import { israelYmd } from "@/lib/time.server";
import { pageItems } from "@/lib/public-data.server";

const HHMM = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);
const sr = (context) => context.getBase44().asServiceRole;

export const getAvailability = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const [rules, exceptions, settings] = await Promise.all([
      s.entities.AvailabilityRule.filter({ therapist_id: p.id }, { limit: 200 }).then(pageItems),
      s.entities.AvailabilityException.filter({ therapist_id: p.id, date: { $gte: israelYmd(Date.now()) } }, { sort: "date", limit: 200 }).then(pageItems),
      loadSettings(s),
    ]);
    const { slots } = await computeSlots(s, [{ ...p, is_paused: false }], settings, 7);
    return {
      rules: rules.map((r) => ({ weekday: r.weekday, start_time: r.start_time, end_time: r.end_time })),
      exceptions: exceptions.map((e) => ({ id: e.id, date: e.date, type: e.type, start_time: e.start_time || null, end_time: e.end_time || null })),
      preview: slots[p.id],
      google_connected: !!p.google_connected,
    };
  });

// Replaces the whole weekly template.
export const saveWeeklyRules = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ rules: z.array(z.object({ weekday: z.number().int().min(0).max(6), start_time: HHMM, end_time: HHMM })).max(60) }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    for (const r of data.rules) if (r.start_time >= r.end_time) throw new Error("שעת הסיום צריכה להיות אחרי שעת ההתחלה");
    for (let d = 0; d < 7; d++) {
      const day = data.rules.filter((r) => r.weekday === d).sort((a, b) => a.start_time.localeCompare(b.start_time));
      for (let i = 1; i < day.length; i++) if (day[i].start_time < day[i - 1].end_time) throw new Error("יש טווחי שעות חופפים באותו יום");
    }
    await s.entities.AvailabilityRule.deleteMany({ therapist_id: p.id });
    if (data.rules.length) await s.entities.AvailabilityRule.bulkCreate(data.rules.map((r) => ({ ...r, therapist_id: p.id })));
    return { ok: true };
  });

export const addException = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), type: z.enum(["blocked", "extra"]), start_time: HHMM.optional(), end_time: HHMM.optional() }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    if (data.date < israelYmd(Date.now())) throw new Error("אפשר לסמן רק תאריכים עתידיים");
    if (data.type === "extra" && !(data.start_time && data.end_time)) throw new Error("לשעות נוספות צריך שעת התחלה וסיום");
    if (data.start_time && data.end_time && data.start_time >= data.end_time) throw new Error("שעת הסיום צריכה להיות אחרי שעת ההתחלה");
    await s.entities.AvailabilityException.create({ ...data, therapist_id: p.id });
    return { ok: true };
  });

export const deleteException = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const p = await requireProfile(s, context.user);
    const e = await s.entities.AvailabilityException.get(data.id);
    if (e.therapist_id !== p.id) throw new Error("החריגה לא נמצאה");
    await s.entities.AvailabilityException.delete(e.id);
    return { ok: true };
  });