import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import Tag from "@/components/ui-kit/Tag";
import { EmptyState } from "@/components/ui-kit/ListStates";
import AdminPage, { adminError, adminPending } from "@/components/admin/AdminPage";
import ApplicationCard from "@/components/admin/ApplicationCard";
import { listApplications } from "@/lib/admin-therapist-fns";
import { APP_STATUS } from "@/lib/labels";

export const Route = createFileRoute("/_authed/admin/applications")({
  loader: () => listApplications(),
  pendingComponent: adminPending,
  errorComponent: adminError,
  component: ApplicationsPage,
});

function ApplicationsPage() {
  const apps = Route.useLoaderData();
  const [status, setStatus] = useState("new");
  const shown = apps.filter((a) => a.status === status);
  return (
    <AdminPage title="מועמדויות">
      <div className="flex flex-wrap gap-2" role="group" aria-label="סינון לפי סטטוס">
        {Object.entries(APP_STATUS).map(([v, l]) => <Tag key={v} pressed={status === v} onClick={() => setStatus(v)}>{l} ({apps.filter((a) => a.status === v).length})</Tag>)}
      </div>
      {!shown.length && <EmptyState title="אין מועמדויות בסטטוס הזה" />}
      <ul className="space-y-3">{shown.map((a) => <li key={a.id}><ApplicationCard a={a} /></li>)}</ul>
    </AdminPage>
  );
}