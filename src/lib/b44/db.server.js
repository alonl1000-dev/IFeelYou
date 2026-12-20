// Entity storage on Supabase Postgres, with the same API the Base44 SDK gave the app:
// entities.X.list / filter / get / create / bulkCreate / update / updateMany / delete / deleteMany.
// Every record lives in public.entity_records (entity, id, data jsonb, created_date, updated_date, created_by);
// the table has RLS on and no policies, so only this server (service role key) can reach it.
import { randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { SCHEMAS } from "@/lib/b44/schemas";

const TABLE = "entity_records";
const COLUMNS = new Set(["id", "created_date", "updated_date", "created_by"]);
const DEFAULT_LIMIT = 1000;

let admin;
export function supabaseAdmin() {
  if (!admin) {
    const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !key) throw new Error("SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are not set");
    admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return admin;
}

export const newId = () => randomBytes(12).toString("hex");

class EntityError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const toRecord = (row) => ({ ...row.data, id: row.id, created_date: row.created_date, updated_date: row.updated_date, created_by: row.created_by });

// A page of results: an array (so `const [first] = …` and `.length` work) that also carries
// `.items` and `.cursor`, like the SDK's paged answers.
function page(records, cursor) {
  const arr = [...records];
  Object.defineProperty(arr, "items", { value: arr, enumerable: false });
  Object.defineProperty(arr, "cursor", { value: cursor ?? null, enumerable: false });
  return arr;
}

const textOf = (v) => (v === null || v === undefined ? v : typeof v === "string" ? v : JSON.stringify(v).replace(/^"|"$/g, ""));
const listOf = (vals) => `(${vals.map((v) => `"${String(textOf(v)).replace(/"/g, '\\"')}"`).join(",")})`;
const unescapeRegex = (s) => s.replace(/\\(.)/g, "$1");

function applyField(q, entity, field, cond) {
  const schema = SCHEMAS[entity] || { arrays: [] };
  const isCol = COLUMNS.has(field);
  const text = isCol ? field : `data->>${field}`;
  const json = `data->${field}`;
  const isArray = schema.arrays.includes(field);

  if (cond === null) return q.is(isCol ? field : json, null);
  if (typeof cond !== "object" || Array.isArray(cond)) {
    if (isArray && !Array.isArray(cond)) return q.filter(json, "cs", JSON.stringify([cond]));
    if (Array.isArray(cond)) return q.eq(json, JSON.stringify(cond));
    return q.eq(text, textOf(cond));
  }
  for (const [op, v] of Object.entries(cond)) {
    switch (op) {
      case "$eq": q = applyField(q, entity, field, v); break;
      case "$ne": q = v === null ? q.not(isCol ? field : json, "is", null) : q.or(`${text}.neq.${textOf(v)},${text}.is.null`); break;
      case "$in":
        if (!v.length) return q.eq("id", "__none__");
        q = isArray ? q.or(v.map((x) => `${json}.cs.${JSON.stringify([x])}`).join(",")) : q.in(text, v.map(textOf));
        break;
      case "$nin": if (v.length) q = q.not(text, "in", listOf(v)); break;
      case "$gt": q = q.gt(text, textOf(v)); break;
      case "$gte": q = q.gte(text, textOf(v)); break;
      case "$lt": q = q.lt(text, textOf(v)); break;
      case "$lte": q = q.lte(text, textOf(v)); break;
      case "$exists": q = v ? q.not(isCol ? field : json, "is", null) : q.is(isCol ? field : json, null); break;
      case "$regex": q = q.ilike(text, `%${unescapeRegex(String(v))}%`); break;
      case "$options": break;
      default: throw new EntityError(`Unsupported filter operator ${op}`, 400);
    }
  }
  return q;
}

function applyQuery(q, entity, query = {}) {
  for (const [field, cond] of Object.entries(query || {})) q = applyField(q, entity, field, cond);
  return q;
}

function applySort(q, sort) {
  if (!sort) return q.order("created_date", { ascending: true });
  for (const part of String(sort).split(",")) {
    const desc = part.startsWith("-");
    const field = part.replace(/^[-+]/, "");
    q = q.order(COLUMNS.has(field) ? field : `data->${field}`, { ascending: !desc, nullsFirst: false });
  }
  return q.order("id", { ascending: true });
}

// The SDK accepts filter(query, { sort, limit, cursor }) and the older filter(query, sort, limit, skip).
function normOpts(a, b, c) {
  if (a && typeof a === "object") return { sort: a.sort, limit: a.limit, cursor: a.cursor, skip: a.skip };
  return { sort: a, limit: b, skip: c };
}

function stripMeta(data) {
  const out = { ...data };
  for (const k of COLUMNS) delete out[k];
  return out;
}

