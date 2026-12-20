import Tag from "@/components/ui-kit/Tag";

// A labelled group of toggle chips for multi-select.
export default function MultiTags({ label, options, value, onChange, error }) {
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o) => <Tag key={o.id} pressed={value.includes(o.id)} onClick={() => toggle(o.id)}>{o.name}</Tag>)}
      </div>
      {error && <p role="alert" className="mt-1 text-small font-semibold text-destructive">{error}</p>}
    </fieldset>
  );
}