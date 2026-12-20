import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import TherapistCard from "@/components/ui-kit/TherapistCard";
import SlotGroups from "@/components/ui-kit/SlotGroups";
import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { getTherapistSlots } from "@/lib/booking-fns";

// A matched therapist with its offered slots; "more slots" loads all slots up to 21 days.
export default function MatchTherapist({ t, onPick, showAll = false }) {
  const [more, setMore] = useState(showAll);
  const fetchSlots = useServerFn(getTherapistSlots);
  const all = useQuery({ queryKey: ["slots", t.id], queryFn: () => fetchSlots({ data: { therapist_id: t.id } }), enabled: more && !showAll });
  const slots = showAll ? t.slots : more ? all.data : t.slots;

  return (
    <TherapistCard name={t.display_name} photoUrl={t.photo_url} methods={t.methods} nextSlot={t.slots[0]} profileId={t.id}>
      {more && !showAll && all.isLoading && <ListSkeleton rows={1} label="טוען מועדים" />}
      {more && !showAll && all.isError && <ErrorState onRetry={() => all.refetch()} />}
      {slots && <SlotGroups slots={slots} onSelect={(s) => onPick(t.id, s)} />}
      {!more && (
        <button type="button" className="btn-link self-start" onClick={() => setMore(true)}>לראות מועדים נוספים</button>
      )}
    </TherapistCard>
  );
}