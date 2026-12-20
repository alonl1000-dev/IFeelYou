export const LIFE_WHEEL = [
  ["health", "בריאות"],
  ["family", "משפחה"],
  ["relationship", "זוגיות"],
  ["friends", "חברים"],
  ["career", "עבודה וקריירה"],
  ["money", "כסף"],
  ["growth", "צמיחה אישית"],
  ["leisure", "פנאי והנאה"],
];
export const LIFE_WHEEL_KEYS = LIFE_WHEEL.map(([k]) => k);

export const VALUES = [
  "אהבה", "אומץ", "אמונה", "אמת", "אחריות", "ביטחון", "בריאות", "הגשמה עצמית", "הוגנות", "הומור",
  "הנאה", "הצלחה", "הרפתקנות", "הכרה", "חברות", "חופש", "חוכמה", "חמלה", "יושרה", "יצירתיות",
  "כבוד", "כנות", "למידה", "משפחה", "נאמנות", "נדיבות", "נתינה", "סקרנות", "עצמאות", "עקביות",
  "שלווה", "שמחה", "שייכות", "שיתוף פעולה", "צדק", "צמיחה", "קהילה", "רוחניות", "יציבות", "מצוינות",
];

export const TOOL_PATH = { life_wheel: "/tools/life-wheel/$appointmentId", values: "/tools/values/$appointmentId" };
export const TOOL_NAME = { life_wheel: "גלגל החיים", values: "השוואת ערכים" };