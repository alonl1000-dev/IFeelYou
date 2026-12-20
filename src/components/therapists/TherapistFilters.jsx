import Tag from "@/components/ui-kit/Tag";

function Group({ label, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        <Tag pressed={!value} onClick={() => onChange(undefined)}>הכל</Tag>
        {options.map((o) => (
          <Tag key={o.id} pressed={value === o.id} onClick={() => onChange(value === o.id ? undefined : o.id)}>{o.name}</Tag>
        ))}
      </div>
    </fieldset>
  );
}

export default function TherapistFilters({ topics, methods, topic, method, onChange }) {
  return (
    <div className="space-y-4 rounded-[12px] border border-border bg-surface p-4 md:p-6">
      <Group label="נושא" options={topics} value={topic} onChange={(v) => onChange({ topic: v, method })} />
      <Group label="שיטה" options={methods} value={method} onChange={(v) => onChange({ topic, method: v })} />
    </div>
  );
}