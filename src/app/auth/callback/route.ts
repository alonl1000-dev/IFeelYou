import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// Magic-link landing: exchanges the PKCE code for a session, then routes by role.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextParam = url.searchParams.get("next") ?? "/me";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/me";
  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      let dest = next;
      if (next === "/me") {
        const { data: p } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
        dest = p?.role === "admin" ? "/admin" : p?.role === "therapist" ? "/therapist" : "/me";
      }
      return NextResponse.redirect(new URL(dest, url.origin));
    }
  }
  return NextResponse.redirect(new URL("/login?error=link", url.origin));
}
