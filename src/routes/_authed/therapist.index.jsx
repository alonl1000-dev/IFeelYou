import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import TherapistAppointmentCard from "@/components/therapist/TherapistAppointmentCard";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { getTherapistDashboard } from "@/lib/therapist-schedule-fns";
import { dayKey } from "@/lib/format";

export const Route = createFileRoute("/_authed/therapist/")({
  loader: () => getTherapistDashboard(),
  pendingComponent: () => <ListSkeleton rows={3} />,
  errorComponent: ({ reset }) => <ErrorState onRetry={reset} />,
  head: () => ({ meta: [{ title: "לוח יומי | IFeelYou" }] }),
  component: Dashboard,
});

function Dashboard() {
  const appts = Route.useLoaderData();
  const [marked, setMarked] = useState({}); // optimistic: id → status
  const today = dayKey(new Date());
  const list = appts.map((a) => (marked[a.id] ? { ...a, status: marked[a.id], can_mark: false } : a));
  const toMark = list.filter((a) => a.can_mark || a.status === "pending_mark" || marked[a.id]);
  const rest = list.filter((a) => !toMark.includes(a));
  const todays = rest.filter((a) => dayKey(a.start_at) === today);
  const week = rest.filter((a) => dayKey(a.start_at) !== today);

  const section = (title, items, empty) => (
    <section className="space-y-3" aria-label={title}>
      <h2 className="text-section-title">{title}</h2>
      {items.length ? items.map((a) => (
        <TherapistAppointmentCard key={a.id} a={a} onMarked={(id, s) => setMarked((m) => ({ ...m, [id]: s }))} onUnmark={(id) => setMarked(({ [id]: _, ...m }) => m)} />
      )) : empty && <EmptyState title={empty} />}
    </section>
  );

  return (
    <div className="space-y-8">
      <h1 className="text-page-title">הלוח שלי</h1>
      {toMark.length > 0 && section("לסמן אם הפגישה התקיימה", toMark)}
      {section("היום", todays, "אין פגישות היום")}
      {section("בהמשך השבוע", week, "אין עוד פגישות השבוע")}
    </div>
  );
}