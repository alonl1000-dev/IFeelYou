import { createFileRoute } from "@tanstack/react-router";
import ClientToolPage from "@/components/tools/ClientToolPage";
import { ErrorState } from "@/components/ui-kit/ListStates";
import { getToolContext } from "@/lib/tool-fns";

export const Route = createFileRoute("/_authed/tools/values/$appointmentId")({
  loader: ({ params }) => getToolContext({ data: { appointment_id: params.appointmentId, tool_type: "values" } }),
  errorComponent: ({ error }) => <div className="mx-auto max-w-xl p-6"><ErrorState text={error.message} /></div>,
  head: () => ({ meta: [{ title: "השוואת ערכים | IFeelYou" }, { name: "robots", content: "noindex" }] }),
  component: ValuesToolPage,
});

function ValuesToolPage() {
  const { appointmentId } = Route.useParams();
  return <ClientToolPage type="values" appointmentId={appointmentId} ctx={Route.useLoaderData()} />;
}