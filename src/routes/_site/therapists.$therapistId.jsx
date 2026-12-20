import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import ProfileHeader from "@/components/therapists/ProfileHeader";
import Card from "@/components/ui-kit/Card";
import { formatDateTime } from "@/lib/format";
import { getPublicTherapist } from "@/lib/public-fns";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/therapists/$therapistId")({
  loader: async ({ params }) => {
    const t = await getPublicTherapist({ data: { id: params.therapistId } });
    if (!t) throw notFound();
    return t;
  },
  head: ({ loaderData }) =>
    seo(loaderData?.display_name ?? "מטפל/ת", `פגישת תמיכה רגשית חינמית עם ${loaderData?.display_name ?? "מטפל/ת מתנדב/ת"} ב-IFeelYou.`),
  component: TherapistProfilePage,
});

function TherapistProfilePage() {
  const t = Route.useLoaderData();
  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 section-y">
      <ProfileHeader t={t} />
      <div className="grid gap-6 md:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          {t.bio && <p className="prose-width whitespace-pre-line">{t.bio}</p>}
          {t.topics.length > 0 && (
            <div><h2 className="text-card-title">נושאים</h2><p className="mt-1 text-muted-foreground">{t.topics.join(" · ")}</p></div>
          )}
          {t.languages.length > 0 && (
            <div><h2 className="text-card-title">שפות</h2><p className="mt-1 text-muted-foreground">{t.languages.join(" · ")}</p></div>
          )}
        </div>
        <Card className="h-fit space-y-4">
          <h2 className="text-card-title">המועדים הפנויים הקרובים</h2>
          {t.slots.length ? (
            <ul className="space-y-2">{t.slots.map((s) => <li key={s} className="font-semibold">{formatDateTime(s)}</li>)}</ul>
          ) : (
            <p className="text-muted-foreground">אין כרגע מועדים פנויים. השאלון יעזור למצוא מטפל אחר או להצטרף לתור.</p>
          )}
          <Link to="/start" search={{ therapist: t.id }} className="btn-primary w-full">לקבוע פגישה</Link>
        </Card>
      </div>
    </div>
  );
}