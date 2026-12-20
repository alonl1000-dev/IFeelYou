-- IFeelYou on Supabase: every app record (what Base44 called an entity) lives in one table.
-- Only the app's server reaches it (service role key): RLS is on and there are no policies.

create extension if not exists pgcrypto;

create table if not exists public.entity_records (
  entity       text        not null,
  id           text        not null default encode(gen_random_bytes(12), 'hex'),
  data         jsonb       not null default '{}'::jsonb,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  created_by   text,
  primary key (entity, id)
);

create index if not exists entity_records_entity_created on public.entity_records (entity, created_date);
create index if not exists entity_records_data on public.entity_records using gin (data jsonb_path_ops);
-- Lookups the app makes often.
create index if not exists entity_records_appt_therapist on public.entity_records ((data->>'therapist_id')) where entity = 'Appointment';
create index if not exists entity_records_appt_client on public.entity_records ((data->>'client_id')) where entity = 'Appointment';
create index if not exists entity_records_appt_start on public.entity_records ((data->>'start_at')) where entity = 'Appointment';
create index if not exists entity_records_user_email on public.entity_records ((data->>'email')) where entity = 'User';

alter table public.entity_records enable row level security;
revoke all on public.entity_records from anon, authenticated;

-- File storage: public (therapist photos, podcast media) and private (certificates).
insert into storage.buckets (id, name, public) values ('public-files', 'public-files', true) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('private-files', 'private-files', false) on conflict (id) do nothing;
