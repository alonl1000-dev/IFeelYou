import { createFileRoute } from "@tanstack/react-router";
import CrudPage from "@/components/admin/crud/CrudPage";

const FIELDS = [
  { key: "name", label: "שם השיטה", required: true },
  { key: "description", label: "תיאור", type: "textarea" },
  { key: "required_certification", label: "הסמכה נדרשת" },
  { key: "is_active", label: "פעילה", type: "bool", default: true },
];

export const Route = createFileRoute("/_authed/admin/methods")({
  component: () => <CrudPage title="שיטות" entity="Method" sort="name" fields={FIELDS} describe={(r) => r.required_certification || ""} />,
});