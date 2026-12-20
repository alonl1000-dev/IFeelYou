import { isValidIsraeliMobile } from "@/lib/profile";

export const EMPTY_APPLICATION = {
  full_name: "", phone: "", method_ids: [], other_method_text: "",
  years_experience: "", hours_per_week: "", motivation: "", files: [],
};

export const APPLICATION_RULES = {
  full_name: (f) => (f.full_name.trim().length >= 2 ? "" : "יש לכתוב שם מלא"),
  phone: (f) => (isValidIsraeliMobile(f.phone) ? "" : "יש להזין נייד שמתחיל ב-05 ומכיל 10 ספרות"),
  methods: (f) => (f.method_ids.length || f.other_method_text.trim() ? "" : "יש לבחור לפחות שיטה אחת או לכתוב שיטה אחרת"),
  years_experience: (f) => (f.years_experience !== "" && +f.years_experience >= 0 ? "" : "יש לכתוב מספר שנים, למשל 3"),
  hours_per_week: (f) => (+f.hours_per_week >= 1 ? "" : "יש לכתוב כמה שעות בשבוע, למשל 2"),
  motivation: (f) => (f.motivation.trim().length >= 10 ? "" : "כמה משפטים על הרצון להתנדב יעזרו לנו להכיר"),
  files: (f) => (f.files.length ? "" : "יש להעלות לפחות תעודה אחת"),
};

export const toPayload = (f) => ({
  full_name: f.full_name.trim(),
  phone: f.phone,
  method_ids: f.method_ids,
  other_method_text: f.other_method_text.trim() || undefined,
  years_experience: Math.round(+f.years_experience),
  hours_per_week: +f.hours_per_week,
  motivation: f.motivation.trim(),
  certificate_urls: f.files.map((x) => x.uri),
});