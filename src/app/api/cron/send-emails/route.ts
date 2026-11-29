import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { render } from "@/lib/email/templates";
import { sendEmail } from "@/lib/email/send";

export const dynamic = "force-dynamic";

type Row = { id: string; to_user: string; kind: string; appointment_id: string | null; attempts: number };

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }
  const db = createAdminClient();
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  await db.rpc("enqueue_stale_availability_nudges");

  const { data: due, error } = await db
    .from("email_outbox")
    .select("id, to_user, kind, appointment_id, attempts")
    .is("sent_at", null)
    .lte("send_after", new Date().toISOString())
    .lt("attempts", 5)
    .order("send_after")
    .limit(50);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  let sent = 0;
  let skipped = 0;
  const failed: string[] = [];
  for (const row of (due ?? []) as Row[]) {
    try {
      const [{ data: user }, { data: profile }] = await Promise.all([
        db.auth.admin.getUserById(row.to_user),
        db.from("profiles").select("full_name").eq("id", row.to_user).single(),
      ]);
      const email = user?.user?.email;
      let appt;
      if (row.appointment_id) {
        const { data: a } = await db
          .from("appointments")
          .select("starts_at, status, therapist_id, client_id, therapists(display_name), topics(name)")
          .eq("id", row.appointment_id)
          .single();
        // reminders only for sessions that are still on
        if (!a || (row.kind.startsWith("reminder") && a.status !== "booked")) {
          await db.from("email_outbox").update({ sent_at: new Date().toISOString(), last_error: "skipped" }).eq("id", row.id);
          skipped++;
          continue;
        }
        const [{ data: pv }, { data: client }] = await Promise.all([
          db.from("therapist_private").select("meeting_link").eq("therapist_id", a.therapist_id).maybeSingle(),
          db.from("profiles").select("full_name").eq("id", a.client_id).single(),
        ]);
        appt = {
          starts_at: a.starts_at,
          therapist_name: (a.therapists as unknown as { display_name: string } | null)?.display_name ?? "",
          topic: (a.topics as unknown as { name: string } | null)?.name ?? null,
          client_first_name: (client?.full_name ?? "").split(" ")[0],
          meeting_link: pv?.meeting_link ?? null,
        };
      }
      const msg = render(row.kind, { site, name: profile?.full_name ?? "", appt });
      if (!email || !msg) throw new Error(!email ? "no email" : "no template");
      await sendEmail(email, msg.subject, msg.html);
      await db.from("email_outbox").update({ sent_at: new Date().toISOString(), attempts: row.attempts + 1 }).eq("id", row.id);
      sent++;
    } catch (e) {
      failed.push(row.id);
      await db.from("email_outbox").update({ attempts: row.attempts + 1, last_error: String(e).slice(0, 500) }).eq("id", row.id);
    }
  }
  return NextResponse.json({ sent, skipped, failed: failed.length });
}
