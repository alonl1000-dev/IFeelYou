import { requireRole } from "@/lib/session";
import { fmtDate, fmtShort } from "@/lib/format";
import { approveApplication, markRiskHandled, rejectApplication, setTherapistStatus } from "./actions";

export const metadata = { title: "ניהול" };
export const dynamic = "force-dynamic";

type Stats = {
  intakes_7d: number; booked_upcoming: number; waiting: number; waiting_over_14d: number; open_risk: number;
  pending_applications: number; active_therapists: number; stale_therapists: number; no_show_rate_30d: number;
  avg_rating: number | null; free_slots_7d: number;
  by_topic: { id: number; name: string; waiting: number; intakes_30d: number; therapists: number }[];
};

function Stat({ label, value, tone }: { label: string; value: string | number; tone?: "warn" | "danger" }) {
  return (
    <div className={`card p-4 ${tone === "danger" ? "border-danger/40 bg-danger-soft" : tone === "warn" ? "bg-warn-soft" : ""}`}>
      <p className="text-sm muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums">{value}</p>
    </div>
  );
}

export default async function AdminPage() {
  const { supabase } = await requireRole("admin");
  const [{ data: s }, { data: risk }, { data: apps }, { data: therapists }] = await Promise.all([
    supabase.rpc("admin_stats"),
    supabase.rpc("admin_risk_reports"),
    supabase.from("therapist_applications").select("*").eq("status", "pending").order("created_at"),
    supabase.rpc("admin_therapists"),
  ]);
  const st = s as Stats;
  type RiskRow = {
    id: string; created_at: string; source: string; note: string; handled: boolean; client_name: string; client_phone: string | null;
    client_email: string; intake_description: string | null; intensity: number | null; topic_name: string | null;
  };
  const openRisk = ((risk as RiskRow[] | null) ?? []).filter((r) => !r.handled);

  return (
    <div className="container-page space-y-12 py-10">
      <h1 className="h1">לוח בקרה</h1>

      {openRisk.length > 0 && (
        <section>
          <h2 className="h2 text-danger">פניות רגישות שלא טופלו ({openRisk.length})</h2>
          <ul className="mt-4 space-y-3">
            {openRisk.map((r) => (
              <li key={r.id} className="card border-danger/40 p-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-semibold">{r.client_name || "ללא שם"} · <a href={`tel:${r.client_phone}`} dir="ltr" className="text-accent">{r.client_phone}</a> · <span dir="ltr">{r.client_email}</span></p>
                  <span className="text-sm muted">{fmtShort(r.created_at)} · {r.source === "intake" ? "מהשאלון" : "דיווח מטפל"}</span>
                </div>
                <p className="mt-2 text-[15px]">{r.note}</p>
                {r.intake_description && <p className="mt-2 rounded-lg bg-bg p-3 text-[15px]">{r.topic_name} · עוצמה {r.intensity}/5 · “{r.intake_description}”</p>}
                <form action={markRiskHandled.bind(null, r.id)} className="mt-3"><button className="btn-secondary py-2">סימון כטופל</button></form>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        <Stat label="שאלונים ב-7 ימים" value={st.intakes_7d} />
        <Stat label="פגישות קרובות" value={st.booked_upcoming} />
        <Stat label="מועדים פנויים ב-7 ימים" value={st.free_slots_7d} tone={st.free_slots_7d < st.waiting ? "warn" : undefined} />
        <Stat label="בתור ההמתנה" value={st.waiting} tone={st.waiting_over_14d > 0 ? "danger" : st.waiting > 0 ? "warn" : undefined} />
        <Stat label="אי-הגעה וביטול מאוחר, 30 יום" value={`${st.no_show_rate_30d}%`} tone={st.no_show_rate_30d > 10 ? "warn" : undefined} />
        <Stat label="משוב ממוצע" value={st.avg_rating ?? "—"} />
        <Stat label="מטפלים פעילים" value={st.active_therapists} />
        <Stat label="לא עדכנו זמינות 3 שבועות" value={st.stale_therapists} tone={st.stale_therapists > 0 ? "warn" : undefined} />
      </section>

      <section>
        <h2 className="h2">ביקוש מול היצע לפי נושא</h2>
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-[15px]">
            <thead className="text-right text-sm muted">
              <tr className="border-b border-line"><th className="p-3 font-medium">נושא</th><th className="p-3 font-medium">שאלונים, 30 יום</th><th className="p-3 font-medium">בתור</th><th className="p-3 font-medium">מטפלים פעילים</th></tr>
            </thead>
            <tbody>
              {st.by_topic.map((t) => (
                <tr key={t.id} className="border-b border-line last:border-0">
                  <td className="p-3">{t.name}</td>
                  <td className="p-3 tabular-nums">{t.intakes_30d}</td>
                  <td className={`p-3 tabular-nums ${t.waiting > 0 ? "font-semibold text-danger" : ""}`}>{t.waiting}</td>
                  <td className={`p-3 tabular-nums ${t.therapists < 2 ? "text-danger" : ""}`}>{t.therapists}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2 className="h2">בקשות הצטרפות ({apps?.length ?? 0})</h2>
        {!apps?.length ? <p className="mt-3 muted">אין בקשות ממתינות.</p> : (
          <ul className="mt-4 space-y-3">
            {apps.map((a) => (
              <li key={a.id} className="card p-5">
                <p className="font-semibold">{a.full_name} <span className="font-normal muted">· {a.methods} · {a.years_experience} שנות ניסיון · {a.weekly_hours} שעות בשבוע</span></p>
                <p className="mt-1 text-sm muted"><span dir="ltr">{a.email}</span> · <span dir="ltr">{a.phone}</span> · {fmtDate(a.created_at)}</p>
                <p className="mt-2 text-[15px]"><span className="muted">הסמכות: </span>{a.credentials}</p>
                {a.motivation && <p className="mt-1 text-[15px] muted">{a.motivation}</p>}
                <div className="mt-3 flex gap-2">
                  <form action={async () => { "use server"; await approveApplication(a.id); }}><button className="btn-primary py-2">אישור ושליחת הזמנה</button></form>
                  <form action={rejectApplication.bind(null, a.id)}><button className="btn-ghost">דחייה</button></form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="h2">מטפלים</h2>
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full text-[15px]">
            <thead className="text-right text-sm muted">
              <tr className="border-b border-line"><th className="p-3 font-medium">שם</th><th className="p-3 font-medium">סטטוס</th><th className="p-3 font-medium">קרובות</th><th className="p-3 font-medium">התקיימו, 30 יום</th><th className="p-3 font-medium">משוב</th><th className="p-3 font-medium">זמינות עודכנה</th><th className="p-3" /></tr>
            </thead>
            <tbody>
              {(therapists as { id: string; display_name: string; status: string; upcoming: number; attended_30d: number; avg_rating: number | null; availability_updated_at: string; email: string }[] | null)?.map((t) => (
                <tr key={t.id} className="border-b border-line last:border-0">
                  <td className="p-3">{t.display_name}<div className="text-xs muted" dir="ltr">{t.email}</div></td>
                  <td className="p-3"><span className="chip">{t.status === "active" ? "פעיל" : t.status === "paused" ? "מושהה" : "ממתין"}</span></td>
                  <td className="p-3 tabular-nums">{t.upcoming}</td>
                  <td className="p-3 tabular-nums">{t.attended_30d}</td>
                  <td className={`p-3 tabular-nums ${t.avg_rating !== null && t.avg_rating < 3.5 ? "text-danger" : ""}`}>{t.avg_rating ?? "—"}</td>
                  <td className="p-3 text-sm">{fmtDate(t.availability_updated_at)}</td>
                  <td className="p-3">
                    <form action={setTherapistStatus.bind(null, t.id, t.status === "active" ? "paused" : "active")}>
                      <button className="btn-ghost py-1 text-sm">{t.status === "active" ? "השהיה" : "הפעלה"}</button>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
