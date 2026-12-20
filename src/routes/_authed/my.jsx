import { Link, createFileRoute } from "@tanstack/react-router";
import NextAppointmentCard from "@/components/my/NextAppointmentCard";
import PastAppointments from "@/components/my/PastAppointments";
import CommitmentStatus from "@/components/my/CommitmentStatus";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { getMyAppointments } from "@/lib/client-fns";

export const Route = createFileRoute("/_authed/my")({
  loader: () => getMyAppointments(),
  pendingComponent: () => <Wrap><ListSkeleton rows={3} /></Wrap>,
  errorComponent: ({ reset }) => <Wrap><ErrorState onRetry={reset} /></Wrap>,
  head: () => ({ meta: [{ title: "הפגישות שלי | IFeelYou" }] }),
  component: MyPage,
});

function MyPage() {
  const { upcoming, past, commitment, cancel_window_hours } = Route.useLoaderData();
  const [next] = upcoming;
  return (
    <Wrap>
      <h1 className="text-page-title">הפגישות שלי</h1>
      <Link to="/settings" className="btn-link -mt-4">הגדרות והתראות</Link>
      <CommitmentStatus commitment={commitment} />
      {next ? (
        <NextAppointmentCard a={next} windowHours={cancel_window_hours} />
      ) : (
        <EmptyState
          title="אין כרגע פגישה קרובה"
          text={commitment.blocked_until ? undefined : "אפשר לקבוע פגישה בכמה דקות."}
          action={!commitment.blocked_until && <Link to="/start" className="btn-primary">אני רוצה לדבר עם מישהו</Link>}
        />
      )}
      <PastAppointments items={past} />
    </Wrap>
  );
}

const Wrap = ({ children }) => <div className="mx-auto max-w-2xl space-y-8 px-4 py-8 md:py-12">{children}</div>;