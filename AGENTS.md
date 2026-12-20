# AGENTS.md

IFeelYou: TanStack Start app (React 19, plain JavaScript, no TypeScript) deployed on Vercel, with Supabase for data, auth and storage. It was ported from Base44; see `README.md` for how each Base44 service maps to this code.

- Pages: `src/routes/*.jsx` (file routes). Server routes: `src/routes/api/**`. `src/routeTree.gen.ts` is generated, never edit or commit it.
- Server functions use `context.getBase44()`, which returns the stand-in client from `src/lib/b44/client.server.js` (`auth.me()`, `entities`, `asServiceRole`). Keep using that API rather than calling Supabase directly, so the app code stays the same as the Base44 original.
- Browser code uses `src/api/base44Client.js` (a thin shim over server functions in `src/lib/b44-fns.js`) and `src/lib/supabaseBrowser.js` for sign-in.
- Never import `*.server.js` files from browser code, and never expose `SUPABASE_SERVICE_ROLE_KEY` or other secrets to the client (only `VITE_*` variables reach the browser).
- `src/components/ui/`: shadcn/ui kit. `src/index.css` + `tailwind.config.js`: design tokens. Hebrew, RTL.
- Check changes with `npm run build` and `npm run lint`.
