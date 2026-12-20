import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import useAdminAction from "@/components/admin/useAdminAction";
import { rejectApplication } from "@/lib/admin-therapist-fns";

const TEMPLATE = "תודה רבה על הרצון להתנדב ב-IFeelYou. אחרי בדיקה, בשלב זה לא נוכל לצרף אותך לצוות המטפלים. נשמח אם תמשיך/י להיות חלק מהקהילה שלנו.";

export default function RejectDialog({ id, name }) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(TEMPLATE);
  const m = useAdminAction(rejectApplication, (r) => (r.emailed ? "המועמדות נדחתה ונשלח מייל" : "המועמדות נדחתה, אבל המייל לא נשלח"));
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><button type="button" className="btn-link text-destructive">לדחות</button></DialogTrigger>
      <DialogContent dir="rtl" className="rounded-[12px]">
        <DialogHeader className="text-right sm:text-right"><DialogTitle>דחיית המועמדות של {name}</DialogTitle></DialogHeader>
        <label htmlFor={`rej-${id}`} className="font-semibold">נוסח המייל</label>
        <TextInput multiline id={`rej-${id}`} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} />
        <Button loading={m.isPending} disabled={message.trim().length < 10} onClick={() => m.mutate({ id, message }, { onSuccess: () => setOpen(false) })}>לדחות ולשלוח</Button>
      </DialogContent>
    </Dialog>
  );
}