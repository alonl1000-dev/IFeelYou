import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import Button from "@/components/ui-kit/Button";
import { setPaused } from "@/lib/therapist-fns";

export default function PauseToggle({ paused }) {
  const router = useRouter();
  const save = useServerFn(setPaused);
  const m = useMutation({
    mutationFn: () => save({ data: { paused: !paused } }),
    onSuccess: () => { toast.success(paused ? "חזרת לקבל פגישות" : "ההפסקה הזמנית הופעלה"); router.invalidate(); },
    onError: () => toast.error("השינוי לא נשמר. אפשר לנסות שוב."),
  });
  return (
    <div className="space-y-2">
      <h2 className="text-section-title">הפסקה זמנית</h2>
      <p className="text-muted-foreground">
        {paused ? "כרגע את/ה בהפסקה ולא מופיע/ה בהתאמה. פגישות שכבר נקבעו נשארות." : "בזמן הפסקה לא יוצעו מועדים שלך. פגישות שכבר נקבעו נשארות."}
      </p>
      <Button variant="secondary" loading={m.isPending} onClick={() => m.mutate()}>{paused ? "לחזור לקבל פגישות" : "הפסקה זמנית"}</Button>
    </div>
  );
}