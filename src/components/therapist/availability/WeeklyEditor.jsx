import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import DayRow from "@/components/therapist/availability/DayRow";
import Button from "@/components/ui-kit/Button";
import { saveWeeklyRules } from "@/lib/availability-fns";

const byDay = (rules) => Array.from({ length: 7 }, (_, d) => rules.filter((r) => r.weekday === d).map(({ start_time, end_time }) => ({ start_time, end_time })));

export default function WeeklyEditor({ rules, onSaved, saveLabel = "לשמור את הזמינות" }) {
  const [days, setDays] = useState(() => byDay(rules));
  const save = useServerFn(saveWeeklyRules);
  const m = useMutation({
    mutationFn: () => save({ data: { rules: days.flatMap((rs, d) => rs.map((r) => ({ weekday: d, ...r }))) } }),
    onSuccess: () => { toast.success("הזמינות נשמרה"); onSaved?.(); },
  });
  // Copies Sunday's hours to Monday–Thursday
  const copyWeekdays = () => setDays((ds) => ds.map((rs, d) => (d >= 1 && d <= 4 ? ds[0].map((r) => ({ ...r })) : rs)));

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-section-title">תבנית שבועית</h2>
        <button type="button" className="btn-link" onClick={copyWeekdays} disabled={!days[0].length} aria-describedby="copy-help">
          <Copy className="h-5 w-5" aria-hidden="true" />להעתיק לכל ימות החול
        </button>
      </div>
      <p id="copy-help" className="text-small text-muted-foreground">מעתיק את השעות של יום ראשון לימים שני עד חמישי.</p>
      <div className="mt-2">
        {days.map((rs, d) => <DayRow key={d} day={d} ranges={rs} onChange={(next) => setDays((ds) => ds.map((x, i) => (i === d ? next : x)))} />)}
      </div>
      {m.error && <p role="alert" className="mt-2 font-semibold text-destructive">{m.error.message || "השמירה לא הצליחה."}</p>}
      <Button className="mt-4 w-full sm:w-auto" loading={m.isPending} onClick={() => m.mutate()}>{saveLabel}</Button>
    </div>
  );
}