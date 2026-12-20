// Questionnaire answers kept in the browser so they survive sign-in and profile completion.
const KEY = "ifeelyou_intake_draft";

export const saveDraft = (draft) => localStorage.setItem(KEY, JSON.stringify({ ...draft, saved_at: Date.now() }));
export const clearDraft = () => localStorage.removeItem(KEY);
export function loadDraft() {
  const raw = localStorage.getItem(KEY);
  if (!raw) return null;
  const d = JSON.parse(raw);
  // Drafts older than a day are stale
  return Date.now() - d.saved_at < 86400000 ? d : null;
}