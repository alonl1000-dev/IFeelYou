-- Local development seed. Test accounts only exist in the local stack.
-- All local test accounts use the password: ifeelyou-local-test
-- (login in the app itself is passwordless via email code; the password is only for scripts/tests)

insert into public.methods (slug, name, description) values
  ('nlp', 'NLP', 'תכנות נוירו-לשוני: עבודה ממוקדת על דפוסי חשיבה, התנהגות ורגש.'),
  ('cbt', 'CBT', 'טיפול קוגניטיבי-התנהגותי: זיהוי מחשבות שמגבילות אותך ותרגול דרכים חדשות.'),
  ('focusing', 'התמקדות', 'הקשבה לתחושות בגוף כדי להבין מה באמת מטריד.'),
  ('mindfulness', 'מיינדפולנס', 'תרגול קשב ונשימה להפחתת לחץ ושיפור ויסות רגשי.');

insert into public.topics (slug, name, description, sort) values
  ('talk', 'רק רוצה לדבר', 'מרגישים לבד ואין עם מי לשתף במה שעובר עליכם.', 1),
  ('stress', 'לחץ וחרדה', 'מחשבות שלא עוזבות, מתח בגוף, קושי להירגע.', 2),
  ('sleep', 'בעיות שינה', 'קושי להירדם, יקיצות בלילה, מחשבות לפני השינה.', 3),
  ('fears', 'פחדים', 'פחדים שהתעוררו בעקבות המלחמה או אירוע קשה.', 4),
  ('emotions', 'התפרצויות רגשיות', 'כעס, עצבנות, מצבי רוח שמשתנים מהר.', 5),
  ('change', 'שינוי בחיים', 'מרגישים תקועים ורוצים לזוז קדימה.', 6),
  ('other', 'משהו אחר', 'קושי או אתגר אחר שתרצו להתייעץ עליו.', 7);

-- auth users (local only)
create or replace function pg_temp.mk_user(p_email text, p_name text) returns uuid language plpgsql as $$
declare uid uuid := gen_random_uuid();
begin
  insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
    raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
    confirmation_token, recovery_token, email_change_token_new, email_change)
  values ('00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', p_email,
    crypt('ifeelyou-local-test', gen_salt('bf')), now(),
    '{"provider":"email","providers":["email"]}', json_build_object('full_name', p_name), now(), now(), '', '', '', '');
  insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
  values (gen_random_uuid(), uid, uid::text, json_build_object('sub', uid::text, 'email', p_email), 'email', now(), now(), now());
  return uid;
end $$;

do $$
declare
  a uuid; c uuid; t uuid;
  rec record;
