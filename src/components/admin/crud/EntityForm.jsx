import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import TextInput, { inputClass } from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";

// Generic form from a field config: text | textarea | number | bool | select.
export default function EntityForm({ fields, initial, onSubmit, saving, submitLabel = "לשמור", extra }) {
  const [f, setF] = useState(() => Object.fromEntries(fields.map((x) => [x.key, initial?.[x.key] ?? x.default ?? (x.type === "bool" ? false : "")])));
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));
  const missing = fields.some((x) => x.required && !String(f[x.key]).trim());

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); onSubmit(f); }}>
      {fields.map((x) => {
        const id = `ef-${x.key}`;
        if (x.type === "bool") {
          return (
            <div key={x.key} className="flex min-h-[44px] items-center gap-3">
              <Checkbox id={id} className="h-6 w-6" checked={!!f[x.key]} onCheckedChange={(v) => set(x.key, !!v)} />
              <label htmlFor={id} className="cursor-pointer">{x.label}</label>
            </div>
          );
        }
        return (
          <div key={x.key} className="space-y-1">
            <label htmlFor={id} className="block font-semibold">{x.label}{x.required && " *"}</label>
            {x.type === "select" ? (
              <select id={id} className={`${inputClass} h-12`} value={f[x.key]} onChange={(e) => set(x.key, e.target.value)}>
                {Object.entries(x.options).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            ) : (
              <TextInput id={id} multiline={x.type === "textarea"} type={x.type === "number" ? "number" : x.type === "url" ? "url" : "text"} dir={x.type === "url" ? "ltr" : undefined}
                className={x.type === "textarea" ? "min-h-[200px]" : ""} value={f[x.key]}
                onChange={(e) => set(x.key, x.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value)} />
            )}
            {x.help && <p className="text-small text-muted-foreground">{x.help}</p>}
          </div>
        );
      })}
      {extra?.(f, set)}
      <Button type="submit" disabled={missing} loading={saving}>{submitLabel}</Button>
    </form>
  );
}