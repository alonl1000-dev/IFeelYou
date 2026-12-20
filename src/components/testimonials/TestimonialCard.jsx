import { Quote } from "lucide-react";

// One review card: quote icon, the review text, and the therapist's name when mentioned.
export default function TestimonialCard({ text, therapist }) {
  return (
    <figure className="flex flex-col rounded-[12px] border border-border bg-surface p-6 shadow-sm">
      <Quote className="h-6 w-6 shrink-0 text-sage" aria-hidden="true" />
      <blockquote className="mt-3 flex-1 leading-relaxed text-foreground">{text}</blockquote>
      {therapist && (
        <figcaption className="mt-4 border-t border-border pt-3 text-small font-semibold text-primary">
          {therapist}
        </figcaption>
      )}
    </figure>
  );
}