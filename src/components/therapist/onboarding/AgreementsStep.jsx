import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { Checkbox } from "@/components/ui/checkbox";
import Field from "@/components/ui-kit/Field";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import { signAgreements } from "@/lib/therapist-fns";

const CHECKS = [
  ["ethics", "קראתי את קוד האתיקה של IFeelYou ואני מתחייב/ת לפעול לפיו"],
  ["confidentiality", "אני מתחייב/ת לשמור בסוד כל מידע על המטופלים, גם אחרי סיום ההתנדבות"],
];

export default function AgreementsStep({ onDone }) {
  const [checks, setChecks] = useState({ ethics: false, confidentiality: false });
  const [name, setName] = useState("");
  const sign = useServerFn(signAgreements);
  const m = useMutation({ mutationFn: () => sign({ data: { full_name: name, ethics: true, confidentiality: true } }), onSuccess: onDone });
  const ready = checks.ethics && checks.confidentiality && name.trim().length >= 2;

  return (
    <div className="space-y-4">
      {CHECKS.map(([k, label]) => (
        <div key={k} className="flex min-h-[44px] items-start gap-3">
          <Checkbox id={`ag-${k}`} className="mt-1 h-6 w-6" checked={checks[k]} onCheckedChange={(v) => setChecks((c) => ({ ...c, [k]: !!v }))} />
          <label htmlFor={`ag-${k}`} className="cursor-pointer">{label}</label>
        </div>
      ))}
      <Field id="ag-name" label="שם מלא (חתימה)">
        {(a) => <TextInput id="ag-name" autoComplete="name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} {...a} />}
      </Field>
      {m.error && <p role="alert" className="font-semibold text-destructive">השמירה לא הצליחה. אפשר לנסות שוב.</p>}
      <Button className="w-full sm:w-auto" disabled={!ready} loading={m.isPending} onClick={() => m.mutate()}>לחתום ולהמשיך</Button>
    </div>
  );
}