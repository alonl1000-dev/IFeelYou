import { createFileRoute } from "@tanstack/react-router";
import CommunityBand from "@/components/home/CommunityBand";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/community")({
  head: () => seo("קהילת הוואטסאפ", "קהילת הוואטסאפ והפודקאסט של IFeelYou."),
  component: () => (
    <div className="section-y">
      <div className="mx-auto max-w-6xl px-4 pb-8">
        <h1 className="text-page-title">הקהילה שלנו</h1>
      </div>
      <CommunityBand />
    </div>
  ),
});