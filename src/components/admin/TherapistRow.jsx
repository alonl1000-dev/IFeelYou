import { AlertTriangle } from "lucide-react";
import Card from "@/components/ui-kit/Card";
import Tag from "@/components/ui-kit/Tag";
import ConfirmAction from "@/components/admin/ConfirmAction";
import CertificateLinks from "@/components/admin/CertificateLinks";
import useAdminAction from "@/components/admin/useAdminAction";
import { reviewTherapistMethod, setTherapistStatus } from "@/lib/admin-therapist-fns";
import { METHOD_STATUS, THERAPIST_STATUS } from "@/lib/labels";

export default function TherapistRow({ t }) {
  const status = useAdminAction(setTherapistStatus, "הסטטוס עודכן");
  const review = useAdminAction(reviewTherapistMethod, "השיטה עודכנה");
  const low = t.avgFeedback !== null && t.avgFeedback < 3.5;
  return (
    <Card className="space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-card-title">{t.name}</p>
          <p className="text-small text-muted-foreground" dir="ltr">{t.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Tag>{THERAPIST_STATUS[t.status]}{t.is_paused && " · בהפסקה"}</Tag>
        </div>
      </div>
      <p className="text-small">
        {t.monthSessions} פגישות ב-30 יום · משוב:{" "}
        <span className={low ? "font-semibold text-destructive" : "font-semibold"}>
          {low && <AlertTriangle className="me-1 inline h-4 w-4" aria-label="נמוך" />}{t.avgFeedback?.toFixed(1) ?? "אין"}
        </span>
      </p>
      <ul className="space-y-2">
        {t.methods.map((m) => (
          <li key={m.id} className="flex flex-wrap items-center gap-3">
            <Tag>{m.name} · {METHOD_STATUS[m.status]}</Tag>
            {m.status === "pending" && (
              <>
                {m.certificate && <CertificateLinks uris={[m.certificate]} />}
                <ConfirmAction variant="link" label="לאשר" title={`לאשר את ${m.name}?`} onConfirm={() => review.mutate({ id: m.id, status: "approved" })} />
                <ConfirmAction variant="danger" label="לדחות" title={`לדחות את ${m.name}?`} onConfirm={() => review.mutate({ id: m.id, status: "rejected" })} />
              </>
            )}
          </li>
        ))}
      </ul>
      <div>
        {t.status === "active" ? (
          <ConfirmAction variant="danger" label="הקפאה" title={`להקפיא את ${t.name}?`} description="המטפל/ת לא יופיע/ו בהתאמה ובאתר. פגישות קיימות נשארות." onConfirm={() => status.mutate({ id: t.id, status: "frozen" })} />
        ) : (
          <ConfirmAction label="הפעלה" title={`להפעיל את ${t.name}?`} description="הפרופיל יופיע באתר ובהתאמה (אחרי חיבור יומן Google)." onConfirm={() => status.mutate({ id: t.id, status: "active" })} />
        )}
      </div>
    </Card>
  );
}