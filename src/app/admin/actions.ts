"use server";
import { revalidatePath } from "next/cache";
import { requireRole } from "@/lib/session";
import { createAdminClient } from "@/lib/supabase/admin";

export async function approveApplication(id: string) {
  const { supabase } = await requireRole("admin");
  const { data: app } = await supabase.from("therapist_applications").select("*").eq("id", id).single();
  if (!app || app.status !== "pending") return { error: "not_pending" };
  const admin = createAdminClient();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const { data: invited, error } = await admin.auth.admin.inviteUserByEmail(app.email, {
    data: { full_name: app.full_name },
    redirectTo: `${site}/therapist/profile`,
  });
  if (error || !invited.user) return { error: error?.message ?? "invite_failed" };
  const uid = invited.user.id;
  await admin.from("profiles").update({ role: "therapist", full_name: app.full_name, phone: app.phone, is_adult_confirmed: true, accepted_terms_at: new Date().toISOString() }).eq("id", uid);
  await admin.from("therapists").upsert({ id: uid, display_name: app.full_name, years_experience: app.years_experience, status: "pending" });
  await admin.from("therapist_private").upsert({ therapist_id: uid, credentials: app.credentials });
  await admin.from("therapist_applications").update({ status: "approved" }).eq("id", id);
  revalidatePath("/admin");
  return { ok: true };
}

export async function rejectApplication(id: string) {
  const { supabase } = await requireRole("admin");
  await supabase.from("therapist_applications").update({ status: "rejected" }).eq("id", id);
  revalidatePath("/admin");
}

export async function setTherapistStatus(id: string, status: "active" | "paused") {
  const { supabase } = await requireRole("admin");
  await supabase.from("therapists").update({ status }).eq("id", id);
  revalidatePath("/admin");
}

export async function markRiskHandled(id: string) {
  const { supabase } = await requireRole("admin");
  await supabase.from("risk_reports").update({ handled: true, handled_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/admin");
}
