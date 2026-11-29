import Link from "next/link";
import { getSession } from "@/lib/session";
import { SignOutButton } from "./SignOutButton";

export async function SiteHeader() {
  const { profile } = await getSession();
  const area =
    profile?.role === "admin" ? { href: "/admin", label: "ניהול" }
    : profile?.role === "therapist" ? { href: "/therapist", label: "האזור שלי" }
    : profile ? { href: "/me", label: "הפגישות שלי" }
    : null;
  return (
    <header className="border-b border-line bg-bg/90 backdrop-blur sticky top-0 z-40">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          IFeelYou
        </Link>
        <nav className="hidden items-center gap-6 text-[15px] text-muted md:flex">
          <Link href="/therapists" className="hover:text-ink">המטפלים</Link>
          <Link href="/how-it-works" className="hover:text-ink">איך זה עובד</Link>
          <Link href="/content" className="hover:text-ink">זמן איכות</Link>
        </nav>
        <div className="flex items-center gap-2">
          {area ? (
            <>
              <Link href={area.href} className="btn-secondary py-2">{area.label}</Link>
              <SignOutButton />
            </>
          ) : (
            <>
              <Link href="/login" className="btn-ghost">כניסה</Link>
              <Link href="/start" className="btn-primary py-2">לקבוע פגישה</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
