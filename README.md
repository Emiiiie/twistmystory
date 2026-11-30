# Twist My Story — app (beta)

The real Twist My Story web app: two people write a story together, taking turns, with no take-backs.
This is the `beta` branch, served at **beta.twistmystory.com**. The live market test site is the `main` branch.

## Status

- **Step 1 (done): screens.** The whole app from the Claude Design mockup runs in the browser with sample data. Nothing is saved on a server yet: accounts, stories and invitations are simulated and disappear on reload (only drafts are kept in the browser).
- Step 2: Supabase (real accounts, stories saved in a database, real invitation and share links).
- Step 3: Resend (real emails).

## Structure

- `app/layout.tsx`: fonts, icons, `noindex` outside production.
- `app/page.tsx`: renders the app.
- `app/ds.css`: base design-system styles of the mockup. `app/app.css`: the mockup's own styles (tokens, animations, mobile rules).
- `app/manifest.ts` + `public/icons/`: install manifest, logo and icons.
- `components/app/logic.js`: the app's state, screens and logic, plus **all FR / EN copy** (the `STR` object at the top).
- `components/app/template.jsx`: the app's markup. Every value it shows comes from `renderVals()` in `logic.js`.
- `components/app/dc.js`, `H.js`, `sx.js`: small helpers (render the markup, hover/focus/press styles, inline CSS strings).
- `design-handoff/`: the design delivered by Claude Design (mockup, tokens, logos, emails, extra screens). It is the reference.

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # TypeScript check
npm run build    # production build
```
