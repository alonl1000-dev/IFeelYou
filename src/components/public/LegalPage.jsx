import Markdown from "@/components/public/Markdown";

// Renders legal ContentItems (matched by title) edited by the admin.
export default function LegalPage({ title, sections }) {
  return (
    <div className="mx-auto max-w-3xl px-4 section-y">
      <h1 className="text-page-title">{title}</h1>
      {sections.map((s) => (
        <section key={s.anchor} id={s.anchor} className="mt-8 scroll-mt-20" aria-labelledby={`${s.anchor}-title`}>
          {sections.length > 1 && <h2 id={`${s.anchor}-title`} className="text-section-title">{s.heading}</h2>}
          {s.item?.body ? <Markdown>{s.item.body}</Markdown> : <p className="mt-3 text-muted-foreground">הנוסח יתפרסם כאן בקרוב.</p>}
        </section>
      ))}
    </div>
  );
}