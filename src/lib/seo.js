// Per-page title, description and Open Graph tags (Hebrew).
export function seo(title, description) {
  const full = title.includes("IFeelYou") ? title : `${title} | IFeelYou`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
    ],
  };
}