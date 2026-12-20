import { createFileRoute } from "@tanstack/react-router";
import Card from "@/components/ui-kit/Card";
import ToolShareRow from "@/components/tools/ToolShareRow";
import LifeWheelChart from "@/components/tools/LifeWheelChart";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { getTherapistTools } from "@/lib/tool-fns";
import { formatDateTime } from "@/lib/format";

export const Route = createFileRoute("/_authed/therapist/tools")({
  loader: () => getTherapistTools(),
  pendingComponent: () => <ListSkeleton rows={3} />,
  errorComponent: ({ reset }) => <ErrorState onRetry={reset} />,
  head: () => ({ meta: [{ title: "כלים | IFeelYou" }] }),
  component: ToolsPage,
});

function ToolsPage() {
  const appts = Route.useLoaderData();
  return (
    <div className="space-y-6">
      <h1 className="text-page-title">כלים</h1>
      <p className="text-muted-foreground">גלגל החיים והשוואת ערכים. שולחים קישור למטופל/ת, והתוצאה נשמרת לפגישה ומופיעה כאן.</p>
      {!appts.length && <EmptyState title="אין פגישות מהחודש האחרון או מהשבועות הקרובים" />}
      {appts.map((a) => (
        <Card key={a.id} className="space-y-3">
          <p className="text-card-title">{a.client_name} · <span className="font-normal text-muted-foreground">{formatDateTime(a.start_at)}</span></p>
          <ToolShareRow type="life_wheel" appointmentId={a.id} />
          <ToolShareRow type="values" appointmentId={a.id} />
          {(a.results.life_wheel || a.results.values) && (
            <div className="grid gap-4 border-t border-border pt-3 md:grid-cols-2">
              {a.results.life_wheel && <div><p className="font-semibold">גלגל החיים</p><LifeWheelChart scores={a.results.life_wheel.scores} height={240} /></div>}
              {a.results.values && (
                <div>
                  <p className="font-semibold">5 הערכים החשובים</p>
                  <ol className="mt-2 list-inside list-decimal">{a.results.values.top5.map((v) => <li key={v}>{v}</li>)}</ol>
                </div>
              )}
            </div>
          )}
        </Card>
      ))}
    </div>
  );
}