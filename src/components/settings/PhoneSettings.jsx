import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import Field from "@/components/ui-kit/Field";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import PhoneVerify from "@/components/profile/PhoneVerify";
import { updateMyPhone } from "@/lib/account-fns";
import { isValidIsraeliMobile, toLocalPhone } from "@/lib/profile";
import { useAuth } from "@/lib/AuthContext";

export default function PhoneSettings({ user }) {
  const { refresh } = useAuth();
  const [phone, setPhone] = useState(toLocalPhone(user.phone));
  const [error, setError] = useState("");
  const save = useServerFn(updateMyPhone);
  const m = useMutation({
    mutationFn: () => save({ data: { phone } }),
    onSuccess: async () => { await refresh(); toast.success("המספר נשמר"); },
    onError: (e) => setError(e.message),
  });
  const validate = () => { const ok = isValidIsraeliMobile(phone); setError(ok ? "" : "יש להזין נייד שמתחיל ב-05 ומכיל 10 ספרות"); return ok; };

  return (
    <div className="space-y-4">
      <Field id="s-phone" label="מספר נייד" help="שינוי המספר ידרוש אימות מחדש" error={error}>
        {(a) => <TextInput id="s-phone" type="tel" inputMode="numeric" dir="ltr" className="text-right" value={phone} onChange={(e) => setPhone(e.target.value)} onBlur={validate} {...a} />}
      </Field>
      <Button variant="secondary" loading={m.isPending} onClick={() => validate() && m.mutate()}>לשמור את המספר</Button>
      <PhoneVerify key={user.phone} user={user} />
    </div>
  );
}