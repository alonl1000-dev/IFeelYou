import { useEffect, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import Card from "@/components/ui-kit/Card";
import DestructiveAction from "@/components/ui-kit/DestructiveAction";
import JoinButton from "@/components/my/JoinButton";
import ConfirmSummary from "@/components/confirm/ConfirmSummary";
import { cancelAppointment } from "@/lib/client-fns";

export default function NextAppointmentCard({ a, windowHours }) {
  const router = useRouter();
  const cancel = useServerFn(cancelAppointment);
  const [late, setLate] = useState(false);
  useEffect(() => setLate(Date.parse(a.start_at) - Date.now() < windowHours * 3600000), [a.start_at, windowHours]);
  const m = useMutation({
    mutationFn: () => cancel({ data: { id: a.id } }),
    onSuccess: () => { toast.success("הפגישה בוטלה"); router.invalidate(); },
    onError: (e) => toast.error(e.message || "הביטול לא הצליח. אפשר לנסות שוב."),
  });

  return (
    <Card className="space-y-5">
      <h2 className="text-section-title">הפגישה הקרובה</h2>
      <ConfirmSummary name={a.therapist.name} slot={a.start_at} />
      <JoinButton id={a.id} start={a.start_at} end={a.end_at} />
      <div className="flex flex-wrap items-center gap-x-6">
        {!late && <Link to="/match" search={{ therapist: a.therapist.id, reschedule: a.id }} className="btn-link">שינוי מועד</Link>}
        <DestructiveAction
          label="ביטול הפגישה"
          title="לבטל את הפגישה?"
          description={late
            ? `נשארו פחות מ-${windowHours} שעות עד הפגישה, ולכן הביטול יירשם כביטול מאוחר. שני ביטולים מאוחרים או אי הגעה ב-90 יום חוסמים קביעת פגישות ל-30 יום.`
            : "המועד יתפנה למישהו אחר, והמטפל יקבל הודעה."}
          confirmLabel="כן, לבטל"
          loading={m.isPending}
          onConfirm={() => m.mutate()}
        />
      </div>
    </Card>
  );
}