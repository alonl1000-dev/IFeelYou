import { createFileRoute } from "@tanstack/react-router";
import CrudPage from "@/components/admin/crud/CrudPage";

const FIELDS = [
  { key: "name", label: "שם הנושא", required: true },
  { key: "description", label: "תיאור", type: "textarea" },
  { key: "sort_order", label: "סדר תצוגה", type: "number", default: 0 },
  { key: "is_active", label: "פעיל (מופיע בשאלון ובסינון)", type: "bool", default: true },
];

export const Route = createFileRoute("/_authed/admin/topics")({
  component: () => <CrudPage title="נושאים" entity="Topic" sort="sort_order" fields={FIELDS} describe={(r) => `סדר ${r.sort_order ?? 0}`} />,
});