import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import SlotGroups from "@/components/ui-kit/SlotGroups";
import Button from "@/components/ui-kit/Button";
import { ErrorState, ListSkeleton } from "@/components/ui-kit/ListStates";
import useAdminAction from "@/components/admin/useAdminAction";
import { getWaitlistOptions, offerWaitlistSlot } from "@/lib/admin-ops-fns";

export default function OfferSlotDialog({ entry }) {
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(null); // { therapist_id, start_at }
  const fetchOptions = useServerFn(getWaitlistOptions);
  const q = useQuery({ queryKey: ["wl-options", entry.id], queryFn: () => fetchOptions({ data: { id: entry.id } }), enabled: open });
  const m = useAdminAction(offerWaitlistSlot, "הפגישה נקבעה");

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); setPick(null); }}>
      <DialogTrigger asChild><button type="button" className="btn-secondary">להציע מועד</button></DialogTrigger>
      <DialogContent dir="rtl" className="max-h-[90vh] overflow-y-auto rounded-[12px]">
        <DialogHeader className="text-right sm:text-right">
          <DialogTitle>מועד עבור {entry.client}</DialogTitle>
          <DialogDescription>מטפלים פעילים בנושא {entry.topic}. בחירת מועד קובעת את הפגישה.</DialogDescription>
        </DialogHeader>
        {q.isLoading && <ListSkeleton rows={2} />}
        {q.isError && <ErrorState onRetry={() => q.refetch()} />}
        {q.data && !q.data.length && <p>אין כרגע מועדים פנויים בנושא הזה.</p>}
        {q.data?.map((t) => (
          <div key={t.id} className="space-y-2">
            <p className="font-semibold">{t.name}</p>
            <SlotGroups slots={t.slots} selected={pick?.therapist_id === t.id ? pick.start_at : null} onSelect={(s) => setPick({ therapist_id: t.id, start_at: s })} />
          </div>
        ))}
        <Button disabled={!pick} loading={m.isPending} onClick={() => m.mutate({ id: entry.id, ...pick }, { onSuccess: (r) => r.ok && setOpen(false) })}>לקבוע את הפגישה</Button>
      </DialogContent>
    </Dialog>
  );
}