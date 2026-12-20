import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/auth/LoginPage";

// Google-only sign-in: registering and signing in are the same screen.
export const Route = createFileRoute("/register")({
  ssr: false,
  head: () => ({ meta: [{ title: "הרשמה | IFeelYou" }] }),
  component: LoginPage,
});