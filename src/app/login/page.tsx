import { LoginForm } from "./LoginForm";

export const metadata = { title: "כניסה" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safeNext = next && next.startsWith("/") && !next.startsWith("//") ? next : "/me";
  return (
    <div className="container-page flex max-w-md flex-col py-16">
      <h1 className="h1">כניסה</h1>
      <p className="mt-2 muted">בלי סיסמה. נשלח לך קוד חד-פעמי למייל.</p>
      <LoginForm next={safeNext} />
    </div>
  );
}
