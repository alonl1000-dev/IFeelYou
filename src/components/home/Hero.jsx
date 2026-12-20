import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Image } from "@/components/ui/image";
import { HERO_IMAGE_URL } from "@/lib/siteLinks";

export default function Hero() {
  return (
    <section className="mx-auto grid max-w-6xl items-start gap-10 px-4 pt-12 md:min-h-[calc(100vh-8rem)] md:grid-cols-2 md:pt-24">
      <div>
        <h1 className="text-[28px] font-semibold leading-[1.2] md:text-[40px]">המקום שבו הלב מקבל מקום</h1>
        <div className="prose-width mt-4 space-y-2 text-[15px] leading-relaxed text-muted-foreground md:text-[17px]">
          <p className="text-[16px] font-semibold text-foreground md:text-[18px]">
            יוזמה ייחודית <span className="text-primary">והתנדבותית</span> למען חברה טובה יותר
          </p>
          <p>
            אם דפוסי חשיבה, התנהגויות או רגשות מגבילים ומשבשים לכם את היום,
            נוכל לסייע לכם בטכניקות מגוונות
          </p>
        </div>
        <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <Link to="/start" className="btn-primary text-[17px]">
            אני רוצה לדבר עם מישהו
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          </Link>
          <a href="#how" className="btn-link justify-center px-2">איך זה עובד</a>
        </div>
      </div>
      {HERO_IMAGE_URL ? (
        <Image src={HERO_IMAGE_URL} alt="" loading="eager" className="aspect-[4/5] w-full rounded-[12px] object-cover" />
      ) : (
        <div className="hidden aspect-[4/5] w-full rounded-[12px] border border-border bg-sand md:block" aria-hidden="true" />
      )}
    </section>
  );
}