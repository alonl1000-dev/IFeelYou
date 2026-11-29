"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type T = { display_name: string; title: string; bio: string; photo_url: string | null; gender: string; years_experience: number };
type Opt = { id: number; name: string };

export function ProfileEditor(props: { id: string; t: T; meetingLink: string; methods: Opt[]; topics: Opt[]; myMethods: number[]; myTopics: number[] }) {
  const router = useRouter();
  const [m, setM] = useState(props.myMethods);
  const [tp, setTp] = useState(props.myTopics);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const toggle = (arr: number[], v: number) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const sb = createClient();
    const results = await Promise.all([
      sb.from("therapists").update({
        display_name: String(f.get("display_name")),
        title: String(f.get("title")),
        bio: String(f.get("bio")),
        photo_url: String(f.get("photo_url")) || null,
        gender: String(f.get("gender")),
        years_experience: Number(f.get("years")) || 0,
      }).eq("id", props.id),
      sb.from("therapist_private").upsert({ therapist_id: props.id, meeting_link: String(f.get("meeting_link")) || null }),
      sb.from("therapist_methods").delete().eq("therapist_id", props.id),
      sb.from("therapist_topics").delete().eq("therapist_id", props.id),
    ]);
    const r2 = await Promise.all([
      m.length ? sb.from("therapist_methods").insert(m.map((x) => ({ therapist_id: props.id, method_id: x }))) : Promise.resolve({ error: null }),
      tp.length ? sb.from("therapist_topics").insert(tp.map((x) => ({ therapist_id: props.id, topic_id: x }))) : Promise.resolve({ error: null }),
    ]);
    setBusy(false);
    setMsg([...results, ...r2].some((r) => r.error) ? "חלק מהשינויים לא נשמרו." : "נשמר.");
    router.refresh();
  }

  return (
    <form onSubmit={save} className="mt-8 grid gap-4 sm:grid-cols-2">
      <div><label className="label" htmlFor="dn">שם לתצוגה</label><input id="dn" name="display_name" required defaultValue={props.t.display_name} className="field" /></div>
      <div><label className="label" htmlFor="ti">תואר קצר</label><input id="ti" name="title" defaultValue={props.t.title} placeholder="למשל: מטפלת CBT" className="field" /></div>
      <div className="sm:col-span-2"><label className="label" htmlFor="bio">על עצמי</label><textarea id="bio" name="bio" rows={4} maxLength={600} defaultValue={props.t.bio} className="field" /></div>
      <div><label className="label" htmlFor="ph">קישור לתמונה</label><input id="ph" name="photo_url" type="url" dir="ltr" defaultValue={props.t.photo_url ?? ""} className="field text-right" /></div>
      <div><label className="label" htmlFor="yr">שנות ניסיון</label><input id="yr" name="years" type="number" min={0} defaultValue={props.t.years_experience} className="field" /></div>
      <div><label className="label" htmlFor="gd">מגדר (לסינון לפי העדפת המטופל)</label>
        <select id="gd" name="gender" defaultValue={props.t.gender} className="field"><option value="female">אישה</option><option value="male">גבר</option><option value="other">אחר / לא לציין</option></select></div>
      <div><label className="label" htmlFor="ml">קישור קבוע לפגישה (זום / Meet)</label><input id="ml" name="meeting_link" type="url" dir="ltr" defaultValue={props.meetingLink} className="field text-right" /></div>
      <fieldset className="sm:col-span-2"><legend className="label">שיטות</legend>
        <div className="flex flex-wrap gap-2">{props.methods.map((x) => (
          <button type="button" key={x.id} aria-pressed={m.includes(x.id)} onClick={() => setM(toggle(m, x.id))} className={`chip py-1 ${m.includes(x.id) ? "border-accent bg-accent-soft text-accent" : ""}`}>{x.name}</button>
        ))}</div></fieldset>
      <fieldset className="sm:col-span-2"><legend className="label">נושאים שאני מטפל/ת בהם</legend>
        <div className="flex flex-wrap gap-2">{props.topics.map((x) => (
          <button type="button" key={x.id} aria-pressed={tp.includes(x.id)} onClick={() => setTp(toggle(tp, x.id))} className={`chip py-1 ${tp.includes(x.id) ? "border-accent bg-accent-soft text-accent" : ""}`}>{x.name}</button>
        ))}</div></fieldset>
      <div className="flex items-center gap-3 sm:col-span-2">
        <button className="btn-primary" disabled={busy}>{busy ? "שומר..." : "שמירה"}</button>
        {msg && <span className="text-sm muted" role="status">{msg}</span>}
      </div>
    </form>
  );
}
