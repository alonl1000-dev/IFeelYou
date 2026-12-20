import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { adminClient, audit, byId, ids, setRole, usersById } from "@/lib/admin.server";
import { pageItems } from "@/lib/public-data.server";
import { computeSlots, loadSettings } from "@/lib/slots.server";
import { applyCommitmentPolicy } from "@/lib/commitment.server";
import { insertIfFree } from "@/lib/booking.server";
import { cancelCalendarEvent, createCalendarEvent, notifyAppointmentBooked, notifyAppointmentCancelled } from "@/lib/integrations.server";

const ID = z.string().min(1).max(64);
const STATUSES = ["booked", "confirmed", "completed", "cancelled_on_time", "cancelled_late", "no_show", "pending_mark"];

// ---- Users & roles
export const searchUsers = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ q: z.string().trim().max(120) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const esc = data.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const users = data.q ? await s.entities.User.filter({ email: { $regex: esc, $options: "i" } }) : await s.entities.User.list();
    return users.slice(0, 30).map((u) => ({ id: u.id, name: u.full_name || "", email: u.email, app_role: u.app_role || "client" }));
  });

export const setUserRole = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, app_role: z.enum(["client", "therapist", "admin"]) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const target = await s.entities.User.get(data.id);
    if (target.app_role === "admin" && data.app_role !== "admin") {
      const admins = await s.entities.User.filter({ app_role: "admin" });
      if (admins.length <= 1) throw new Error("אי אפשר להסיר את המנהל האחרון");
    }
    await setRole(s, target.id, data.app_role);
    await audit(s, context, "user_role_change", "User", target.id, { from: target.app_role || "client", to: data.app_role });
    return { ok: true };
  });

// ---- Appointments
export const listAppointmentsAdmin = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ status: z.enum(STATUSES).optional(), therapist_id: ID.optional(), from: z.string().max(10).optional(), to: z.string().max(10).optional() }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const q = {};
    if (data.status) q.status = data.status;
    if (data.therapist_id) q.therapist_id = data.therapist_id;
    if (data.from || data.to) q.start_at = { ...(data.from && { $gte: `${data.from}T00:00:00+02:00` }), ...(data.to && { $lte: `${data.to}T23:59:59+02:00` }) };
    const [appts, profiles] = await Promise.all([
      s.entities.Appointment.filter(q, { sort: "-start_at", limit: 100 }).then(pageItems),
      s.entities.TherapistProfile.list({ limit: 200 }).then(pageItems),
    ]);
    const users = await usersById(s, ids(appts, "client_id"));
    const P = byId(profiles);
    return {
      therapists: profiles.map((p) => ({ id: p.id, name: p.display_name })),
      appointments: appts.map((a) => ({
        id: a.id, start_at: a.start_at, status: a.status, booked_by: a.booked_by,
        client: users[a.client_id]?.full_name ?? "—", therapist: P[a.therapist_id]?.display_name ?? "—",
      })),
    };
  });

export const setAppointmentStatusAdmin = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, status: z.enum(STATUSES) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const a = await s.entities.Appointment.get(data.id);
    const cancelling = data.status.startsWith("cancelled") && !a.status.startsWith("cancelled");
    const updated = await s.entities.Appointment.update(a.id, {
      status: data.status,
      ...(cancelling && { cancelled_by: "admin", cancelled_at: new Date().toISOString() }),
    });
    if (cancelling) {
      await cancelCalendarEvent(s, { appointment: a });
      await notifyAppointmentCancelled(s, { appointment: updated });
    }
    await audit(s, context, cancelling ? "appointment_cancel" : "appointment_status", "Appointment", a.id, { from: a.status, to: data.status });
    return { ok: true };
  });

