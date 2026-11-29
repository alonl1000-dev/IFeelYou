"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export function CancelButton({ id, late }: { id: string; late: boolean }) {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!confirm) return <button className="btn-danger" onClick={() => setConfirm(true)}>ביטול פגישה</button>;
  return (
    <div className="w-full rounded-lg bg-danger-soft p-4 text-[15px]">
      <p>{late ? "נשארו פחות מ-12 שעות. הביטול ייחשב כביטול מאוחר." : "לבטל את הפגישה? המקום יעבור למישהו אחר."}</p>
      <div className="mt-3 flex gap-2">
        <button
          className="btn-danger"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            await createClient().rpc("cancel_appointment", { p_id: id });
            router.refresh();
          }}
        >
          כן, לבטל
        </button>
        <button className="btn-ghost" onClick={() => setConfirm(false)}>לא, להשאיר</button>
      </div>
    </div>
  );
}

export function LeaveWaitlist({ id }: { id: string }) {
  const router = useRouter();
  return (
    <button
      className="btn-ghost mt-2"
      onClick={async () => {
        await createClient().from("waitlist").update({ status: "cancelled" }).eq("id", id);
        router.refresh();
      }}
    >
      לצאת מתור ההמתנה
    </button>
  );
}

export function FeedbackForm({ id, label }: { id: string; label: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [more, setMore] = useState(false);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="card mt-4 space-y-4 p-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        await createClient().from("feedback").insert({ appointment_id: id, rating, comment, wants_followup: more });
        router.refresh();
      }}
    >
      <p className="text-[15px] muted">{label}</p>
      <fieldset>
        <legend className="label">כמה הפגישה עזרה לך?</legend>
        <div className="flex gap-2" role="radiogroup">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" role="radio" aria-checked={rating === n} onClick={() => setRating(n)}
              className={`h-11 w-11 rounded-lg border text-[15px] font-medium ${rating === n ? "border-accent bg-accent text-accent-ink" : "border-line"}`}>
              {n}
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="c" className="label">מה היה טוב, ומה אפשר לשפר? (לא חובה)</label>
        <textarea id="c" rows={2} className="field" value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>
      <label className="flex items-center gap-2 text-[15px]">
        <input type="checkbox" checked={more} onChange={(e) => setMore(e.target.checked)} className="accent-accent" />
        אשמח לפגישה נוספת עם אותו מטפל
      </label>
      <button className="btn-primary" disabled={!rating || busy}>שליחה</button>
    </form>
  );
}

export function DeleteAccount() {
  const router = useRouter();
  const [confirm, setConfirm] = useState(false);
  return confirm ? (
    <div className="rounded-lg bg-danger-soft p-4 text-[15px]">
      <p>כל המידע שלך, כולל השאלונים וההיסטוריה, יימחק לצמיתות. אי אפשר לבטל את זה.</p>
      <div className="mt-3 flex gap-2">
        <button
          className="btn-danger"
          onClick={async () => {
            const s = createClient();
            const { error } = await s.rpc("delete_my_account");
            if (!error) {
              await s.auth.signOut();
              router.push("/");
              router.refresh();
            }
          }}
        >
          כן, למחוק הכל
        </button>
        <button className="btn-ghost" onClick={() => setConfirm(false)}>ביטול</button>
      </div>
    </div>
  ) : (
    <button className="text-sm text-muted underline-offset-2 hover:underline" onClick={() => setConfirm(true)}>מחיקת החשבון וכל המידע</button>
  );
}
