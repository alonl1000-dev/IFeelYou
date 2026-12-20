import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Button from "@/components/ui-kit/Button";

// One question per screen: progress, heading (focused on change), answers, back + next.
export default function QuestionStep({ index, total, title, hint, onBack, onNext, canNext, nextLabel, children }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), [index]);
  const pct = Math.round(((index + 1) / total) * 100);
  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center justify-between text-small text-muted-foreground">
        <span>שאלה {index + 1} מתוך {total}</span>
        {index > 0 && (
          <button type="button" onClick={onBack} className="btn-link text-[15px]">
            <ArrowRight className="h-5 w-5" aria-hidden="true" />חזרה
          </button>
        )}
      </div>
      <div role="progressbar" aria-label="התקדמות בשאלון" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-2 h-2 rounded-full bg-muted">
        <div className="h-2 rounded-full bg-primary transition-all duration-200 ease-out" style={{ width: `${pct}%` }} />
      </div>
      <fieldset className="mt-8">
        <legend className="w-full">
          <h1 ref={ref} tabIndex={-1} className="text-page-title outline-none">{title}</h1>
          {hint && <p className="mt-2 text-muted-foreground">{hint}</p>}
        </legend>
        <div className="mt-6 space-y-2">{children}</div>
      </fieldset>
      <Button className="mt-8 w-full" disabled={!canNext} onClick={onNext}>
        {nextLabel}
        <ArrowLeft className="h-5 w-5" aria-hidden="true" />
      </Button>
    </div>
  );
}