import { createFileRoute } from "@tanstack/react-router";
import { serviceRoleClient } from "@/lib/b44/client.server";
import { runScheduledTick } from "@/lib/automation.server";

// Called every 15 minutes by Supabase pg_cron (see supabase/cron.sql) with
// "Authorization: Bearer <CRON_SECRET>". Sends reminders and session status updates.
async function handle({ request }) {
  const secret = process.env.CRON_SECRET;
  const auth = request.headers.get("authorization") || "";
  if (!secret || auth !== `Bearer ${secret}`) return Response.json({ error: "Forbidden" }, { status: 403 });
  return Response.json(await runScheduledTick(serviceRoleClient()));
}

export const Route = createFileRoute("/api/cron/tick")({
  server: { handlers: { GET: handle, POST: handle } },
});
