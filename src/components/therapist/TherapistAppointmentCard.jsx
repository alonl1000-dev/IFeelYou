import { AlertTriangle, CheckCircle2, Phone } from "lucide-react";
import JoinButton from "@/components/my/JoinButton";

const OPEN_STATUSES = ["booked", "confirmed"];
import Card from "@/components/ui-kit/Card";
import Tag from "@/components/ui-kit/Tag";
import MarkButtons from "@/components/therapist/MarkButtons";
import ReportConcernDialog from "@/components/therapist/ReportConcernDialog";
import FollowUpDialog from "@/components/therapist/FollowUpDialog";
import { formatDateTime } from "@/lib/format";
import { STATUS_LABEL } from "@/lib/labels";
import { toLocalPhone } from "@/lib/profile";

export default function TherapistAppointmentCard({ a, onMarked, onUnmark }) {
  return (
    <Card className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-card-title">{a.client_name}</p>
          <p className="text-muted-foreground">{formatDateTime(a.start_at)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {a.risk && <Tag className="bg-warning text-primary-foreground"><AlertTriangle className="me-1 h-4 w-4" aria-hidden="true" />פנייה רגישה</Tag>}
          {a.confirmed && <Tag><CheckCircle2 className="me-1 h-4 w-4" aria-hidden="true" />אישר/ה הגעה</Tag>}
          {a.follow_up && <Tag>פגישת מעקב</Tag>}
          {["completed", "no_show", "pending_mark"].includes(a.status) && <Tag>{STATUS_LABEL[a.status]}</Tag>}
        </div>
      </div>
      <dl className="grid gap-x-6 gap-y-1 text-small sm:grid-cols-3">
        <div><dt className="inline text-muted-foreground">נושא: </dt><dd className="inline font-semibold">{a.topic ?? "לא צוין"}</dd></div>
        <div><dt className="inline text-muted-foreground">עוצמה: </dt><dd className="inline font-semibold">{a.intensity ? `${a.intensity} מתוך 5` : "לא צוין"}</dd></div>
        <div><dt className="inline text-muted-foreground">שיטה מועדפת: </dt><dd className="inline font-semibold">{a.method ?? "לא משנה"}</dd></div>
      </dl>
      {a.free_text && <p className="rounded-[10px] bg-muted p-3 text-small">{a.free_text}</p>}
      {a.phone && (
        <a href={`tel:${toLocalPhone(a.phone)}`} className="btn-link" dir="ltr"><Phone className="h-5 w-5" aria-hidden="true" />{toLocalPhone(a.phone)}</a>
      )}
      <div className="flex flex-wrap items-center gap-3">
        {OPEN_STATUSES.includes(a.status) && <JoinButton id={a.id} start={a.start_at} end={a.end_at} className="" />}
        <FollowUpDialog appointmentId={a.id} clientName={a.client_name} />
      </div>
      {a.can_mark && <MarkButtons id={a.id} onMarked={onMarked} onUnmark={onUnmark} />}
      <ReportConcernDialog appointmentId={a.id} />
    </Card>
  );
}