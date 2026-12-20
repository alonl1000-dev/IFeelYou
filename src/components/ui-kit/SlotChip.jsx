import { cn } from "@/lib/utils";
import { formatTime } from "@/lib/format";

export default function SlotChip({ start, selected, onSelect, label }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-label={label}
      onClick={() => onSelect?.(start)}
      className={cn(
        "inline-flex min-h-[44px] min-w-[72px] items-center justify-center rounded-[10px] border px-3 text-[16px] font-semibold tabular-nums transition-colors duration-150 ease-out",
        selected ? "border-primary bg-primary text-primary-foreground" : "border-input bg-surface text-foreground hover:border-primary hover:bg-primary-soft",
      )}
    >
      {formatTime(start)}
    </button>
  );
}