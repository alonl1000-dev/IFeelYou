import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "איך זה עובד" };
export const revalidate = 300;

export default async function HowItWorks() {
  const supabase = await createClient();
  const { data: faq } = await supabase.from("content_items").select("title, body").eq("kind", "faq").order("sort");
  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="h1">איך זה עובד</h1>
      <ol className="mt-8 space-y-6">
        {[
          ["ממלאים שאלון היכרות", "שש שאלות על מה שעובר עליך ומה נוח לך. התשובות נשמרות רק למטפל שתבחר/י."],
          ["בוחרים מטפל ומועד", "נציע עד שלושה מטפלים שמתאימים לך ושיש להם מקום ב-14 הימים הקרובים. אם אין, נכניס אותך לתור ונעדכן ברגע שמתפנה מקום."],
          ["נפגשים בווידאו", "45 דקות, אחד על אחד. הקישור מופיע באזור האישי, ותקבל/י תזכורת במייל יום לפני."],
          ["ממשיכים אם רוצים", "אחרי הפגישה נשאל מה הרגשת. אם תרצו להמשיך, המטפל יקבע איתך את הפגישה הבאה."],
        ].map(([t, d], i) => (
          <li key={t} className="flex gap-4">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-sm font-semibold text-accent">{i + 1}</span>
            <div>
              <h2 className="font-semibold">{t}</h2>
              <p className="muted">{d}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="card mt-10 bg-warn-soft p-5">
        <h2 className="font-semibold">הכלל היחיד: מגיעים או מבטלים בזמן</h2>
        <p className="mt-1 text-[15px]">
          הפגישות בחינם. אפשר לבטל או לשנות מועד עד 12 שעות לפני הפגישה, בלחיצה אחת. מי שלא מגיע או מבטל מאוחר פעמיים בתוך 90 יום,
          לא יוכל לקבוע פגישה חדשה במשך 30 יום. כך המקום הולך למי שמחכה לו.
        </p>
      </div>
      <h2 className="h2 mt-14">שאלות נפוצות</h2>
      <dl className="mt-4 divide-y divide-line">
        {faq?.map((f) => (
          <div key={f.title} className="py-4">
            <dt className="font-medium">{f.title}</dt>
            <dd className="mt-1 muted">{f.body}</dd>
          </div>
        ))}
      </dl>
      <Link href="/start" className="btn-primary mt-8">להתחיל בשאלון</Link>
    </div>
  );
}
