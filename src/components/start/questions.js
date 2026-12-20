export const QUESTIONS = {
  topic: { title: "על מה חשוב לך לדבר?", done: (a) => !!a.topic_id },
  free: { title: "משהו שחשוב לך שהמטפל ידע?", hint: "לא חובה. רק המטפל/ת שייפגש/תיפגש איתך יראה את זה.", done: () => true },
};

export const EMPTY_ANSWERS = {
  topic_id: null, free_text: "",
};

export const stepsFor = () => ["topic", "free"];

// Answers → server payload
export const toIntakePayload = (a) => ({
  topic_id: a.topic_id,
  free_text: a.free_text?.trim() || undefined,
});