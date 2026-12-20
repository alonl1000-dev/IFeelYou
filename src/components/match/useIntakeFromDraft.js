import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { createIntake } from "@/lib/booking-fns";
import { clearDraft, loadDraft } from "@/lib/intakeDraft";
import { toIntakePayload } from "@/components/start/questions";

// Saves the questionnaire draft (if any) as an Intake once the user is signed in.
export default function useIntakeFromDraft() {
  const create = useServerFn(createIntake);
  const [state, setState] = useState({ ready: false, intakeId: null, error: null });

  function run() {
    const draft = loadDraft();
    if (!draft) return setState({ ready: true, intakeId: null, error: null });
    setState({ ready: false, intakeId: null, error: null });
    create({ data: toIntakePayload(draft.answers) })
      .then((r) => { clearDraft(); setState({ ready: true, intakeId: r.id, error: null }); })
      .catch((error) => setState({ ready: false, intakeId: null, error }));
  }

  useEffect(run, []);
  return { ...state, retry: run };
}