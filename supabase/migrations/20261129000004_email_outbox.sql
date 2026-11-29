-- Email outbox: database triggers enqueue, /api/cron/send-emails drains.
create table public.email_outbox (
  id uuid primary key default gen_random_uuid(),
  to_user uuid not null references public.profiles on delete cascade,
  kind text not null,
  appointment_id uuid references public.appointments on delete cascade,
  send_after timestamptz not null default now(),
  sent_at timestamptz,
  attempts int not null default 0,
  last_error text,
  created_at timestamptz not null default now()
);
create index email_outbox_due on public.email_outbox (send_after) where sent_at is null;
alter table public.email_outbox enable row level security;
-- no policies: only the service role reads it

create or replace function public.enqueue_appointment_emails() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' and new.status = 'booked' then
    insert into email_outbox (to_user, kind, appointment_id) values
      (new.client_id, 'booked_client', new.id),
      (new.therapist_id, 'booked_therapist', new.id);
    insert into email_outbox (to_user, kind, appointment_id, send_after)
    select new.client_id, k, new.id, new.starts_at - d
      from (values ('reminder_24h', interval '24 hours'), ('reminder_2h', interval '2 hours')) v(k, d)
     where new.starts_at - d > now();
  elsif tg_op = 'UPDATE' and old.status = 'booked' and new.status in ('cancelled_on_time', 'cancelled_late') then
    delete from email_outbox where appointment_id = new.id and sent_at is null;
    insert into email_outbox (to_user, kind, appointment_id)
    values (case when new.cancelled_by = new.client_id then new.therapist_id else new.client_id end, 'cancelled', new.id);
    perform notify_waitlist(new.therapist_id);
  elsif tg_op = 'UPDATE' and old.status <> 'attended' and new.status = 'attended'
        and not exists (select 1 from email_outbox where appointment_id = new.id and kind = 'feedback') then
    insert into email_outbox (to_user, kind, appointment_id) values (new.client_id, 'feedback', new.id);
  end if;
  return null;
end $$;

-- When a slot opens, tell up to 3 waiting clients whose topic this therapist covers.
create or replace function public.notify_waitlist(p_therapist uuid) returns void
language plpgsql security definer set search_path = public as $$
declare w record;
begin
  if not exists (select 1 from therapist_slots(p_therapist, now(), now() + interval '14 days')) then
    return;
  end if;
  for w in
    select wl.id, wl.client_id from waitlist wl
     where wl.status = 'waiting'
       and exists (select 1 from therapist_topics tt where tt.therapist_id = p_therapist and tt.topic_id = wl.topic_id)
     order by wl.created_at limit 3
  loop
    update waitlist set status = 'notified' where id = w.id;
    insert into email_outbox (to_user, kind) values (w.client_id, 'slot_open');
  end loop;
end $$;

create trigger appointment_emails after insert or update on public.appointments
  for each row execute function public.enqueue_appointment_emails();

create or replace function public.availability_changed_notify() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  perform notify_waitlist(coalesce(new.therapist_id, old.therapist_id));
  return null;
end $$;
create trigger rules_notify_waitlist after insert or update on public.availability_rules
  for each row execute function public.availability_changed_notify();

-- Admin gets an email for every new risk report.
create or replace function public.risk_report_email() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into email_outbox (to_user, kind)
  select id, 'risk_admin' from profiles where role = 'admin';
  return null;
end $$;
create trigger risk_report_emails after insert on public.risk_reports
  for each row execute function public.risk_report_email();

-- Weekly nudge to therapists who haven't touched availability in 21 days (called by cron).
create or replace function public.enqueue_stale_availability_nudges() returns int
language sql security definer set search_path = public as $$
  with ins as (
    insert into email_outbox (to_user, kind)
    select t.id, 'stale_availability' from therapists t
     where t.status = 'active' and t.availability_updated_at < now() - interval '21 days'
       and not exists (select 1 from email_outbox o where o.to_user = t.id and o.kind = 'stale_availability' and o.created_at > now() - interval '7 days')
    returning 1)
  select count(*)::int from ins;
$$;
revoke execute on function public.enqueue_stale_availability_nudges() from public, anon, authenticated;
revoke execute on function public.notify_waitlist(uuid) from public, anon, authenticated;
