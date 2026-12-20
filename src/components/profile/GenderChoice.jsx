import ChoiceCard from "@/components/ui-kit/ChoiceCard";

const OPTIONS = [
  { value: "male", label: "זכר" },
  { value: "female", label: "נקבה" },
  { value: "other", label: "אחר" },
];

export default function GenderChoice({ value, onChange, error }) {
  return (
    <fieldset className="space-y-2" aria-describedby="gender-help">
      <legend className="font-semibold">מגדר לצורך ניסוח</legend>
      <p id="gender-help" className="text-small text-muted-foreground">כדי שנדע איך לפנות אליך באתר ובהודעות.</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {OPTIONS.map((o) => (
          <ChoiceCard key={o.value} name="gender" value={o.value} checked={value === o.value} onChange={() => onChange(o.value)}>
            {o.label}
          </ChoiceCard>
        ))}
      </div>
      {error && <p role="alert" className="text-small font-semibold text-destructive">{error}</p>}
    </fieldset>
  );
}