function entityApi(entity, { actorEmail } = {}) {
  const db = () => supabaseAdmin().from(TABLE);
  const schema = SCHEMAS[entity] || { defaults: {} };

  async function find(query, opts = {}) {
    const limit = Math.min(Number(opts.limit) || DEFAULT_LIMIT, 5000);
    const offset = Number(opts.cursor ?? opts.skip ?? 0) || 0;
    let q = db().select("*").eq("entity", entity);
    q = applyQuery(q, entity, query);
    q = applySort(q, opts.sort).range(offset, offset + limit); // one extra row tells whether there is a next page
    const { data, error } = await q;
    if (error) throw new EntityError(error.message, 500);
    const more = data.length > limit;
    return page(data.slice(0, limit).map(toRecord), more ? String(offset + limit) : null);
  }

  async function get(id) {
    const { data, error } = await db().select("*").eq("entity", entity).eq("id", String(id)).maybeSingle();
    if (error) throw new EntityError(error.message, 500);
    if (!data) throw new EntityError(`${entity} ${id} not found`, 404);
    return toRecord(data);
  }

  function rowFor(fields) {
    const { id, ...rest } = fields || {};
    return {
      entity,
      id: id ? String(id) : newId(),
      data: { ...schema.defaults, ...stripMeta(rest) },
      created_by: actorEmail ?? null,
    };
  }

  async function create(fields) {
    const { data, error } = await db().insert(rowFor(fields)).select("*").single();
    if (error) throw new EntityError(error.message, 500);
    return toRecord(data);
  }

  async function bulkCreate(list) {
    if (!list?.length) return [];
    const { data, error } = await db().insert(list.map(rowFor)).select("*");
    if (error) throw new EntityError(error.message, 500);
    return data.map(toRecord);
  }

  async function update(id, patch) {
    const current = await get(id);
    const next = { ...stripMeta(current), ...stripMeta(patch) };
    for (const [k, v] of Object.entries(next)) if (v === undefined) delete next[k];
    const { data, error } = await db()
      .update({ data: next, updated_date: new Date().toISOString() })
      .eq("entity", entity)
      .eq("id", String(id))
      .select("*")
      .single();
    if (error) throw new EntityError(error.message, 500);
    return toRecord(data);
  }

  async function updateMany(query, change) {
    const patch = change?.$set ?? change;
    const rows = await find(query, { limit: 5000 });
    for (const r of rows) await update(r.id, patch);
    return { updated: rows.length };
  }

  async function remove(id) {
    const { error } = await db().delete().eq("entity", entity).eq("id", String(id));
    if (error) throw new EntityError(error.message, 500);
    return { success: true };
  }

  async function deleteMany(query) {
    const rows = await find(query, { limit: 5000 });
    if (!rows.length) return { deleted: 0 };
    const { error } = await db().delete().eq("entity", entity).in("id", rows.map((r) => r.id));
    if (error) throw new EntityError(error.message, 500);
    return { deleted: rows.length };
  }

  async function count(query) {
    let q = db().select("id", { count: "exact", head: true }).eq("entity", entity);
    q = applyQuery(q, entity, query);
    const { count: n, error } = await q;
    if (error) throw new EntityError(error.message, 500);
    return n ?? 0;
  }

  // aggregate({ query, groupBy, avg: [field] }) → { rows: [{ [groupBy], count, avg_<field> }] }, done in memory.
  async function aggregate({ query = {}, groupBy, avg = [] } = {}) {
    const rows = await find(query, { limit: 5000 });
    const groups = new Map();
    for (const r of rows) {
      const key = groupBy ? r[groupBy] ?? null : null;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(r);
    }
    return {
      rows: [...groups.entries()].map(([key, list]) => {
        const out = { count: list.length };
        if (groupBy) out[groupBy] = key;
        for (const f of avg) {
          const nums = list.map((r) => Number(r[f])).filter((n) => Number.isFinite(n));
          out[`avg_${f}`] = nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : null;
        }
        return out;
      }),
    };
  }

  async function bulkUpdate(list) {
    const out = [];
    for (const { id, ...patch } of list || []) out.push(await update(id, patch));
    return out;
  }

  return {
    count,
    aggregate,
    bulkUpdate,
    list: (a, b, c) => find({}, normOpts(a, b, c)),
    filter: (query, a, b, c) => find(query, normOpts(a, b, c)),
    get,
    create,
    bulkCreate,
    update,
    updateMany,
    delete: remove,
    deleteMany,
  };
}

// `entities.Appointment`, `entities.User`, … for any entity name.
export function makeEntities(opts) {
  const cache = {};
  return new Proxy({}, { get: (_t, name) => (typeof name === "string" ? (cache[name] ??= entityApi(name, opts)) : undefined) });
}

export const ENTITY_NAMES = Object.keys(SCHEMAS);
