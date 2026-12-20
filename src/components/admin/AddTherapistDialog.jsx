import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import Field from "@/components/ui-kit/Field";
import TextInput from "@/components/ui-kit/TextInput";
import Button from "@/components/ui-kit/Button";
import useAdminAction from "@/components/admin/useAdminAction";
import { addTherapistManually } from "@/lib/admin-therapist-fns";

export default function AddTherapistDialog() {
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ email: "", name: "" });
  const m = useAdminAction(addTherapistManually, (r) => (r.linked ? "המטפל/ת נוסף/ה ושויך/ה לחשבון קיים" : "נוסף. התפקיד יתעדכן בכניסה הראשונה עם המייל הזה"));
  const valid = /^\S+@\S+\.\S+$/.test(f.email) && f.name.trim().length >= 2;
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><button type="button" className="btn-primary">הוספת מטפל ידנית</button></DialogTrigger>
      <DialogContent dir="rtl" className="rounded-[12px]">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>הוספת מטפל/ת ידנית</DialogTitle>
          <DialogDescription>לפי מייל Google שאיתו המטפל/ת ייכנס/תיכנס.</DialogDescription>
        </DialogHeader>
        <Field id="add-t-name" label="שם">{(a) => <TextInput id="add-t-name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} {...a} />}</Field>
        <Field id="add-t-email" label="מייל Google">{(a) => <TextInput id="add-t-email" type="email" dir="ltr" className="text-right" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} {...a} />}</Field>
        <Button disabled={!valid} loading={m.isPending} onClick={() => m.mutate(f, { onSuccess: () => { setOpen(false); setF({ email: "", name: "" }); } })}>להוסיף</Button>
      </DialogContent>
    </Dialog>
  );
}