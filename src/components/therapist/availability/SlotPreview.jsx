import { dayKey, formatDay, formatTime } from "@/lib/format";

// Read-only: how clients will see the therapist's slots over the next week.
export default function SlotPreview({ slots }) {
  const groups = {};
  for (const s of slots) (groups[dayKey(s)] ||= []).push(s);
  return (
    <div className="space-y-3">
      <h2 className="text-section-title">כך מטופלים יראו את המועדים שלך בשבוע הקרוב</h2>
      {!slots.length && <p className="text-muted-foreground">עדיין אין מועדים פנויים בשבוע הקרוב.</p>}
      <ul className="space-y-2">
        {Object.values(groups).map((g) => (
          <li key={dayKey(g[0])}>
            <span className="font-semibold">{formatDay(g[0])}: </span>
            <span>{g.map(formatTime).join(" · ")}</span>
          </li>
        ))}
      </ul>
      <p className="text-small text-muted-foreground">מועדים שקרובים מ-12 שעות או שכבר נתפסו לא מוצגים.</p>
    </div>
  );
}