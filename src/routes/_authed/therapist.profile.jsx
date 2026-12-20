import { createFileRoute, useRouter } from "@tanstack/react-router";
import { Star } from "lucide-react";
import Card from "@/components/ui-kit/Card";
import TherapistProfileForm from "@/components/therapist/profile/TherapistProfileForm";
import MethodRequests from "@/components/therapist/profile/MethodRequests";
import PauseToggle from "@/components/therapist/profile/PauseToggle";
import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { getTherapistProfilePage } from "@/lib/therapist-fns";

export const Route = createFileRoute("/_authed/therapist/profile")({
  loader: () => getTherapistProfilePage(),
  pendingComponent: () => <ListSkeleton rows={3} />,
  errorComponent: ({ reset }) => <ErrorState onRetry={reset} />,
  head: () => ({ meta: [{ title: "הפרופיל שלי | IFeelYou" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const d = Route.useLoaderData();
  const router = useRouter();
  return (
    <div className="space-y-6">
      <h1 className="text-page-title">הפרופיל שלי</h1>
      <Card className="flex items-center gap-3">
        <Star className="h-6 w-6 fill-primary text-primary" aria-hidden="true" />
        {d.feedback.count ? (
          <p><span className="text-card-title">{d.feedback.avg.toFixed(1)}</span> ממוצע משוב, מתוך {d.feedback.count} משובים</p>
        ) : <p className="text-muted-foreground">עדיין אין משובים.</p>}
      </Card>
      <Card><TherapistProfileForm profile={d.profile} topics={d.topics} onSaved={() => router.invalidate()} /></Card>
      <Card><MethodRequests myMethods={d.myMethods} methods={d.methods} /></Card>
      <Card><PauseToggle paused={d.profile.is_paused} /></Card>
    </div>
  );
}