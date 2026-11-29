"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { fmtDay, WEEKDAYS } from "@/lib/format";

type Rule = { id: string; weekday: number; start_time: string; end_time: string };
type Ex = { id: string; day: string; kind: string };

export function AvailabilityEditor({ therapistId, rules, exceptions, maxWeekly }: { therapistId: string; rules: Rule[]; exceptions: Ex[]; maxWeekly: number }) {
  const router = useRouter();
  const sb = createClient();
  const [weekday, setWeekday] = useState(0);
  const [start, setStart] = useState("18:00");
  const [end, setEnd] = useState("21:00");
  const [blockDay, setBlockDay] = useState("");
  const [max, setMax] = useState(maxWeekly);
  const [error, setError] = useState<string | null>(null);

  const addRule = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (end <= start) return setError("שעת הסיום צריכה להיות אחרי שעת ההתחלה.");
    const { error } = await sb.from("availability_rules").insert({ therapist_id: therapistId, weekday, start_time: start, end_time: end });
    if (error) setError("השמירה נכשלה.");
    router.refresh();
  };

  return (
    <div className="mt-8 space-y-10">
      <section>
        <h2 className="font-semibold">שעות קבועות</h2>
        <ul className="card mt-3 divide-y divide-line">
          {rules.length === 0 && <li className="p-4 text-[15px] muted">עוד לא הוגדרו שעות.</li>}
          {rules.map((r) => (
            <li key={r.id} className="flex items-center justify-between p-4 text-[15px]">
              <span>יום {WEEKDAYS[r.weekday]} · {r.start_time.slice(0, 5)} עד {r.end_time.slice(0, 5)}</span>
              <button className="btn-ghost py-1 text-danger" onClick={async () => { await sb.from("availability_rules").delete().eq("id", r.id); router.refresh(); }}>הסרה</button>
            </li>
          ))}
        </ul>
        <form onSubmit={addRule} className="mt-3 flex flex-wrap items-end gap-2">
          <div><label className="label" htmlFor="wd">יום</label>
            <select id="wd" className="field" value={weekday} onChange={(e) => setWeekday(Number(e.target.value))}>
              {WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
            </select></div>
          <div><label className="label" htmlFor="st">משעה</label><input id="st" type="time" step={1800} className="field" value={start} onChange={(e) => setStart(e.target.value)} /></div>
          <div><label className="label" htmlFor="en">עד שעה</label><input id="en" type="time" step={1800} className="field" value={end} onChange={(e) => setEnd(e.target.value)} /></div>
          <button className="btn-primary">הוספה</button>
        </form>
        {error && <p role="alert" className="mt-2 text-sm text-danger">{error}</p>}
      </section>

      <section>
        <h2 className="font-semibold">ימים שאני לא זמין/ה</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {exceptions.filter((x) => x.kind === "block").map((x) => (
            <li key={x.id} className="chip gap-2">
              {fmtDay(x.day + "T12:00:00Z")}
              <button aria-label="הסרה" className="text-danger" onClick={async () => { await sb.from("availability_exceptions").delete().eq("id", x.id); router.refresh(); }}>×</button>
            </li>
          ))}
        </ul>
        <form className="mt-3 flex items-end gap-2" onSubmit={async (e) => { e.preventDefault(); if (!blockDay) return; await sb.from("availability_exceptions").insert({ therapist_id: therapistId, day: blockDay, kind: "block" }); setBlockDay(""); router.refresh(); }}>
          <div><label className="label" htmlFor="bd">תאריך</label><input id="bd" type="date" className="field" value={blockDay} onChange={(e) => setBlockDay(e.target.value)} /></div>
          <button className="btn-secondary">חסימת היום</button>
        </form>
        <p className="mt-2 text-sm muted">פגישות שכבר נקבעו לא מתבטלות. לביטול פגישה, בטל/י אותה מרשימת הפגישות.</p>
      </section>

      <section>
        <h2 className="font-semibold">כמה פגישות בשבוע לכל היותר</h2>
        <form className="mt-3 flex items-end gap-2" onSubmit={async (e) => { e.preventDefault(); await sb.from("therapists").update({ max_weekly: max }).eq("id", therapistId); router.refresh(); }}>
          <input aria-label="מקסימום פגישות בשבוע" type="number" min={1} max={30} className="field w-24" value={max} onChange={(e) => setMax(Number(e.target.value))} />
          <button className="btn-secondary">שמירה</button>
        </form>
      </section>
    </div>
  );
}
