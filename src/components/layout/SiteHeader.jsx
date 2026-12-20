import { Link } from "@tanstack/react-router";
import { useAuth } from "@/lib/AuthContext";
import { navLinks } from "@/components/layout/navLinks";
import MobileMenu from "@/components/layout/MobileMenu";

const navClass =
  "inline-flex min-h-[44px] items-center border-b-2 border-transparent px-1 text-[15px] text-foreground hover:text-primary";
const activeProps = { className: "border-sage font-semibold", "aria-current": "page" };

export default function SiteHeader() {
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4">
        <div className="flex items-center gap-2">
          <MobileMenu />
          <Link to="/" className="text-[22px] font-semibold text-foreground" aria-label="IFeelYou – דף הבית">
            IFeelYou
          </Link>
        </div>

        <nav aria-label="ניווט ראשי" className="hidden lg:block">
          <ul className="flex items-center gap-4">
            {navLinks(user).map((l) => (
              <li key={l.to}>
                <Link to={l.to} className={navClass} activeProps={activeProps}>{l.label}</Link>
              </li>
            ))}
            {!isLoadingAuth && (
              <li>
                <button
                  type="button"
                  onClick={isAuthenticated ? logout : navigateToLogin}
                  className={navClass}
                >
                  {isAuthenticated ? "יציאה" : "כניסה"}
                </button>
              </li>
            )}
          </ul>
        </nav>

        <Link to="/start" className="btn-primary px-4 text-[15px] md:px-6 md:text-[16px]">
          אני רוצה לדבר עם מישהו
        </Link>
      </div>
    </header>
  );
}