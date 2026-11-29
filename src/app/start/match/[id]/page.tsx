import { notFound } from "next/navigation";
import { getSession } from "@/lib/session";
import { THERAPIST_SELECT, type TherapistRow } from "@/components/TherapistCard";
import { MatchList } from "./MatchList";

export const metadata = { title: "מטפלים מתאימים" };

export default async function MatchPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ therapist?: string }> }) {
  const { id } = await params;
  const { therapist: requested } = await searchParams;
  const { supabase } = await getSession();
  const { data: intake } = await supabase.from("intakes").select("id, topics(name)").eq("id", id).maybeSingle();
  if (!intake) notFound();

  const { data: matches } = await supabase.rpc("match_therapists", { p_intake: id });
  const ids = ((matches as { therapist_id: string }[] | null) ?? []).map((m) => m.therapist_id);
  if (requested && !ids.includes(requested)) ids.unshift(requested);

  const horizon = new Date(Date.now() + 14 * 864e5).toISOString();
  const rows = await Promise.all(
    ids.slice(0, 3).map(async (tid) => {
      const [{ data: t }, { data: slots }] = await Promise.all([
        supabase.from("therapists").select(THERAPIST_SELECT).eq("id", tid).maybeSingle(),
        supabase.rpc("therapist_slots", { p_therapist: tid, p_to: horizon }),
      ]);
      return t ? { t: t as unknown as TherapistRow, slots: ((slots as { starts_at: string }[] | null) ?? []).map((s) => s.starts_at).slice(0, 8) } : null;
    }),
  );
  const options = rows.filter((r): r is NonNullable<typeof r> => !!r && r.slots.length > 0);
  const topicName = (intake.topics as unknown as { name: string } | null)?.name ?? "";

  return (
    <div className="container-page max-w-3xl py-12">
      <MatchList intakeId={id} topicName={topicName} options={options} />
    </div>
  );
}
