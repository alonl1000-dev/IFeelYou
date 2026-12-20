import { Link } from "@tanstack/react-router";
import { CalendarClock, User } from "lucide-react";
import { Image } from "@/components/ui/image";
import Card from "@/components/ui-kit/Card";
import Tag from "@/components/ui-kit/Tag";
import Button from "@/components/ui-kit/Button";
import { formatDateTime } from "@/lib/format";

export default function TherapistCard({ name, photoUrl, methods = [], nextSlot, onBook, profileId, children }) {
  return (
    <Card as="article" interactive className="flex flex-col gap-4">
      <div className="flex items-center gap-4">
        {photoUrl ? (
          <Image src={photoUrl} alt="" loading="lazy" className="h-[72px] w-[72px] shrink-0 rounded-full object-cover" />
        ) : (
          <div className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-full bg-primary-soft" aria-hidden="true">
            <User className="h-8 w-8 text-primary" />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="text-card-title">
            {profileId ? (
              <Link to="/therapists/$therapistId" params={{ therapistId: profileId }} className="hover:text-primary hover:underline">
                {name}
              </Link>
            ) : name}
          </h3>
          {methods.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1" aria-label="שיטות">
              {methods.slice(0, 3).map((m) => <li key={m}><Tag>{m}</Tag></li>)}
            </ul>
          )}
        </div>
      </div>
      {nextSlot ? (
        <p className="flex items-center gap-2 text-small">
          <CalendarClock className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
          <span>המועד הפנוי הקרוב: <strong className="font-semibold">{formatDateTime(nextSlot)}</strong></span>
        </p>
      ) : (
        <p className="text-small text-muted-foreground">אין כרגע מועד פנוי</p>
      )}
      {children}
      {onBook && nextSlot && <Button variant="secondary" onClick={onBook} className="mt-auto w-full">לקבוע את המועד</Button>}
    </Card>
  );
}