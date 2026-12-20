import { CalendarDays, Clock, User, Video } from "lucide-react";
import { formatDay, formatTime } from "@/lib/format";

export default function ConfirmSummary({ name, slot, label = "מטפל/ת" }) {
  const rows = [
    [User, label, name],
    [CalendarDays, "תאריך", formatDay(slot)],
    [Clock, "שעה", `${formatTime(slot)} · 45 דקות`],
    [Video, "איפה", "שיחת וידאו באתר IFeelYou"],
  ];
  return (
    <dl className="space-y-3">
      {rows.map(([Icon, label, value]) => (
        <div key={label} className="flex items-center gap-3">
          <Icon className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <dt className="w-20 shrink-0 text-muted-foreground">{label}</dt>
          <dd className="font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}