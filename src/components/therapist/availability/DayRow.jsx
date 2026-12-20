import { Plus, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { inputClass } from "@/components/ui-kit/TextInput";
import { cn } from "@/lib/utils";

export const WEEKDAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"];

// One weekday: available toggle + time ranges (several allowed).
export default function DayRow({ day, ranges, onChange }) {
  const name = WEEKDAYS[day];
  const set = (i, patch) => onChange(ranges.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  return (
    <div className="border-b border-border py-4 last:border-0">
      <div className="flex min-h-[44px] items-center justify-between">
        <label htmlFor={`day-${day}`} className="font-semibold">יום {name}</label>
        <Switch id={`day-${day}`} dir="ltr" checked={ranges.length > 0} aria-label={`זמין ביום ${name}`}
          onCheckedChange={(v) => onChange(v ? [{ start_time: "09:00", end_time: "13:00" }] : [])} />
      </div>
      {ranges.map((r, i) => (
        <div key={i} className="mt-2 flex items-center gap-2">
          <input type="time" step={900} aria-label={`יום ${name}, שעת התחלה ${i + 1}`} className={cn(inputClass, "h-12 w-32")} value={r.start_time} onChange={(e) => set(i, { start_time: e.target.value })} />
          <span aria-hidden="true">–</span>
          <input type="time" step={900} aria-label={`יום ${name}, שעת סיום ${i + 1}`} className={cn(inputClass, "h-12 w-32")} value={r.end_time} onChange={(e) => set(i, { end_time: e.target.value })} />
          <button type="button" aria-label={`מחיקת טווח ${i + 1} ביום ${name}`} onClick={() => onChange(ranges.filter((_, j) => j !== i))}
            className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] hover:bg-primary-soft">
            <Trash2 className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
      ))}
      {ranges.length > 0 && (
        <button type="button" className="btn-link text-[15px]" onClick={() => onChange([...ranges, { start_time: "17:00", end_time: "20:00" }])}>
          <Plus className="h-5 w-5" aria-hidden="true" />עוד טווח שעות
        </button>
      )}
    </div>
  );
}