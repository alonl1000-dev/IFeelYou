import { createFileRoute, redirect } from "@tanstack/react-router";

// Sign-in is Google only, so there is no password, reset or two-factor screen: send old links to /login.
export const Route = createFileRoute("/forgot-password")({
  beforeLoad: () => {
    throw redirect({ to: "/login" });
  },
});
