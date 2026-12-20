import { createFileRoute } from "@tanstack/react-router";
import Card from "@/components/ui-kit/Card";
import Tag from "@/components/ui-kit/Tag";
import { EmptyState } from "@/components/ui-kit/ListStates";
import AdminPage, { adminError, adminPending } from "@/components/admin/AdminPage";
import SafetyCaseDialog from "@/components/admin/SafetyCaseDialog";
import { listSafetyCases } from "@/lib/admin-safety-fns";
import { formatDateTime } from "@/lib/format";
import { SAFETY_SOURCE, SAFETY_STATUS } from "@/lib/labels";

export const Route = createFileRoute("/_authed/admin/safety")({
  loader: () => listSafetyCases(),
  pendingComponent: adminPending,
  errorComponent: adminError,
  component: SafetyPage,
});

function SafetyPage() {
  const { cases, admins } = Route.useLoaderData();
  return (
    <AdminPage title="פניות רגישות">
      {!cases.length && <EmptyState title="אין פניות רגישות" />}
      <ul className="space-y-3">
        {cases.map((c) => (
          <li key={c.id}>
            <Card className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-card-title">{c.client_name}</p>
                <p className="text-small text-muted-foreground">{formatDateTime(c.created_date)} · {SAFETY_SOURCE[c.source]}{c.handler_name && ` · מטפל/ת בפנייה: ${c.handler_name}`}</p>
              </div>
              <div className="flex items-center gap-3">
                <Tag className={c.status === "open" ? "bg-warning text-primary-foreground" : ""}>{SAFETY_STATUS[c.status]}</Tag>
                <SafetyCaseDialog c={c} admins={admins} />
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </AdminPage>
  );
}