import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import Markdown from "@/components/public/Markdown";

export default function Faq({ items }) {
  if (!items.length) return null;
  return (
    <section aria-labelledby="faq-title" className="section-y pt-0 md:pt-0">
      <div className="mx-auto max-w-3xl px-4">
        <h2 id="faq-title" className="text-section-title">שאלות נפוצות</h2>
        <Accordion type="single" collapsible className="mt-6 rounded-[12px] border border-border bg-surface px-4 md:px-6">
          {items.map((f) => (
            <AccordionItem key={f.id} value={f.id} className="last:border-b-0">
              <AccordionTrigger className="min-h-[56px] text-right text-[17px] font-semibold hover:no-underline">
                {f.title}
              </AccordionTrigger>
              <AccordionContent className="text-[16px] text-muted-foreground">
                <Markdown>{f.body}</Markdown>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}