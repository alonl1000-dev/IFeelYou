import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { EmptyState } from "@/components/ui-kit/ListStates";
import AdminPage, { adminError, adminPending } from "@/components/admin/AdminPage";
import AppointmentFilters from "@/components/admin/AppointmentFilters";
import AdminAppointmentRow from "@/components/admin/AdminAppointmentRow";
import { listAppointmentsAdmin } from "@/lib/admin-ops-fns";

const str = (v) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/_authed/admin/appointments")({
  validateSearch: (s) => ({ status: str(s.status), therapist_id: str(s.therapist_id), from: str(s.from), to: str(s.to) }),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => listAppointmentsAdmin({ data: Object.fromEntries(Object.entries(deps).filter(([, v]) => v)) }),
  pendingComponent: adminPending,
  errorComponent: adminError,
  component: AppointmentsPage,
});

function AppointmentsPage() {
  const { appointments, therapists } = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  return (
    <AdminPage title="פגישות">
      <AppointmentFilters value={search} therapists={therapists} onChange={(s) => navigate({ search: s })} />
      {!appointments.length && <EmptyState title="אין פגישות שמתאימות לסינון" />}
      <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
        {appointments.map((a) => <li key={a.id}><AdminAppointmentRow a={a} /></li>)}
      </ul>
    </AdminPage>
  );
}