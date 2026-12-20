import { createFileRoute } from "@tanstack/react-router";
import Questionnaire from "@/components/start/Questionnaire";
import { getFilters } from "@/lib/public-fns";
import { seo } from "@/lib/seo";

const str = (v) => (typeof v === "string" && v ? v : undefined);

export const Route = createFileRoute("/_site/start")({
  validateSearch: (s) => ({ therapist: str(s.therapist), slot: str(s.slot) }),
  loader: () => getFilters(),
  head: () => seo("שאלון היכרות", "2 שאלות קצרות כדי למצוא מטפל ומועד שמתאימים לך. פחות מדקה."),
  component: StartPage,
});

function StartPage() {
  const { topics, methods } = Route.useLoaderData();
  const { therapist, slot } = Route.useSearch();
  return (
    <div className="px-4 py-8 md:py-12">
      <Questionnaire topics={topics} methods={methods} therapist={therapist} slot={slot} />
    </div>
  );
}