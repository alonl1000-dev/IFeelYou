import { createFileRoute } from "@tanstack/react-router";
import LegalPage from "@/components/public/LegalPage";
import { listContent } from "@/lib/public-fns";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/accessibility")({
  loader: () => listContent({ data: { types: ["legal"] } }),
  head: () => seo("הצהרת נגישות", "הצהרת הנגישות של IFeelYou לפי ת״י 5568."),
  component: AccessibilityPage,
});

function AccessibilityPage() {
  const items = Route.useLoaderData();
  return <LegalPage title="הצהרת נגישות" sections={[{ anchor: "accessibility", item: items.find((i) => i.title === "הצהרת נגישות") }]} />;
}