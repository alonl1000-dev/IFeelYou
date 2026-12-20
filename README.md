# IFeelYou

Free online emotional-support sessions with volunteer therapists (Hebrew, RTL).
This is the app that ran on Base44 (https://ifeelyou.site), ported to run on **Vercel + Supabase**.

Stack: [TanStack Start](https://tanstack.com/start) (React 19, plain JavaScript, file routes, server functions), built with Vite + Nitro for Vercel. Data, sign-in and files are in Supabase.

## How the Base44 parts were replaced

| Base44 | Here |
| --- | --- |
| Entities (`base44/entities/*.jsonc`) | One Postgres table `entity_records (entity, id, data jsonb)`, see `supabase/migrations/`. `src/lib/b44/db.server.js` gives the same `entities.X.filter/list/get/create/update/delete/...` API. |
| Auth (Google sign-in) | Supabase Auth with Google. The browser sends the access token; `src/lib/b44/auth.server.js` turns it into the `User` record. Emails in `ADMIN_EMAILS` become admin on first login. |
| `Core.SendEmail` + `base44/emails/*.mjml` | SMTP via nodemailer, templates compiled by `node scripts/gen-emails.mjs`. |
| File uploads | Supabase Storage buckets `public-files` and `private-files`. |
| Secrets | Environment variables, see `.env.example`. |
| Workflow "SessionAutomation" (every 15 min) | Supabase pg_cron calls `/api/cron/tick`, see `supabase/cron.sql`. |
| Workflow "AssignRoleOnFirstLogin" | `ADMIN_EMAILS` in `auth.server.js`. |

The application code under `src/routes`, `src/components` and `src/lib` is the Base44 code, with only these adapters changed.

## Run locally

```bash
npm ci
npx supabase@2 start          # local Postgres/Auth/Storage (needs Docker); runs migrations + seed
cp .env.example .env.local    # fill in the local URL and keys that `supabase start` printed
npm run dev
```

## Deploy

1. In the Supabase project: run `supabase/migrations/*.sql`, then `supabase/seed.sql` in the SQL editor. Enable the Google provider under Authentication, and add `<SITE_URL>/auth/callback` to the redirect URLs.
2. In Vercel: framework preset "Other" is fine (Nitro detects Vercel), build `npm run build`. Set the variables from `.env.example`.
3. Run `supabase/cron.sql` (with your site URL and `CRON_SECRET`) for reminders.

If you change `base44/entities` or `base44/emails`, run `node scripts/gen-schemas.mjs` / `node scripts/gen-emails.mjs`.
