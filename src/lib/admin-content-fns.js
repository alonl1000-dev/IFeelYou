import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { adminClient, audit, usersById, ids } from "@/lib/admin.server";
import { loadSettings } from "@/lib/slots.server";
import { pageItems } from "@/lib/public-data.server";

const num = (min, max) => z.number().min(min).max(max);

// Legal pages (terms, privacy, …). A material update raises current_terms_version, so everyone re-accepts.
export const saveLegalContent = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ id: z.string().max(64).optional(), title: z.string().trim().min(2).max(120), body: z.string().max(50000), is_published: z.boolean(), material: z.boolean() }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const { id, material, ...fields } = data;
    const item = id ? await s.entities.ContentItem.update(id, fields) : await s.entities.ContentItem.create({ ...fields, type: "legal" });
    let version = null;
    if (material) {
      const [row] = await s.entities.Settings.list();
      const current = row?.current_terms_version ?? "1.0";
      const [major] = current.split(".");
      version = `${Number(major) + 1}.0`;
      row ? await s.entities.Settings.update(row.id, { current_terms_version: version }) : await s.entities.Settings.create({ current_terms_version: version });
    }
    await audit(s, context, material ? "terms_version_bump" : "legal_update", "ContentItem", item.id, { title: data.title, version });
    return { version };
  });

export const getSettingsAdmin = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async ({ context }) => loadSettings(adminClient(context)));

export const saveSettingsAdmin = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({
    cancel_window_hours: num(0, 72), min_lead_hours: num(0, 72), max_days_ahead: num(1, 90), session_minutes: num(15, 120),
    buffer_minutes: num(0, 60), match_window_days: num(1, 60), block_days: num(0, 365), record_expiry_days: num(1, 365),
    emergency_lines: z.string().max(1000).optional(),
  }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const [row] = await s.entities.Settings.list();
    row ? await s.entities.Settings.update(row.id, data) : await s.entities.Settings.create(data);
    await audit(s, context, "settings_update", "Settings", row?.id, data);
    return { ok: true };
  });

export const listAuditLog = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ action: z.string().max(60).optional(), cursor: z.string().max(200).optional() }))
  .handler(async ({ data, context }) => {
    const s = adminClient(context);
    const page = await s.entities.AuditLog.filter(data.action ? { action: data.action } : {}, { sort: "-at", limit: 50, cursor: data.cursor });
    const items = pageItems(page);
    const users = await usersById(s, ids(items, "actor_id"));
    return {
      items: items.map((l) => ({ id: l.id, at: l.at, action: l.action, entity: l.entity, details: l.details, actor: users[l.actor_id]?.full_name || users[l.actor_id]?.email || "—" })),
      next: page.has_more ? page.next_cursor : null,
    };
  });