import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const LABELS = ["", "לא עזר", "עזר מעט", "עזר", "עזר מאוד", "מצוין"];

export default function StarRating({ value, onChange }) {
  return (
    <fieldset>
      <legend className="font-semibold">איך הייתה הפגישה?</legend>
      <div className="mt-3 flex gap-1" dir="ltr">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer rounded-[10px] p-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-[3px] has-[:focus-visible]:outline-primary">
            <input type="radio" name="rating" value={n} checked={value === n} onChange={() => onChange(n)} className="sr-only" aria-label={`${n} מתוך 5 – ${LABELS[n]}`} />
            <Star aria-hidden="true" className={cn("h-11 w-11 md:h-12 md:w-12", n <= value ? "fill-primary text-primary" : "text-input")} />
          </label>
        ))}
      </div>
      {value > 0 && <p className="mt-1 text-small text-muted-foreground" aria-live="polite">{LABELS[value]}</p>}
    </fieldset>
  );
}