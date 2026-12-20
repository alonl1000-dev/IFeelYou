import { createFileRoute } from "@tanstack/react-router";
import Tag from "@/components/ui-kit/Tag";
import { EmptyState } from "@/components/ui-kit/ListStates";
import AdminPage, { adminError, adminPending } from "@/components/admin/AdminPage";
import VoidCommitmentDialog from "@/components/admin/VoidCommitmentDialog";
import { listCommitments } from "@/lib/admin-ops-fns";
import { formatDay, formatDateTime } from "@/lib/format";
import { COMMIT_TYPE } from "@/lib/labels";

export const Route = createFileRoute("/_authed/admin/commitments")({
  loader: () => listCommitments(),
  pendingComponent: adminPending,
  errorComponent: adminError,
  component: CommitmentsPage,
});

function CommitmentsPage() {
  const recs = Route.useLoaderData();
  return (
    <AdminPage title="רשומות התחייבות">
      {!recs.length && <EmptyState title="אין רשומות" />}
      <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
        {recs.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{r.client} · {COMMIT_TYPE[r.type]}</p>
              <p className="text-small text-muted-foreground">
                {formatDateTime(r.occurred_at)}
                {r.blocked_until && ` · חסום/ה עד ${formatDay(r.blocked_until)}`}
                {r.voided && ` · בוטל: ${r.voided_reason}`}
              </p>
            </div>
            {r.voided ? <Tag>בוטל</Tag> : r.expired ? <Tag>פג תוקף</Tag> : <VoidCommitmentDialog id={r.id} client={r.client} />}
          </li>
        ))}
      </ul>
    </AdminPage>
  );
}