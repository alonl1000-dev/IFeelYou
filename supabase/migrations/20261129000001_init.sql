-- IFeelYou core schema
-- Times are stored as timestamptz; weekly availability is interpreted in Asia/Jerusalem.

create extension if not exists btree_gist;

-- ---------- enums ----------
create type public.user_role as enum ('client', 'therapist', 'admin');
create type public.therapist_status as enum ('pending', 'active', 'paused');
create type public.gender as enum ('female', 'male', 'other');
create type public.appointment_status as enum ('booked', 'attended', 'cancelled_on_time', 'cancelled_late', 'no_show');
create type public.commitment_kind as enum ('late_cancel', 'no_show');
create type public.waitlist_status as enum ('waiting', 'notified', 'booked', 'cancelled');
create type public.application_status as enum ('pending', 'approved', 'rejected');
create type public.content_kind as enum ('podcast', 'video', 'article', 'faq');

-- ---------- settings (single row) ----------
create table public.settings (
  id boolean primary key default true check (id),
  session_minutes int not null default 45,
  slot_step_minutes int not null default 60,
  cancel_window_hours int not null default 12,
  min_lead_hours int not null default 12,
  max_horizon_days int not null default 21,
  match_horizon_days int not null default 14,
  strikes_to_block int not null default 2,
  strike_window_days int not null default 90,
  block_days int not null default 30
);
insert into public.settings default values;

-- ---------- people ----------
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text not null default '',
  phone text,
  role public.user_role not null default 'client',
  is_adult_confirmed boolean not null default false,
  accepted_terms_at timestamptz,
  blocked_until timestamptz,
  created_at timestamptz not null default now()
);

create table public.methods (
  id serial primary key,
  slug text unique not null,
  name text not null,
  description text not null default ''
);

create table public.topics (
  id serial primary key,
  slug text unique not null,
  name text not null,
  description text not null default '',
  sort int not null default 0
);

create table public.therapists (
  id uuid primary key references public.profiles on delete cascade,
  display_name text not null,
  title text not null default '',
  bio text not null default '',
  photo_url text,
  gender public.gender not null default 'other',
  languages text[] not null default array['עברית'],
  status public.therapist_status not null default 'pending',
  max_weekly int not null default 3 check (max_weekly between 1 and 30),
  meeting_link text,
  credentials text not null default '',
  years_experience int not null default 0,
  availability_updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table public.therapist_methods (
  therapist_id uuid references public.therapists on delete cascade,
  method_id int references public.methods on delete cascade,
  primary key (therapist_id, method_id)
);

create table public.therapist_topics (
  therapist_id uuid references public.therapists on delete cascade,
  topic_id int references public.topics on delete cascade,
  primary key (therapist_id, topic_id)
);

create table public.therapist_applications (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text not null,
  phone text not null,
  methods text not null,
  years_experience int not null default 0,
  credentials text not null,
  weekly_hours int not null default 2,
  motivation text not null default '',
  agreed_code_of_conduct boolean not null default false check (agreed_code_of_conduct),
  status public.application_status not null default 'pending',
  created_at timestamptz not null default now()
);

-- ---------- availability ----------
create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  therapist_id uuid not null references public.therapists on delete cascade,
  weekday int not null check (weekday between 0 and 6), -- 0 = Sunday
  start_time time not null,
  end_time time not null,
  check (end_time > start_time)
);

create table public.availability_exceptions (
  id uuid primary key default gen_random_uuid(),
  therapist_id uuid not null references public.therapists on delete cascade,
  day date not null,
  kind text not null check (kind in ('block', 'extra')),
  start_time time,
  end_time time
);

-- ---------- client flow ----------
create table public.intakes (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles on delete cascade,
  topic_id int not null references public.topics,
  intensity int not null check (intensity between 1 and 5),
  preferred_method_id int references public.methods,
  preferred_gender public.gender,
  preferred_times text[] not null default '{}', -- morning | afternoon | evening
  description text not null default '',
  risk_flag boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles on delete cascade,
  therapist_id uuid not null references public.therapists on delete cascade,
  topic_id int references public.topics,
  intake_id uuid references public.intakes on delete set null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status public.appointment_status not null default 'booked',
  cancelled_at timestamptz,
  cancelled_by uuid,
  created_by uuid,
  created_at timestamptz not null default now()
);
-- a therapist can't hold two live appointments that overlap
alter table public.appointments add constraint no_overlap
  exclude using gist (therapist_id with =, tstzrange(starts_at, ends_at) with &&)
  where (status in ('booked', 'attended'));
