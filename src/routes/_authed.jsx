import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import { AuthGateError, requireSignedIn } from "@/components/auth/AuthGate";
import Layout from "@/components/layout/Layout";
import { isProfileComplete, settingsQuery } from "@/lib/profile";

export const Route = createFileRoute("/_authed")({
  ssr: false,
  beforeLoad: async (ctx) => {
    const { user } = await requireSignedIn(ctx);
    if (ctx.location.pathname !== "/complete-profile") {
      const settings = await ctx.context.queryClient.ensureQueryData(settingsQuery);
      if (!isProfileComplete(user, settings)) {
        throw redirect({ to: "/complete-profile", search: { returnTo: ctx.location.href } });
      }
    }
    return { user };
  },
  errorComponent: AuthGateError,
  component: () => (
    <Layout>
      <Outlet />
    </Layout>
  ),
});