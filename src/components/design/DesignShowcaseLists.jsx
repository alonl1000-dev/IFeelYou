import { useState } from "react";
import TherapistCard from "@/components/ui-kit/TherapistCard";
import SlotGroups from "@/components/ui-kit/SlotGroups";
import { EmptyState, ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import Button from "@/components/ui-kit/Button";

// Sample slots relative to a fixed date, so server and browser render the same.
const SAMPLE_SLOTS = ["2026-12-01T07:00:00Z", "2026-12-01T08:00:00Z", "2026-12-02T15:00:00Z", "2026-12-02T16:00:00Z"];

export default function DesignShowcaseLists() {
  const [slot, setSlot] = useState(null);
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <section className="space-y-3" aria-labelledby="ds-card">
        <h2 id="ds-card" className="text-card-title">TherapistCard (דוגמה)</h2>
        <TherapistCard name="מטפלת לדוגמה" methods={["CBT", "מיינדפולנס", "NLP"]} nextSlot={SAMPLE_SLOTS[0]} onBook={() => {}} />
      </section>
      <section className="space-y-3" aria-labelledby="ds-slots">
        <h2 id="ds-slots" className="text-card-title">SlotChips לפי יום</h2>
        <SlotGroups slots={SAMPLE_SLOTS} selected={slot} onSelect={setSlot} />
      </section>
      <section className="space-y-3" aria-labelledby="ds-states">
        <h2 id="ds-states" className="text-card-title">מצבי רשימה</h2>
        <ListSkeleton rows={1} />
        <EmptyState title="עדיין אין פגישות" text="אפשר לקבוע פגישה ראשונה בכמה דקות." action={<Button variant="secondary">לשאלון</Button>} />
        <ErrorState onRetry={() => {}} />
      </section>
    </div>
  );
}