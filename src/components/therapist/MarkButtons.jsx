import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { markAppointment } from "@/lib/therapist-schedule-fns";

// Optimistic: the card updates at once, and reverts if saving fails.
export default function MarkButtons({ id, onMarked, onUnmark }) {
  const mark = useServerFn(markAppointment);

  async function choose(outcome) {
    onMarked(id, outcome);
    try {
      await mark({ data: { id, outcome } });
      toast.success(outcome === "completed" ? "סומן: הפגישה התקיימה" : "סומן: המטופל/ת לא הגיע/ה");
    } catch (e) {
      onUnmark(id);
      toast.error(e.message || "הסימון לא נשמר. אפשר לנסות שוב.");
    }
  }

  return (
    <div className="grid grid-cols-2 gap-3" role="group" aria-label="איך הייתה הפגישה">
      <button type="button" className="btn-primary min-h-[56px] text-[18px]" onClick={() => choose("completed")}>התקיימה</button>
      <button type="button" className="btn-secondary min-h-[56px] text-[18px]" onClick={() => choose("no_show")}>לא הגיע/ה</button>
    </div>
  );
}