begin
  a := pg_temp.mk_user('admin@ifeelyou.test', 'מנהל המערכת');
  update public.profiles set role = 'admin', phone = '050-0000000', is_adult_confirmed = true, accepted_terms_at = now() where id = a;

  c := pg_temp.mk_user('client@ifeelyou.test', 'דנה כהן');
  update public.profiles set phone = '052-1234567', is_adult_confirmed = true, accepted_terms_at = now() where id = c;

  for rec in select * from (values
    ('ronit@ifeelyou.test', 'רונית שמאי', 'יועצת NLP, מאסטר', 'female'::public.gender, array['nlp'], array['stress','emotions','change','talk'], 12, 'עובדת עם אנשים שמרגישים שהמחשבות מנהלות אותם. בפגישה נגדיר יחד מטרה אחת קטנה ונצא עם כלי אחד לתרגול.'),
    ('eran@ifeelyou.test', 'ערן לוי', 'יועץ NLP ומדריך מיינדפולנס', 'male'::public.gender, array['nlp','mindfulness'], array['stress','sleep','fears'], 9, 'מלמד טכניקות נשימה וקשב שעוזרות להירגע ולהירדם. מתאים במיוחד למי שהגוף שלו לא יורד מכוננות.'),
    ('noa@ifeelyou.test', 'נעה רוזנטל', 'מטפלת CBT', 'female'::public.gender, array['cbt'], array['stress','fears','sleep','other'], 7, 'עבודה מעשית ומובנית: מזהים את המחשבה שמפעילה את הפחד ובונים צעד אחר צעד דרך להתמודד.'),
    ('pini@ifeelyou.test', 'פיני כהן', 'יועץ בשיטת התמקדות', 'male'::public.gender, array['focusing'], array['talk','emotions','other'], 15, 'מקום שקט להקשיב למה שקורה בפנים, בלי לחץ להגיע לתשובה מהירה.'),
    ('orna@ifeelyou.test', 'אורנה גל', 'יועצת NLP, מאסטר', 'female'::public.gender, array['nlp','cbt'], array['change','talk','emotions'], 10, 'מלווה אנשים שרוצים לעשות שינוי ולא יודעים מאיפה להתחיל.'),
    ('oren@ifeelyou.test', 'אורן בן צור', 'יועץ NLP, מאסטר', 'male'::public.gender, array['nlp'], array['fears','stress'], 6, 'מתמחה בעבודה עם פחדים ותגובות לחץ אחרי אירועים קשים.')
  ) as x(email, name, title, gender, methods, topics, years, bio) loop
    t := pg_temp.mk_user(rec.email, rec.name);
    update public.profiles set role = 'therapist', phone = '054-0000000', is_adult_confirmed = true, accepted_terms_at = now() where id = t;
    insert into public.therapists (id, display_name, title, bio, gender, status, max_weekly, years_experience)
    values (t, rec.name, rec.title, rec.bio, rec.gender, 'active', 4, rec.years);
    insert into public.therapist_private (therapist_id, meeting_link, credentials)
    values (t, 'https://zoom.us/j/0000000000', 'תעודה מוסמכת');
    insert into public.therapist_methods select t, id from public.methods where slug = any (rec.methods);
    insert into public.therapist_topics select t, id from public.topics where slug = any (rec.topics);
    -- two evenings a week, varied by therapist
    insert into public.availability_rules (therapist_id, weekday, start_time, end_time)
    values (t, (rec.years % 5), '18:00', '21:00'), (t, ((rec.years + 2) % 5), '09:00', '12:00');
  end loop;

  -- one pending application
  insert into public.therapist_applications (full_name, email, phone, methods, years_experience, credentials, weekly_hours, motivation, agreed_code_of_conduct)
  values ('יעל אלון', 'yael@example.com', '053-1111111', 'NLP, CBT', 5, 'מאסטר NLP, הסמכת CBT', 3, 'רוצה לתרום מהידע שלי לאנשים שזקוקים לזה.', true);
end $$;

insert into public.content_items (kind, title, body, url, sort) values
  ('faq', 'האם זה באמת בחינם?', 'כן. הפגישות בחינם, כל עוד מגיעים לפגישה שנקבעה או מבטלים עד 12 שעות לפני. המטפלים מתנדבים, ומקום שלא מבוטל בזמן הוא מקום שמישהו אחר לא קיבל.', null, 1),
  ('faq', 'מה קורה אם לא הגעתי?', 'פעם ראשונה נשלחת תזכורת בלבד. בפעם השנייה בתוך 90 יום, אי אפשר לקבוע פגישה חדשה במשך 30 יום.', null, 2),
  ('faq', 'איך נראית פגישה?', 'פגישה אחת על אחת בווידאו, 45 דקות. הקישור מופיע באזור האישי ונשלח במייל.', null, 3),
  ('faq', 'למי השירות מתאים?', 'לבני 18 ומעלה שמתמודדים עם לחץ, פחדים, בעיות שינה, רגשות שקשה לווסת או רצון לשינוי. השירות אינו טיפול רפואי או פסיכיאטרי ואינו מתאים למצבי חירום.', null, 4),
  ('faq', 'מה עם הפרטיות שלי?', 'המטפל רואה רק את השם הפרטי שלך ואת מה שכתבת בשאלון. אפשר למחוק את החשבון ואת כל המידע בכל רגע מהאזור האישי.', null, 5),
  ('faq', 'אפשר להמשיך לפגישות נוספות?', 'כן. אם המטפל ואת או אתה רוצים להמשיך, המטפל קובע את הפגישה הבאה ישירות מהמערכת.', null, 6),
  ('podcast', 'איך נולד מיזם IFeelYou בזמן המלחמה', 'שיחה עם המנטור והמרצה ל-NLP אביטל דמתי.', 'https://www.youtube.com/', 1),
  ('podcast', 'אמונות מגבילות: איך מזהים ומשחררים', 'פרק על הדרכים שבהן אמונות ישנות מעצבות את התגובות שלנו היום.', 'https://open.spotify.com/', 2);
