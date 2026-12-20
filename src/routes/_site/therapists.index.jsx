import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import TherapistFilters from "@/components/therapists/TherapistFilters";
import PublicTherapistCard from "@/components/public/PublicTherapistCard";
import { EmptyState } from "@/components/ui-kit/ListStates";
import { getFilters, listPublicTherapists } from "@/lib/public-fns";
import { seo } from "@/lib/seo";

const str = (v) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/_site/therapists/")({
  validateSearch: (s) => ({ topic: str(s.topic), method: str(s.method) }),
  loaderDeps: ({ search }) => ({ topic: search.topic, method: search.method }),
  loader: async ({ deps }) => {
    const [filters, therapists] = await Promise.all([getFilters(), listPublicTherapists({ data: deps })]);
    return { filters, therapists };
  },
  head: () => seo("המטפלים", "המטפלים המתנדבים של IFeelYou: NLP, CBT, התמקדות, מיינדפולנס ועוד. אפשר לסנן לפי נושא ושיטה."),
  component: TherapistsPage,
});

function TherapistsPage() {
  const { filters, therapists } = Route.useLoaderData();
  const { topic, method } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });

  return (
    <div className="mx-auto max-w-6xl px-4 section-y">
      <h1 className="text-page-title">המטפלים</h1>
      <p className="prose-width mt-2 text-muted-foreground">כל המטפלים מתנדבים ומוסמכים בשיטה שלהם. אפשר לסנן לפי נושא ושיטה.</p>
      <div className="mt-8">
        <TherapistFilters {...filters} topic={topic} method={method} onChange={(s) => navigate({ search: s, replace: true, resetScroll: false })} />
      </div>
      <p className="sr-only" aria-live="polite">נמצאו {therapists.length} מטפלים</p>
      {therapists.length ? (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {therapists.map((t) => <li key={t.id}><PublicTherapistCard t={t} /></li>)}
        </ul>
      ) : (
        <div className="mt-8">
          <EmptyState
            title="לא מצאנו מטפל שמתאים לסינון"
            text="השאלון יעזור לנו למצוא לך מישהו."
            action={<Link to="/start" className="btn-primary">לשאלון הקצר</Link>}
          />
        </div>
      )}
    </div>
  );
}