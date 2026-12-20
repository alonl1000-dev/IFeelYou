import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useInfiniteQuery } from "@tanstack/react-query";
import { inputClass } from "@/components/ui-kit/TextInput";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import Button from "@/components/ui-kit/Button";
import AdminPage from "@/components/admin/AdminPage";
import { listAuditLog } from "@/lib/admin-content-fns";
import { formatDateTime } from "@/lib/format";

const ACTIONS = {
  safety_case_open: "פתיחת פנייה רגישה", safety_case_update: "עדכון פנייה רגישה", application_approve: "אישור מועמדות",
  application_reject: "דחיית מועמדות", method_add: "הוספת שיטה", method_approve: "אישור שיטה", method_reject: "דחיית שיטה",
  therapist_activate: "הפעלת מטפל", therapist_freeze: "הקפאת מטפל", therapist_add_manual: "הוספת מטפל ידנית",
  user_role_change: "שינוי תפקיד", appointment_status: "שינוי סטטוס פגישה", appointment_cancel: "ביטול פגישה",
  waitlist_book: "קביעה מתור ההמתנה", commitment_void: "ביטול אירוע התחייבות", legal_update: "עדכון עמוד משפטי",
  terms_version_bump: "העלאת גרסת תנאים", settings_update: "עדכון הגדרות",
};

export const Route = createFileRoute("/_authed/admin/audit")({ component: AuditPage });

function AuditPage() {
  const [action, setAction] = useState("");
  const fetchLog = useServerFn(listAuditLog);
  const q = useInfiniteQuery({
    queryKey: ["audit", action],
    queryFn: ({ pageParam }) => fetchLog({ data: { action: action || undefined, cursor: pageParam } }),
    initialPageParam: undefined,
    getNextPageParam: (last) => last.next ?? undefined,
  });
  const items = q.data?.pages.flatMap((p) => p.items) ?? [];
  return (
    <AdminPage title="יומן פעולות">
      <div className="max-w-xs">
        <label htmlFor="audit-action" className="text-small font-semibold">סוג פעולה</label>
        <select id="audit-action" className={`${inputClass} h-12`} value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="">הכל</option>
          {Object.entries(ACTIONS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      {q.isLoading && <ListSkeleton rows={4} />}
      {q.isError && <ErrorState onRetry={() => q.refetch()} />}
      {q.isSuccess && !items.length && <EmptyState title="אין פעולות" />}
      <ul className="divide-y divide-border rounded-[12px] border border-border bg-surface">
        {items.map((l) => (
          <li key={l.id} className="p-4">
            <p className="font-semibold">{ACTIONS[l.action] ?? l.action} · <span className="font-normal">{l.actor}</span></p>
            <p className="text-small text-muted-foreground">{formatDateTime(l.at)} · {l.entity}</p>
            {l.details && l.details !== "{}" && <p className="mt-1 break-all text-small" dir="ltr">{l.details}</p>}
          </li>
        ))}
      </ul>
      {q.hasNextPage && <Button variant="secondary" loading={q.isFetchingNextPage} onClick={() => q.fetchNextPage()}>לטעון עוד</Button>}
    </AdminPage>
  );
}