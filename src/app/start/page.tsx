import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { fmtDate } from "@/lib/format";
import { ProfileStep } from "./ProfileStep";
import { IntakeWizard } from "./IntakeWizard";

export const metadata = { title: "שאלון היכרות" };

export default async function StartPage({ searchParams }: { searchParams: Promise<{ topic?: string; therapist?: string }> }) {
  const { topic, therapist } = await searchParams;
  const { supabase, user, profile } = await getSession();
  if (!user || !profile) redirect("/login?next=/start");
  if (profile.role !== "client") redirect(profile.role === "admin" ? "/admin" : "/therapist");

  if (profile.blocked_until && new Date(profile.blocked_until) > new Date()) {
    return (
      <div className="container-page max-w-xl py-16">
        <h1 className="h2">אי אפשר לקבוע פגישה כרגע</h1>
        <p className="mt-3 muted">
          בעקבות שתי פגישות שלא התקיימו או בוטלו באיחור, קביעת פגישות חסומה עד {fmtDate(profile.blocked_until)}.
          אם זו טעות או שהיה מצב חריג, אפשר לכתוב לנו ונבדוק.
        </p>
      </div>
    );
  }

  const { data: upcoming } = await supabase.rpc("my_appointments");
  if ((upcoming as { status: string; starts_at: string }[] | null)?.some((a) => a.status === "booked" && new Date(a.starts_at) > new Date())) {
    redirect("/me?has_upcoming=1");
  }

  const needsProfile = !profile.full_name || !profile.phone || !profile.is_adult_confirmed || !profile.accepted_terms_at;
  const [{ data: topics }, { data: methods }] = await Promise.all([
    supabase.from("topics").select("id, name, description").order("sort"),
    supabase.from("methods").select("id, name, description").order("id"),
  ]);

  return (
    <div className="container-page max-w-xl py-12">
      {needsProfile ? (
        <ProfileStep initialName={profile.full_name} initialPhone={profile.phone ?? ""} />
      ) : (
        <IntakeWizard topics={topics ?? []} methods={methods ?? []} initialTopic={topic ? Number(topic) : undefined} therapist={therapist} />
      )}
    </div>
  );
}