// ---- Waitlist
export const listWaitlist = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = adminClient(context);
    const [entries, topics] = await Promise.all([
      s.entities.WaitlistEntry.filter({ status: { $in: ["waiting", "offered"] } }, { sort: "joined_at", limit: 200 }).then(pageItems),
      s.entities.Topic.list(),
    ]);
    const users = await usersById(s, ids(entries, "client_id"));
    const T = byId(topics);
    return entries.map((e) => ({
      id: e.id, joined_at: e.joined_at, status: e.status, topic_id: e.topic_id, topic: T[e.topic_id]?.name ?? "—",
      client: users[e.client_id]?.full_name ?? "—",
    }));
  });

// Active therapists for the entry's topic, with their free slots.
export const getWaitlistOptions = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const e = await s.entities.WaitlistEntry.get(data.id);
    const profiles = pageItems(await s.entities.TherapistProfile.filter({ status: "active", topic_ids: e.topic_id }, { limit: 100 }));
    const { slots } = await computeSlots(s, profiles, await loadSettings(s));
    return profiles.filter((p) => slots[p.id].length).map((p) => ({ id: p.id, name: p.display_name, slots: slots[p.id].slice(0, 12) }));
  });

// Books the chosen slot for the waiting client (booked_by=admin).
export const offerWaitlistSlot = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, therapist_id: ID, start_at: z.string().max(40) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const [e, profile, settings] = await Promise.all([s.entities.WaitlistEntry.get(data.id), s.entities.TherapistProfile.get(data.therapist_id), loadSettings(s)]);
    const start = new Date(data.start_at);
    const { slots } = await computeSlots(s, [profile], settings);
    if (!slots[profile.id].includes(start.toISOString())) return { ok: false, message: "המועד הזה כבר לא פנוי" };
    const [intake] = (await s.entities.Intake.filter({ client_id: e.client_id, status: "active" }, { sort: "-created_date", limit: 1 })).items;
    const appt = await insertIfFree(s, {
      client_id: e.client_id, therapist_id: profile.id, topic_id: e.topic_id, intake_id: intake?.id,
      start_at: start.toISOString(), end_at: new Date(start.getTime() + settings.session_minutes * 60000).toISOString(), status: "booked", booked_by: "admin",
    });
    if (!appt) return { ok: false, message: "המועד הזה בדיוק נתפס" };
    const cal = await createCalendarEvent(s, { appointment: appt, profile, client: await s.entities.User.get(e.client_id) });
    if (!cal.ok) {
      await s.entities.Appointment.delete(appt.id);
      return { ok: false, message: "משהו השתבש ביצירת האירוע ביומן" };
    }
    const saved = await s.entities.Appointment.update(appt.id, { meet_link: cal.meet_link || undefined, google_event_id: cal.google_event_id || undefined });
    await s.entities.WaitlistEntry.update(e.id, { status: "booked" });
    await notifyAppointmentBooked(s, { appointment: saved });
    await audit(s, context, "waitlist_book", "Appointment", appt.id, { waitlist_id: e.id });
    return { ok: true };
  });

// ---- Commitment records
export const listCommitments = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = adminClient(context);
    const recs = pageItems(await s.entities.CommitmentRecord.list({ sort: "-occurred_at", limit: 200 }));
    const users = await usersById(s, ids(recs, "client_id"));
    const now = new Date().toISOString();
    return recs.map((r) => ({
      id: r.id, type: r.type, occurred_at: r.occurred_at, client: users[r.client_id]?.full_name ?? "—",
      blocked_until: users[r.client_id]?.booking_blocked_until > now ? users[r.client_id].booking_blocked_until : null,
      voided: !!r.voided_by, voided_reason: r.voided_reason || "", expired: r.expires_at < now,
    }));
  });

export const voidCommitment = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: ID, reason: z.string().trim().min(3).max(500) }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const r = await s.entities.CommitmentRecord.update(data.id, { voided_by: context.user.id, voided_reason: data.reason });
    const { active } = await applyCommitmentPolicy(s, r.client_id, await loadSettings(s));
    if (active < 2) await s.entities.User.update(r.client_id, { booking_blocked_until: null });
    await audit(s, context, "commitment_void", "CommitmentRecord", r.id, { reason: data.reason });
    return { ok: true };
  });