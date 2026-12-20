import { createClient } from "@supabase/supabase-js";

// The browser's Supabase client: only used for signing in and out (Google) and for the session token
// the server functions receive. All data goes through server functions.
let client;
export function supabaseBrowser() {
  if (typeof window === "undefined") return null;
  client ??= createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_ANON_KEY, {
    auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}

// True when a session is stored (sync check, like the SDK's hasToken()).
export function hasStoredSession() {
  if (typeof window === "undefined") return false;
  try {
    return Object.keys(window.localStorage).some((k) => /^sb-.*-auth-token$/.test(k) && window.localStorage.getItem(k));
  } catch {
    return false;
  }
}

export async function currentAccessToken() {
  const sb = supabaseBrowser();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data.session?.access_token ?? null;
}
