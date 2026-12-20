import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import Tag from "@/components/ui-kit/Tag";
import Button from "@/components/ui-kit/Button";
import { inputClass } from "@/components/ui-kit/TextInput";
import CertificateUpload from "@/components/join/CertificateUpload";
import { requestMethod } from "@/lib/therapist-fns";

const STATUS = { pending: "ממתינה לאישור", approved: "מאושרת", rejected: "לא אושרה" };

export default function MethodRequests({ myMethods, methods }) {
  const router = useRouter();
  const [methodId, setMethodId] = useState("");
  const [files, setFiles] = useState([]);
  const send = useServerFn(requestMethod);
  const taken = new Set(myMethods.filter((m) => m.status !== "rejected").map((m) => m.method_id));
  const m = useMutation({
    mutationFn: () => send({ data: { method_id: methodId, certificate_uri: files[0].uri } }),
    onSuccess: () => { toast.success("הבקשה נשלחה לצוות"); setMethodId(""); setFiles([]); router.invalidate(); },
  });

  return (
    <div className="space-y-4">
      <h2 className="text-section-title">השיטות שלי</h2>
      <ul className="flex flex-wrap gap-2">
        {myMethods.map((x) => <li key={x.id}><Tag>{x.name} · {STATUS[x.status]}</Tag></li>)}
        {!myMethods.length && <li className="text-muted-foreground">עדיין אין שיטות.</li>}
      </ul>
      <div className="space-y-3 border-t border-border pt-4">
        <label htmlFor="new-method" className="block font-semibold">בקשה לשיטה נוספת</label>
        <select id="new-method" className={`${inputClass} h-12`} value={methodId} onChange={(e) => setMethodId(e.target.value)}>
          <option value="">לבחור שיטה</option>
          {methods.filter((x) => !taken.has(x.id)).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
        </select>
        <CertificateUpload files={files} onChange={(f) => setFiles(f.slice(0, 1))} />
        {m.error && <p role="alert" className="font-semibold text-destructive">{m.error.message || "השליחה לא הצליחה."}</p>}
        <Button variant="secondary" disabled={!methodId || !files.length} loading={m.isPending} onClick={() => m.mutate()}>לשלוח לאישור</Button>
      </div>
    </div>
  );
}