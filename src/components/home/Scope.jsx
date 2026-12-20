import { Check, X } from "lucide-react";

const YES = ["שיחת תמיכה רגשית של 45 דקות", "מטפלים מתנדבים מוסמכים", "בחינם, בשיחת וידאו אונליין"];
const NO = ["טיפול רפואי או פסיכיאטרי", "מענה לחירום (לשם יש את הקווים בתחתית העמוד)", "שירות למי שמתחת לגיל 18"];

export default function Scope() {
  return (
    <section aria-labelledby="scope-title" className="section-y pt-0 md:pt-0">
      <div className="mx-auto max-w-6xl px-4">
        <div className="rounded-[12px] border border-border bg-surface p-6 md:p-10">
          <h2 id="scope-title" className="text-section-title">מה זה כולל ומה לא</h2>
          <div className="mt-6 grid gap-8 md:grid-cols-2">
            <div>
              <h3 className="text-card-title">כולל</h3>
              <ul className="mt-3 space-y-2">
                {YES.map((t) => (
                  <li key={t} className="flex items-start gap-2"><Check className="mt-1 h-5 w-5 shrink-0 text-success" aria-hidden="true" />{t}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-card-title">לא כולל</h3>
              <ul className="mt-3 space-y-2">
                {NO.map((t) => (
                  <li key={t} className="flex items-start gap-2"><X className="mt-1 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden="true" />{t}</li>
                ))}
              </ul>
            </div>
          </div>
          <p className="mt-6 text-small text-muted-foreground">השירות מיועד לבני ובנות 18 ומעלה.</p>
        </div>
      </div>
    </section>
  );
}