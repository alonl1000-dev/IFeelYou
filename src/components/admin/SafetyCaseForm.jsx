import { useState } from "react";
import Button from "@/components/ui-kit/Button";
import TextInput, { inputClass } from "@/components/ui-kit/TextInput";
import useAdminAction from "@/components/admin/useAdminAction";
import { updateSafetyCase } from "@/lib/admin-safety-fns";
import { SAFETY_STATUS } from "@/lib/labels";

export default function SafetyCaseForm({ c, admins, onSaved }) {
  const [f, setF] = useState({ status: c.status, handled_by: c.handled_by, notes: c.notes });
  const m = useAdminAction(updateSafetyCase, "הפנייה עודכנה");
  const sel = `${inputClass} h-12`;
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`sc-h-${c.id}`} className="font-semibold">שיוך למנהל/ת</label>
          <select id={`sc-h-${c.id}`} className={sel} value={f.handled_by} onChange={(e) => setF({ ...f, handled_by: e.target.value })}>
            <option value="">ללא שיוך</option>
            {admins.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor={`sc-s-${c.id}`} className="font-semibold">סטטוס</label>
          <select id={`sc-s-${c.id}`} className={sel} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
            {Object.entries(SAFETY_STATUS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </div>
      </div>
      <label htmlFor={`sc-n-${c.id}`} className="font-semibold">הערות</label>
      <TextInput multiline id={`sc-n-${c.id}`} maxLength={3000} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
      <Button loading={m.isPending} onClick={() => m.mutate({ id: c.id, ...f }, { onSuccess: onSaved })}>לשמור</Button>
    </div>
  );
}