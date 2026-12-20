import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Checkbox } from "@/components/ui/checkbox";
import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import Card from "@/components/ui-kit/Card";
import AdminPage from "@/components/admin/AdminPage";
import EntityForm from "@/components/admin/crud/EntityForm";
import { saveLegalContent } from "@/lib/admin-content-fns";
import { base44 } from "@/api/base44Client";

const FIELDS = [
  { key: "title", label: "כותרת (תנאי שימוש / מדיניות ביטולים / מדיניות פרטיות / הצהרת נגישות)", required: true },
  { key: "body", label: "תוכן (Markdown)", type: "textarea" },
  { key: "is_published", label: "מפורסם", type: "bool", default: true },
];

export const Route = createFileRoute("/_authed/admin/legal")({ component: LegalAdmin });

function LegalAdmin() {
  const [editing, setEditing] = useState(null);
  const list = useQuery({ queryKey: ["legal-admin"], queryFn: () => base44.entities.ContentItem.filter({ type: "legal" }, { sort: "title", limit: 50 }).then((p) => p.items) });
  const save = useServerFn(saveLegalContent);
  const m = useMutation({
    mutationFn: (d) => save({ data: { id: editing?.id, title: d.title, body: d.body, is_published: d.is_published, material: !!d.material } }),
    onSuccess: (r) => { toast.success(r.version ? `נשמר. גרסת התנאים עודכנה ל-${r.version}` : "נשמר"); setEditing(null); list.refetch(); },
    onError: () => toast.error("השמירה לא הצליחה"),
  });
  const materialBox = (f, set) => (
    <div className="flex min-h-[44px] items-start gap-3 rounded-[10px] border border-warning p-3">
      <Checkbox id="material" className="mt-1 h-6 w-6" checked={!!f.material} onCheckedChange={(v) => set("material", !!v)} />
      <label htmlFor="material" className="cursor-pointer">עדכון מהותי: להעלות את גרסת התנאים, וכל המשתמשים יתבקשו לאשר מחדש</label>
    </div>
  );

  return (
    <AdminPage title="תנאים ופרטיות" actions={!editing && <button type="button" className="btn-primary" onClick={() => setEditing({})}>עמוד חדש</button>}>
      {list.isLoading && <ListSkeleton rows={3} />}
      {list.isError && <ErrorState onRetry={() => list.refetch()} />}
      {editing ? (
        <Card>
          <EntityForm key={editing.id ?? "new"} fields={FIELDS} initial={editing} saving={m.isPending} onSubmit={(d) => m.mutate(d)} extra={materialBox} />
          <button type="button" className="btn-link mt-2" onClick={() => setEditing(null)}>חזרה לרשימה</button>
        </Card>
      ) : (
        <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
          {list.data?.map((r) => (
            <li key={r.id} className="flex items-center justify-between p-4">
              <span className="font-semibold">{r.title}</span>
              <button type="button" className="btn-link" onClick={() => setEditing(r)}>עריכה</button>
            </li>
          ))}
        </ul>
      )}
    </AdminPage>
  );
}