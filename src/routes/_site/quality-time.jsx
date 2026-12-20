import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import EpisodeCard from "@/components/podcast/EpisodeCard";
import TopicSuggestionForm from "@/components/podcast/TopicSuggestionForm";
import { EmptyState } from "@/components/ui-kit/ListStates";
import { listPodcastEpisodes } from "@/lib/public-fns";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/quality-time")({
  loader: () => listPodcastEpisodes(),
  head: () =>
    seo(
      "זמן איכות",
      "פודקאסטים, שיחות מעוררות השראה וכלים מעשיים לחשיבה חיובית והתפתחות אישית מקהילת IFeelYou.",
    ),
  component: QualityTimePage,
});

function QualityTimePage() {
  const episodes = Route.useLoaderData();

  return (
    <div className="mx-auto max-w-6xl px-4 section-y">
      <header className="rounded-[12px] border border-border bg-sand p-6 md:p-10">
        <p className="text-small font-semibold text-primary">קהילת IFeelYou</p>
        <h1 className="mt-2 text-page-title">זמן איכות</h1>
        <p className="prose-width mt-3 text-muted-foreground">
          פודקאסטים, שיחות מעוררות השראה וכלים מעשיים לחשיבה חיובית והתפתחות אישית
        </p>
        <Link to="/community" className="btn-primary mt-6">
          הצטרפו אלינו לקהילת IFeelYou
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
      </header>

      <section aria-labelledby="episodes" className="mt-12">
        <h2 id="episodes" className="text-section-title">
          הפרקים שלנו
        </h2>
        {episodes.length ? (
          <ul className="mt-6 grid gap-5 md:grid-cols-2">
            {episodes.map((e, i) => (
              <li key={e.id}>
                <EpisodeCard episode={e} highlight={i === 0} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-6">
            <EmptyState title="הפרקים יעלו בקרוב" text="בינתיים אפשר להכיר אותנו ולהצטרף לקהילה." />
          </div>
        )}
      </section>

      <section className="mt-12">
        <TopicSuggestionForm />
      </section>
    </div>
  );
}