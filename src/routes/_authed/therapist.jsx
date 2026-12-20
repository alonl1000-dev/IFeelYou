import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import TherapistNav from "@/components/therapist/TherapistNav";
import { appRole } from "@/lib/profile";
import { getTherapistHome } from "@/lib/therapist-fns";

export const Route = createFileRoute("/_authed/therapist")({
  beforeLoad: async ({ context, location }) => {
    if (!["therapist", "admin"].includes(appRole(context.user))) throw redirect({ to: "/" });
    const home = await getTherapistHome();
    if (!home.done && location.pathname !== "/therapist/onboarding") throw redirect({ to: "/therapist/onboarding" });
    return { therapist: home };
  },
  head: () => ({ meta: [{ title: "אזור המטפל | IFeelYou" }, { name: "robots", content: "noindex" }] }),
  component: TherapistLayout,
});

function TherapistLayout() {
  const { therapist } = Route.useRouteContext();
  return (
    <div className="mx-auto max-w-5xl px-4 py-6 md:py-10">
      {therapist.done && <TherapistNav profile={therapist.profile} />}
      <Outlet />
    </div>
  );
}