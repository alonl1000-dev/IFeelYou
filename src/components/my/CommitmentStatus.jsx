import { formatDay } from "@/lib/format";

export default function CommitmentStatus({ commitment }) {
  if (commitment.blocked_until) {
    return (
      <div role="status" className="rounded-[12px] border border-warning bg-surface p-4">
        <p className="font-semibold text-warning">אפשר לקבוע פגישה שוב החל מ{formatDay(commitment.blocked_until)}.</p>
        <p className="mt-1 text-small text-muted-foreground">
          אם צריך לדבר עם מישהו עכשיו: ער"ן <a href="tel:1201" className="font-semibold underline">1201</a> · מד"א <a href="tel:101" className="font-semibold underline">101</a>
        </p>
      </div>
    );
  }
  const text = commitment.active === 1
    ? "יש ביטול מאוחר או אי הגעה אחד ב-90 הימים האחרונים. אירוע נוסף יחסום קביעת פגישות ל-30 יום."
    : "הכל תקין. תודה ששומרים על הזמן של המטפלים.";
  return <p className="text-muted-foreground">{text}</p>;
}