import ChoiceCard from "@/components/ui-kit/ChoiceCard";
import TextInput from "@/components/ui-kit/TextInput";

const FILES = "/images";
const TOPIC_IMAGES = {
  "רק רוצה לדבר": `${FILES}/topic-talk.png`,
  "לחץ נפשי": `${FILES}/topic-stress.png`,
  "בעיות שינה": `${FILES}/topic-sleep.png`,
  "התמודדות עם פחדים": `${FILES}/topic-fears.png`,
  "התפרצויות רגשיות": `${FILES}/topic-emotions.png`,
  "שינוי בחיים": `${FILES}/topic-change.png`,
  "אחר": `${FILES}/topic-other.png`,
};

export default function StepAnswers({ step, a, set, topics }) {
  if (step === "topic") {
    return topics.map((t) => (
      <ChoiceCard key={t.id} name="topic" value={t.id} checked={a.topic_id === t.id}
        image={TOPIC_IMAGES[t.name]} description={t.description} onChange={() => set({ topic_id: t.id })}>
        {t.name}
      </ChoiceCard>
    ));
  }
  return (
    <div>
      <label htmlFor="free-text" className="sr-only">משהו שחשוב לך שהמטפל ידע?</label>
      <TextInput multiline id="free-text" maxLength={500} value={a.free_text} onChange={(e) => set({ free_text: e.target.value })} aria-describedby="free-text-help" />
      <p id="free-text-help" className="mt-1 text-small text-muted-foreground">עד 500 תווים. רק המטפל/ת שייפגש/תיפגש איתך יראה את זה.</p>
    </div>
  );
}