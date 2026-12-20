import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import Field from "@/components/ui-kit/Field";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import { sendContactMessage } from "@/lib/forms-fns";

const RULES = {
  name: (v) => (v.trim().length >= 2 ? "" : "יש לכתוב שם, אפילו שם פרטי"),
  email: (v) => (/^\S+@\S+\.\S+$/.test(v.trim()) ? "" : "יש לכתוב כתובת מייל מלאה, למשל name@gmail.com"),
  message: (v) => (v.trim().length >= 5 ? "" : "יש לכתוב כמה מילים על הפנייה"),
};

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const send = useServerFn(sendContactMessage);
  const m = useMutation({ mutationFn: () => send({ data: form }) });
  const check = (k) => setErrors((e) => ({ ...e, [k]: RULES[k](form[k]) }));
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  if (m.isSuccess) {
    return <p role="status" className="flex items-center gap-2 font-semibold text-success"><CheckCircle2 className="h-6 w-6" aria-hidden="true" />ההודעה נשלחה. נחזור אליך בהקדם.</p>;
  }
  function submit(e) {
    e.preventDefault();
    const next = Object.fromEntries(Object.keys(RULES).map((k) => [k, RULES[k](form[k])]));
    setErrors(next);
    if (!Object.values(next).some(Boolean)) m.mutate();
  }
  return (
    <form noValidate onSubmit={submit} className="space-y-5">
      <Field id="c-name" label="שם" error={errors.name}>{(a) => <TextInput id="c-name" autoComplete="name" value={form.name} onChange={set("name")} onBlur={() => check("name")} maxLength={80} {...a} />}</Field>
      <Field id="c-email" label="מייל" help="כדי שנוכל לחזור אליך" error={errors.email}>{(a) => <TextInput id="c-email" type="email" dir="ltr" className="text-right" autoComplete="email" value={form.email} onChange={set("email")} onBlur={() => check("email")} maxLength={120} {...a} />}</Field>
      <Field id="c-msg" label="ההודעה" error={errors.message}>{(a) => <TextInput multiline id="c-msg" value={form.message} onChange={set("message")} onBlur={() => check("message")} maxLength={1500} {...a} />}</Field>
      {m.error && <p role="alert" className="text-small font-semibold text-destructive">ההודעה לא נשלחה. אפשר לנסות שוב.</p>}
      <Button type="submit" loading={m.isPending}>לשלוח את ההודעה</Button>
    </form>
  );
}