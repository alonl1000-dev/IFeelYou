import { createFileRoute } from "@tanstack/react-router";
import LegalPage from "@/components/public/LegalPage";
import { listContent } from "@/lib/public-fns";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_site/terms")({
  loader: () => listContent({ data: { types: ["legal"] } }),
  head: () => seo("תנאי שימוש ומדיניות ביטולים", "תנאי השימוש ומדיניות הביטולים של IFeelYou."),
  component: TermsPage,
});

function TermsPage() {
  const items = Route.useLoaderData();
  const find = (t) => items.find((i) => i.title === t);
  return (
    <LegalPage
      title="תנאי שימוש ומדיניות ביטולים"
      sections={[
        { anchor: "terms", heading: "תנאי שימוש", item: find("תנאי שימוש") },
        { anchor: "cancellation", heading: "מדיניות ביטולים", item: find("מדיניות ביטולים") },
      ]}
    />
  );
}