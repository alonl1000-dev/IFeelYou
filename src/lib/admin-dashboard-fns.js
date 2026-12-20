import { createServerFn } from "@tanstack/react-start";
import { requireUser } from "@/lib/auth-middleware";
import { adminClient } from "@/lib/admin.server";
import { computeSlots, loadSettings } from "@/lib/slots.server";
import { pageItems } from "@/lib/public-data.server";
import { weekKey } from "@/lib/time.server";

const DAY = 86400000;
const iso = (ms) => new Date(ms).toISOString();

export const getAdminDashboard = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => {
    const s = adminClient(context);
    const now = Date.now();
    const weekStart = Date.parse(`${weekKey(now)}T00:00:00+02:00`);
    const A = s.entities.Appointment;
    const [openSafety, waiting, profiles, settings, weekAppts, noShow, done, newApps, pendingMethods, pendingMark, failed, topics] = await Promise.all([
      s.entities.SafetyCase.count({ status: { $in: ["open", "in_progress"] } }),
      s.entities.WaitlistEntry.filter({ status: "waiting" }, { limit: 500 }).then(pageItems),
      s.entities.TherapistProfile.filter({ status: "active" }, { limit: 200 }).then(pageItems),
      loadSettings(s),
      A.count({ start_at: { $gte: iso(weekStart), $lt: iso(weekStart + 7 * DAY) }, status: { $nin: ["cancelled_on_time", "cancelled_late"] } }),
      A.count({ status: "no_show", start_at: { $gte: iso(now - 30 * DAY) } }),
      A.count({ status: "completed", start_at: { $gte: iso(now - 30 * DAY) } }),
      s.entities.TherapistApplication.count({ status: "new" }),
      s.entities.TherapistMethod.count({ status: "pending" }),
      A.count({ status: "pending_mark" }),
      s.entities.NotificationLog.count({ status: "failed", at: { $gte: iso(now - 7 * DAY) } }),
      s.entities.Topic.filter({ is_active: true }, { sort: "sort_order", limit: 100 }).then(pageItems),
    ]);
    const { slots } = await computeSlots(s, profiles, settings, 7);
    const freeSlots = Object.values(slots).reduce((n, l) => n + l.length, 0);

    return {
      openSafety,
      stats: {
        waiting: waiting.length,
        freeSlots,
        weekAppts,
        noShowPct: noShow + done ? Math.round((noShow / (noShow + done)) * 100) : 0,
      },
      topics: topics.map((t) => ({
        id: t.id,
        name: t.name,
        waiting: waiting.filter((w) => w.topic_id === t.id).length,
        slots: profiles.filter((p) => p.topic_ids?.includes(t.id)).reduce((n, p) => n + (slots[p.id]?.length || 0), 0),
      })),
      pending: { newApps, pendingMethods, pendingMark, failed },
    };
  });