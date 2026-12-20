import { Link } from "@tanstack/react-router";

const linkClass = "inline-flex min-h-[44px] items-center text-muted-foreground hover:text-primary";

export default function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-border bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 md:flex-row md:items-center md:justify-between">
        <Link to="/" className="text-[20px] font-semibold text-foreground">IFeelYou</Link>
        <nav aria-label="קישורי תחתית">
          <ul className="flex flex-wrap gap-x-6 text-small">
            <li><Link to="/therapists" className={linkClass}>המטפלים</Link></li>
            <li><Link to="/contact" className={linkClass}>צור קשר</Link></li>
            <li><Link to="/terms" className={linkClass}>תנאי שימוש</Link></li>
            <li><Link to="/privacy" className={linkClass}>מדיניות פרטיות</Link></li>
            <li><Link to="/accessibility" className={linkClass}>הצהרת נגישות</Link></li>
            <li><Link to="/community" className={linkClass}>קהילת הוואטסאפ</Link></li>
            <li><Link to="/quality-time" className={linkClass}>פודקאסט</Link></li>
          </ul>
        </nav>
      </div>
    </footer>
  );
}