import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { THERAPIST_SELECT, TherapistCard, type TherapistRow } from "@/components/TherapistCard";

export const revalidate = 300;

export default async function Home() {
  const supabase = await createClient();
  const [{ data: topics }, { data: therapists }, { data: faq }] = await Promise.all([
    supabase.from("topics").select("id, name, description").order("sort"),
    supabase.from("therapists").select(THERAPIST_SELECT).eq("status", "active").limit(3),
    supabase.from("content_items").select("title, body").eq("kind", "faq").order("sort").limit(4),
  ]);

  return (
    <>
      <section className="container-page grid gap-10 py-14 sm:py-20 md:grid-cols-[1.2fr_1fr] md:items-center">
        <div>
          <p className="mb-3 text-sm font-medium text-accent">פגישה אחת על אחת · אונליין · בחינם</p>
          <h1 className="h1 leading-tight">מדברים עם מטפל מתנדב, בתוך כמה ימים.</h1>
          <p className="mt-4 max-w-xl text-lg muted">
            עונים על כמה שאלות קצרות, ואנחנו מציעים לך מטפלים שמתאימים למה שעובר עליך ושיש להם מקום פנוי בקרוב.
            הפגישה חינם, כל עוד מגיעים או מבטלים בזמן.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/start" className="btn-primary px-6 py-3 text-base">אני רוצה לדבר עם מישהו</Link>
            <Link href="/therapists" className="btn-secondary px-6 py-3 text-base">להכיר את המטפלים</Link>
          </div>
        </div>
        <ol className="card divide-y divide-line">
          {[
            ["שאלון קצר", "שש שאלות, פחות משתי דקות."],
            ["הצעת מטפלים", "עד שלושה מטפלים עם המועד הפנוי הקרוב."],
            ["פגישה בווידאו", "45 דקות, עם תזכורת יום לפני."],
          ].map(([title, text], i) => (
            <li key={title} className="flex gap-4 p-5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">{i + 1}</span>
              <div>
                <p className="font-medium">{title}</p>
                <p className="text-[15px] muted">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="border-y border-line bg-surface py-14">
        <div className="container-page">
          <h2 className="h2">במה אפשר לקבל עזרה</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {topics?.map((t) => (
              <Link key={t.id} href={`/start?topic=${t.id}`} className="group rounded-lg border border-line p-4 hover:border-accent">
                <p className="font-medium group-hover:text-accent">{t.name}</p>
                <p className="text-[15px] muted">{t.description}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="h2">חלק מהמטפלים שלנו</h2>
          <Link href="/therapists" className="text-[15px] text-accent hover:underline">לכל המטפלים</Link>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {(therapists as TherapistRow[] | null)?.map((t) => <TherapistCard key={t.id} t={t} />)}
        </div>
      </section>

      <section className="border-t border-line bg-surface py-14">
        <div className="container-page grid gap-8 md:grid-cols-[1fr_2fr]">
          <h2 className="h2">שאלות נפוצות</h2>
          <dl className="divide-y divide-line">
            {faq?.map((f) => (
              <div key={f.title} className="py-4 first:pt-0">
                <dt className="font-medium">{f.title}</dt>
                <dd className="mt-1 text-[15px] muted">{f.body}</dd>
              </div>
            ))}
            <div className="pt-4">
              <Link href="/how-it-works" className="text-[15px] text-accent hover:underline">לכל השאלות</Link>
            </div>
          </dl>
        </div>
      </section>
    </>
  );
}
