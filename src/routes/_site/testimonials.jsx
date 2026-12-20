import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import TestimonialCard from "@/components/testimonials/TestimonialCard";
import Tag from "@/components/ui-kit/Tag";
import Button from "@/components/ui-kit/Button";
import { TESTIMONIALS, THERAPIST_NAMES } from "@/lib/testimonials";
import { seo } from "@/lib/seo";

const INITIAL = 10;
const STEP = 12;
const ALL = "הכל";
const FILTERS = [ALL, ...THERAPIST_NAMES];

export const Route = createFileRoute("/_site/testimonials")({
  head: () => seo("מה אומרים עלינו?", "חוויות, תובנות והמלצות אמיתיות ממטופלים שעברו תהליך עם צוות המטפלים שלנו."),
  component: TestimonialsPage,
});

function TestimonialsPage() {
  const [filter, setFilter] = useState(ALL);
  const [visible, setVisible] = useState(INITIAL);

  const filtered = filter === ALL ? TESTIMONIALS : TESTIMONIALS.filter((t) => t.therapist === filter);
  const shown = filter === ALL ? filtered.slice(0, visible) : filtered;
  const hasMore = filter === ALL && visible < filtered.length;

  const pick = (name) => {
    setFilter(name);
    setVisible(INITIAL);
  };

  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-12 md:pt-16">
        <h1 className="text-page-title">מה אומרים עלינו?</h1>
        <p className="prose-width mt-2 text-muted-foreground">
          חוויות, תובנות והמלצות אמיתיות ממטופלים שעברו תהליך עם צוות המטפלים שלנו.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-small font-semibold text-primary">
          <span>מאות שיחות אונליין</span>
          <span aria-hidden="true" className="text-border">|</span>
          <span>ליווי רגשי מותאם אישית</span>
          <span aria-hidden="true" className="text-border">|</span>
          <span>כלים פרקטיים לחיים</span>
        </div>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-8">
        <div className="flex flex-wrap gap-2" role="group" aria-label="סינון לפי מטפל/ת">
          {FILTERS.map((name) => (
            <Tag key={name} pressed={filter === name} onClick={() => pick(name)}>
              {name}
            </Tag>
          ))}
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {shown.map((t) => (
            <TestimonialCard key={t.id} text={t.text} therapist={t.therapist} />
          ))}
        </div>

        {hasMore && (
          <div className="mt-8 flex justify-center">
            <Button variant="secondary" onClick={() => setVisible((v) => v + STEP)}>
              טען עוד המלצות
            </Button>
          </div>
        )}
      </div>

      <section className="mt-12 bg-sand section-y">
        <div className="mx-auto max-w-6xl px-4 text-center">
          <h2 className="text-section-title">רוצים להתחיל תהליך משלכם?</h2>
          <Link to="/start" className="btn-primary mt-6 text-[17px]">
            לתיאום שיחה ראשונה
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  );
}