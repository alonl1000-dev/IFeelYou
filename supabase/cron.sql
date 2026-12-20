-- IFeelYou: reminders and session updates every 15 minutes (replaces the Base44 "SessionAutomation" workflow).
-- Run once in Supabase: SQL Editor, New query, paste, replace the two placeholders, Run.
create extension if not exists pg_cron;
create extension if not exists pg_net;

-- The old Next.js email job, if it exists.
select cron.unschedule(jobid) from cron.job where jobname in ('ifeelyou-send-emails', 'ifeelyou-tick');

select cron.schedule(
  'ifeelyou-tick',
  '*/15 * * * *',
  $$
  select net.http_post(
    url := '<SITE_URL>/api/cron/tick',
    headers := '{"Authorization": "Bearer <CRON_SECRET>", "Content-Type": "application/json"}'::jsonb,
    body := '{}'::jsonb,
    timeout_milliseconds := 60000
  );
  $$
);
