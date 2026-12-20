// Satisfaction choices on the end-of-session feedback page.
// rating keeps the existing 1–5 scale in sync for averages and admin reports.
export const SATISFACTION = [
  { value: "very_satisfied", label: "מרוצה מאוד", rating: 5 },
  { value: "satisfied", label: "מרוצה", rating: 4 },
  { value: "unsatisfied", label: "לא מרוצה", rating: 1 },
];

export const satisfactionOption = (value) => SATISFACTION.find((o) => o.value === value) || null;

export const satisfactionLabel = (value) => satisfactionOption(value)?.label ?? null;

// Older feedback records only have a rating.
export const satisfactionFromRating = (rating) => {
  if (!rating) return null;
  if (rating >= 5) return "very_satisfied";
  if (rating >= 4) return "satisfied";
  return "unsatisfied";
};