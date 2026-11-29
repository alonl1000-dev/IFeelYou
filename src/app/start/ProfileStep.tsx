"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export function ProfileStep({ initialName, initialPhone }: { initialName: string; initialPhone: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: String(f.get("name")).trim(),
        phone: String(f.get("phone")).trim(),
        is_adult_confirmed: true,
        accepted_terms_at: new Date().toISOString(),
      })
      .eq("id", user!.id);
    setBusy(false);
    if (error) setError("השמירה נכשלה. נסו שוב.");
    else router.refresh();
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div>
        <p className="text-sm text-accent">לפני שמתחילים</p>
        <h1 className="h2 mt-1">כמה פרטים בסיסיים</h1>
        <p className="mt-1 muted">המטפל יראה רק את השם הפרטי שלך. הטלפון משמש רק לתיאום סביב הפגישה.</p>
      </div>
      <div><label className="label" htmlFor="name">שם מלא</label><input id="name" name="name" required defaultValue={initialName} className="field" autoComplete="name" /></div>
      <div><label className="label" htmlFor="phone">טלפון נייד</label><input id="phone" name="phone" type="tel" required defaultValue={initialPhone} dir="ltr" className="field text-right" autoComplete="tel" /></div>
      <label className="flex items-start gap-2 text-[15px]"><input type="checkbox" required className="mt-1.5 accent-accent" /> <span>אני בן/בת 18 ומעלה.</span></label>
      <label className="flex items-start gap-2 text-[15px]">
        <input type="checkbox" required className="mt-1.5 accent-accent" />
        <span>
          הבנתי שזו תמיכה ולא טיפול רפואי, ושהפגישה חינם כל עוד מגיעים או מבטלים עד 12 שעות לפני. קראתי את{" "}
          <Link href="/terms" target="_blank" className="text-accent underline">התנאים ומדיניות הפרטיות</Link>.
        </span>
      </label>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <button className="btn-primary w-full" disabled={busy}>{busy ? "שומר..." : "המשך לשאלון"}</button>
    </form>
  );
}
