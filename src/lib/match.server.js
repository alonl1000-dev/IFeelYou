import { computeSlots } from "@/lib/slots.server";
import { approvedTherapistIdsForMethod, pageItems, publicTherapists } from "@/lib/public-data.server";
import { israelHour } from "@/lib/time.server";

const bucket = (iso) => {
  const h = israelHour(Date.parse(iso));
  return h < 12 ? "morning" : h < 17 ? "afternoon" : "evening";
};

// Up to 3 therapists for an intake, each with its 3 nearest slots in the preferred times.
export async function matchForIntake(sr, intake, settings) {
  const profiles = pageItems(
    await sr.entities.TherapistProfile.filter({ status: "active", topic_ids: intake.topic_id }, { limit: 200 }),
  );
  if (!profiles.length) return [];
  const window = settings.match_window_days;
  const { slots, weekLoad } = await computeSlots(sr, profiles, settings, window);
  const approved = new Set(intake.preferred_method_id ? await approvedTherapistIdsForMethod(sr, intake.preferred_method_id) : []);
  const prefs = intake.preferred_times?.length ? intake.preferred_times : null;
  const now = Date.now();

  const ranked = profiles
    .filter((p) => slots[p.id]?.length)
    .map((p) => {
      const all = slots[p.id];
      const preferred = prefs ? all.filter((s) => prefs.includes(bucket(s))) : all;
      let score = 0;
      if (approved.has(p.id)) score += 30;
      if (intake.preferred_therapist_gender && intake.preferred_therapist_gender !== "any" && p.gender === intake.preferred_therapist_gender) score += 20;
      if (prefs && preferred.length) score += 20;
      const days = (Date.parse(all[0]) - now) / 86400000;
      score += Math.max(0, 20 * (1 - days / window));
      if ((weekLoad[p.id] || 0) > 0.7) score -= 15;
      return { profile: p, score, slots: (preferred.length ? preferred : all).slice(0, 3) };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  const slotsMap = Object.fromEntries(ranked.map((r) => [r.profile.id, r.slots]));
  return publicTherapists(sr, ranked.map((r) => r.profile), { slotCount: 3, slotsMap });
}