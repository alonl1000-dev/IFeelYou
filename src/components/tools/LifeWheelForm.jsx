import { useState } from "react";
import LifeWheelChart from "@/components/tools/LifeWheelChart";
import Button from "@/components/ui-kit/Button";
import { LIFE_WHEEL } from "@/lib/tools";

export default function LifeWheelForm({ initial, onSave, saving }) {
  const [scores, setScores] = useState(initial?.scores ?? Object.fromEntries(LIFE_WHEEL.map(([k]) => [k, 5])));
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        {LIFE_WHEEL.map(([k, label]) => (
          <div key={k}>
            <div className="flex justify-between">
              <label htmlFor={`lw-${k}`} className="font-semibold">{label}</label>
              <output htmlFor={`lw-${k}`} className="font-semibold text-primary">{scores[k]}</output>
            </div>
            <input id={`lw-${k}`} type="range" min={1} max={10} step={1} value={scores[k]} dir="ltr"
              onChange={(e) => setScores((s) => ({ ...s, [k]: Number(e.target.value) }))}
              className="h-11 w-full accent-[hsl(var(--primary))]" aria-valuetext={`${scores[k]} מתוך 10`} />
          </div>
        ))}
      </div>
      <div>
        <LifeWheelChart scores={scores} />
        <Button className="mt-4 w-full" loading={saving} onClick={() => onSave({ scores })}>לשמור ולשלוח למטפל/ת</Button>
      </div>
    </div>
  );
}