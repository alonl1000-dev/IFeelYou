import { useState } from "react";
import Tag from "@/components/ui-kit/Tag";
import { inputClass } from "@/components/ui-kit/TextInput";
import ConfirmAction from "@/components/admin/ConfirmAction";
import useAdminAction from "@/components/admin/useAdminAction";
import { setAppointmentStatusAdmin } from "@/lib/admin-ops-fns";
import { formatDateTime } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/labels";

const OPEN = ["booked", "confirmed"];

export default function AdminAppointmentRow({ a }) {
  const [status, setStatus] = useState(a.status);
  const m = useAdminAction(setAppointmentStatusAdmin, "הפגישה עודכנה");
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 p-4">
      <div>
        <p className="font-semibold">{formatDateTime(a.start_at)}</p>
        <p className="text-small text-muted-foreground">{a.client} עם {a.therapist}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Tag>{STATUS_LABEL[a.status]}</Tag>
        <label htmlFor={`st-${a.id}`} className="sr-only">סטטוס חדש</label>
        <select id={`st-${a.id}`} className={`${inputClass} h-12 w-44`} value={status} onChange={(e) => setStatus(e.target.value)}>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
        <ConfirmAction label="לעדכן" disabled={status === a.status} title={`לשנות סטטוס ל"${STATUS_LABEL[status]}"?`} onConfirm={() => m.mutate({ id: a.id, status })} />
        {OPEN.includes(a.status) && (
          <ConfirmAction variant="danger" label="ביטול" title="לבטל את הפגישה?" description="האירוע ביומן יבוטל והצדדים יקבלו הודעה. לא נרשם אירוע התחייבות." onConfirm={() => m.mutate({ id: a.id, status: "cancelled_on_time" })} />
        )}
      </div>
    </div>
  );
}