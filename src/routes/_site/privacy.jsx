import { createFileRoute } from "@tanstack/react-router";
import LegalPage from "@/components/public/LegalPage";
import { listContent } from "@/lib/public-fns";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/privacy")({
  loader: () => listContent({ data: { types: ["legal"] } }),
  head: () => seo("מדיניות פרטיות", "איך IFeelYou שומרת על המידע האישי שלך."),
  component: PrivacyPage,
});

function PrivacyPage() {
  const items = Route.useLoaderData();
  return <LegalPage title="מדיניות פרטיות" sections={[{ anchor: "privacy", item: items.find((i) => i.title === "מדיניות פרטיות") }]} />;
}