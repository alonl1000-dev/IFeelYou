import { getSession } from "@/lib/session";
import { AvailabilityEditor } from "./AvailabilityEditor";

export const metadata = { title: "זמינות" };

export default async function AvailabilityPage() {
  const { supabase, user } = await getSession();
  const [{ data: rules }, { data: ex }, { data: t }] = await Promise.all([
    supabase.from("availability_rules").select("id, weekday, start_time, end_time").eq("therapist_id", user!.id).order("weekday").order("start_time"),
    supabase.from("availability_exceptions").select("id, day, kind").eq("therapist_id", user!.id).gte("day", new Date().toISOString().slice(0, 10)).order("day"),
    supabase.from("therapists").select("max_weekly").eq("id", user!.id).single(),
  ]);
  return (
    <div className="max-w-2xl">
      <h1 className="h1">זמינות</h1>
      <p className="mt-2 muted">מגדירים פעם אחת שעות קבועות בשבוע. המערכת פותחת מהן מועדים של 45 דקות, החל מ-12 שעות קדימה ועד 3 שבועות.</p>
      <AvailabilityEditor therapistId={user!.id} rules={rules ?? []} exceptions={ex ?? []} maxWeekly={t?.max_weekly ?? 3} />
    </div>
  );
}
