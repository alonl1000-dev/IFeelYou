import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import ChoiceCard from "@/components/ui-kit/ChoiceCard";
import Card from "@/components/ui-kit/Card";
import Button from "@/components/ui-kit/Button";
import { SATISFACTION } from "@/lib/satisfaction";
import { getFeedbackContext, submitFeedback } from "@/lib/client-fns";

export const Route = createFileRoute("/_authed/feedback/$appointmentId")({
  loader: ({ params }) => getFeedbackContext({ data: { id: params.appointmentId } }),
  head: () => ({ meta: [{ title: "משוב על הפגישה | IFeelYou" }] }),
  component: FeedbackPage,
});

function FeedbackPage() {
  const ctx = Route.useLoaderData();
  const { appointmentId } = Route.useParams();
  const [choice, setChoice] = useState("");
  const send = useServerFn(submitFeedback);
  const m = useMutation({ mutationFn: () => send({ data: { id: appointmentId, satisfaction: choice } }) });

  const done = ctx.already || m.isSuccess;

  return (
    <div className="mx-auto max-w-xl px-4 py-8 md:py-12">
      <h1 className="text-page-title">איך היה עם {ctx.therapist_name}?</h1>
      <Card className="mt-6 space-y-6">
        {done ? (
          <p role="status" className="flex items-center gap-2 font-semibold text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            תודה על המשוב!
          </p>
        ) : (
          <>
            <fieldset>
              <legend className="font-semibold">שביעות רצון מהטיפול</legend>
              <div className="mt-3 space-y-2">
                {SATISFACTION.map((o) => (
                  <ChoiceCard
                    key={o.value}
                    name="satisfaction"
                    value={o.value}
                    checked={choice === o.value}
                    onChange={() => setChoice(o.value)}
                  >
                    {o.label}
                  </ChoiceCard>
                ))}
              </div>
            </fieldset>
            {m.error && (
              <p role="alert" className="font-semibold text-destructive">
                {m.error.message || "השליחה לא הצליחה. אפשר לנסות שוב."}
              </p>
            )}
            <Button className="w-full" disabled={!choice} loading={m.isPending} onClick={() => m.mutate()}>
              לשלוח את המשוב
            </Button>
          </>
        )}
      </Card>
    </div>
  );
}