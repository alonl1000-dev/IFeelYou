import { Link } from "@tanstack/react-router";

const LINKS = [
  { to: "/therapist", label: "לוח יומי", exact: true },
  { to: "/therapist/availability", label: "זמינות" },
  { to: "/therapist/tools", label: "כלים" },
  { to: "/therapist/feedback", label: "המשובים שלי" },
  { to: "/therapist/profile", label: "פרופיל" },
];

export default function TherapistNav({ profile }) {
  return (
    <div className="mb-6 space-y-3">
      {(profile.status !== "active" || profile.is_paused) && (
        <p role="status" className="rounded-[10px] border border-warning bg-surface p-3 text-small text-warning">
          {profile.status === "pending" && "הפרופיל ממתין להפעלה על ידי הצוות. "}
          {profile.status === "frozen" && "הפרופיל מוקפא על ידי הצוות. "}
          {profile.is_paused && "את/ה בהפסקה זמנית ולא מופיע/ה בהתאמה. "}
        </p>
      )}
      <nav aria-label="אזור המטפל" className="overflow-x-auto">
        <ul className="flex gap-2">
          {LINKS.map((l) => (
            <li key={l.to}>
              <Link
                to={l.to}
                activeOptions={{ exact: !!l.exact }}
                className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border border-input bg-surface px-4 font-semibold hover:border-primary"
                activeProps={{ className: "border-primary bg-primary-soft text-primary", "aria-current": "page" }}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}