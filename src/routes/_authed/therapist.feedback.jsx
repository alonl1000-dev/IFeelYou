import { createFileRoute } from "@tanstack/react-router";
import Card from "@/components/ui-kit/Card";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { getMyFeedback } from "@/lib/therapist-fns";
import { SATISFACTION, satisfactionLabel } from "@/lib/satisfaction";
import { formatDay } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/therapist/feedback")({
  loader: () => getMyFeedback(),
  pendingComponent: () => <ListSkeleton rows={3} />,
  errorComponent: ({ reset }) => <ErrorState onRetry={reset} />,
  head: () => ({ meta: [{ title: "המשובים שלי | IFeelYou" }] }),
  component: MyFeedback,
});

const TONE = {
  very_satisfied: "border-success text-success",
  satisfied: "border-primary text-primary",
  unsatisfied: "border-destructive text-destructive",
};

function MyFeedback() {
  const { rows, counts, total } = Route.useLoaderData();

  return (
    <div className="space-y-6">
      <h1 className="text-page-title">המשובים שלי</h1>
      {total === 0 ? (
        <EmptyState title="עוד אין משובים" text="אחרי כל פגישה המטופל/ת ממלא/ת משוב קצר, והוא יופיע כאן." />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {SATISFACTION.map((o) => (
              <Card key={o.value} className="text-center">
                <p className="text-[28px] font-semibold">{counts[o.value] ?? 0}</p>
                <p className="text-small text-muted-foreground">{o.label}</p>
              </Card>
            ))}
          </div>
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.id}>
                <Card className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold">{r.client}</p>
                    <p className="text-small text-muted-foreground">{formatDay(r.start_at)}</p>
                  </div>
                  <span
                    className={cn(
                      "whitespace-nowrap rounded-full border px-3 py-1 text-small font-semibold",
                      TONE[r.satisfaction] ?? "border-input text-muted-foreground",
                    )}
                  >
                    {satisfactionLabel(r.satisfaction) ?? "—"}
                  </span>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}