create index on public.appointments (client_id, starts_at);
create index on public.appointments (therapist_id, starts_at);

create table public.commitment_events (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles on delete cascade,
  appointment_id uuid references public.appointments on delete set null,
  kind public.commitment_kind not null,
  voided boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles on delete cascade,
  topic_id int not null references public.topics,
  intake_id uuid references public.intakes on delete set null,
  status public.waitlist_status not null default 'waiting',
  created_at timestamptz not null default now()
);
create unique index waitlist_one_active on public.waitlist (client_id) where status in ('waiting', 'notified');

create table public.feedback (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid unique not null references public.appointments on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text not null default '',
  wants_followup boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.risk_reports (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles on delete cascade,
  intake_id uuid references public.intakes on delete set null,
  appointment_id uuid references public.appointments on delete set null,
  source text not null check (source in ('intake', 'therapist')),
  reported_by uuid,
  note text not null default '',
  handled boolean not null default false,
  handled_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  kind public.content_kind not null,
  title text not null,
  body text not null default '',
  url text,
  sort int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- helpers ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_therapist() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'therapist');
$$;

-- new auth user -> profile
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, full_name) values (new.id, coalesce(new.raw_user_meta_data->>'full_name', ''))
  on conflict do nothing;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- profiles: users may not change their own role or block
create or replace function public.protect_profile_fields() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() and auth.uid() is not null then
    new.role := old.role;
    new.blocked_until := old.blocked_until;
  end if;
  return new;
end $$;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile_fields();

-- therapists: only admin changes status
create or replace function public.protect_therapist_fields() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() and auth.uid() is not null then
    new.status := old.status;
  end if;
  return new;
end $$;
create trigger protect_therapist before update on public.therapists
  for each row execute function public.protect_therapist_fields();

-- touch availability_updated_at when rules/exceptions change
create or replace function public.touch_availability() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update therapists set availability_updated_at = now()
   where id = coalesce(new.therapist_id, old.therapist_id);
  return null;
end $$;
create trigger touch_rules after insert or update or delete on public.availability_rules
  for each row execute function public.touch_availability();
create trigger touch_exceptions after insert or update or delete on public.availability_exceptions
  for each row execute function public.touch_availability();

