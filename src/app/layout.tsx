import type { Metadata } from "next";
import { Heebo } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/SiteHeader";
import { CrisisBar } from "@/components/CrisisBar";

const heebo = Heebo({ subsets: ["hebrew", "latin"], variable: "--font-heebo", display: "swap" });

export const metadata: Metadata = {
  title: { default: "IFeelYou | תמיכה רגשית אונליין, בהתנדבות", template: "%s | IFeelYou" },
  description: "פגישה אחת על אחת עם מטפל מתנדב, אונליין ובחינם. מתאימים לך מטפל לפי מה שעובר עליך.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl" className={heebo.variable}>
      <body className="min-h-dvh flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:m-2 focus:rounded focus:bg-surface focus:p-2">
          דלג לתוכן
        </a>
        <SiteHeader />
        <main id="main" className="flex-1">{children}</main>
        <footer className="border-t border-line py-8 text-sm text-muted">
          <div className="container-page flex flex-col gap-2 sm:flex-row sm:justify-between">
            <span>IFeelYou · מיזם התנדבותי. השירות אינו טיפול רפואי ואינו מתאים למצבי חירום.</span>
            <nav className="flex gap-4">
              <a href="/how-it-works" className="hover:text-ink">שאלות נפוצות</a>
              <a href="/terms" className="hover:text-ink">תנאי שימוש ופרטיות</a>
              <a href="/join" className="hover:text-ink">הצטרפות כמטפל/ת</a>
            </nav>
          </div>
        </footer>
        <CrisisBar />
      </body>
    </html>
  );
}
