import { createFileRoute } from "@tanstack/react-router";
import Card from "@/components/ui-kit/Card";
import PhoneSettings from "@/components/settings/PhoneSettings";
import ReminderSettings from "@/components/settings/ReminderSettings";
import DeleteAccount from "@/components/settings/DeleteAccount";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/settings")({
  head: () => ({ meta: [{ title: "הגדרות | IFeelYou" }] }),
  component: SettingsPage,
});

function SettingsPage() {
  const ctx = Route.useRouteContext();
  const user = useAuth().user ?? ctx.user;
  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8 md:py-12">
      <h1 className="text-page-title">הגדרות</h1>
      <Card className="space-y-2">
        <h2 className="text-card-title">פרטים</h2>
        <p>{user.full_name}</p>
        <p dir="ltr" className="text-right text-muted-foreground">{user.email}</p>
      </Card>
      <Card><PhoneSettings user={user} /></Card>
      <Card><ReminderSettings user={user} /></Card>
      <Card className="space-y-2">
        <h2 className="text-card-title">מחיקת חשבון</h2>
        <p className="text-small text-muted-foreground">מבטל את הפגישות העתידיות ומוחק את המידע שלך מהמערכת.</p>
        <DeleteAccount />
      </Card>
    </div>
  );
}