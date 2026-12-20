import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import QuestionStep from "@/components/start/QuestionStep";
import StepAnswers from "@/components/start/StepAnswers";
import { EMPTY_ANSWERS, QUESTIONS, stepsFor } from "@/components/start/questions";
import { saveDraft } from "@/lib/intakeDraft";

export default function Questionnaire({ topics, methods, therapist, slot }) {
  const navigate = useNavigate();
  const steps = stepsFor(therapist);
  const [i, setI] = useState(0);
  const [a, setA] = useState(EMPTY_ANSWERS);
  const step = steps[i];
  const q = QUESTIONS[step];
  const last = i === steps.length - 1;
  const set = (patch) => setA((p) => ({ ...p, ...patch }));

  function next() {
    if (!last) return setI(i + 1);
    saveDraft({ answers: a, therapist, slot });
    navigate({ to: "/match", search: { therapist, slot } });
  }

  return (
    <QuestionStep
      index={i} total={steps.length} title={q.title} hint={q.hint}
      onBack={() => setI(i - 1)} onNext={next} canNext={q.done(a)}
      nextLabel={last ? "למצוא לי מטפל" : "לשאלה הבאה"}
    >
      <StepAnswers step={step} a={a} set={set} topics={topics} methods={methods} />
    </QuestionStep>
  );
}