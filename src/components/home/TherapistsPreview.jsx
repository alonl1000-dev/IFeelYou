import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import PublicTherapistCard from "@/components/public/PublicTherapistCard";
import { EmptyState } from "@/components/ui-kit/ListStates";

export default function TherapistsPreview({ therapists }) {
  return (
    <section aria-labelledby="therapists-title" className="section-y">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <h2 id="therapists-title" className="text-section-title">המטפלים</h2>
          <Link to="/therapists" className="btn-link">
            לכל המטפלים
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>
        {therapists.length ? (
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {therapists.map((t) => <li key={t.id} className="flex"><div className="w-full"><PublicTherapistCard t={t} /></div></li>)}
          </ul>
        ) : (
          <div className="mt-8">
            <EmptyState title="המטפלים שלנו יופיעו כאן בקרוב" text="השאלון הקצר יעזור לנו למצוא לך מטפל ומועד." action={<Link to="/start" className="btn-secondary">לשאלון</Link>} />
          </div>
        )}
      </div>
    </section>
  );
}