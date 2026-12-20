import { computeSlots, loadSettings } from "@/lib/slots.server";

const items = (page) => (Array.isArray(page) ? page : page.items);

// Shapes active profiles for public display: only public fields, approved methods, topic names, next slots.
export async function publicTherapists(sr, profiles, { slotCount = 1, slotsMap } = {}) {
  if (!profiles.length) return [];
  const ids = profiles.map((p) => p.id);
  const [tms, methods, topics, settings] = await Promise.all([
    sr.entities.TherapistMethod.filter({ therapist_id: { $in: ids }, status: "approved" }, { limit: 500 }).then(items),
    sr.entities.Method.filter({ is_active: true }, { limit: 200 }).then(items),
    sr.entities.Topic.filter({ is_active: true }, { limit: 200 }).then(items),
    loadSettings(sr),
  ]);
  const slots = slotsMap ?? (await computeSlots(sr, profiles, settings)).slots;
  const methodName = Object.fromEntries(methods.map((m) => [m.id, m.name]));
  const topicName = Object.fromEntries(topics.map((t) => [t.id, t.name]));

  return profiles.map((p) => ({
    id: p.id,
    display_name: p.display_name,
    photo_url: p.photo_url || null,
    bio: p.bio || "",
    gender: p.gender || null,
    languages: p.languages || [],
    methods: tms.filter((tm) => tm.therapist_id === p.id && methodName[tm.method_id]).map((tm) => methodName[tm.method_id]),
    topics: (p.topic_ids || []).map((id) => topicName[id]).filter(Boolean),
    slots: (slots[p.id] || []).slice(0, slotCount),
  }));
}

export async function approvedTherapistIdsForMethod(sr, methodId) {
  const tms = await sr.entities.TherapistMethod.filter({ method_id: methodId, status: "approved" }, { limit: 500 }).then(items);
  return [...new Set(tms.map((t) => t.therapist_id))];
}

export const pageItems = items;