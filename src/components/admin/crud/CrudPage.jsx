import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Tag from "@/components/ui-kit/Tag";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import AdminPage from "@/components/admin/AdminPage";
import ConfirmAction from "@/components/admin/ConfirmAction";
import EntityForm from "@/components/admin/crud/EntityForm";
import { base44 } from "@/api/base44Client";

// List + create/edit/delete for admin-only entities (access is enforced by the entity's rules).
export default function CrudPage({ title, entity, query = {}, sort, fields, describe, fixed = {} }) {
  const qc = useQueryClient();
  const key = ["crud", entity, query];
  const [editing, setEditing] = useState(null); // null | {} (new) | record
  const E = base44.entities[entity];
  const list = useQuery({ queryKey: key, queryFn: () => E.filter(query, { sort, limit: 200 }).then((p) => p.items) });
  const done = (text) => { toast.success(text); qc.invalidateQueries({ queryKey: ["crud", entity] }); setEditing(null); };
  const save = useMutation({
    mutationFn: (data) => (editing?.id ? E.update(editing.id, data) : E.create({ ...data, ...fixed })),
    onSuccess: () => done("נשמר"),
    onError: () => toast.error("השמירה לא הצליחה"),
  });
  const del = useMutation({ mutationFn: (id) => E.delete(id), onSuccess: () => done("נמחק"), onError: () => toast.error("המחיקה לא הצליחה") });

  return (
    <AdminPage title={title} actions={<button type="button" className="btn-primary" onClick={() => setEditing({})}>הוספה</button>}>
      {list.isLoading && <ListSkeleton rows={3} />}
      {list.isError && <ErrorState onRetry={() => list.refetch()} />}
      {list.data && !list.data.length && <EmptyState title="אין עדיין פריטים" />}
      <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
        {list.data?.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{r[fields[0].key]}</p>
              {describe && <p className="text-small text-muted-foreground">{describe(r)}</p>}
            </div>
            <div className="flex items-center gap-2">
              {"is_active" in r && !r.is_active && <Tag>לא פעיל</Tag>}
              {"is_published" in r && <Tag>{r.is_published ? "מפורסם" : "טיוטה"}</Tag>}
              <button type="button" className="btn-link" onClick={() => setEditing(r)}>עריכה</button>
              <ConfirmAction variant="danger" label="מחיקה" title="למחוק את הפריט?" onConfirm={() => del.mutate(r.id)} />
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto rounded-[12px]">
          <DialogHeader className="text-right sm:text-right"><DialogTitle>{editing?.id ? "עריכה" : "הוספה"}</DialogTitle></DialogHeader>
          {editing && <EntityForm key={editing.id ?? "new"} fields={fields} initial={editing} saving={save.isPending} onSubmit={(d) => save.mutate(d)} />}
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}