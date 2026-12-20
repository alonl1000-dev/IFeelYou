import { createFileRoute } from "@tanstack/react-router";
import ClientToolPage from "@/components/tools/ClientToolPage";
import { ErrorState } from "@/components/ui-kit/ListStates";
import { getToolContext } from "@/lib/tool-fns";

export const Route = createFileRoute("/_authed/tools/life-wheel/$appointmentId")({
  loader: ({ params }) => getToolContext({ data: { appointment_id: params.appointmentId, tool_type: "life_wheel" } }),
  errorComponent: ({ error }) => <div className="mx-auto max-w-xl p-6"><ErrorState text={error.message} /></div>,
  head: () => ({ meta: [{ title: "גלגל החיים | IFeelYou" }, { name: "robots", content: "noindex" }] }),
  component: LifeWheelToolPage,
});

function LifeWheelToolPage() {
  const { appointmentId } = Route.useParams();
  return <ClientToolPage type="life_wheel" appointmentId={appointmentId} ctx={Route.useLoaderData()} />;
}