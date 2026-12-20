import Card from "@/components/ui-kit/Card";
import Tag from "@/components/ui-kit/Tag";
import ConfirmAction from "@/components/admin/ConfirmAction";
import RejectDialog from "@/components/admin/RejectDialog";
import CertificateLinks from "@/components/admin/CertificateLinks";
import useAdminAction from "@/components/admin/useAdminAction";
import { addOtherMethod, approveApplication } from "@/lib/admin-therapist-fns";
import { formatDay } from "@/lib/format";
import { toLocalPhone } from "@/lib/profile";

export default function ApplicationCard({ a }) {
  const approve = useAdminAction(approveApplication, (r) => (r.emailed ? "המועמדות אושרה ונשלח מייל" : "המועמדות אושרה, אבל המייל לא נשלח"));
  const addMethod = useAdminAction(addOtherMethod, "השיטה נוספה לרשימה");
  return (
    <Card className="space-y-3">
      <div>
        <p className="text-card-title">{a.full_name}</p>
        <p className="text-small text-muted-foreground"><span dir="ltr">{a.email}</span> · <span dir="ltr">{toLocalPhone(a.phone)}</span> · הוגשה {formatDay(a.created_date)}</p>
      </div>
      <div className="flex flex-wrap gap-2">{a.methods.map((m) => <Tag key={m}>{m}</Tag>)}</div>
      {a.other_method_text && (
        <div className="flex flex-wrap items-center gap-3">
          <span>שיטה אחרת: <strong>{a.other_method_text}</strong></span>
          <ConfirmAction variant="link" label="להוסיף לרשימת השיטות" title={`להוסיף את "${a.other_method_text}" לרשימת השיטות?`} onConfirm={() => addMethod.mutate({ id: a.id, name: a.other_method_text })} />
        </div>
      )}
      <p className="text-small">{a.years_experience} שנות ניסיון · {a.hours_per_week} שעות בשבוע</p>
      <p className="whitespace-pre-line rounded-[10px] bg-muted p-3 text-small">{a.motivation}</p>
      <CertificateLinks uris={a.certificate_urls} />
      {a.status === "new" && (
        <div className="flex flex-wrap gap-3">
          <ConfirmAction label="לאשר" title={`לאשר את ${a.full_name}?`} description="ייפתח פרופיל מטפל ממתין, השיטות יאושרו, התפקיד ישתנה למטפל/ת וישלח מייל עם קישור כניסה." onConfirm={() => approve.mutate({ id: a.id })} disabled={approve.isPending} />
          <RejectDialog id={a.id} name={a.full_name} />
        </div>
      )}
    </Card>
  );
}