import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import Field from "@/components/ui-kit/Field";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import MethodPicker from "@/components/join/MethodPicker";
import CertificateUpload from "@/components/join/CertificateUpload";
import { APPLICATION_RULES, EMPTY_APPLICATION, toPayload } from "@/components/join/applicationRules";
import { submitTherapistApplication } from "@/lib/forms-fns";

export default function ApplicationForm({ methods, email, onDone }) {
  const [f, setF] = useState(EMPTY_APPLICATION);
  const [errors, setErrors] = useState({});
  const submit = useServerFn(submitTherapistApplication);
  const m = useMutation({ mutationFn: () => submit({ data: toPayload(f) }), onSuccess: onDone });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const check = (k) => () => setErrors((e) => ({ ...e, [k]: APPLICATION_RULES[k](f) }));
  const text = (id, k, label, props = {}) => (
    <Field id={id} label={label} error={errors[k]} help={props.help}>
      {(a) => <TextInput id={id} value={f[k]} onChange={set(k)} onBlur={check(k)} {...props.input} {...a} />}
    </Field>
  );

  function onSubmit(e) {
    e.preventDefault();
    const next = Object.fromEntries(Object.keys(APPLICATION_RULES).map((k) => [k, APPLICATION_RULES[k](f)]));
    setErrors(next);
    if (!Object.values(next).some(Boolean)) m.mutate();
  }

  return (
    <form noValidate onSubmit={onSubmit} className="space-y-6">
      <p className="text-small text-muted-foreground">המועמדות תישלח מחשבון Google: <span dir="ltr" className="font-semibold">{email}</span></p>
      {text("a-name", "full_name", "שם מלא", { input: { autoComplete: "name", maxLength: 80 } })}
      {text("a-phone", "phone", "מספר נייד", { help: "10 ספרות, מתחיל ב-05", input: { type: "tel", inputMode: "numeric", dir: "ltr", className: "text-right" } })}
      <MethodPicker
        methods={methods} selected={f.method_ids} other={f.other_method_text} error={errors.methods}
        onToggle={(id) => setF((p) => ({ ...p, method_ids: p.method_ids.includes(id) ? p.method_ids.filter((x) => x !== id) : [...p.method_ids, id] }))}
        onOther={(v) => setF((p) => ({ ...p, other_method_text: v }))}
      />
      <CertificateUpload files={f.files} onChange={(files) => setF((p) => ({ ...p, files }))} error={errors.files} />
      <div className="grid gap-6 sm:grid-cols-2">
        {text("a-years", "years_experience", "שנות ניסיון", { input: { type: "number", inputMode: "numeric", min: 0 } })}
        {text("a-hours", "hours_per_week", "שעות התנדבות בשבוע", { input: { type: "number", inputMode: "numeric", min: 1 } })}
      </div>
      {text("a-why", "motivation", "למה חשוב לך להתנדב?", { input: { multiline: true, maxLength: 1500 } })}
      {m.error && <p role="alert" className="text-small font-semibold text-destructive">{m.error.message || "השליחה לא הצליחה. אפשר לנסות שוב."}</p>}
      <Button type="submit" loading={m.isPending} className="w-full sm:w-auto">לשלוח את המועמדות</Button>
    </form>
  );
}