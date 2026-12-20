import { toLocalPhone } from "@/lib/profile";
import { TIME_LABEL } from "@/lib/labels";

const GENDER = { any: "לא משנה", male: "מטפל", female: "מטפלת" };

export default function SafetyCaseDetails({ d }) {
  const rows = [
    ["פרטי הפנייה", d.details],
    ["טלפון", d.client?.phone ? <a href={`tel:${toLocalPhone(d.client.phone)}`} dir="ltr" className="font-semibold text-primary underline">{toLocalPhone(d.client.phone)}</a> : "לא קיים"],
    ["מייל", d.client?.email],
    ["נושא", d.intake?.topic],
    ["עוצמה", d.intake?.intensity && `${d.intake.intensity} מתוך 5`],
    ["שיטה מועדפת", d.intake?.method ?? (d.intake && "לא משנה")],
    ["העדפת מטפל/ת", d.intake && GENDER[d.intake.gender]],
    ["זמנים נוחים", d.intake?.times.map((t) => TIME_LABEL[t]).join(", ")],
    ["תיאור חופשי", d.intake?.free_text],
  ].filter(([, v]) => v);
  return (
    <dl className="space-y-2 rounded-[10px] bg-muted p-4">
      {rows.map(([k, v]) => (
        <div key={k}><dt className="text-small text-muted-foreground">{k}</dt><dd className="whitespace-pre-line">{v}</dd></div>
      ))}
    </dl>
  );
}