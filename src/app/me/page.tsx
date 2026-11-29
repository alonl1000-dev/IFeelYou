import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { Avatar } from "@/components/TherapistCard";
import { fmtDate, fmtDay, fmtShort, fmtTime, STATUS_LABEL } from "@/lib/format";
import { CancelButton, DeleteAccount, FeedbackForm, LeaveWaitlist } from "./actions";

export const metadata = { title: "הפגישות שלי" };

type Appt = {
  id: string; starts_at: string; ends_at: string; status: string; therapist_id: string;
  therapist_name: string; therapist_photo: string | null; topic_name: string | null; meeting_link: string | null; has_feedback: boolean;
};

export default async function MePage({ searchParams }: { searchParams: Promise<{ booked?: string; has_upcoming?: string }> }) {
  const sp = await searchParams;
  const { supabase, profile } = await getSession();
  if (!profile) redirect("/login");
  if (profile.role === "therapist") redirect("/therapist");

  const [{ data: appts }, { data: wl }, { data: strikes }] = await Promise.all([
    supabase.rpc("my_appointments"),
    supabase.from("waitlist").select("id, status, created_at, topics(name)").in("status", ["waiting", "notified"]).maybeSingle(),
    supabase.from("commitment_events").select("id, kind, created_at").eq("voided", false).gt("created_at", new Date(Date.now() - 90 * 864e5).toISOString()),
  ]);
  const list = (appts as Appt[] | null) ?? [];
  const now = Date.now();
  const upcoming = list.filter((a) => a.status === "booked" && new Date(a.ends_at).getTime() > now).reverse();
  const past = list.filter((a) => !upcoming.includes(a));
  const needsFeedback = past.filter((a) => a.status === "attended" && !a.has_feedback);
  const blocked = profile.blocked_until && new Date(profile.blocked_until).getTime() > now;

  return (
    <div className="container-page max-w-3xl space-y-10 py-12">
      <div>
        <h1 className="h1">שלום {profile.full_name.split(" ")[0] || ""}</h1>
        {sp.booked && <p className="mt-3 rounded-lg bg-accent-soft p-3 text-[15px]">הפגישה נקבעה. הקישור לפגישה מופיע כאן, ויהיה זמין גם ביום הפגישה.</p>}
        {sp.has_upcoming && <p className="mt-3 rounded-lg bg-warn-soft p-3 text-[15px]">כבר יש לך פגישה שנקבעה. אפשר לקבוע פגישה חדשה אחריה, או לבטל אותה ולבחור מועד אחר.</p>}
      </div>

      <section>
        <h2 className="h2">הפגישה הבאה</h2>
        {upcoming.length === 0 ? (
          <div className="card mt-4 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="muted">{wl ? "את/ה בתור ההמתנה. נעדכן ברגע שמתפנה מקום." : "אין פגישה מתוכננת."}</p>
            {!wl && !blocked && <Link href="/start" className="btn-primary">לקבוע פגישה</Link>}
          </div>
        ) : (
          upcoming.map((a) => {
            const late = new Date(a.starts_at).getTime() - now < 12 * 3600e3;
            const live = new Date(a.starts_at).getTime() - now < 15 * 60e3;
            return (
              <div key={a.id} className="card mt-4 space-y-4 p-5">
                <div className="flex items-center gap-4">
                  <Avatar name={a.therapist_name} url={a.therapist_photo} />
                  <div>
                    <p className="text-lg font-semibold">{fmtDay(a.starts_at)} · {fmtTime(a.starts_at)}</p>
                    <p className="muted">עם {a.therapist_name}{a.topic_name ? ` · ${a.topic_name}` : ""} · 45 דקות</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {a.meeting_link && (
                    <a href={a.meeting_link} target="_blank" rel="noreferrer" className={live ? "btn-primary" : "btn-secondary"}>
                      {live ? "להצטרף לפגישה עכשיו" : "קישור לפגישה"}
                    </a>
                  )}
                  <CancelButton id={a.id} late={late} />
                </div>
                {!late && <p className="text-sm muted">אפשר לבטל בלי השלכות עד {fmtShort(new Date(new Date(a.starts_at).getTime() - 12 * 3600e3).toISOString())}.</p>}
              </div>
            );
          })
        )}
        {wl && upcoming.length === 0 && <LeaveWaitlist id={wl.id} />}
      </section>

      {needsFeedback.length > 0 && (
        <section>
          <h2 className="h2">איך היה?</h2>
          {needsFeedback.slice(0, 1).map((a) => (
            <FeedbackForm key={a.id} id={a.id} label={`הפגישה עם ${a.therapist_name}, ${fmtDay(a.starts_at)}`} />
          ))}
        </section>
      )}

      <section>
        <h2 className="h2">התחייבות להגעה</h2>
        <div className="card mt-4 p-5 text-[15px]">
          {blocked ? (
            <p>קביעת פגישות חסומה עד {fmtDate(profile.blocked_until!)}, בעקבות שתי פגישות שלא התקיימו בזמן.</p>
          ) : (strikes?.length ?? 0) === 0 ? (
            <p>הכל תקין. הפגישות שלך בחינם.</p>
          ) : (
            <p>רשום אירוע אחד של אי-הגעה או ביטול מאוחר ב-90 הימים האחרונים. אירוע נוסף יחסום קביעת פגישות ל-30 יום.</p>
          )}
        </div>
      </section>

      {past.length > 0 && (
        <section>
          <h2 className="h2">היסטוריה</h2>
          <ul className="card mt-4 divide-y divide-line">
            {past.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-3 p-4 text-[15px]">
                <span>{fmtShort(a.starts_at)} · {a.therapist_name}</span>
                <span className="chip">{STATUS_LABEL[a.status]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="border-t border-line pt-8">
        <DeleteAccount />
      </section>
    </div>
  );
}
