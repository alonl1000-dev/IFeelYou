import { createFileRoute } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";
import Card from "@/components/ui-kit/Card";
import { WHATSAPP_CONTACT_URL } from "@/lib/siteLinks";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/contact")({
  head: () => seo("צור קשר", "יצירת קשר עם צוות IFeelYou בטופס קצר או בוואטסאפ."),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 section-y">
      <h1 className="text-page-title">צור קשר</h1>
      <p className="prose-width mt-2 text-muted-foreground">שאלה, הצעה או בקשה? נשמח לשמוע. אם צריך עזרה עכשיו, הקווים בתחתית העמוד זמינים מסביב לשעון.</p>
      <Card className="mt-8"><ContactForm /></Card>
      {WHATSAPP_CONTACT_URL && (
        <a href={WHATSAPP_CONTACT_URL} target="_blank" rel="noopener noreferrer" className="btn-link mt-6">
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
          או לכתוב לנו בוואטסאפ<span className="sr-only"> (נפתח בחלון חדש)</span>
        </a>
      )}
    </div>
  );
}