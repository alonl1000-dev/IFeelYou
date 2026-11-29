"use client";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function JoinForm() {
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    setError(null);
    const { error } = await createClient().from("therapist_applications").insert({
      full_name: String(f.get("full_name")),
      email: String(f.get("email")),
      phone: String(f.get("phone")),
      methods: String(f.get("methods")),
      years_experience: Number(f.get("years")) || 0,
      credentials: String(f.get("credentials")),
      weekly_hours: Number(f.get("hours")) || 1,
      motivation: String(f.get("motivation") ?? ""),
      agreed_code_of_conduct: f.get("conduct") === "on",
    });
    setBusy(false);
    if (error) setError("השליחה נכשלה. בדקו שכל השדות מלאים ונסו שוב.");
    else setDone(true);
  }

  if (done)
    return (
      <div className="card mt-8 p-6">
        <h2 className="font-semibold">תודה! הבקשה התקבלה.</h2>
        <p className="mt-1 muted">ניצור איתך קשר תוך שבוע.</p>
      </div>
    );

  return (
    <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
      <div><label className="label" htmlFor="full_name">שם מלא</label><input id="full_name" name="full_name" required className="field" /></div>
      <div><label className="label" htmlFor="phone">טלפון</label><input id="phone" name="phone" required type="tel" dir="ltr" className="field text-right" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="email">מייל</label><input id="email" name="email" required type="email" dir="ltr" className="field text-right" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="methods">שיטות טיפול</label><input id="methods" name="methods" required placeholder="למשל NLP, CBT" className="field" /></div>
      <div><label className="label" htmlFor="years">שנות ניסיון</label><input id="years" name="years" type="number" min={0} required className="field" /></div>
      <div><label className="label" htmlFor="hours">שעות בשבוע שאפשר לתת</label><input id="hours" name="hours" type="number" min={1} max={20} defaultValue={2} required className="field" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="credentials">הסמכות ותעודות</label><textarea id="credentials" name="credentials" required rows={2} className="field" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="motivation">למה את/ה רוצה להתנדב? (לא חובה)</label><textarea id="motivation" name="motivation" rows={3} className="field" /></div>
      <label className="flex items-start gap-2 text-[15px] sm:col-span-2">
        <input type="checkbox" name="conduct" required className="mt-1.5 accent-accent" />
        <span>אני מתחייב/ת לקוד האתי של המיזם: סודיות, עבודה בתחום ההסמכה שלי בלבד, והפניה לגורם מקצועי כשיש סימני סיכון.</span>
      </label>
      {error && <p role="alert" className="text-sm text-danger sm:col-span-2">{error}</p>}
      <button className="btn-primary sm:col-span-2 sm:justify-self-start" disabled={busy}>{busy ? "שולח..." : "שליחת בקשה"}</button>
    </form>
  );
}
