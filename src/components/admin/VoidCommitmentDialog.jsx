import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import useAdminAction from "@/components/admin/useAdminAction";
import { voidCommitment } from "@/lib/admin-ops-fns";

export default function VoidCommitmentDialog({ id, client }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const m = useAdminAction(voidCommitment, "האירוע בוטל");
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><button type="button" className="btn-link">ביטול האירוע</button></DialogTrigger>
      <DialogContent dir="rtl" className="rounded-[12px]">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>ביטול אירוע של {client}</DialogTitle>
          <DialogDescription>אם בעקבות הביטול נשאר פחות משני אירועים פעילים, החסימה תשוחרר.</DialogDescription>
        </DialogHeader>
        <label htmlFor={`void-${id}`} className="font-semibold">סיבה</label>
        <TextInput multiline id={`void-${id}`} maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} />
        <Button disabled={reason.trim().length < 3} loading={m.isPending} onClick={() => m.mutate({ id, reason }, { onSuccess: () => setOpen(false) })}>לבטל את האירוע</Button>
      </DialogContent>
    </Dialog>
  );
}