import Link from "next/link";
import { requireRole } from "@/lib/session";

export default async function TherapistLayout({ children }: { children: React.ReactNode }) {
  await requireRole("therapist");
  return (
    <div className="container-page py-8">
      <nav className="mb-8 flex gap-1 border-b border-line text-[15px]">
        {[["/therapist", "פגישות"], ["/therapist/availability", "זמינות"], ["/therapist/profile", "פרופיל"]].map(([h, l]) => (
          <Link key={h} href={h} className="-mb-px border-b-2 border-transparent px-3 py-2 text-muted hover:text-ink">{l}</Link>
        ))}
      </nav>
      {children}
    </div>
  );
}
