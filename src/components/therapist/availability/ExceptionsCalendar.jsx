import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { format } from "date-fns";
import { he } from "date-fns/locale";
import { toast } from "sonner";
import { Calendar } from "@/components/ui/calendar";
import ChoiceCard from "@/components/ui-kit/ChoiceCard";
import Button from "@/components/ui-kit/Button";
import { inputClass } from "@/components/ui-kit/TextInput";
import ExceptionList from "@/components/therapist/availability/ExceptionList";
import { addException } from "@/lib/availability-fns";
import { cn } from "@/lib/utils";

export default function ExceptionsCalendar({ exceptions, onChanged }) {
  const [date, setDate] = useState(null);
  const [type, setType] = useState("blocked");
  const [times, setTimes] = useState({ start_time: "17:00", end_time: "20:00" });
  const add = useServerFn(addException);
  const m = useMutation({
    mutationFn: () => add({ data: { date: format(date, "yyyy-MM-dd"), type, ...(type === "extra" ? times : {}) } }),
    onSuccess: () => { toast.success("נשמר"); setDate(null); onChanged(); },
  });
  const toDate = (ymd) => new Date(`${ymd}T12:00:00`);

  return (
    <div className="space-y-4">
      <h2 className="text-section-title">חריגות</h2>
      <p className="text-small text-muted-foreground">אפשר לבחור תאריך ולסמן יום חסום או שעות נוספות.</p>
      <div className="flex flex-col gap-6 md:flex-row">
        <Calendar mode="single" locale={he} dir="rtl" selected={date} onSelect={setDate} disabled={{ before: new Date() }}
          modifiers={{ blocked: exceptions.filter((e) => e.type === "blocked").map((e) => toDate(e.date)), extra: exceptions.filter((e) => e.type === "extra").map((e) => toDate(e.date)) }}
          modifiersClassNames={{ blocked: "line-through text-destructive", extra: "font-semibold text-success" }}
          className="self-start rounded-[12px] border border-border bg-surface" />
        {date && (
          <div className="flex-1 space-y-2">
            <p className="font-semibold">{format(date, "EEEE, d בMMMM", { locale: he })}</p>
            <ChoiceCard name="ex-type" value="blocked" checked={type === "blocked"} onChange={() => setType("blocked")}>יום חסום</ChoiceCard>
            <ChoiceCard name="ex-type" value="extra" checked={type === "extra"} onChange={() => setType("extra")}>שעות נוספות</ChoiceCard>
            {type === "extra" && (
              <div className="flex items-center gap-2">
                <input type="time" step={900} aria-label="שעת התחלה" className={cn(inputClass, "h-12 w-32")} value={times.start_time} onChange={(e) => setTimes({ ...times, start_time: e.target.value })} />
                <span aria-hidden="true">–</span>
                <input type="time" step={900} aria-label="שעת סיום" className={cn(inputClass, "h-12 w-32")} value={times.end_time} onChange={(e) => setTimes({ ...times, end_time: e.target.value })} />
              </div>
            )}
            {m.error && <p role="alert" className="font-semibold text-destructive">{m.error.message || "השמירה לא הצליחה."}</p>}
            <Button variant="secondary" loading={m.isPending} onClick={() => m.mutate()}>לשמור את החריגה</Button>
          </div>
        )}
      </div>
      <ExceptionList exceptions={exceptions} onChanged={onChanged} />
    </div>
  );
}