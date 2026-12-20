import { Link } from "@tanstack/react-router";

const LINKS = [
  ["/admin", "לוח בקרה"],
  ["/admin/safety", "פניות רגישות"],
  ["/admin/applications", "מועמדויות"],
  ["/admin/therapists", "מטפלים"],
  ["/admin/users", "משתמשים ותפקידים"],
  ["/admin/appointments", "פגישות"],
  ["/admin/waitlist", "תור המתנה"],
  ["/admin/commitments", "רשומות התחייבות"],
  ["/admin/content", "תוכן"],
  ["/admin/podcast", "זמן איכות"],
  ["/admin/legal", "תנאים ופרטיות"],
  ["/admin/topics", "נושאים"],
  ["/admin/methods", "שיטות"],
  ["/admin/settings", "הגדרות"],
  ["/admin/audit", "יומן פעולות"],
];

// Side menu on desktop, horizontal scroll strip on mobile.
export default function AdminNav() {
  return (
    <nav aria-label="תפריט ניהול" className="lg:w-56 lg:shrink-0">
      <ul className="flex gap-2 overflow-x-auto pb-2 lg:sticky lg:top-20 lg:flex-col lg:gap-1 lg:overflow-visible">
        {LINKS.map(([to, label]) => (
          <li key={to}>
            <Link
              to={to}
              activeOptions={{ exact: to === "/admin" }}
              className="flex min-h-[44px] items-center whitespace-nowrap rounded-[10px] px-3 hover:bg-primary-soft"
              activeProps={{ className: "bg-primary-soft font-semibold text-primary", "aria-current": "page" }}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}