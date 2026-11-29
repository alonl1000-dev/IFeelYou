-- Keep meeting links and credentials out of the public therapists table.
create table public.therapist_private (
  therapist_id uuid primary key references public.therapists on delete cascade,
  meeting_link text,
  credentials text not null default ''
);
insert into public.therapist_private (therapist_id, meeting_link, credentials)
select id, meeting_link, credentials from public.therapists;
alter table public.therapists drop column meeting_link, drop column credentials;

alter table public.therapist_private enable row level security;
create policy "private own" on public.therapist_private for all
  using (therapist_id = auth.uid() or is_admin()) with check (therapist_id = auth.uid() or is_admin());

-- Client's own appointments, with the meeting link only for live sessions.
create or replace function public.my_appointments()
returns table (
  id uuid, starts_at timestamptz, ends_at timestamptz, status appointment_status,
  therapist_id uuid, therapist_name text, therapist_photo text, topic_name text,
  meeting_link text, has_feedback boolean)
language sql stable security definer set search_path = public as $$
  select a.id, a.starts_at, a.ends_at, a.status, a.therapist_id, t.display_name, t.photo_url, tp.name,
         case when a.status = 'booked' and a.ends_at > now() then pv.meeting_link end,
         exists (select 1 from feedback f where f.appointment_id = a.id)
    from appointments a
    join therapists t on t.id = a.therapist_id
    left join therapist_private pv on pv.therapist_id = a.therapist_id
    left join topics tp on tp.id = a.topic_id
   where a.client_id = auth.uid()
   order by a.starts_at desc;
$$;

-- Delete my account and all my data.
create or replace function public.delete_my_account() returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  if exists (select 1 from profiles where id = auth.uid() and role <> 'client') then
    raise exception 'staff_account';
  end if;
  delete from auth.users where id = auth.uid();
end $$;

-- Admin: list therapists with private fields and stats.
create or replace function public.admin_therapists()
returns table (id uuid, display_name text, title text, status therapist_status, email text, phone text,
               max_weekly int, availability_updated_at timestamptz, upcoming int, attended_30d int, avg_rating numeric)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not is_admin() then raise exception 'not_allowed'; end if;
  return query
  select t.id, t.display_name, t.title, t.status, u.email::text, p.phone, t.max_weekly, t.availability_updated_at,
         (select count(*)::int from appointments a where a.therapist_id = t.id and a.status = 'booked' and a.starts_at > now()),
         (select count(*)::int from appointments a where a.therapist_id = t.id and a.status = 'attended' and a.starts_at > now() - interval '30 days'),
         (select round(avg(f.rating)::numeric, 1) from feedback f join appointments a on a.id = f.appointment_id where a.therapist_id = t.id)
    from therapists t join profiles p on p.id = t.id join auth.users u on u.id = t.id
   order by t.status, t.display_name;
end $$;

-- Admin: open risk reports with contact details.
create or replace function public.admin_risk_reports()
returns table (id uuid, created_at timestamptz, source text, note text, handled boolean,
               client_name text, client_phone text, client_email text, intake_description text, intensity int, topic_name text)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not is_admin() then raise exception 'not_allowed'; end if;
  return query
  select r.id, r.created_at, r.source, r.note, r.handled, p.full_name, p.phone, u.email::text, i.description, i.intensity, tp.name
    from risk_reports r
    join profiles p on p.id = r.client_id
    join auth.users u on u.id = r.client_id
    left join intakes i on i.id = r.intake_id
    left join topics tp on tp.id = i.topic_id
   order by r.handled, r.created_at desc
   limit 100;
end $$;
