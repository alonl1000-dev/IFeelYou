// The browser's `base44` client, kept at its old path and shape so the app's components work unchanged.
// Sign-in is Supabase Auth (Google); entities and files go through server functions (src/lib/b44-fns.js).
import { entityOp, getMe, signedUrlFn, uploadFileFn } from "@/lib/b44-fns";
import { hasStoredSession, supabaseBrowser } from "@/lib/supabaseBrowser";

const toPage = (r) => {
  const arr = [...(r.items || [])];
  Object.defineProperty(arr, "items", { value: arr, enumerable: false });
  Object.defineProperty(arr, "cursor", { value: r.cursor ?? null, enumerable: false });
  return arr;
};

function entity(name) {
  const call = async (op, ...args) => {
    const r = await entityOp({ data: { entity: name, op, args: args.filter((a) => a !== undefined) } });
    return "value" in r ? r.value : toPage(r);
  };
  return {
    list: (...a) => call("list", ...a),
    filter: (...a) => call("filter", ...a),
    get: (id) => call("get", id),
    create: (fields) => call("create", fields),
    bulkCreate: (list) => call("bulkCreate", list),
    update: (id, patch) => call("update", id, patch),
    delete: (id) => call("delete", id),
  };
}

const entityCache = {};
const entities = new Proxy({}, { get: (_t, name) => (typeof name === "string" ? (entityCache[name] ??= entity(name)) : undefined) });

const upload = (file, visibility) => {
  const fd = new FormData();
  fd.set("file", file);
  fd.set("visibility", visibility);
  return uploadFileFn({ data: fd });
};

const callbackUrl = (returnTo) => {
  const u = new URL("/auth/callback", window.location.origin);
  if (returnTo) u.searchParams.set("returnTo", returnTo);
  return u.href;
};

const auth = {
  hasToken: () => hasStoredSession(),
  me: () => getMe(),
  setToken: () => {},
  loginWithProvider: async (provider, returnTo) => {
    const { error } = await supabaseBrowser().auth.signInWithOAuth({
      provider,
      options: { redirectTo: callbackUrl(returnTo), queryParams: { prompt: "select_account" } },
    });
    if (error) throw error;
  },
  redirectToLogin: (fromUrl) => {
    const u = new URL("/login", window.location.origin);
    if (fromUrl) u.searchParams.set("returnTo", fromUrl);
    window.location.assign(u.href);
  },
  logout: async (redirectUrl) => {
    await supabaseBrowser()?.auth.signOut().catch(() => {});
    window.location.assign(redirectUrl || window.location.origin);
  },
};

export const base44 = {
  auth,
  entities,
  integrations: {
    Core: {
      UploadPublicFile: ({ file }) => upload(file, "public"),
      UploadPrivateFile: ({ file }) => upload(file, "private"),
      CreateFileSignedUrl: ({ file_uri, expires_in }) => signedUrlFn({ data: { file_uri, expires_in } }),
    },
  },
};
