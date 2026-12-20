import { useEffect } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import MatchTherapist from "@/components/match/MatchTherapist";
import NoMatch from "@/components/match/NoMatch";
import useIntakeFromDraft from "@/components/match/useIntakeFromDraft";
import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { matchTherapists } from "@/lib/booking-fns";

const str = (v) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/_authed/match")({
  validateSearch: (s) => ({ therapist: str(s.therapist), slot: str(s.slot), reschedule: str(s.reschedule) }),
  head: () => ({ meta: [{ title: "מטפלים שמתאימים לך | IFeelYou" }] }),
  component: MatchPage,
});

function MatchPage() {
  const { therapist, slot, reschedule } = Route.useSearch();
  const navigate = useNavigate();
  const draft = useIntakeFromDraft();
  const match = useServerFn(matchTherapists);
  const q = useQuery({
    queryKey: ["match", draft.intakeId, therapist],
    queryFn: () => match({ data: { intake_id: draft.intakeId || undefined, therapist_id: therapist } }),
    enabled: draft.ready,
  });
  const pick = (therapistId, s) =>
    navigate({ to: "/confirm", search: { therapist: therapistId, slot: s, intake: q.data?.intake_id || undefined, reschedule } });

  useEffect(() => {
    if (q.data?.status === "no_intake") navigate({ to: "/start", replace: true });
    if (q.data?.status === "ok" && therapist && slot) pick(therapist, slot);
  }, [q.data]);

  if (draft.error) return <Wrap><ErrorState text="לא הצלחנו לשמור את התשובות." onRetry={draft.retry} /></Wrap>;
  if (q.isError) return <Wrap><ErrorState onRetry={() => q.refetch()} /></Wrap>;
  if (!q.data || q.data.status !== "ok" || (therapist && slot)) return <Wrap><ListSkeleton rows={3} label="מחפשים מטפלים מתאימים" /></Wrap>;
  if (!q.data.therapists.length) return <Wrap><NoMatch intakeId={therapist ? null : q.data.intake_id} /></Wrap>;

  return (
    <Wrap>
      <h1 className="text-page-title">{therapist ? "בחירת מועד" : "מצאנו מטפלים שמתאימים למה שביקשת"}</h1>
      <p className="mt-2 text-muted-foreground">אפשר לבחור מועד, ובמסך הבא לקבוע את הפגישה.</p>
      <ul className="mt-8 grid gap-4 lg:grid-cols-3">
        {q.data.therapists.map((t) => <li key={t.id}><MatchTherapist t={t} onPick={pick} showAll={!!therapist} /></li>)}
      </ul>
    </Wrap>
  );
}

const Wrap = ({ children }) => <div className="mx-auto max-w-6xl px-4 py-8 md:py-12">{children}</div>;