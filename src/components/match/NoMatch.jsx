import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import Button from "@/components/ui-kit/Button";
import { joinWaitlist } from "@/lib/booking-fns";

export default function NoMatch({ intakeId }) {
  const join = useServerFn(joinWaitlist);
  const m = useMutation({ mutationFn: () => join({ data: { intake_id: intakeId } }) });
  return (
    <div className="mx-auto max-w-xl space-y-4 text-center">
      <h1 className="text-page-title">עדיין אין מועד שמתאים לך</h1>
      {m.isSuccess ? (
        <p role="status" className="flex items-center justify-center gap-2 font-semibold text-success">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />נכנסת לתור. כשיתפנה מועד נעדכן אותך בוואטסאפ.
        </p>
      ) : (
        <>
          <p className="text-muted-foreground">אפשר להצטרף לתור, וברגע שמתפנה מועד בנושא שבחרת נשלח לך הצעה.</p>
          {m.error && <p role="alert" className="font-semibold text-destructive">משהו השתבש. אפשר לנסות שוב.</p>}
          {intakeId && <Button loading={m.isPending} onClick={() => m.mutate()} className="w-full sm:w-auto">להצטרף לתור, נעדכן בוואטסאפ</Button>}
        </>
      )}
    </div>
  );
}