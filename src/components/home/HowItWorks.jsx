const STEPS = [
  { title: "עונים על 2 שאלות קצרות", text: "כדי שנבין על מה חשוב לך לדבר. לוקח פחות מדקה." },
  { title: "בוחרים מטפל ומועד", text: "מציעים לך עד 3 מטפלים מתאימים עם מועדים פנויים בימים הקרובים." },
  { title: "נפגשים בשיחת וידאו", text: "45 דקות אונליין, מכל מקום, ישירות מהאתר. תזכורת נשלחת אליך בוואטסאפ ובמייל." },
];

export default function HowItWorks({ id = "how", headingLevel = "h2" }) {
  const H = headingLevel;
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-20 bg-sand section-y">
      <div className="mx-auto max-w-6xl px-4">
        <H id={`${id}-title`} className="text-section-title">איך זה עובד</H>
        <ol className="mt-8 grid gap-4 md:grid-cols-3 md:gap-6">
          {STEPS.map((s, i) => (
            <li key={s.title} className="rounded-[12px] border border-border bg-surface p-6">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-[18px] font-semibold text-primary-foreground" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="mt-4 text-card-title">{s.title}</h3>
              <p className="mt-2 text-muted-foreground">{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}