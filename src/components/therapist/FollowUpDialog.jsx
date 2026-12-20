import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import SlotGroups from "@/components/ui-kit/SlotGroups";
import Button from "@/components/ui-kit/Button";
import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import { bookFollowUp, getFollowUpSlots } from "@/lib/therapist-schedule-fns";
import { formatDateTime } from "@/lib/format";

export default function FollowUpDialog({ appointmentId, clientName }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [slot, setSlot] = useState(null);
  const fetchSlots = useServerFn(getFollowUpSlots);
  const book = useServerFn(bookFollowUp);
  const q = useQuery({ queryKey: ["followup", appointmentId], queryFn: () => fetchSlots({ data: { appointment_id: appointmentId } }), enabled: open });
  const m = useMutation({
    mutationFn: () => book({ data: { appointment_id: appointmentId, start_at: slot } }),
    onSuccess: (r) => {
      if (!r.ok) { toast.error(r.message); setSlot(null); q.refetch(); return; }
      toast.success("פגישת המעקב נקבעה");
      setOpen(false);
      router.invalidate();
    },
  });

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); setSlot(null); }}>
      <DialogTrigger asChild><button type="button" className="btn-secondary">לקבוע פגישת מעקב</button></DialogTrigger>
      <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto rounded-[12px]">
        <DialogHeader className="text-right sm:text-right"><DialogTitle>פגישת מעקב עם {clientName}</DialogTitle></DialogHeader>
        {q.isLoading && <ListSkeleton rows={2} label="טוען מועדים" />}
        {q.isError && <ErrorState onRetry={() => q.refetch()} />}
        {q.data && (q.data.length ? <SlotGroups slots={q.data} selected={slot} onSelect={setSlot} /> : <p>אין מועדים פנויים. אפשר להוסיף שעות במסך הזמינות.</p>)}
        {m.error && <p role="alert" className="font-semibold text-destructive">משהו השתבש. אפשר לנסות שוב.</p>}
        <Button disabled={!slot} loading={m.isPending} onClick={() => m.mutate()}>
          {slot ? `לקבוע ל${formatDateTime(slot)}` : "לבחור מועד"}
        </Button>
      </DialogContent>
    </Dialog>
  );
}