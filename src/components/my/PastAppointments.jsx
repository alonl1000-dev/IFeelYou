import { Link } from "@tanstack/react-router";
import { formatDateTime } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/labels";

export default function PastAppointments({ items }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="past-title">
      <h2 id="past-title" className="text-section-title">פגישות קודמות</h2>
      <ul className="mt-4 divide-y divide-border rounded-[12px] border border-border bg-surface">
        {items.map((a) => (
          <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 p-4">
            <div>
              <p className="font-semibold">{a.therapist.name}</p>
              <p className="text-small text-muted-foreground">{formatDateTime(a.start_at)} · {STATUS_LABEL[a.status]}</p>
            </div>
            {a.status === "completed" && !a.has_feedback && (
              <Link to="/feedback/$appointmentId" params={{ appointmentId: a.id }} className="btn-link">לתת משוב</Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}