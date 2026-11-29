import { JoinForm } from "./JoinForm";

export const metadata = { title: "הצטרפות כמטפל/ת" };

export default function JoinPage() {
  return (
    <div className="container-page max-w-2xl py-12">
      <h1 className="h1">הצטרפות כמטפל/ת מתנדב/ת</h1>
      <p className="mt-2 muted">
        אנחנו מחפשים מטפלים מוסמכים ב-NLP, CBT, התמקדות, מיינדפולנס ושיטות נוספות, שיכולים לתת לפחות שעה בשבוע.
        נחזור אליך תוך שבוע לשיחת היכרות קצרה.
      </p>
      <JoinForm />
    </div>
  );
}
