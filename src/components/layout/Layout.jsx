import SiteHeader from "@/components/layout/SiteHeader";
import SiteFooter from "@/components/layout/SiteFooter";
import EmergencyBar from "@/components/layout/EmergencyBar";
import WhatsAppButton from "@/components/layout/WhatsAppButton";

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col pb-14">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-50 focus:rounded-[10px] focus:bg-surface focus:px-4 focus:py-2"
      >
        דילוג לתוכן הראשי
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">{children}</main>
      <SiteFooter />
      <WhatsAppButton />
      <EmergencyBar />
    </div>
  );
}