import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, Lightbulb } from "lucide-react";
import Card from "@/components/ui-kit/Card";
import Button from "@/components/ui-kit/Button";
import TextInput from "@/components/ui-kit/TextInput";
import { suggestPodcastTopic } from "@/lib/public-fns";

export default function TopicSuggestionForm() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const send = useServerFn(suggestPodcastTopic);
  const m = useMutation({
    mutationFn: () => send({ data: { name: name.trim() || undefined, topic: topic.trim() } }),
    onSuccess: () => {
      setName("");
      setTopic("");
    },
  });

  return (
    <Card className="space-y-5">
      <div>
        <h2 className="flex items-center gap-2 text-section-title">
          <Lightbulb className="h-6 w-6 text-primary" aria-hidden="true" />
          תכתבו לנו איזה עוד נושאים מעניינים אתכם
        </h2>
        <p className="mt-2 text-muted-foreground">נשמח לדעת על מה הייתם רוצים לשמוע בפרק הבא.</p>
      </div>

      {m.isSuccess ? (
        <p role="status" className="flex items-center gap-2 font-semibold text-success">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          תודה! קיבלנו את הרעיון שלכם ונשמח להתייחס אליו בפרק הבא.
        </p>
      ) : (
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (topic.trim()) m.mutate();
          }}
        >
          <div className="space-y-1">
            <label htmlFor="suggest-name" className="block font-semibold">
              שם (לא חובה)
            </label>
            <TextInput
              id="suggest-name"
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <label htmlFor="suggest-topic" className="block font-semibold">
              איזה נושא תרצו שנעלה בפרק הבא? *
            </label>
            <TextInput
              id="suggest-topic"
              multiline
              required
              maxLength={500}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>
          {m.error && (
            <p role="alert" className="font-semibold text-destructive">
              השליחה לא הצליחה. אפשר לנסות שוב.
            </p>
          )}
          <Button type="submit" disabled={!topic.trim()} loading={m.isPending}>
            שלחו לנו רעיון
          </Button>
        </form>
      )}
    </Card>
  );
}