import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import Field from "@/components/ui-kit/Field";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import { sendPhoneCode, verifyPhoneCode } from "@/lib/phone-fns";
import { useAuth } from "@/lib/AuthContext";

// Verifies the saved phone with a 6-digit WhatsApp code.
export default function PhoneVerify({ user }) {
  const { refresh } = useAuth();
  const [sent, setSent] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const send = useMutation({ mutationFn: useServerFn(sendPhoneCode), onSuccess: () => { setSent(true); setError(""); toast.success("הקוד נשלח בוואטסאפ"); }, onError: (e) => setError(e.message) });
  const verifyFn = useServerFn(verifyPhoneCode);
  const verify = useMutation({ mutationFn: () => verifyFn({ data: { code } }), onSuccess: async () => { await refresh(); toast.success("המספר אומת"); }, onError: (e) => setError(e.message) });

  if (user.phone_verified) {
    return <p className="flex items-center gap-2 font-semibold text-success"><CheckCircle2 className="h-5 w-5" aria-hidden="true" />המספר אומת</p>;
  }
  return (
    <div className="space-y-3 rounded-[12px] border border-border bg-background p-4">
      <p className="flex items-center gap-2 font-semibold"><MessageCircle className="h-5 w-5 text-primary" aria-hidden="true" />אימות הטלפון</p>
      <p className="text-small text-muted-foreground">קוד בן 6 ספרות יישלח בוואטסאפ למספר השמור. האימות נדרש לפני קביעת פגישה.</p>
      {sent && (
        <Field id="otp" label="קוד האימות" error={error}>
          {(a) => <TextInput id="otp" inputMode="numeric" autoComplete="one-time-code" maxLength={6} dir="ltr" className="text-center tracking-[0.4em]" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} {...a} />}
        </Field>
      )}
      {!sent && error && <p role="alert" className="text-small text-destructive">{error}</p>}
      <div className="flex flex-wrap gap-3">
        {sent && <Button loading={verify.isPending} disabled={code.length !== 6} onClick={() => verify.mutate()}>לאמת</Button>}
        <Button variant={sent ? "link" : "secondary"} loading={send.isPending} disabled={!user.phone} onClick={() => send.mutate()}>{sent ? "לשלוח קוד חדש" : "לשלוח קוד בוואטסאפ"}</Button>
      </div>
    </div>
  );
}