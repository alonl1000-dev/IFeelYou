import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/ui-kit/ListStates";
import AdminPage, { adminError, adminPending } from "@/components/admin/AdminPage";
import OfferSlotDialog from "@/components/admin/OfferSlotDialog";
import { listWaitlist } from "@/lib/admin-ops-fns";
import { formatDay } from "@/lib/format";

export const Route = createFileRoute("/_authed/admin/waitlist")({
  loader: () => listWaitlist(),
  pendingComponent: adminPending,
  errorComponent: adminError,
  component: WaitlistPage,
});

const daysSince = (d) => Math.max(0, Math.floor((Date.parse(new Date().toISOString()) - Date.parse(d)) / 86400000));

function WaitlistPage() {
  const entries = Route.useLoaderData();
  const topics = [...new Set(entries.map((e) => e.topic))];
  return (
    <AdminPage title="תור המתנה">
      {!entries.length && <EmptyState title="אין ממתינים בתור" />}
      {topics.map((t) => (
        <section key={t} aria-label={t} className="space-y-2">
          <h2 className="text-section-title">{t}</h2>
          <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
            {entries.filter((e) => e.topic === t).map((e) => (
              <li key={e.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                <div>
                  <p className="font-semibold">{e.client}</p>
                  <p className="text-small text-muted-foreground">בתור מ{formatDay(e.joined_at)} · {daysSince(e.joined_at)} ימים</p>
                </div>
                <OfferSlotDialog entry={e} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </AdminPage>
  );
}