import { inputClass } from "@/components/ui-kit/TextInput";
import { STATUS_LABEL } from "@/lib/labels";

export default function AppointmentFilters({ value, therapists, onChange }) {
  const set = (k, v) => onChange({ ...value, [k]: v || undefined });
  const cls = `${inputClass} h-12`;
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <div>
        <label htmlFor="f-status" className="text-small font-semibold">סטטוס</label>
        <select id="f-status" className={cls} value={value.status ?? ""} onChange={(e) => set("status", e.target.value)}>
          <option value="">הכל</option>
          {Object.entries(STATUS_LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="f-ther" className="text-small font-semibold">מטפל/ת</label>
        <select id="f-ther" className={cls} value={value.therapist_id ?? ""} onChange={(e) => set("therapist_id", e.target.value)}>
          <option value="">הכל</option>
          {therapists.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="f-from" className="text-small font-semibold">מתאריך</label>
        <input id="f-from" type="date" className={cls} value={value.from ?? ""} onChange={(e) => set("from", e.target.value)} />
      </div>
      <div>
        <label htmlFor="f-to" className="text-small font-semibold">עד תאריך</label>
        <input id="f-to" type="date" className={cls} value={value.to ?? ""} onChange={(e) => set("to", e.target.value)} />
      </div>
    </div>
  );
}