import { MessageCircle } from "lucide-react";

export const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/BRR81nOQbJr1fTLbMlaVLq";

// Link to the IFeelYou WhatsApp group, shown on every page.
export default function WhatsAppButton() {
  return (
    <a
      href={WHATSAPP_GROUP_URL}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-16 left-4 z-30 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-success px-4 text-[14px] font-semibold text-white shadow-lg transition-colors hover:bg-primary md:text-[15px]"
    >
      <MessageCircle className="h-5 w-5" aria-hidden="true" />
      קבוצת הוואטסאפ שלנו
      <span className="sr-only"> (נפתח בחלון חדש)</span>
    </a>
  );
}