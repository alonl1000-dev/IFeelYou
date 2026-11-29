"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({ next }: { next: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "code">("email");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const supabase = createClient();

  async function sendCode(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    setBusy(false);
    if (error) setError("לא הצלחנו לשלוח קוד. בדקו את כתובת המייל ונסו שוב.");
    else setStep("code");
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { data, error } = await supabase.auth.verifyOtp({ email: email.trim(), token: code.trim(), type: "email" });
    if (error || !data.user) {
      setBusy(false);
      setError("הקוד לא נכון או שפג תוקפו.");
      return;
    }
    const { data: p } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
    const dest = next !== "/me" ? next : p?.role === "admin" ? "/admin" : p?.role === "therapist" ? "/therapist" : "/me";
    router.replace(dest);
    router.refresh();
  }

  return step === "email" ? (
    <form onSubmit={sendCode} className="mt-8 space-y-4">
      <div>
        <label htmlFor="email" className="label">מייל</label>
        <input id="email" type="email" required autoComplete="email" dir="ltr" className="field text-right" value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? "שולח..." : "שלחו לי קישור כניסה"}</button>
    </form>
  ) : (
    <form onSubmit={verify} className="mt-8 space-y-4">
      <p className="text-[15px]">שלחנו מייל ל-<span dir="ltr">{email}</span>. אפשר ללחוץ על הקישור שבמייל (באותו דפדפן), או להקליד כאן את הקוד אם הופיע במייל.</p>
      <div>
        <label htmlFor="code" className="label">הקוד מהמייל</label>
        <input id="code" inputMode="numeric" autoComplete="one-time-code" required dir="ltr" className="field text-center text-xl tracking-[0.4em]" maxLength={10} value={code} onChange={(e) => setCode(e.target.value)} autoFocus />
      </div>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? "בודק..." : "כניסה"}</button>
      <button type="button" className="btn-ghost w-full" onClick={() => setStep("email")}>החלפת מייל</button>
    </form>
  );
}
