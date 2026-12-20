import ChoiceCard from "@/components/ui-kit/ChoiceCard";
import TextInput from "@/components/ui-kit/TextInput";

export default function MethodPicker({ methods, selected, onToggle, other, onOther, error }) {
  return (
    <fieldset className="space-y-2">
      <legend className="font-semibold">שיטות טיפול</legend>
      <p className="text-small text-muted-foreground">אפשר לבחור כמה שיטות. כל שיטה נבדקת מול תעודה.</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {methods.map((m) => (
          <ChoiceCard key={m.id} type="checkbox" name="methods" value={m.id} checked={selected.includes(m.id)} onChange={() => onToggle(m.id)}>
            {m.name}
          </ChoiceCard>
        ))}
      </div>
      <label htmlFor="other-method" className="block pt-2 font-semibold">שיטה אחרת (לא חובה)</label>
      <TextInput id="other-method" value={other} onChange={(e) => onOther(e.target.value)} maxLength={200} />
      {error && <p role="alert" className="text-small font-semibold text-destructive">{error}</p>}
    </fieldset>
  );
}