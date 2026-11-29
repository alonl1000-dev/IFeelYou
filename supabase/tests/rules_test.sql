begin;
-- client books twice, gets 1 late cancel + 1 no-show => blocked
select id as cid from auth.users where email='client@ifeelyou.test' \gset
select id as tid from auth.users where email='eran@ifeelyou.test' \gset
set local role authenticated;
select set_config('request.jwt.claims', json_build_object('sub', :'cid', 'role','authenticated')::text, true);
select (select starts_at from therapist_slots(:'tid') limit 1) as s1 \gset
select book_appointment(:'tid', :'s1') as a1 \gset
-- second booking should fail (already_booked)
savepoint x;
select book_appointment(:'tid', (select starts_at from therapist_slots(:'tid') offset 1 limit 1));
rollback to savepoint x;
reset role;
-- make it start in 2h so the client's cancel is late
update appointments set starts_at = now() + interval '2 hours', ends_at = now() + interval '165 minutes' where id = :'a1';
set local role authenticated;
select cancel_appointment(:'a1') as cancel_status;
select active_strikes(:'cid') as strikes_after_late_cancel;
reset role;
insert into appointments (client_id, therapist_id, starts_at, ends_at) values (:'cid', :'tid', now() - interval '3 hours', now() - interval '135 minutes') returning id as a2 \gset
select set_config('request.jwt.claims', json_build_object('sub', :'tid', 'role','authenticated')::text, true);
set local role authenticated;
select mark_attendance(:'a2', false);
reset role;
select active_strikes(:'cid') as strikes, blocked_until > now() + interval '29 days' as blocked from profiles where id = :'cid';
select set_config('request.jwt.claims', json_build_object('sub', :'cid', 'role','authenticated')::text, true);
set local role authenticated;
savepoint y;
select book_appointment(:'tid', (select starts_at from therapist_slots(:'tid') limit 1));
rollback to savepoint y;
-- RLS: client cannot read other clients' intakes or risk reports
select count(*) as risk_visible_to_client from risk_reports;
select count(*) as private_visible_to_client from therapist_private;
rollback;
