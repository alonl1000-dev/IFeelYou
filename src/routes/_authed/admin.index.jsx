import { Link, createFileRoute } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import Card from "@/components/ui-kit/Card";
import AdminPage, { adminError, adminPending } from "@/components/admin/AdminPage";
import TopicBalance from "@/components/admin/TopicBalance";
import { getAdminDashboard } from "@/lib/admin-dashboard-fns";

export const Route = createFileRoute("/_authed/admin/")({
  loader: () => getAdminDashboard(),
  pendingComponent: adminPending,
  errorComponent: adminError,
  component: Dashboard,
});

function Dashboard() {
  const d = Route.useLoaderData();
  const stats = [["ממתינים בתור", d.stats.waiting], ["מועדים פנויים ב-7 ימים", d.stats.freeSlots], ["פגישות השבוע", d.stats.weekAppts], ["אי הגעה ב-30 יום", `${d.stats.noShowPct}%`]];
  const pending = [
    ["/admin/applications", "מועמדויות חדשות", d.pending.newApps],
    ["/admin/therapists", "שיטות לאישור", d.pending.pendingMethods],
    ["/admin/appointments", "פגישות שלא סומנו", d.pending.pendingMark],
    ["/admin/audit", "הודעות שנכשלו (7 ימים)", d.pending.failed],
  ];
  return (
    <AdminPage title="לוח בקרה">
      {d.openSafety > 0 && (
        <Link to="/admin/safety" className="flex items-center gap-3 rounded-[12px] bg-warning p-4 font-semibold text-primary-foreground">
          <AlertTriangle className="h-6 w-6" aria-hidden="true" />{d.openSafety} פניות רגישות פתוחות, לטיפול עכשיו
        </Link>
      )}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map(([label, value]) => (
          <Card key={label}><p className="text-[32px] font-semibold leading-tight">{value}</p><p className="text-small text-muted-foreground">{label}</p></Card>
        ))}
      </div>
      <Card><TopicBalance topics={d.topics} /></Card>
      <Card>
        <h2 className="text-section-title">פעולות ממתינות</h2>
        <ul className="mt-3 divide-y divide-border">
          {pending.map(([to, label, n]) => (
            <li key={label}><Link to={to} className="flex min-h-[48px] items-center justify-between hover:text-primary"><span>{label}</span><span className="font-semibold">{n}</span></Link></li>
          ))}
        </ul>
      </Card>
    </AdminPage>
  );
}