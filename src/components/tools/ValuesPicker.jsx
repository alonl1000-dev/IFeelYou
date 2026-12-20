import { useState } from "react";
import Tag from "@/components/ui-kit/Tag";
import Button from "@/components/ui-kit/Button";
import { VALUES } from "@/lib/tools";

// Step 1: pick 10 of 40. Step 2: tap 5 of those 10 in order of importance.
export default function ValuesPicker({ initial, onSave, saving }) {
  const [selected, setSelected] = useState(initial?.selected ?? []);
  const [top5, setTop5] = useState(initial?.top5 ?? []);
  const [step, setStep] = useState(initial ? 2 : 1);
  const toggle = (list, set, v, max) => set(list.includes(v) ? list.filter((x) => x !== v) : list.length < max ? [...list, v] : list);

  if (step === 1) {
    return (
      <div className="space-y-4">
        <p className="font-semibold" aria-live="polite">לבחור 10 ערכים שחשובים לך ({selected.length}/10)</p>
        <div className="flex flex-wrap gap-2">
          {VALUES.map((v) => <Tag key={v} pressed={selected.includes(v)} onClick={() => toggle(selected, setSelected, v, 10)}>{v}</Tag>)}
        </div>
        <Button disabled={selected.length !== 10} onClick={() => { setTop5(top5.filter((v) => selected.includes(v))); setStep(2); }}>לשלב הבא</Button>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <p className="font-semibold" aria-live="polite">מתוך העשרה, לבחור לפי הסדר את 5 החשובים ביותר ({top5.length}/5)</p>
      <div className="flex flex-wrap gap-2">
        {selected.map((v) => (
          <Tag key={v} pressed={top5.includes(v)} onClick={() => toggle(top5, setTop5, v, 5)}>
            {top5.includes(v) && <span className="me-1">{top5.indexOf(v) + 1}.</span>}{v}
          </Tag>
        ))}
      </div>
      <ol className="list-inside list-decimal space-y-1">{top5.map((v) => <li key={v}>{v}</li>)}</ol>
      <div className="flex flex-wrap gap-3">
        <Button disabled={top5.length !== 5} loading={saving} onClick={() => onSave({ selected, top5 })}>לשמור ולשלוח למטפל/ת</Button>
        <button type="button" className="btn-link" onClick={() => setStep(1)}>לשנות את העשרה</button>
      </div>
    </div>
  );
}