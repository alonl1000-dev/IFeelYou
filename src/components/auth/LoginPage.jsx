import { LogIn } from "lucide-react";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { AuthError, GoogleButton } from "@/components/auth/parts";
import { safeReturnTo } from "@/lib/authReturnTo";

// The /login page (also used for /register). IFeelYou signs in with Google only.
// ?returnTo= (or ?from_url=) is where the visitor goes after signing in.
export function LoginPage() {
  const returnTo = safeReturnTo();
  const [error, setError] = useState("");

  return (
    <div dir="rtl" lang="he">
      <AuthLayout icon={LogIn} title="כניסה ל-IFeelYou" subtitle="הכניסה וההרשמה נעשות עם חשבון Google">
        <AuthError>{error}</AuthError>
        <GoogleButton returnTo={returnTo} onError={setError} />
        <p className="text-small text-muted-foreground">
          אחרי הכניסה הראשונה נבקש כמה פרטים קצרים: מספר נייד, מגדר לצורך ניסוח ואישור התנאים.
        </p>
        <p className="mt-4 text-small">
          <Link to="/" className="btn-link">חזרה לדף הבית</Link>
        </p>
      </AuthLayout>
    </div>
  );
}