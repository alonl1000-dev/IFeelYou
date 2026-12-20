import { createFileRoute } from "@tanstack/react-router";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import TherapistsPreview from "@/components/home/TherapistsPreview";
import Scope from "@/components/home/Scope";
import Faq from "@/components/home/Faq";
import CommunityBand from "@/components/home/CommunityBand";
import { listContent, listPublicTherapists } from "@/lib/public-fns";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/")({
  loader: async () => {
    const [therapists, faqs] = await Promise.all([
      listPublicTherapists({ data: { limit: 6 } }),
      listContent({ data: { types: ["faq"] } }),
    ]);
    return { therapists, faqs };
  },
  head: () => seo("IFeelYou – מישהו שמקשיב, בחינם", "פגישת תמיכה רגשית של 45 דקות אונליין, עם מטפלים מתנדבים מוסמכים. בחינם, לבני 18 ומעלה."),
  component: HomePage,
});

function HomePage() {
  const { therapists, faqs } = Route.useLoaderData();
  return (
    <>
      <Hero />
      <HowItWorks />
      <TherapistsPreview therapists={therapists} />
      <Scope />
      <Faq items={faqs} />
      <CommunityBand />
    </>
  );
}