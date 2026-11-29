import { getSession } from "@/lib/session";
import { ProfileEditor } from "./ProfileEditor";

export const metadata = { title: "פרופיל" };

export default async function TherapistProfile() {
  const { supabase, user } = await getSession();
  const [{ data: t }, { data: pv }, { data: methods }, { data: topics }, { data: tm }, { data: tt }] = await Promise.all([
    supabase.from("therapists").select("display_name, title, bio, photo_url, gender, years_experience").eq("id", user!.id).single(),
    supabase.from("therapist_private").select("meeting_link").eq("therapist_id", user!.id).maybeSingle(),
    supabase.from("methods").select("id, name").order("id"),
    supabase.from("topics").select("id, name").order("sort"),
    supabase.from("therapist_methods").select("method_id").eq("therapist_id", user!.id),
    supabase.from("therapist_topics").select("topic_id").eq("therapist_id", user!.id),
  ]);
  return (
    <div className="max-w-2xl">
      <h1 className="h1">הפרופיל שלי</h1>
      <p className="mt-2 muted">כך המטופלים רואים אותך. תמונה אמיתית ותיאור קצר בגוף ראשון מעלים מאוד את הסיכוי שיבחרו בך.</p>
      <ProfileEditor
        id={user!.id}
        t={t!}
        meetingLink={pv?.meeting_link ?? ""}
        methods={methods ?? []}
        topics={topics ?? []}
        myMethods={(tm ?? []).map((x) => x.method_id)}
        myTopics={(tt ?? []).map((x) => x.topic_id)}
      />
    </div>
  );
}
