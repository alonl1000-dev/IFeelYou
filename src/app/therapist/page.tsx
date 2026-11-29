import Link from "next/link";
import { getSession } from "@/lib/session";
import { fmtDay, fmtShort, fmtTime, STATUS_LABEL } from "@/lib/format";
import { AttendanceButtons, ConcernButton, FollowupButton } from "./actions";

export const metadata = { title: "האזור שלי" };

type Row = {
  id: string; starts_at: string; ends_at: string; status: string; client_id: string;
  client_first_name: string; client_phone: string | null; topic_name: string | null; intensity: number | null; intake_description: string | null;
};

export default async function TherapistHome() {
  const { supabase, user } = await getSession();
  const now = Date.now();
  const from = new Date(now - 14 * 864e5).toISOString();
  const to = new Date(now + 21 * 864e5).toISOString();
  const [{ data: rows }, { data: me }, { data: rating }, { data: slots }] = await Promise.all([
    supabase.rpc("my_therapist_appointments", { p_from: from, p_to: to }),
    supabase.from("therapists").select("display_name, status, availability_updated_at").eq("id", user!.id).single(),
    supabase.rpc("my_rating"),
    supabase.rpc("therapist_slots", { p_therapist: user!.id }),
  ]);
  const list = (rows as Row[] | null) ?? [];
  const toMark = list.filter((a) => a.status === "booked" && new Date(a.starts_at).getTime() < now);
  const upcoming = list.filter((a) => a.status === "booked" && new Date(a.starts_at).getTime() >= now);
  const recent = list.filter((a) => a.status !== "booked" && new Date(a.starts_at).getTime() < now).reverse().slice(0, 8);
  const stale = me && now - new Date(me.availability_updated_at).getTime() > 21 * 864e5;
  const r = (rating as { avg_rating: number | null; n: number }[] | null)?.[0];
  const freeSlots = ((slots as { starts_at: string }[] | null) ?? []).map((s) => s.starts_at);

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="h1">שלום {me?.display_name.split(" ")[0]}</h1>
          <p className="mt-1 muted">
            {upcoming.length} פגישות קרובות · {freeSlots.length} מועדים פנויים ב-3 השבועות הקרובים
            {r?.n ? ` · משוב ממוצע ${r.avg_rating} (${r.n})` : ""}
          </p>
        </div>
        {me?.status !== "active" && <span className="chip border-[#e0c48a] bg-warn-soft">הפרופיל ממתין לאישור ולא מוצג למטופלים</span>}
      </div>

      {stale && (
        <div className="rounded-lg bg-warn-soft p-4 text-[15px]">
          לא עדכנת זמינות כבר שלושה שבועות. <Link href="/therapist/availability" className="font-medium text-accent underline">לעדכון הזמינות</Link>
        </div>
      )}

      {toMark.length > 0 && (
        <section>
          <h2 className="h2">לסמן הגעה</h2>
          <p className="mt-1 text-[15px] muted">סימון לוקח שנייה, ועוזר לשמור את המקומות למי שמגיע.</p>
          <ul className="mt-4 space-y-2">
            {toMark.map((a) => (
              <li key={a.id} className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <span>{fmtShort(a.starts_at)} · {a.client_first_name}</span>
                <AttendanceButtons id={a.id} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="h2">פגישות קרובות</h2>
        {upcoming.length === 0 ? (
          <p className="mt-4 muted">אין פגישות קרובות. {freeSlots.length === 0 && <Link href="/therapist/availability" className="text-accent underline">כדאי להוסיף זמינות</Link>}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {upcoming.map((a) => (
              <li key={a.id} className="card p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-lg font-semibold">{fmtDay(a.starts_at)} · {fmtTime(a.starts_at)}</p>
                  {a.client_phone && <a href={`tel:${a.client_phone}`} dir="ltr" className="text-sm text-accent">{a.client_phone}</a>}
                </div>
                <p className="mt-1">
                  {a.client_first_name}
                  {a.topic_name && <span className="muted"> · {a.topic_name}</span>}
                  {a.intensity && <span className="muted"> · עוצמה {a.intensity}/5</span>}
                </p>
                {a.intake_description && <p className="mt-3 rounded-lg bg-bg p-3 text-[15px]">“{a.intake_description}”</p>}
                <div className="mt-3"><ConcernButton id={a.id} /></div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {recent.length > 0 && (
        <section>
          <h2 className="h2">פגישות אחרונות</h2>
          <ul className="card mt-4 divide-y divide-line">
            {recent.map((a) => (
              <li key={a.id} className="flex flex-col gap-2 p-4 text-[15px] sm:flex-row sm:items-center sm:justify-between">
                <span>{fmtShort(a.starts_at)} · {a.client_first_name} <span className="chip mr-2">{STATUS_LABEL[a.status]}</span></span>
                <div className="flex gap-2">
                  {a.status === "attended" && <FollowupButton clientId={a.client_id} slots={freeSlots.slice(0, 12)} />}
                  {a.status === "attended" && <ConcernButton id={a.id} />}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
