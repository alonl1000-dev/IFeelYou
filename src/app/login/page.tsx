import { LoginForm } from "./LoginForm";

export const metadata = { title: "כניסה" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/me";
  return (
    <div className="container-page flex max-w-md flex-col py-16">
      <h1 className="h1">כניסה</h1>
      <p className="mt-2 muted">בלי סיסמה. נשלח לך קישור כניסה למייל.</p>
      {error && <p role="alert" className="mt-4 rounded-lg bg-danger-soft p-3 text-[15px]">הקישור פג תוקף או נפתח בדפדפן אחר. בקשו קישור חדש.</p>}
      <LoginForm next={safeNext} />
    </div>
  );
}
