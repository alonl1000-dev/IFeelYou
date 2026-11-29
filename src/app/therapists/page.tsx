import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { THERAPIST_SELECT, TherapistCard, type TherapistRow } from "@/components/TherapistCard";

export const metadata = { title: "המטפלים" };
export const revalidate = 300;

export default async function TherapistsPage({ searchParams }: { searchParams: Promise<{ method?: string; topic?: string }> }) {
  const { method, topic } = await searchParams;
  const supabase = await createClient();
  const [{ data: methods }, { data: topics }] = await Promise.all([
    supabase.from("methods").select("id, slug, name").order("id"),
    supabase.from("topics").select("id, slug, name").order("sort"),
  ]);
  const q = supabase.from("therapists").select(THERAPIST_SELECT).eq("status", "active").order("display_name");
  const { data } = await q;
  let list = (data as TherapistRow[] | null) ?? [];
  const mName = methods?.find((m) => m.slug === method)?.name;
  const tName = topics?.find((t) => t.slug === topic)?.name;
  if (mName) list = list.filter((t) => t.therapist_methods.some((x) => x.methods?.name === mName));
  if (tName) list = list.filter((t) => t.therapist_topics.some((x) => x.topics?.name === tName));

  const link = (k: "method" | "topic", v?: string) => {
    const p = new URLSearchParams();
    const next = { method, topic, [k]: v };
    if (next.method) p.set("method", next.method);
    if (next.topic) p.set("topic", next.topic);
    const s = p.toString();
    return s ? `/therapists?${s}` : "/therapists";
  };

  return (
    <div className="container-page py-12">
      <h1 className="h1">המטפלים</h1>
      <p className="mt-2 max-w-2xl muted">כל המטפלים עברו בדיקת הסמכה וחתמו על קוד אתי. אין צורך לבחור לבד: בשאלון הקצר נציע לך את המתאימים ביותר.</p>
      <div className="mt-8 flex flex-col gap-3">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="muted w-14">שיטה</span>
          <Link href={link("method")} className={`chip ${!method ? "border-accent text-accent" : ""}`}>הכל</Link>
          {methods?.map((m) => (
            <Link key={m.id} href={link("method", m.slug)} className={`chip ${method === m.slug ? "border-accent text-accent" : ""}`}>{m.name}</Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="muted w-14">נושא</span>
          <Link href={link("topic")} className={`chip ${!topic ? "border-accent text-accent" : ""}`}>הכל</Link>
          {topics?.map((t) => (
            <Link key={t.id} href={link("topic", t.slug)} className={`chip ${topic === t.slug ? "border-accent text-accent" : ""}`}>{t.name}</Link>
          ))}
        </div>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {list.map((t) => <TherapistCard key={t.id} t={t} />)}
      </div>
      {list.length === 0 && <p className="mt-8 muted">אין מטפלים שמתאימים לסינון הזה. נסו להסיר אחד מהמסננים.</p>}
    </div>
  );
}
