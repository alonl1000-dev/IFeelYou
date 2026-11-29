"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Opt = { id: number; name: string; description: string };
type Gender = "female" | "male" | null;

const TIMES = [
  { v: "morning", l: "בוקר", d: "עד 12:00" },
  { v: "afternoon", l: "צהריים", d: "12:00 עד 17:00" },
  { v: "evening", l: "ערב", d: "אחרי 17:00" },
];
const INTENSITY = ["קצת", "במידה מסוימת", "די הרבה", "מאוד", "קשה לי לתפקד"];

function Choice({ selected, onClick, title, sub }: { selected: boolean; onClick: () => void; title: string; sub?: string }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={`w-full rounded-lg border p-4 text-right transition-colors ${selected ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-[#c9cdc6]"}`}
    >
      <span className="block font-medium">{title}</span>
      {sub && <span className="block text-sm muted">{sub}</span>}
    </button>
  );
}

export function IntakeWizard({ topics, methods, initialTopic, therapist }: { topics: Opt[]; methods: Opt[]; initialTopic?: number; therapist?: string }) {
  const router = useRouter();
  const [step, setStep] = useState(initialTopic ? 1 : 0);
  const [topic, setTopic] = useState<number | undefined>(initialTopic);
  const [intensity, setIntensity] = useState<number | undefined>();
  const [method, setMethod] = useState<number | null | undefined>();
  const [gender, setGender] = useState<Gender | undefined>();
  const [times, setTimes] = useState<string[]>([]);
  const [description, setDescription] = useState("");
  const [risk, setRisk] = useState<boolean | undefined>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [crisis, setCrisis] = useState<string | null>(null);

  const steps = [
    { q: "על מה היית רוצה לדבר?", ok: topic !== undefined },
    { q: "עד כמה זה משפיע עליך בימים האלה?", ok: intensity !== undefined },
    { q: "יש שיטה שמעניינת אותך?", ok: method !== undefined },
    { q: "עם מי יהיה לך יותר נוח לדבר?", ok: gender !== undefined },
    { q: "מתי נוח לך להיפגש?", ok: true },
    { q: "עוד משהו שחשוב שהמטפל ידע?", ok: risk !== undefined },
  ];
  const last = step === steps.length - 1;

  async function submit() {
    setBusy(true);
    setError(null);
    const { data, error } = await createClient().rpc("submit_intake", {
      p_topic: topic,
      p_intensity: (intensity ?? 0) + 1,
      p_method: method,
      p_gender: gender,
      p_times: times,
      p_description: description,
      p_risk: risk,
    });
    setBusy(false);
    if (error) return setError("השמירה נכשלה. נסו שוב.");
    const dest = `/start/match/${data}${therapist ? `?therapist=${therapist}` : ""}`;
    if (risk) setCrisis(dest);
    else router.push(dest);
  }

  if (crisis)
    return (
      <div className="card border-danger/40 p-6">
        <h1 className="h2">תודה ששיתפת. חשוב לנו שתקבל/י עזרה עכשיו.</h1>
        <p className="mt-3">אנחנו מתנדבים ולא שירות חירום. אם יש מחשבות לפגוע בעצמך, אפשר לדבר עם מישהו כבר עכשיו, בחינם ובאופן אנונימי:</p>
        <ul className="mt-4 space-y-2">
          <li><a href="tel:1201" className="btn-primary w-full">ער״ן: חיוג 1201</a></li>
          <li><a href="https://sahar.org.il" target="_blank" rel="noreferrer" className="btn-secondary w-full">סה״ר: צ׳אט אונליין</a></li>
          <li><a href="tel:101" className="btn-secondary w-full">מצב חירום: מד״א 101</a></li>
        </ul>
        <p className="mt-5 text-[15px] muted">צוות המיזם קיבל הודעה וייצור איתך קשר. אפשר גם להמשיך ולקבוע פגישה רגילה.</p>
        <button className="btn-ghost mt-2" onClick={() => router.push(crisis)}>להמשיך לבחירת מטפל</button>
      </div>
    );

  return (
    <div>
      <div className="mb-6 flex items-center gap-3" aria-hidden>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line">
          <div className="h-full rounded-full bg-accent transition-all" style={{ width: `${((step + 1) / steps.length) * 100}%` }} />
        </div>
        <span className="text-sm muted">{step + 1}/{steps.length}</span>
      </div>
      <h1 className="h2">{steps[step].q}</h1>

      <div className="mt-6 space-y-2" role="radiogroup">
        {step === 0 && topics.map((t) => (
          <Choice key={t.id} selected={topic === t.id} title={t.name} sub={t.description} onClick={() => { setTopic(t.id); setStep(1); }} />
        ))}
        {step === 1 && INTENSITY.map((l, i) => (
          <Choice key={l} selected={intensity === i} title={l} onClick={() => { setIntensity(i); setStep(2); }} />
        ))}
        {step === 2 && (
          <>
            <Choice selected={method === null} title="לא משנה לי" sub="נציע לפי מה שמתאים ומי שפנוי" onClick={() => { setMethod(null); setStep(3); }} />
            {methods.map((m) => <Choice key={m.id} selected={method === m.id} title={m.name} sub={m.description} onClick={() => { setMethod(m.id); setStep(3); }} />)}
          </>
        )}
        {step === 3 && (
          <>
            <Choice selected={gender === null} title="לא משנה לי" onClick={() => { setGender(null); setStep(4); }} />
            <Choice selected={gender === "female"} title="מטפלת" onClick={() => { setGender("female"); setStep(4); }} />
            <Choice selected={gender === "male"} title="מטפל" onClick={() => { setGender("male"); setStep(4); }} />
          </>
        )}
        {step === 4 && (
          <>
            <p className="text-sm muted">אפשר לבחור כמה. אם לא תבחר/י, נציע את המועד הקרוב ביותר.</p>
            {TIMES.map((t) => (
              <button
                key={t.v}
                type="button"
                role="checkbox"
                aria-checked={times.includes(t.v)}
                onClick={() => setTimes((x) => (x.includes(t.v) ? x.filter((y) => y !== t.v) : [...x, t.v]))}
                className={`flex w-full items-center justify-between rounded-lg border p-4 text-right ${times.includes(t.v) ? "border-accent bg-accent-soft" : "border-line bg-surface"}`}
              >
                <span className="font-medium">{t.l}</span>
                <span className="text-sm muted">{t.d}</span>
              </button>
            ))}
          </>
        )}
        {step === 5 && (
          <div className="space-y-6">
            <div>
              <label htmlFor="desc" className="label">כמה מילים על מה שעובר עליך (לא חובה)</label>
              <textarea id="desc" rows={4} maxLength={1000} className="field" value={description} onChange={(e) => setDescription(e.target.value)} />
              <p className="mt-1 text-sm muted">רק המטפל שתיפגש/י איתו יראה את זה.</p>
            </div>
            <fieldset>
              <legend className="label">בתקופה האחרונה, היו לך מחשבות לפגוע בעצמך או שאין טעם לחיות?</legend>
              <div className="mt-2 grid grid-cols-2 gap-2" role="radiogroup">
                <Choice selected={risk === false} title="לא" onClick={() => setRisk(false)} />
                <Choice selected={risk === true} title="כן" onClick={() => setRisk(true)} />
              </div>
            </fieldset>
          </div>
        )}
      </div>

      {error && <p role="alert" className="mt-4 text-sm text-danger">{error}</p>}
      <div className="mt-8 flex items-center justify-between">
        {step > 0 ? <button type="button" className="btn-ghost" onClick={() => setStep(step - 1)}>→ חזרה</button> : <span />}
        {(step === 4 || last) && (
          <button type="button" className="btn-primary" disabled={!steps[step].ok || busy} onClick={() => (last ? submit() : setStep(step + 1))}>
            {last ? (busy ? "מחפש מטפלים..." : "להציג מטפלים מתאימים") : "המשך"}
          </button>
        )}
      </div>
    </div>
  );
}
