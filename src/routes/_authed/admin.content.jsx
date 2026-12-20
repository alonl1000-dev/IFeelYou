import { createFileRoute } from "@tanstack/react-router";
import CrudPage from "@/components/admin/crud/CrudPage";
import { CONTENT_TYPE } from "@/lib/labels";

const { legal: _legal, ...TYPES } = CONTENT_TYPE;

const FIELDS = [
  { key: "title", label: "כותרת", required: true },
  { key: "type", label: "סוג", type: "select", options: TYPES, default: "faq" },
  { key: "body", label: "תוכן (Markdown)", type: "textarea", help: "בשאלה נפוצה: התשובה. בפודקאסט ווידאו: תיאור קצר." },
  { key: "url", label: "קישור (פודקאסט, וידאו, מאמר)", type: "url" },
  { key: "sort_order", label: "סדר תצוגה", type: "number", default: 0 },
  { key: "is_published", label: "מפורסם באתר", type: "bool" },
];

export const Route = createFileRoute("/_authed/admin/content")({
  component: () => (
    <CrudPage title="תוכן" entity="ContentItem" query={{ type: { $ne: "legal" } }} sort="sort_order" fields={FIELDS} describe={(r) => CONTENT_TYPE[r.type]} />
  ),
});