import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/lib/AuthContext";
import { menuLinks } from "@/components/layout/navLinks";

const itemClass = "flex min-h-[48px] items-center rounded-[10px] px-3 text-[17px] hover:bg-primary-soft";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin, logout } = useAuth();
  const links = menuLinks(isAuthenticated ? user : null);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="פתיחת התפריט"
          className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] hover:bg-primary-soft lg:hidden"
        >
          <Menu className="h-6 w-6" strokeWidth={1.5} />
        </button>
      </SheetTrigger>
      <SheetContent side="right" dir="rtl" className="w-[85vw] max-w-sm bg-surface">
        <SheetHeader>
          <SheetTitle className="text-right text-[22px]">IFeelYou</SheetTitle>
        </SheetHeader>
        <nav aria-label="תפריט" className="mt-6">
          <ul className="flex flex-col gap-1">
            {links.map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className={itemClass}
                  activeProps={{ className: "bg-primary-soft font-semibold", "aria-current": "page" }}
                  activeOptions={{ exact: l.to === "/" }}
                  onClick={() => setOpen(false)}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {!isLoadingAuth && (
          <button
            type="button"
            onClick={isAuthenticated ? logout : navigateToLogin}
            className="btn-secondary mt-6 w-full"
          >
            {isAuthenticated ? "יציאה" : "כניסה עם Google"}
          </button>
        )}
      </SheetContent>
    </Sheet>
  );
}