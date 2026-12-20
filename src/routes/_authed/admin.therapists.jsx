import { createFileRoute } from "@tanstack/react-router";
import { EmptyState } from "@/components/ui-kit/ListStates";
import AdminPage, { adminError, adminPending } from "@/components/admin/AdminPage";
import TherapistRow from "@/components/admin/TherapistRow";
import AddTherapistDialog from "@/components/admin/AddTherapistDialog";
import { listTherapistsAdmin } from "@/lib/admin-therapist-fns";

export const Route = createFileRoute("/_authed/admin/therapists")({
  loader: () => listTherapistsAdmin(),
  pendingComponent: adminPending,
  errorComponent: adminError,
  component: TherapistsPage,
});

function TherapistsPage() {
  const list = Route.useLoaderData();
  return (
    <AdminPage title="מטפלים" actions={<AddTherapistDialog />}>
      {!list.length && <EmptyState title="עדיין אין מטפלים" />}
      <ul className="space-y-3">{list.map((t) => <li key={t.id}><TherapistRow t={t} /></li>)}</ul>
    </AdminPage>
  );
}