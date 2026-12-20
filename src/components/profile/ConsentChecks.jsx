import { Link } from "@tanstack/react-router";
import { Checkbox } from "@/components/ui/checkbox";

const linkCls = "font-semibold text-primary underline underline-offset-4";

export default function ConsentChecks({ adult, terms, onAdult, onTerms, error }) {
  return (
    <fieldset className="space-y-3">
      <legend className="sr-only">אישורים</legend>
      <div className="flex min-h-[44px] items-start gap-3">
        <Checkbox id="adult" checked={adult} onCheckedChange={(v) => onAdult(!!v)} className="mt-1 h-6 w-6" />
        <label htmlFor="adult" className="cursor-pointer">אני מעל גיל 18</label>
      </div>
      <div className="flex min-h-[44px] items-start gap-3">
        <Checkbox id="terms" checked={terms} onCheckedChange={(v) => onTerms(!!v)} className="mt-1 h-6 w-6" />
        <label htmlFor="terms" className="cursor-pointer">
          קראתי ואני מסכים/ה ל<Link to="/terms" target="_blank" className={linkCls}>תנאי השימוש</Link>,
          ל<Link to="/terms" hash="cancellation" target="_blank" className={linkCls}>מדיניות הביטולים</Link> ול
          <Link to="/privacy" target="_blank" className={linkCls}>מדיניות הפרטיות</Link>
        </label>
      </div>
      {error && <p role="alert" className="text-small font-semibold text-destructive">{error}</p>}
    </fieldset>
  );
}