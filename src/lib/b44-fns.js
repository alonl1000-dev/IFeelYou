import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { SCHEMAS } from "@/lib/b44/schemas";

const ENTITY_NAMES = Object.keys(SCHEMAS);

// Server functions behind the browser client (src/api/base44Client.js).

const isAdmin = (u) => u?.app_role === "admin" || u?.role === "admin";

// Entities the public site may read from the browser. Everything else, and every write, is admin-only
// (the admin screens are the only browser code that touches entities directly).
const PUBLIC_READ = new Set(["Settings", "ContentItem", "Topic", "Method", "PodcastEpisodes"]);
const READS = new Set(["list", "filter", "get"]);

export const getMe = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(({ context }) => context.user);

export const entityOp = createServerFn({ method: "POST" })
  .validator(
    z.object({
      entity: z.enum(ENTITY_NAMES),
      op: z.enum(["list", "filter", "get", "create", "bulkCreate", "update", "delete"]),
      args: z.array(z.any()).max(4),
    }),
  )
  .handler(async ({ data, context }) => {
    const b = context.getBase44();
    if (!(READS.has(data.op) && PUBLIC_READ.has(data.entity))) {
      const user = await b.auth.me().catch(() => null);
      if (!isAdmin(user)) throw Object.assign(new Error("Forbidden"), { status: 403 });
    }
    const result = await b.asServiceRole.entities[data.entity][data.op](...data.args);
    if (Array.isArray(result)) return { items: [...result], cursor: result.cursor ?? null };
    return { value: result };
  });

const MAX_UPLOAD = 10 * 1024 * 1024;

// FormData: file, visibility ("public" | "private"). Any signed-in user may upload (photos, certificates).
export const uploadFileFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator((fd) => {
    if (!(fd instanceof FormData)) throw new Error("Expected FormData");
    const file = fd.get("file");
    if (!file || typeof file === "string") throw new Error("Missing file");
    if (file.size > MAX_UPLOAD) throw new Error("הקובץ גדול מדי (עד 10MB)");
    return { file, isPublic: fd.get("visibility") === "public" };
  })
  .handler(async ({ data, context }) => {
    const Core = context.getBase44().asServiceRole.integrations.Core;
    return data.isPublic ? Core.UploadPublicFile({ file: data.file }) : Core.UploadPrivateFile({ file: data.file });
  });

// Signed URL for a private file: admins only (certificates are reviewed in the admin area).
export const signedUrlFn = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.object({ file_uri: z.string().min(1).max(500), expires_in: z.number().int().min(10).max(3600).optional() }))
  .handler(({ data, context }) => {
    if (!isAdmin(context.user)) throw Object.assign(new Error("Forbidden"), { status: 403 });
    return context.getBase44().asServiceRole.integrations.Core.CreateFileSignedUrl(data);
  });
