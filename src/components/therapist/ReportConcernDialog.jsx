import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import { reportConcern } from "@/lib/therapist-schedule-fns";

export default function ReportConcernDialog({ appointmentId }) {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState("");
  const send = useServerFn(reportConcern);
  const m = useMutation({
    mutationFn: () => send({ data: { appointment_id: appointmentId, details } }),
    onSuccess: () => { toast.success("הדיווח נשלח לצוות"); setOpen(false); setDetails(""); },
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button type="button" className="btn-link text-destructive">דיווח על חשש</button>
      </DialogTrigger>
      <DialogContent dir="rtl" className="rounded-[12px]">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>דיווח על חשש</DialogTitle>
          <DialogDescription className="font-semibold text-destructive">בסכנה מיידית לחיים יש לפנות קודם למד"א 101.</DialogDescription>
        </DialogHeader>
        <label htmlFor={`concern-${appointmentId}`} className="font-semibold">מה מדאיג אותך?</label>
        <TextInput multiline id={`concern-${appointmentId}`} maxLength={1000} value={details} onChange={(e) => setDetails(e.target.value)} />
        {m.error && <p role="alert" className="font-semibold text-destructive">השליחה לא הצליחה. אפשר לנסות שוב.</p>}
        <Button loading={m.isPending} disabled={details.trim().length < 5} onClick={() => m.mutate()}>לשלוח לצוות</Button>
      </DialogContent>
    </Dialog>
  );
}