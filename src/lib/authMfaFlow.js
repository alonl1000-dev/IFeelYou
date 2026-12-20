import { base44 } from "@/api/base44Client";

// Google sign-in through Supabase Auth; comes back to /auth/callback, then to `returnTo`.
export function signInWithProvider(provider, returnTo) {
  return base44.auth.loginWithProvider(provider, returnTo);
}
