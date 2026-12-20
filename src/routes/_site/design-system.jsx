import { createFileRoute } from "@tanstack/react-router";
import DesignShowcase from "@/components/design/DesignShowcase";
import DesignShowcaseLists from "@/components/design/DesignShowcaseLists";

const COLORS = [
  ["primary", "bg-primary"], ["primary-hover", "bg-primary-hover"], ["primary-soft", "bg-primary-soft"],
  ["sage", "bg-sage"], ["background", "bg-background"], ["surface", "bg-surface"], ["sand", "bg-sand"],
  ["text", "bg-foreground"], ["text-muted", "bg-muted-foreground"], ["border-input", "bg-input"],
  ["border", "bg-border"], ["emergency", "bg-emergency"], ["success", "bg-success"],
  ["warning", "bg-warning"], ["danger", "bg-destructive"],
];

export const Route = createFileRoute("/_site/design-system")({
  head: () => ({ meta: [{ title: "מערכת העיצוב | IFeelYou" }, { name: "robots", content: "noindex" }] }),
  component: DesignSystemPage,
});

function DesignSystemPage() {
  return (
    <div className="mx-auto max-w-6xl space-y-12 px-4 section-y">
      <header>
        <h1 className="text-page-title">מערכת העיצוב</h1>
        <p className="prose-width mt-2 text-muted-foreground">עמוד פנימי לסקירת הצבעים, הטיפוגרפיה והרכיבים. הנתונים כאן לדוגמה בלבד.</p>
      </header>
      <section aria-labelledby="ds-colors">
        <h2 id="ds-colors" className="text-section-title">צבעים</h2>
        <ul className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5">
          {COLORS.map(([name, cls]) => (
            <li key={name} className="text-small">
              <div className={`h-14 rounded-[10px] border border-border ${cls}`} aria-hidden="true" />
              <span dir="ltr">{name}</span>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="ds-type" className="space-y-2">
        <h2 id="ds-type" className="text-section-title">טיפוגרפיה</h2>
        <p className="text-page-title">כותרת עמוד</p>
        <p className="text-section-title">כותרת אזור</p>
        <p className="text-card-title">כותרת כרטיס</p>
        <p className="prose-width">טקסט גוף בגובה שורה 1.65, עד 65 תווים בשורה, כדי שיהיה נוח לקרוא גם ברגעים קשים.</p>
        <p className="text-small text-muted-foreground">טקסט קטן ומשני</p>
      </section>
      <DesignShowcase />
      <DesignShowcaseLists />
    </div>
  );
}