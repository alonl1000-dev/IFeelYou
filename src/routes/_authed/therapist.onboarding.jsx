import { useState } from "react";
import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { Check } from "lucide-react";
import Card from "@/components/ui-kit/Card";
import AgreementsStep from "@/components/therapist/onboarding/AgreementsStep";
import TherapistProfileForm from "@/components/therapist/profile/TherapistProfileForm";
import WeeklyEditor from "@/components/therapist/availability/WeeklyEditor";
import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { getTherapistProfilePage } from "@/lib/therapist-fns";
import { cn } from "@/lib/utils";

const STEPS = [["agreements", "קוד אתי וסודיות"], ["profile", "פרופיל"], ["availability", "זמינות"]];

export const Route = createFileRoute("/_authed/therapist/onboarding")({
  loader: () => getTherapistProfilePage(),
  pendingComponent: () => <ListSkeleton rows={3} />,
  errorComponent: ({ reset }) => <ErrorState onRetry={reset} />,
  head: () => ({ meta: [{ title: "ברוכים הבאים | IFeelYou" }] }),
  component: Onboarding,
});

function Onboarding() {
  const d = Route.useLoaderData();
  const { therapist } = Route.useRouteContext();
  const router = useRouter();
  const navigate = useNavigate();
  const firstOpen = Math.max(0, STEPS.findIndex(([k]) => !therapist.steps[k]));
  const [i, setI] = useState(firstOpen);
  const next = async () => {
    await router.invalidate();
    if (i < STEPS.length - 1) setI(i + 1);
    else navigate({ to: "/therapist" });
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h1 className="text-page-title">ברוכים הבאים לצוות</h1>
      <ol className="grid grid-cols-3 gap-2" aria-label="שלבי ההצטרפות">
        {STEPS.map(([k, label], j) => (
          <li key={k} aria-current={j === i ? "step" : undefined} className={cn("rounded-[10px] border p-2 text-center text-small", j === i ? "border-primary bg-primary-soft font-semibold" : "border-border bg-surface")}>
            {therapist.steps[k] && <Check className="mx-auto h-4 w-4 text-success" aria-label="הושלם" />}
            {j + 1}. {label}
          </li>
        ))}
      </ol>
      <Card>
        {i === 0 && <AgreementsStep onDone={next} />}
        {i === 1 && <TherapistProfileForm profile={d.profile} topics={d.topics} onSaved={next} saveLabel="לשמור ולהמשיך" />}
        {i === 2 && <WeeklyEditor rules={[]} onSaved={next} saveLabel="לשמור ולסיים" />}
      </Card>
      {i > 0 && <button type="button" className="btn-link" onClick={() => setI(i - 1)}>חזרה לשלב הקודם</button>}
    </div>
  );
}