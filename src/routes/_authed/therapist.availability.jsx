import { createFileRoute, useRouter } from "@tanstack/react-router";
import Card from "@/components/ui-kit/Card";
import WeeklyEditor from "@/components/therapist/availability/WeeklyEditor";
import ExceptionsCalendar from "@/components/therapist/availability/ExceptionsCalendar";
import SlotPreview from "@/components/therapist/availability/SlotPreview";
import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { getAvailability } from "@/lib/availability-fns";

export const Route = createFileRoute("/_authed/therapist/availability")({
  loader: () => getAvailability(),
  pendingComponent: () => <ListSkeleton rows={3} />,
  errorComponent: ({ reset }) => <ErrorState onRetry={reset} />,
  head: () => ({ meta: [{ title: "זמינות | IFeelYou" }] }),
  component: AvailabilityPage,
});

function AvailabilityPage() {
  const data = Route.useLoaderData();
  const router = useRouter();
  const refresh = () => router.invalidate();
  return (
    <div className="space-y-6">
      <h1 className="text-page-title">זמינות</h1>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card><WeeklyEditor rules={data.rules} onSaved={refresh} /></Card>
        <Card><SlotPreview slots={data.preview} /></Card>
      </div>
      <Card><ExceptionsCalendar exceptions={data.exceptions} onChanged={refresh} /></Card>
    </div>
  );
}