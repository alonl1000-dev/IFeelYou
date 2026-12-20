import { useState } from "react";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import ConfirmSummary from "@/components/confirm/ConfirmSummary";
import BookingSuccess from "@/components/confirm/BookingSuccess";
import Card from "@/components/ui-kit/Card";
import Button from "@/components/ui-kit/Button";
import { bookAppointment } from "@/lib/booking-fns";
import { getPublicTherapist } from "@/lib/public-fns";
import { g } from "@/lib/gender";

const str = (v) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/_authed/confirm")({
  validateSearch: (s) => ({ therapist: str(s.therapist), slot: str(s.slot), intake: str(s.intake), reschedule: str(s.reschedule) }),
  loaderDeps: ({ search }) => ({ therapist: search.therapist }),
  loader: async ({ deps }) => {
    const t = deps.therapist ? await getPublicTherapist({ data: { id: deps.therapist } }) : null;
    if (!t) throw notFound();
    return t;
  },
  head: () => ({ meta: [{ title: "אישור הפגישה | IFeelYou" }] }),
  component: ConfirmPage,
});

function ConfirmPage() {
  const t = Route.useLoaderData();
  const { slot, intake, reschedule } = Route.useSearch();
  const { user } = Route.useRouteContext();
  const book = useServerFn(bookAppointment);
  const [result, setResult] = useState(null);
  const m = useMutation({
    mutationFn: () => book({ data: { therapist_id: t.id, start_at: slot, intake_id: intake, reschedule_of: reschedule } }),
    onSuccess: setResult,
  });

  if (result?.ok) return <Wrap><BookingSuccess appointment={result.appointment} /></Wrap>;
  const canCome = g(user.gender, { m: "תוכל", f: "תוכלי", n: "תוכל/י" });

  return (
    <Wrap>
      <h1 className="text-page-title">{reschedule ? "שינוי מועד הפגישה" : "רגע לפני שקובעים"}</h1>
      <Card className="mt-6 space-y-6">
        <ConfirmSummary name={t.display_name} slot={slot} />
        <p className="rounded-[10px] bg-primary-soft p-4">
          המטפל מתנדב ושומר לך את הזמן הזה. אם לא {canCome} להגיע, אפשר לבטל עד 12 שעות לפני.
        </p>
        {result && !result.ok && (
          <div role="alert" className="space-y-2">
            <p className="font-semibold text-destructive">{result.message}</p>
            {["slot_taken", "calendar"].includes(result.reason) && (
              <Link to="/match" search={{ therapist: t.id, reschedule }} className="btn-link">למועדים המעודכנים</Link>
            )}
            {result.reason === "phone" && <Link to="/settings" className="btn-link">להגדרות</Link>}
            {result.reason === "has_future" && <Link to="/my" className="btn-link">לפגישות שלי</Link>}
          </div>
        )}
        {m.error && <p role="alert" className="font-semibold text-destructive">משהו השתבש. אפשר לנסות שוב.</p>}
        <Button className="w-full" loading={m.isPending} onClick={() => m.mutate()}>
          {reschedule ? "לשנות למועד הזה" : "לקבוע את הפגישה"}
        </Button>
      </Card>
    </Wrap>
  );
}

const Wrap = ({ children }) => <div className="mx-auto max-w-xl px-4 py-8 md:py-12">{children}</div>;