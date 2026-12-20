import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import Button from "@/components/ui-kit/Button";
import TextInput from "@/components/ui-kit/TextInput";
import Field from "@/components/ui-kit/Field";
import GenderChoice from "@/components/profile/GenderChoice";
import ConsentChecks from "@/components/profile/ConsentChecks";
import { completeProfile } from "@/lib/server-fns";
import { isValidIsraeliMobile, toLocalPhone } from "@/lib/profile";

const PHONE_ERR = "יש להזין מספר נייד שמתחיל ב-05 ומכיל 10 ספרות, למשל 0521234567";

export default function CompleteProfileForm({ user, onDone }) {
  const [phone, setPhone] = useState(toLocalPhone(user.phone));
  const [gender, setGender] = useState(user.gender || "");
  const [adult, setAdult] = useState(!!user.is_adult_confirmed);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState({});
  const save = useServerFn(completeProfile);
  const mutation = useMutation({
    mutationFn: () => save({ data: { phone, gender, is_adult_confirmed: adult, terms_accepted: terms } }),
    onSuccess: onDone,
  });

  function validate() {
    const e = {};
    if (!isValidIsraeliMobile(phone)) e.phone = PHONE_ERR;
    if (!gender) e.gender = "יש לבחור אחת מהאפשרויות";
    if (!adult || !terms) e.consent = "כדי להמשיך יש לסמן את שני האישורים";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  return (
    <form
      noValidate
      onSubmit={(ev) => { ev.preventDefault(); if (validate()) mutation.mutate(); }}
      className="space-y-6"
    >
      <Field id="phone" label="מספר נייד" help="10 ספרות, מתחיל ב-05" error={errors.phone}>
        {(aria) => (
          <TextInput
            id="phone" type="tel" inputMode="numeric" autoComplete="tel-national" dir="ltr"
            value={phone} onChange={(e) => setPhone(e.target.value)}
            onBlur={() => setErrors((p) => ({ ...p, phone: isValidIsraeliMobile(phone) ? undefined : PHONE_ERR }))}
            className="text-right" {...aria}
          />
        )}
      </Field>
      <GenderChoice value={gender} onChange={setGender} error={errors.gender} />
      <ConsentChecks adult={adult} terms={terms} onAdult={setAdult} onTerms={setTerms} error={errors.consent} />
      <p className="text-small text-muted-foreground">תזכורות ועדכונים על הפגישות יישלחו אליך בוואטסאפ ובמייל. לפני קביעת פגישה נאמת את המספר בקוד בוואטסאפ, דרך עמוד ההגדרות.</p>
      {mutation.error && (
        <p role="alert" className="text-small font-semibold text-destructive">
          {mutation.error.message || "השמירה לא הצליחה. אפשר לנסות שוב."}
        </p>
      )}
      <Button type="submit" className="w-full" loading={mutation.isPending}>
        לשמור את הפרטים
      </Button>
    </form>
  );
}