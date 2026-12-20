import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import SafetyCaseDetails from "@/components/admin/SafetyCaseDetails";
import SafetyCaseForm from "@/components/admin/SafetyCaseForm";
import { openSafetyCase } from "@/lib/admin-safety-fns";

// Details (intake + phone) load only when opened, and the opening is audited.
export default function SafetyCaseDialog({ c, admins }) {
  const [open, setOpen] = useState(false);
  const fetchCase = useServerFn(openSafetyCase);
  const q = useQuery({ queryKey: ["safety", c.id], queryFn: () => fetchCase({ data: { id: c.id } }), enabled: open && c.status !== "closed", staleTime: Infinity });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><button type="button" className="btn-secondary">{c.status === "closed" ? "לצפייה" : "לפתוח"}</button></DialogTrigger>
      <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto rounded-[12px]">
        <DialogHeader className="text-right sm:text-right"><DialogTitle>פנייה רגישה: {c.client_name}</DialogTitle></DialogHeader>
        {c.status === "closed" && <p className="text-muted-foreground">הפנייה סגורה, ולכן פרטי השאלון והטלפון לא מוצגים.</p>}
        {q.isLoading && <ListSkeleton rows={2} />}
        {q.isError && <ErrorState text={q.error.message} />}
        {q.data && <SafetyCaseDetails d={q.data} />}
        <SafetyCaseForm c={c} admins={admins} onSaved={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}