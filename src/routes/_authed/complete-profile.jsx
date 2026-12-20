import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import CompleteProfileForm from "@/components/profile/CompleteProfileForm";
import { useAuth } from "@/lib/AuthContext";
import { needsTermsReaccept, settingsQuery } from "@/lib/profile";
import { safeReturnTo } from "@/lib/authReturnTo";

export const Route = createFileRoute("/_authed/complete-profile")({
  validateSearch: (s) => ({ returnTo: typeof s.returnTo === "string" ? s.returnTo : undefined }),
  head: () => ({ meta: [{ title: "השלמת פרטים | IFeelYou" }] }),
  component: CompleteProfilePage,
});

function CompleteProfilePage() {
  const { user } = Route.useRouteContext();
  const { refresh } = useAuth();
  const { data: settings } = useQuery(settingsQuery);
  const reaccept = settings && needsTermsReaccept(user, settings);

  async function done() {
    await refresh();
    window.location.href = safeReturnTo();
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-10 md:py-16">
      <h1 className="text-page-title">{reaccept ? "עדכנו את התנאים" : "השלמת פרטים"}</h1>
      <p className="prose-width mt-2 text-muted-foreground">
        {reaccept
          ? "תנאי השימוש התעדכנו. כדי להמשיך, אפשר לעבור עליהם ולאשר מחדש."
          : "עוד רגע מתחילים. הפרטים האלה עוזרים לנו לתאם את הפגישה ולשלוח תזכורות."}
      </p>
      <div className="mt-8 rounded-[12px] border border-border bg-surface p-5 md:p-8">
        <CompleteProfileForm user={user} onDone={done} />
      </div>
    </div>
  );
}