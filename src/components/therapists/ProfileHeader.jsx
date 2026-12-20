import { User } from "lucide-react";
import { Image } from "@/components/ui/image";
import Tag from "@/components/ui-kit/Tag";

export default function ProfileHeader({ t }) {
  return (
    <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
      {t.photo_url ? (
        <Image src={t.photo_url} alt={`תמונה של ${t.display_name}`} className="h-32 w-32 shrink-0 rounded-full object-cover" />
      ) : (
        <div className="flex h-32 w-32 shrink-0 items-center justify-center rounded-full bg-primary-soft" aria-hidden="true">
          <User className="h-12 w-12 text-primary" />
        </div>
      )}
      <div>
        <h1 className="text-page-title">{t.display_name}</h1>
        {t.methods.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-2" aria-label="שיטות מאושרות">
            {t.methods.map((m) => <li key={m}><Tag>{m}</Tag></li>)}
          </ul>
        )}
      </div>
    </div>
  );
}