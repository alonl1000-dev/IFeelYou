import { Link } from "@tanstack/react-router";
import { Headphones, MessageCircle } from "lucide-react";
import { WHATSAPP_COMMUNITY_URL } from "@/lib/siteLinks";

export default function CommunityBand() {
  return (
    <section aria-label="קהילה ופודקאסט" className="section-y pt-0 md:pt-0">
      <div className="mx-auto grid max-w-6xl gap-4 px-4 md:grid-cols-2">
        <div className="rounded-[12px] border border-border bg-surface p-6">
          <h2 className="flex items-center gap-2 text-card-title">
            <MessageCircle className="h-6 w-6 text-primary" aria-hidden="true" />
            קהילת הוואטסאפ
          </h2>
          <p className="mt-2 text-muted-foreground">עדכונים, טיפים קטנים לשגרה ותזכורת שלא לבד.</p>
          {WHATSAPP_COMMUNITY_URL ? (
            <a href={WHATSAPP_COMMUNITY_URL} target="_blank" rel="noopener noreferrer" className="btn-secondary mt-4">
              להצטרף לקהילה<span className="sr-only"> (נפתח בחלון חדש)</span>
            </a>
          ) : (
            <p className="mt-4 text-small text-muted-foreground">הקישור לקהילה יתווסף בקרוב.</p>
          )}
        </div>
        <div className="rounded-[12px] border border-border bg-surface p-6">
          <h2 className="flex items-center gap-2 text-card-title">
            <Headphones className="h-6 w-6 text-primary" aria-hidden="true" />
            הפודקאסט
          </h2>
          <p className="mt-2 text-muted-foreground">שיחות קצרות על רגשות, שינה, לחץ ומה שביניהם.</p>
          <Link to="/quality-time" className="btn-secondary mt-4">להאזנה</Link>
        </div>
      </div>
    </section>
  );
}