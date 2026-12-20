import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { approvedTherapistIdsForMethod, pageItems, publicTherapists } from "@/lib/public-data.server";

const sr = (context) => context.getBase44().asServiceRole;
const ID = z.string().min(1).max(64);

// Public: active therapists, optionally filtered by topic and approved method; sorted by nearest slot.
export const listPublicTherapists = createServerFn({ method: "GET" })
  .validator(z.object({ topic: ID.optional(), method: ID.optional(), limit: z.number().int().min(1).max(60).optional() }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const query = { status: "active" };
    if (data.topic) query.topic_ids = data.topic;
    if (data.method) query.id = { $in: await approvedTherapistIdsForMethod(s, data.method) };
    const profiles = pageItems(await s.entities.TherapistProfile.filter(query, { limit: 60 }));
    const list = await publicTherapists(s, profiles);
    list.sort((a, b) => (a.slots[0] ? Date.parse(a.slots[0]) : Infinity) - (b.slots[0] ? Date.parse(b.slots[0]) : Infinity));
    return list.slice(0, data.limit ?? 60);
  });

// Public: one active therapist with the 3 nearest slots; null when missing or not active.
export const getPublicTherapist = createServerFn({ method: "GET" })
  .validator(z.object({ id: ID }))
  .handler(async ({ data, context }) => {
    const s = sr(context);
    const profile = await s.entities.TherapistProfile.get(data.id).catch((e) => {
      if (e.status === 404) return null;
      throw e;
    });
    if (!profile || profile.status !== "active") return null;
    const [t] = await publicTherapists(s, [profile], { slotCount: 3 });
    return t;
  });

export const getFilters = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const b = context.getBase44();
  const [topics, methods] = await Promise.all([
    b.entities.Topic.filter({ is_active: true }, { sort: "sort_order", limit: 100 }).then(pageItems),
    b.entities.Method.filter({ is_active: true }, { sort: "name", limit: 100 }).then(pageItems),
  ]);
  return {
    topics: topics.map((t) => ({ id: t.id, name: t.name, description: t.description || "" })),
    methods: methods.map((m) => ({ id: m.id, name: m.name })),
  };
});

// Public: published content of the given types.
export const listContent = createServerFn({ method: "GET" })
  .validator(z.object({ types: z.array(z.enum(["podcast", "video", "article", "faq", "legal"])).min(1).max(5) }))
  .handler(async ({ data, context }) => {
    const rows = pageItems(
      await context.getBase44().entities.ContentItem.filter(
        { is_published: true, type: { $in: data.types } },
        { sort: "sort_order", limit: 100 },
      ),
    );
    return rows.map((r) => ({ id: r.id, type: r.type, title: r.title, body: r.body || "", url: r.url || "" }));
  });

// Public: podcast episodes in display order.
export const listPodcastEpisodes = createServerFn({ method: "GET" }).handler(async ({ context }) => {
  const rows = pageItems(await context.getBase44().entities.PodcastEpisodes.filter({}, { sort: "order", limit: 100 }));
  return rows.map((r) => ({
    id: r.id,
    title: r.title,
    description: r.description || "",
    episode_label: r.episode_label || "",
    media_url: r.media_url || "",
    thumbnail_url: r.thumbnail_url || "",
  }));
});

// Public: a visitor suggests a topic for a future episode.
export const suggestPodcastTopic = createServerFn({ method: "POST" })
  .validator(z.object({ name: z.string().trim().max(80).optional(), topic: z.string().trim().min(3).max(500) }))
  .handler(async ({ data, context }) => {
    await sr(context).entities.PodcastTopicSuggestions.create({ name: data.name || "", topic: data.topic });
    return { ok: true };
  });