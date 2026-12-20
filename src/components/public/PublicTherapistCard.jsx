import { useNavigate } from "@tanstack/react-router";
import TherapistCard from "@/components/ui-kit/TherapistCard";

// A public therapist card: booking the nearest slot starts the short questionnaire with it preselected.
export default function PublicTherapistCard({ t }) {
  const navigate = useNavigate();
  return (
    <TherapistCard
      name={t.display_name}
      photoUrl={t.photo_url}
      methods={t.methods}
      nextSlot={t.slots[0]}
      profileId={t.id}
      onBook={() => navigate({ to: "/start", search: { therapist: t.id, slot: t.slots[0] } })}
    />
  );
}