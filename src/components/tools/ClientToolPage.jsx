import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import Card from "@/components/ui-kit/Card";
import LifeWheelForm from "@/components/tools/LifeWheelForm";
import ValuesPicker from "@/components/tools/ValuesPicker";
import { saveToolResult } from "@/lib/tool-fns";
import { TOOL_NAME } from "@/lib/tools";

// Client fills a tool their therapist sent; the result is saved for that appointment.
export default function ClientToolPage({ type, appointmentId, ctx }) {
  const save = useServerFn(saveToolResult);
  const m = useMutation({ mutationFn: (data) => save({ data: { appointment_id: appointmentId, tool_type: type, data } }) });
  const Form = type === "life_wheel" ? LifeWheelForm : ValuesPicker;
  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 md:py-12">
      <h1 className="text-page-title">{TOOL_NAME[type]}</h1>
      <p className="text-muted-foreground">{ctx.therapist_name} שלח/ה לך את הכלי הזה. התוצאה תישמר ותוצג רק לך ולמטפל/ת.</p>
      <Card>
        {m.isSuccess ? (
          <p role="status" className="flex items-center gap-2 font-semibold text-success"><CheckCircle2 className="h-6 w-6" aria-hidden="true" />נשמר. אפשר לחזור לכאן ולעדכן בכל זמן.</p>
        ) : (
          <>
            <Form initial={ctx.data} onSave={(d) => m.mutate(d)} saving={m.isPending} />
            {m.error && <p role="alert" className="mt-3 font-semibold text-destructive">{m.error.message || "השמירה לא הצליחה."}</p>}
          </>
        )}
      </Card>
    </div>
  );
}