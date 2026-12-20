import { Link, createFileRoute } from "@tanstack/react-router";
import HowItWorks from "@/components/home/HowItWorks";
import Scope from "@/components/home/Scope";
import Faq from "@/components/home/Faq";
import { listContent } from "@/lib/public-fns";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/how-it-works")({
  loader: () => listContent({ data: { types: ["faq"] } }),
  head: () => seo("איך זה עובד", "שלושה צעדים לפגישת תמיכה רגשית חינמית: 2 שאלות קצרות, בחירת מטפל ומועד, ופגישת וידאו אונליין."),
  component: HowItWorksPage,
});

function HowItWorksPage() {
  const faqs = Route.useLoaderData();
  return (
    <>
      <div className="mx-auto max-w-6xl px-4 pt-12 md:pt-16">
        <h1 className="text-page-title">איך זה עובד</h1>
        <p className="prose-width mt-2 text-muted-foreground">מהשאלון ועד פגישה שנקבעה, בכמה דקות.</p>
      </div>
      <div className="mt-8"><HowItWorks id="steps" headingLevel="h2" /></div>
      <div className="section-y"><Scope /></div>
      <Faq items={faqs} />
      <div className="mx-auto max-w-6xl px-4 pb-16">
        <Link to="/start" className="btn-primary">אני רוצה לדבר עם מישהו</Link>
      </div>
    </>
  );
}