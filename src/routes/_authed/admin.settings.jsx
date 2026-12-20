import { createFileRoute } from "@tanstack/react-router";
import Card from "@/components/ui-kit/Card";
import AdminPage, { adminError, adminPending } from "@/components/admin/AdminPage";
import EntityForm from "@/components/admin/crud/EntityForm";
import useAdminAction from "@/components/admin/useAdminAction";
import { getSettingsAdmin, saveSettingsAdmin } from "@/lib/admin-content-fns";

const FIELDS = [
  { key: "cancel_window_hours", label: "חלון ביטול (שעות לפני הפגישה)", type: "number", required: true },
  { key: "min_lead_hours", label: "מינימום שעות מראש לקביעה", type: "number", required: true },
  { key: "max_days_ahead", label: "כמה ימים קדימה אפשר לקבוע", type: "number", required: true },
  { key: "session_minutes", label: "אורך פגישה (דקות)", type: "number", required: true },
  { key: "buffer_minutes", label: "הפסקה בין פגישות (דקות)", type: "number", required: true },
  { key: "match_window_days", label: "חלון ההתאמה (ימים)", type: "number", required: true },
  { key: "block_days", label: "משך חסימה (ימים)", type: "number", required: true },
  { key: "record_expiry_days", label: "תוקף אירוע התחייבות (ימים)", type: "number", required: true },
  { key: "emergency_lines", label: "קווי חירום (טקסט)", type: "textarea" },
];

export const Route = createFileRoute("/_authed/admin/settings")({
  loader: () => getSettingsAdmin(),
  pendingComponent: adminPending,
  errorComponent: adminError,
  component: SettingsAdmin,
});

function SettingsAdmin() {
  const s = Route.useLoaderData();
  const m = useAdminAction(saveSettingsAdmin, "ההגדרות נשמרו");
  return (
    <AdminPage title="הגדרות">
      <Card>
        <p className="mb-4 text-small text-muted-foreground">גרסת התנאים הנוכחית: {s.current_terms_version}. היא מתעדכנת מעמוד "תנאים ופרטיות".</p>
        <EntityForm fields={FIELDS} initial={s} saving={m.isPending}
          onSubmit={(f) => m.mutate({ ...Object.fromEntries(FIELDS.filter((x) => x.type === "number").map((x) => [x.key, Number(f[x.key])])), emergency_lines: f.emergency_lines || "" })} />
      </Card>
    </AdminPage>
  );
}