-- ---------- slots ----------
-- Free start times for a therapist between p_from and p_to.
create or replace function public.therapist_slots(p_therapist uuid, p_from timestamptz default now(), p_to timestamptz default null)
returns table (starts_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
declare
  s settings;
  tz constant text := 'Asia/Jerusalem';
  d date;
  win record;
  t time;
  cand timestamptz;
  lo timestamptz;
  hi timestamptz;
begin
  select * into s from settings;
  lo := greatest(p_from, now() + make_interval(hours => s.min_lead_hours));
  hi := least(coalesce(p_to, now() + make_interval(days => s.max_horizon_days)), now() + make_interval(days => s.max_horizon_days));
  if not exists (select 1 from therapists where id = p_therapist and status = 'active') then
    return;
  end if;
  for d in select generate_series((lo at time zone tz)::date, (hi at time zone tz)::date, interval '1 day')::date loop
    if exists (select 1 from availability_exceptions e where e.therapist_id = p_therapist and e.day = d and e.kind = 'block') then
      continue;
    end if;
    for win in
      select r.start_time, r.end_time from availability_rules r
       where r.therapist_id = p_therapist and r.weekday = extract(dow from d)::int
      union all
      select e.start_time, e.end_time from availability_exceptions e
       where e.therapist_id = p_therapist and e.day = d and e.kind = 'extra' and e.start_time is not null
    loop
      t := win.start_time;
      while t + make_interval(mins => s.session_minutes) <= win.end_time loop
        cand := (d + t) at time zone tz;
        if cand >= lo and cand <= hi
           and not exists (
             select 1 from appointments a
              where a.therapist_id = p_therapist and a.status in ('booked', 'attended')
                and tstzrange(a.starts_at, a.ends_at) && tstzrange(cand, cand + make_interval(mins => s.session_minutes)))
           and (select count(*) from appointments a
                 where a.therapist_id = p_therapist and a.status in ('booked', 'attended')
                   and date_trunc('week', a.starts_at at time zone tz + interval '1 day') = date_trunc('week', cand at time zone tz + interval '1 day'))
               < (select max_weekly from therapists where id = p_therapist)
        then
          starts_at := cand;
          return next;
        end if;
        t := t + make_interval(mins => s.slot_step_minutes);
      end loop;
    end loop;
  end loop;
end $$;

-- ---------- matching ----------
create or replace function public.match_therapists(p_intake uuid)
returns table (therapist_id uuid, next_slot timestamptz, score int)
language plpgsql stable security definer set search_path = public as $$
declare
  i intakes;
  s settings;
begin
  select * into i from intakes where id = p_intake;
  if i.id is null or (i.client_id <> auth.uid() and not is_admin()) then
    raise exception 'not allowed';
  end if;
  select * into s from settings;
  return query
  with cand as (
    select t.id,
           (select min(x.starts_at) from therapist_slots(t.id, now(), now() + make_interval(days => s.match_horizon_days)) x) as nxt,
           (case when i.preferred_method_id is not null and exists (select 1 from therapist_methods m where m.therapist_id = t.id and m.method_id = i.preferred_method_id) then 3 else 0 end
            + case when i.preferred_gender is not null and t.gender = i.preferred_gender then 2 else 0 end)::int as sc,
           (select count(*) from appointments a where a.therapist_id = t.id and a.status = 'booked' and a.starts_at > now()) as load
      from therapists t
     where t.status = 'active'
       and exists (select 1 from therapist_topics tt where tt.therapist_id = t.id and tt.topic_id = i.topic_id)
  )
  select c.id, c.nxt,
         (c.sc
          + case when cardinality(i.preferred_times) = 0 then 0
                 when (case when extract(hour from c.nxt at time zone 'Asia/Jerusalem') < 12 then 'morning'
                            when extract(hour from c.nxt at time zone 'Asia/Jerusalem') < 17 then 'afternoon'
                            else 'evening' end) = any (i.preferred_times) then 1 else 0 end)::int
    from cand c
   where c.nxt is not null
   order by 3 desc, c.nxt asc, c.load asc
   limit 3;
end $$;

-- ---------- commitment ----------
create or replace function public.active_strikes(p_client uuid) returns int
language sql stable security definer set search_path = public as $$
  select count(*)::int from commitment_events e, settings s
   where e.client_id = p_client and not e.voided
     and e.created_at > now() - make_interval(days => s.strike_window_days);
$$;

create or replace function public.add_strike(p_client uuid, p_appt uuid, p_kind commitment_kind) returns void
language plpgsql security definer set search_path = public as $$
declare s settings;
begin
  select * into s from settings;
  insert into commitment_events (client_id, appointment_id, kind) values (p_client, p_appt, p_kind);
  if active_strikes(p_client) >= s.strikes_to_block then
    update profiles set blocked_until = now() + make_interval(days => s.block_days) where id = p_client;
  end if;
end $$;
revoke execute on function public.add_strike(uuid, uuid, commitment_kind) from public, anon, authenticated;

-- ---------- booking ----------
create or replace function public.book_appointment(p_therapist uuid, p_starts_at timestamptz, p_intake uuid default null)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  me profiles;
  s settings;
  new_id uuid;
  v_topic int;
begin
  select * into me from profiles where id = auth.uid();
  if me.id is null then raise exception 'login_required'; end if;
  if me.blocked_until is not null and me.blocked_until > now() then raise exception 'blocked_until:%', me.blocked_until; end if;
  if me.accepted_terms_at is null or not me.is_adult_confirmed then raise exception 'terms_required'; end if;
  if exists (select 1 from appointments where client_id = me.id and status = 'booked' and starts_at > now()) then
    raise exception 'already_booked';
  end if;
  if not exists (select 1 from therapist_slots(p_therapist, p_starts_at - interval '1 minute', p_starts_at + interval '1 minute') x where x.starts_at = p_starts_at) then
    raise exception 'slot_unavailable';
  end if;
  if p_intake is not null then
    select topic_id into v_topic from intakes where id = p_intake and client_id = me.id;
  end if;
  select * into s from settings;
  insert into appointments (client_id, therapist_id, topic_id, intake_id, starts_at, ends_at, created_by)
  values (me.id, p_therapist, v_topic, p_intake, p_starts_at, p_starts_at + make_interval(mins => s.session_minutes), me.id)
  returning id into new_id;
  update waitlist set status = 'booked' where client_id = me.id and status in ('waiting', 'notified');
  return new_id;
end $$;

-- therapist books a follow-up for an existing client
create or replace function public.book_followup(p_client uuid, p_starts_at timestamptz)
returns uuid
language plpgsql security definer set search_path = public as $$
declare s settings; new_id uuid;
begin
  if not exists (select 1 from appointments where therapist_id = auth.uid() and client_id = p_client) then
    raise exception 'not_your_client';
  end if;
  if not exists (select 1 from therapist_slots(auth.uid(), p_starts_at - interval '1 minute', p_starts_at + interval '1 minute') x where x.starts_at = p_starts_at) then
    raise exception 'slot_unavailable';
  end if;
  select * into s from settings;
  insert into appointments (client_id, therapist_id, topic_id, starts_at, ends_at, created_by)
  select p_client, auth.uid(), a.topic_id, p_starts_at, p_starts_at + make_interval(mins => s.session_minutes), auth.uid()
    from appointments a where a.therapist_id = auth.uid() and a.client_id = p_client order by a.starts_at desc limit 1
  returning id into new_id;
  return new_id;
end $$;

create or replace function public.cancel_appointment(p_id uuid)
returns public.appointment_status
language plpgsql security definer set search_path = public as $$
declare
  a appointments;
  s settings;
  st appointment_status;
begin
  select * into a from appointments where id = p_id for update;
  if a.id is null then raise exception 'not_found'; end if;
  if a.status <> 'booked' then raise exception 'not_cancellable'; end if;
  select * into s from settings;
  if auth.uid() = a.client_id then
    st := case when a.starts_at - now() < make_interval(hours => s.cancel_window_hours) then 'cancelled_late' else 'cancelled_on_time' end;
  elsif auth.uid() = a.therapist_id or is_admin() then
    st := 'cancelled_on_time';
  else
    raise exception 'not_allowed';
  end if;
  update appointments set status = st, cancelled_at = now(), cancelled_by = auth.uid() where id = p_id;
  if st = 'cancelled_late' then
    perform add_strike(a.client_id, a.id, 'late_cancel');
  end if;
  return st;
end $$;

create or replace function public.mark_attendance(p_id uuid, p_attended boolean)
returns void
language plpgsql security definer set search_path = public as $$
declare a appointments;
begin
  select * into a from appointments where id = p_id for update;
  if a.id is null then raise exception 'not_found'; end if;
  if auth.uid() <> a.therapist_id and not is_admin() then raise exception 'not_allowed'; end if;
  if a.starts_at > now() then raise exception 'not_started'; end if;
  if a.status not in ('booked', 'attended', 'no_show') then raise exception 'not_markable'; end if;
  if p_attended then
    update appointments set status = 'attended' where id = p_id;
    update commitment_events set voided = true where appointment_id = p_id and kind = 'no_show';
  else
    update appointments set status = 'no_show' where id = p_id;
    if not exists (select 1 from commitment_events where appointment_id = p_id and kind = 'no_show' and not voided) then
      perform add_strike(a.client_id, a.id, 'no_show');
    end if;
  end if;
end $$;

create or replace function public.void_strike(p_event uuid) returns void
language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  if not is_admin() then raise exception 'not_allowed'; end if;
  update commitment_events set voided = true where id = p_event returning client_id into c;
  if active_strikes(c) < (select strikes_to_block from settings) then
    update profiles set blocked_until = null where id = c;
  end if;
end $$;

-- ---------- intake ----------
create or replace function public.submit_intake(
  p_topic int, p_intensity int, p_method int, p_gender public.gender, p_times text[], p_description text, p_risk boolean)
returns uuid
language plpgsql security definer set search_path = public as $$
declare new_id uuid;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  insert into intakes (client_id, topic_id, intensity, preferred_method_id, preferred_gender, preferred_times, description, risk_flag)
  values (auth.uid(), p_topic, p_intensity, p_method, p_gender, coalesce(p_times, '{}'), coalesce(p_description, ''), coalesce(p_risk, false))
  returning id into new_id;
  if p_risk then
    insert into risk_reports (client_id, intake_id, source, note) values (auth.uid(), new_id, 'intake', 'סימן מצוקה בשאלון ההיכרות');
  end if;
  return new_id;
end $$;

create or replace function public.join_waitlist(p_intake uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare i intakes; new_id uuid;
begin
  select * into i from intakes where id = p_intake and client_id = auth.uid();
  if i.id is null then raise exception 'not_allowed'; end if;
  insert into waitlist (client_id, topic_id, intake_id) values (auth.uid(), i.topic_id, i.id)
  on conflict (client_id) where status in ('waiting', 'notified') do update set topic_id = excluded.topic_id, intake_id = excluded.intake_id
  returning id into new_id;
  return new_id;
end $$;

create or replace function public.report_concern(p_appointment uuid, p_note text) returns void
language plpgsql security definer set search_path = public as $$
declare a appointments;
begin
  select * into a from appointments where id = p_appointment and therapist_id = auth.uid();
  if a.id is null then raise exception 'not_allowed'; end if;
  insert into risk_reports (client_id, appointment_id, source, reported_by, note)
  values (a.client_id, a.id, 'therapist', auth.uid(), coalesce(p_note, ''));
end $$;

-- ---------- therapist view of own appointments (phone only around the session) ----------
create or replace function public.my_therapist_appointments(p_from timestamptz, p_to timestamptz)
returns table (
  id uuid, starts_at timestamptz, ends_at timestamptz, status appointment_status,
  client_id uuid, client_first_name text, client_phone text,
  topic_name text, intensity int, intake_description text, has_feedback boolean)
language sql stable security definer set search_path = public as $$
  select a.id, a.starts_at, a.ends_at, a.status, a.client_id,
         split_part(p.full_name, ' ', 1),
         case when a.status = 'booked' or a.starts_at > now() - interval '24 hours' then p.phone end,
         tp.name, i.intensity, i.description,
         exists (select 1 from feedback f where f.appointment_id = a.id)
    from appointments a
    join profiles p on p.id = a.client_id
    left join topics tp on tp.id = a.topic_id
    left join intakes i on i.id = a.intake_id
   where a.therapist_id = auth.uid() and a.starts_at >= p_from and a.starts_at < p_to
   order by a.starts_at;
$$;

-- average rating a therapist may see about themselves
create or replace function public.my_rating() returns table (avg_rating numeric, n int)
language sql stable security definer set search_path = public as $$
  select round(avg(f.rating)::numeric, 1), count(*)::int
    from feedback f join appointments a on a.id = f.appointment_id
   where a.therapist_id = auth.uid();
$$;

-- ---------- admin dashboard ----------
create or replace function public.admin_stats()
returns json
language plpgsql stable security definer set search_path = public as $$
declare r json;
begin
  if not is_admin() then raise exception 'not_allowed'; end if;
  select json_build_object(
    'intakes_7d', (select count(*) from intakes where created_at > now() - interval '7 days'),
    'booked_upcoming', (select count(*) from appointments where status = 'booked' and starts_at > now()),
    'waiting', (select count(*) from waitlist where status in ('waiting', 'notified')),
    'waiting_over_14d', (select count(*) from waitlist where status in ('waiting', 'notified') and created_at < now() - interval '14 days'),
    'open_risk', (select count(*) from risk_reports where not handled),
    'pending_applications', (select count(*) from therapist_applications where status = 'pending'),
    'active_therapists', (select count(*) from therapists where status = 'active'),
    'stale_therapists', (select count(*) from therapists where status = 'active' and availability_updated_at < now() - interval '21 days'),
    'no_show_rate_30d', (select coalesce(round(100.0 * count(*) filter (where status in ('no_show', 'cancelled_late')) / nullif(count(*) filter (where status in ('attended', 'no_show', 'cancelled_late')), 0)), 0)
                          from appointments where starts_at between now() - interval '30 days' and now()),
    'avg_rating', (select round(avg(rating)::numeric, 1) from feedback),
    'free_slots_7d', (select count(*) from therapists t, lateral therapist_slots(t.id, now(), now() + interval '7 days') where t.status = 'active'),
    'by_topic', (select coalesce(json_agg(x order by x.sort), '[]'::json) from (
        select tp.id, tp.name, tp.sort,
               (select count(*) from waitlist w where w.topic_id = tp.id and w.status in ('waiting', 'notified')) as waiting,
               (select count(*) from intakes i where i.topic_id = tp.id and i.created_at > now() - interval '30 days') as intakes_30d,
               (select count(distinct tt.therapist_id) from therapist_topics tt join therapists t on t.id = tt.therapist_id and t.status = 'active' where tt.topic_id = tp.id) as therapists
          from topics tp) x)
  ) into r;
  return r;
end $$;

-- ---------- RLS ----------
alter table public.settings enable row level security;
alter table public.profiles enable row level security;
alter table public.methods enable row level security;
alter table public.topics enable row level security;
alter table public.therapists enable row level security;
alter table public.therapist_methods enable row level security;
alter table public.therapist_topics enable row level security;
alter table public.therapist_applications enable row level security;
alter table public.availability_rules enable row level security;
alter table public.availability_exceptions enable row level security;
alter table public.intakes enable row level security;
alter table public.appointments enable row level security;
alter table public.commitment_events enable row level security;
alter table public.waitlist enable row level security;
alter table public.feedback enable row level security;
alter table public.risk_reports enable row level security;
alter table public.content_items enable row level security;

create policy "settings readable" on public.settings for select using (true);
create policy "settings admin" on public.settings for update using (is_admin());

create policy "own profile" on public.profiles for select using (id = auth.uid() or is_admin());
create policy "update own profile" on public.profiles for update using (id = auth.uid() or is_admin());

create policy "methods read" on public.methods for select using (true);
create policy "methods admin" on public.methods for all using (is_admin()) with check (is_admin());
create policy "topics read" on public.topics for select using (true);
create policy "topics admin" on public.topics for all using (is_admin()) with check (is_admin());
create policy "content read" on public.content_items for select using (published or is_admin());
create policy "content admin" on public.content_items for all using (is_admin()) with check (is_admin());

create policy "therapists public" on public.therapists for select using (status = 'active' or id = auth.uid() or is_admin());
create policy "therapist updates self" on public.therapists for update using (id = auth.uid() or is_admin());
create policy "admin inserts therapists" on public.therapists for insert with check (is_admin());

create policy "tm read" on public.therapist_methods for select using (true);
create policy "tm write" on public.therapist_methods for all using (therapist_id = auth.uid() or is_admin()) with check (therapist_id = auth.uid() or is_admin());
create policy "tt read" on public.therapist_topics for select using (true);
create policy "tt write" on public.therapist_topics for all using (therapist_id = auth.uid() or is_admin()) with check (therapist_id = auth.uid() or is_admin());

create policy "apply" on public.therapist_applications for insert to anon, authenticated with check (status = 'pending');
create policy "applications admin" on public.therapist_applications for select using (is_admin());
create policy "applications admin update" on public.therapist_applications for update using (is_admin());

create policy "rules own" on public.availability_rules for all using (therapist_id = auth.uid() or is_admin()) with check (therapist_id = auth.uid() or is_admin());
create policy "exceptions own" on public.availability_exceptions for all using (therapist_id = auth.uid() or is_admin()) with check (therapist_id = auth.uid() or is_admin());

create policy "intake own" on public.intakes for select using (client_id = auth.uid() or (is_admin() and risk_flag));

create policy "appt client" on public.appointments for select using (client_id = auth.uid() or therapist_id = auth.uid() or is_admin());

create policy "strikes own" on public.commitment_events for select using (client_id = auth.uid() or is_admin());

create policy "waitlist own" on public.waitlist for select using (client_id = auth.uid() or is_admin());
create policy "waitlist leave" on public.waitlist for update using (client_id = auth.uid() or is_admin()) with check (status = 'cancelled' or is_admin());

create policy "feedback insert" on public.feedback for insert with check (
  exists (select 1 from appointments a where a.id = appointment_id and a.client_id = auth.uid() and a.status = 'attended'));
create policy "feedback read" on public.feedback for select using (
  is_admin() or exists (select 1 from appointments a where a.id = appointment_id and a.client_id = auth.uid()));

create policy "risk admin" on public.risk_reports for select using (is_admin());
create policy "risk admin update" on public.risk_reports for update using (is_admin());

-- admin reads profile details of clients flagged in risk reports via is_admin() above.

grant execute on function public.therapist_slots(uuid, timestamptz, timestamptz) to anon, authenticated;
