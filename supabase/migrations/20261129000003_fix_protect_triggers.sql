-- Protect sensitive columns only from direct API writes; trusted functions (security definer) may update them.
create or replace function public.protect_profile_fields() returns trigger
language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    new.role := old.role;
    new.blocked_until := old.blocked_until;
  end if;
  return new;
end $$;

create or replace function public.protect_therapist_fields() returns trigger
language plpgsql as $$
begin
  if current_user in ('authenticated', 'anon') and not public.is_admin() then
    new.status := old.status;
  end if;
  return new;
end $$;
