"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { errorText, fmtShort } from "@/lib/format";

export function AttendanceButtons({ id }: { id: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const mark = async (attended: boolean) => {
    setBusy(true);
    await createClient().rpc("mark_attendance", { p_id: id, p_attended: attended });
    router.refresh();
  };
  return (
    <div className="flex gap-2">
      <button className="btn-primary py-2" disabled={busy} onClick={() => mark(true)}>התקיימה</button>
      <button className="btn-secondary py-2" disabled={busy} onClick={() => mark(false)}>לא הגיע/ה</button>
    </div>
  );
}

export function ConcernButton({ id }: { id: string }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);
  if (sent) return <span className="text-sm text-accent">הדיווח נשלח לצוות</span>;
  if (!open) return <button className="text-sm text-danger underline-offset-2 hover:underline" onClick={() => setOpen(true)}>דיווח על חשש</button>;
  return (
    <div className="w-full space-y-2 rounded-lg bg-danger-soft p-3">
      <label className="label" htmlFor={`n-${id}`}>מה מדאיג אותך? הצוות יחזור אליך היום.</label>
      <textarea id={`n-${id}`} rows={2} className="field" value={note} onChange={(e) => setNote(e.target.value)} />
      <div className="flex gap-2">
        <button className="btn-danger py-2" onClick={async () => { await createClient().rpc("report_concern", { p_appointment: id, p_note: note }); setSent(true); }}>שליחה לצוות</button>
        <button className="btn-ghost" onClick={() => setOpen(false)}>ביטול</button>
      </div>
    </div>
  );
}

export function FollowupButton({ clientId, slots }: { clientId: string; slots: string[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  if (!open) return <button className="btn-secondary py-1.5 text-sm" onClick={() => setOpen(true)}>פגישת המשך</button>;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {slots.length === 0 && <span className="text-sm muted">אין מועדים פנויים</span>}
      {slots.map((s) => (
        <button key={s} className="rounded border border-line px-2 py-1 text-sm hover:border-accent"
          onClick={async () => {
            const { error } = await createClient().rpc("book_followup", { p_client: clientId, p_starts_at: s });
            setMsg(error ? errorText(error.message) : "נקבעה");
            if (!error) router.refresh();
          }}>
          {fmtShort(s)}
        </button>
      ))}
      {msg && <span className="text-sm">{msg}</span>}
    </div>
  );
}
