import { useState } from "react";
import { toast } from "sonner";
import Button from "@/components/ui-kit/Button";
import Field from "@/components/ui-kit/Field";
import TextInput from "@/components/ui-kit/TextInput";
import ChoiceCard from "@/components/ui-kit/ChoiceCard";
import Tag from "@/components/ui-kit/Tag";
import DestructiveAction from "@/components/ui-kit/DestructiveAction";

// Sample values only — for reviewing the design system.
export default function DesignShowcase() {
  const [choice, setChoice] = useState("a");
  const [tag, setTag] = useState(true);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <section className="space-y-3" aria-labelledby="ds-buttons">
        <h2 id="ds-buttons" className="text-card-title">כפתורים</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button loading={loading} onClick={() => { setLoading(true); setTimeout(() => { setLoading(false); toast.success("הפגישה נקבעה"); }, 1200); }}>
            לקבוע את הפגישה
          </Button>
          <Button variant="secondary">לראות מועדים נוספים</Button>
          <Button variant="link">איך זה עובד</Button>
        </div>
        <DestructiveAction label="ביטול הפגישה" title="לבטל את הפגישה?" description="המטפל יקבל הודעה, והמועד יתפנה למישהו אחר." confirmLabel="כן, לבטל" onConfirm={() => toast("הפגישה בוטלה")} />
      </section>
      <section className="space-y-3" aria-labelledby="ds-field">
        <h2 id="ds-field" className="text-card-title">שדה</h2>
        <Field id="ds-name" label="שם פרטי" help="כך המטפל יפנה אליך" error={err}>
          {(aria) => <TextInput id="ds-name" onBlur={(e) => setErr(e.target.value ? "" : "יש לכתוב שם פרטי, אפילו כינוי")} {...aria} />}
        </Field>
      </section>
      <section className="space-y-3" aria-labelledby="ds-choice">
        <h2 id="ds-choice" className="text-card-title">ChoiceCard ותגיות</h2>
        <div className="space-y-2">
          <ChoiceCard name="ds" value="a" checked={choice === "a"} onChange={() => setChoice("a")}>לחץ נפשי</ChoiceCard>
          <ChoiceCard name="ds" value="b" checked={choice === "b"} onChange={() => setChoice("b")}>בעיות שינה</ChoiceCard>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tag>CBT</Tag>
          <Tag pressed={tag} onClick={() => setTag(!tag)}>מיינדפולנס</Tag>
        </div>
      </section>
    </div>
  );
}