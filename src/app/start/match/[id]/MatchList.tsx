"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { TherapistCard, type TherapistRow } from "@/components/TherapistCard";
import { errorText, fmtDay, fmtTime } from "@/lib/format";

type Option = { t: TherapistRow; slots: string[] };

export function MatchList({ intakeId, topicName, options }: { intakeId: string; topicName: string; options: Option[] }) {
  const router = useRouter();
  const [pick, setPick] = useState<{ t: TherapistRow; slot: string } | null>(null);
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [waiting, setWaiting] = useState(false);

  async function book() {
    if (!pick) return;
    setBusy(true);
    setError(null);
    const { error } = await createClient().rpc("book_appointment", { p_therapist: pick.t.id, p_starts_at: pick.slot, p_intake: intakeId });
    if (error) {
      setBusy(false);
      setError(errorText(error.message));
      if (error.message.includes("slot_unavailable")) router.refresh();
      return;
    }
    router.push("/me?booked=1");
    router.refresh();
  }

  async function joinWaitlist() {
    setBusy(true);
    const { error } = await createClient().rpc("join_waitlist", { p_intake: intakeId });
    setBusy(false);
    if (error) setError(errorText(error.message));
    else setWaiting(true);
  }

  if (options.length === 0)
    return (
      <div className="card p-6">
        <h1 className="h2">כרגע אין מקום פנוי בנושא {topicName} בשבועיים הקרובים</h1>
        {waiting ? (
          <p className="mt-3">נכנסת לתור. נשלח לך מייל ברגע שמתפנה מקום, ותוכל/י לבחור מועד מהאזור האישי.</p>
        ) : (
          <>
            <p className="mt-3 muted">אפשר להיכנס לתור ההמתנה. ברגע שמטפל מתאים יפתח מועד, נשלח לך הודעה. צוות המיזם רואה את התור ופונה למטפלים נוספים.</p>
            {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
            <button className="btn-primary mt-5" disabled={busy} onClick={joinWaitlist}>להיכנס לתור ההמתנה</button>
          </>
        )}
      </div>
    );

  return (
    <>
      <p className="text-sm text-accent">מצאנו {options.length === 1 ? "מטפל אחד" : `${options.length} מטפלים`} שמתאימים לך</p>
      <h1 className="h2 mt-1">בחר/י מטפל ומועד</h1>
      <div className="mt-6 space-y-4">
        {options.map(({ t, slots }) => (
          <TherapistCard key={t.id} t={t}>
            <div>
              <p className="mb-2 text-sm muted">מועדים פנויים</p>
              <div className="space-y-2">
                {Object.entries(
                  slots.reduce<Record<string, string[]>>((acc, s) => {
                    (acc[fmtDay(s)] ??= []).push(s);
                    return acc;
                  }, {}),
                ).map(([day, list]) => (
                  <div key={day} className="flex flex-wrap items-center gap-2">
                    <span className="w-full text-sm font-medium sm:w-40">{day}</span>
                    {list.map((s) => {
                      const sel = pick?.slot === s && pick.t.id === t.id;
                      return (
                        <button
                          key={s}
                          type="button"
                          aria-pressed={sel}
                          aria-label={`${day} ${fmtTime(s)}`}
                          onClick={() => { setPick({ t, slot: s }); setAgree(false); setError(null); }}
                          className={`min-w-16 rounded-lg border px-3 py-2 text-sm tabular-nums ${sel ? "border-accent bg-accent text-accent-ink" : "border-line hover:border-accent"}`}
                        >
                          {fmtTime(s)}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </TherapistCard>
        ))}
      </div>

      {pick && (
        <div className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-surface shadow-[0_-8px_24px_rgba(0,0,0,0.06)]" role="dialog" aria-label="אישור פגישה">
          <div className="container-page max-w-3xl space-y-3 py-4 pb-14">
            <p className="font-medium">
              {pick.t.display_name} · {fmtDay(pick.slot)} בשעה {fmtTime(pick.slot)} · 45 דקות בווידאו
            </p>
            <label className="flex items-start gap-2 text-[15px]">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1.5 accent-accent" />
              <span>אני מתחייב/ת להגיע, או לבטל עד 12 שעות לפני כדי שמישהו אחר יקבל את המקום.</span>
            </label>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            <div className="flex gap-2">
              <button className="btn-primary" disabled={!agree || busy} onClick={book}>{busy ? "קובע..." : "לקבוע את הפגישה"}</button>
              <button className="btn-ghost" onClick={() => setPick(null)}>ביטול</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
