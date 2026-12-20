import { useEffect, useRef } from "react";
import { MessageCircle, Phone } from "lucide-react";
import { SAHAR_CHAT_URL } from "@/components/layout/EmergencyBar";

export default function SafetyScreen({ onContinue }) {
  const ref = useRef(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <section aria-labelledby="safety-title" className="mx-auto max-w-xl space-y-6 py-4">
      <h1 id="safety-title" ref={ref} tabIndex={-1} className="text-page-title outline-none">
        תודה ששיתפת. אנחנו רוצים שתקבל/י עזרה עכשיו
      </h1>
      <p className="text-muted-foreground">אנשים טובים זמינים לשיחה בכל שעה, בלי עלות ובלי לחכות לפגישה.</p>
      <div className="space-y-3">
        <a href="tel:1201" className="flex min-h-[64px] items-center justify-center gap-3 rounded-[12px] bg-primary px-6 text-[20px] font-semibold text-primary-foreground hover:bg-primary-hover">
          <Phone className="h-6 w-6" aria-hidden="true" />להתקשר לער"ן 1201
        </a>
        <a href="tel:101" className="flex min-h-[64px] items-center justify-center gap-3 rounded-[12px] border-2 border-primary bg-surface px-6 text-[20px] font-semibold text-primary hover:bg-primary-soft">
          <Phone className="h-6 w-6" aria-hidden="true" />להתקשר למד"א 101
        </a>
        <a href={SAHAR_CHAT_URL} target="_blank" rel="noopener noreferrer" className="btn-link w-full justify-center text-[18px]">
          <MessageCircle className="h-5 w-5" aria-hidden="true" />לצ'אט של סה"ר<span className="sr-only"> (נפתח בחלון חדש)</span>
        </a>
      </div>
      <div className="border-t border-border pt-6">
        <p className="mb-3 text-muted-foreground">אפשר גם להמשיך ולקבוע פגישה עם מטפל/ת.</p>
        <button type="button" onClick={onContinue} className="btn-secondary w-full">להמשיך למציאת מטפל</button>
      </div>
    </section>
  );
}