import SlotChip from "@/components/ui-kit/SlotChip";
import { dayKey, formatDay, formatTime } from "@/lib/format";

// Slots (ISO start times) grouped under a heading per day.
export default function SlotGroups({ slots, selected, onSelect }) {
  const groups = [];
  for (const s of slots) {
    const k = dayKey(s);
    const g = groups.find((x) => x.key === k);
    g ? g.items.push(s) : groups.push({ key: k, items: [s] });
  }
  return (
    <div className="space-y-4">
      {groups.map((g) => (
        <div key={g.key} role="group" aria-label={formatDay(g.items[0])}>
          <p className="mb-2 text-small font-semibold text-muted-foreground">{formatDay(g.items[0])}</p>
          <div className="flex flex-wrap gap-2">
            {g.items.map((s) => (
              <SlotChip
                key={s}
                start={s}
                selected={selected === s}
                onSelect={onSelect}
                label={`${formatDay(s)} בשעה ${formatTime(s)}`}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}