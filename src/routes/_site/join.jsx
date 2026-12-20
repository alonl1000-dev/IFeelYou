import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2 } from "lucide-react";
import ApplicationForm from "@/components/join/ApplicationForm";
import Card from "@/components/ui-kit/Card";
import Button from "@/components/ui-kit/Button";
import { ListSkeleton } from "@/components/ui-kit/ListStates";
import { useAuth } from "@/lib/AuthContext";
import { getFilters } from "@/lib/public-fns";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/join")({
  loader: () => getFilters(),
  head: () => seo("הצטרפות מטפלים", "מטפלים מוסמכים ב-NLP, CBT, התמקדות, מיינדפולנס ועוד מוזמנים להתנדב ב-IFeelYou."),
  component: JoinPage,
});

function JoinPage() {
  const { methods } = Route.useLoaderData();
  const { user, isLoadingAuth, navigateToLogin } = useAuth();
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-2xl px-4 section-y">
      <h1 className="text-page-title">הצטרפות מטפלים</h1>
      <p className="prose-width mt-2 text-muted-foreground">
        מטפלים מוסמכים מתנדבים אצלנו כמה שעות בשבוע, בפגישות אונליין של 45 דקות. חשוב לדעת: הכניסה לאזור המטפלים נעשית עם חשבון Google, ולכן גם המועמדות נשלחת ממנו.
      </p>
      <Card className="mt-8">
        {sent ? (
          <p role="status" className="flex items-center gap-2 text-card-title text-success">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />קיבלנו. נחזור אליך תוך 7 ימים.
          </p>
        ) : isLoadingAuth ? (
          <ListSkeleton rows={2} />
        ) : user ? (
          <ApplicationForm methods={methods} email={user.email} onDone={() => setSent(true)} />
        ) : (
          <div className="space-y-4">
            <p>כדי לשלוח מועמדות צריך להתחבר עם חשבון Google. זה החשבון שאיתו נכנסים בהמשך לאזור המטפלים.</p>
            <Button onClick={navigateToLogin}>כניסה עם Google</Button>
          </div>
        )}
      </Card>
    </div>
  );
}