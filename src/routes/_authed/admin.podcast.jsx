import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import AdminPage from "@/components/admin/AdminPage";
import ConfirmAction from "@/components/admin/ConfirmAction";
import EpisodeForm from "@/components/admin/podcast/EpisodeForm";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { base44 } from "@/api/base44Client";

export const Route = createFileRoute("/_authed/admin/podcast")({
  head: () => ({ meta: [{ title: "זמן איכות | IFeelYou" }] }),
  component: PodcastAdmin,
});

function PodcastAdmin() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null); // null | {} (new) | episode
  const E = base44.entities.PodcastEpisodes;

  const list = useQuery({
    queryKey: ["podcast-admin"],
    queryFn: () => E.filter({}, { sort: "order", limit: 100 }).then((p) => p.items),
  });
  const suggestions = useQuery({
    queryKey: ["podcast-suggestions"],
    queryFn: () => base44.entities.PodcastTopicSuggestions.filter({}, { sort: "-created_date", limit: 50 }).then((p) => p.items),
  });

  const done = (text) => {
    toast.success(text);
    qc.invalidateQueries({ queryKey: ["podcast-admin"] });
    setEditing(null);
  };
  const save = useMutation({
    mutationFn: (data) => (editing?.id ? E.update(editing.id, data) : E.create(data)),
    onSuccess: () => done("נשמר"),
    onError: () => toast.error("השמירה לא הצליחה"),
  });
  const del = useMutation({
    mutationFn: (id) => E.delete(id),
    onSuccess: () => done("נמחק"),
    onError: () => toast.error("המחיקה לא הצליחה"),
  });

  return (
    <AdminPage
      title="זמן איכות"
      actions={
        <button type="button" className="btn-primary" onClick={() => setEditing({})}>
          הוספת פרק
        </button>
      }
    >
      {list.isLoading && <ListSkeleton rows={3} />}
      {list.isError && <ErrorState onRetry={() => list.refetch()} />}
      {list.data && !list.data.length && <EmptyState title="אין עדיין פרקים" />}
      <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
        {list.data?.map((r) => (
          <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div>
              <p className="font-semibold">{r.title}</p>
              <p className="text-small text-muted-foreground">
                {r.episode_label || "ללא תגית"} · סדר {r.order ?? 0}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="btn-link" onClick={() => setEditing(r)}>
                עריכה
              </button>
              <ConfirmAction
                variant="danger"
                label="מחיקה"
                title="למחוק את הפרק?"
                onConfirm={() => del.mutate(r.id)}
              />
            </div>
          </li>
        ))}
      </ul>

      <section aria-labelledby="suggestions" className="space-y-3 pt-4">
        <h2 id="suggestions" className="text-section-title">
          הצעות נושאים מהקהילה
        </h2>
        {suggestions.data && !suggestions.data.length && <EmptyState title="עוד לא התקבלו הצעות" />}
        <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
          {suggestions.data?.map((s) => (
            <li key={s.id} className="p-4">
              <p className="font-semibold">{s.topic}</p>
              <p className="text-small text-muted-foreground">{s.name || "ללא שם"}</p>
            </li>
          ))}
        </ul>
      </section>

      <Dialog open={!!editing} onOpenChange={(v) => !v && setEditing(null)}>
        <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto rounded-[12px]">
          <DialogHeader className="text-right sm:text-right">
            <DialogTitle>{editing?.id ? "עריכת פרק" : "הוספת פרק"}</DialogTitle>
          </DialogHeader>
          {editing && (
            <EpisodeForm
              key={editing.id ?? "new"}
              initial={editing}
              saving={save.isPending}
              onSubmit={(d) => save.mutate(d)}
            />
          )}
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}