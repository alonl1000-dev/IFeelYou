import { Outlet, createFileRoute, redirect } from "@tanstack/react-router";
import AdminNav from "@/components/admin/AdminNav";
import { appRole } from "@/lib/profile";

export const Route = createFileRoute("/_authed/admin")({
  beforeLoad: ({ context }) => {
    if (appRole(context.user) !== "admin") throw redirect({ to: "/" });
  },
  head: () => ({ meta: [{ title: "ניהול | IFeelYou" }, { name: "robots", content: "noindex" }] }),
  component: AdminLayout,
});

function AdminLayout() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row lg:py-10">
      <AdminNav />
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}