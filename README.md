# Twist My Story — app (beta)

The real Twist My Story web app: two people write a story together, taking turns, with no take-backs.
This is the `beta` branch, served at **beta.twistmystory.com**. The live market test site is the `main` branch.

## Status

- **Step 1 (done): screens.** The whole app from the Claude Design mockup runs in the browser with sample data. Nothing is saved on a server yet: accounts, stories and invitations are simulated and disappear on reload (only drafts are kept in the browser).
- **Step 2 (done): Supabase.** Real accounts (sign-up, sign-in, forgotten password, profile), stories saved in the database and shared between the two authors (refreshed every 15 s and when the tab comes back), invitation links `/j/<id>` and public reading pages `/r/<id>`. The database structure is in `supabase/schema.sql` (run it in Supabase → SQL Editor). Google / Apple sign-in buttons are hidden until set up.
- Step 3: Resend (real emails).

## Structure

- `app/layout.tsx`: fonts, icons, `noindex` outside production.
- `app/page.tsx`: renders the app.
- `app/ds.css`: base design-system styles of the mockup. `app/app.css`: the mockup's own styles (tokens, animations, mobile rules).
- `app/manifest.ts` + `public/icons/`: install manifest, logo and icons.
- `components/app/logic.js`: the app's state, screens and logic, plus **all FR / EN copy** (the `STR` object at the top).
- `components/app/template.jsx`: the app's markup. Every value it shows comes from `renderVals()` in `logic.js`.
- `components/app/backend.js`: everything that talks to Supabase. Stories are stored as seen by their creator ("me" = owner) and flipped for the co-author.
- `components/app/dc.js`, `H.js`, `sx.js`: small helpers (render the markup, hover/focus/press styles, inline CSS strings).
- `design-handoff/`: the design delivered by Claude Design (mockup, tokens, logos, emails, extra screens). It is the reference.

## Configuration

Vercel → Settings → Environment Variables (environment: Preview, branch `beta`):

```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

For local development, put the same two lines in `.env.local` (never committed). Without them, the app runs with sample behaviour and saves nothing.

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # TypeScript check
npm run build    # production build
```
