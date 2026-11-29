import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Avatar, THERAPIST_SELECT, type TherapistRow } from "@/components/TherapistCard";
import { fmtShort } from "@/lib/format";

export default async function TherapistPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase.from("therapists").select(THERAPIST_SELECT + ", languages").eq("id", id).eq("status", "active").maybeSingle();
  if (!data) notFound();
  const t = data as unknown as TherapistRow & { languages: string[] };
  const { data: slots } = await supabase.rpc("therapist_slots", { p_therapist: id });
  const next = (slots as { starts_at: string }[] | null)?.[0]?.starts_at;
  return (
    <div className="container-page max-w-3xl py-12">
      <Link href="/therapists" className="text-sm muted hover:text-ink">→ לכל המטפלים</Link>
      <div className="mt-6 flex items-center gap-5">
        <Avatar name={t.display_name} url={t.photo_url} size={88} />
        <div>
          <h1 className="h1">{t.display_name}</h1>
          <p className="muted">{t.title} · {t.years_experience} שנות ניסיון · {t.languages.join(", ")}</p>
        </div>
      </div>
      <p className="mt-8 text-lg leading-relaxed">{t.bio}</p>
      <dl className="mt-8 grid gap-6 sm:grid-cols-2">
        <div>
          <dt className="text-sm muted">שיטות</dt>
          <dd className="mt-2 flex flex-wrap gap-1.5">{t.therapist_methods.map((m) => <span key={m.methods?.name} className="chip border-accent/30 text-accent">{m.methods?.name}</span>)}</dd>
        </div>
        <div>
          <dt className="text-sm muted">נושאים</dt>
          <dd className="mt-2 flex flex-wrap gap-1.5">{t.therapist_topics.map((m) => <span key={m.topics?.name} className="chip">{m.topics?.name}</span>)}</dd>
        </div>
      </dl>
      <div className="card mt-10 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
        <p>{next ? <>המועד הפנוי הקרוב: <strong>{fmtShort(next)}</strong></> : "אין כרגע מועדים פנויים בשלושת השבועות הקרובים."}</p>
        <Link href={`/start?therapist=${t.id}`} className="btn-primary">לקבוע פגישה</Link>
      </div>
    </div>
  );
}
