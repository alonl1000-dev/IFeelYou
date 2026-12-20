import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { LogIn } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError } from "@/components/auth/parts";
import { safeReturnTo } from "@/lib/authReturnTo";
import { supabaseBrowser } from "@/lib/supabaseBrowser";

// Google sends the visitor back here with ?code=…; Supabase exchanges it for a session, then we go on.
function AuthCallback() {
  const [error, setError] = useState("");
  useEffect(() => {
    const returnTo = safeReturnTo();
    const params = new URLSearchParams(window.location.search);
    const desc = params.get("error_description");
    if (desc) {
      setError(desc);
      return;
    }
    const sb = supabaseBrowser();
    const go = () => window.location.replace(returnTo);
    sb.auth.getSession().then(async ({ data }) => {
      if (data.session) return go();
      const code = params.get("code");
      if (!code) return setError("הכניסה לא הושלמה. אפשר לנסות שוב.");
      const { error: e } = await sb.auth.exchangeCodeForSession(code);
      if (e) setError("הכניסה לא הושלמה. אפשר לנסות שוב.");
      else go();
    });
  }, []);
  return (
    <div dir="rtl" lang="he">
      <AuthLayout icon={LogIn} title="נכנסים…" subtitle="רק עוד רגע">
        <AuthError>{error}</AuthError>
        {error && <a href="/login" className="btn-link">חזרה לכניסה</a>}
      </AuthLayout>
    </div>
  );
}

export const Route = createFileRoute("/auth/callback")({ ssr: false, component: AuthCallback });
