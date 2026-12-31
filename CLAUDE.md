# CLAUDE.md — beta branch

Guidance for Claude Code when working on the **beta** branch of this repository (the real Twist My Story app).

## Language

- **Write everything in the repository in English**: code, comments, documentation (README, this file), and commit messages.
- **Exception — app copy**: every user-facing text exists in French and English. Keep both; never translate or remove the French copy.
- The project owner talks to Claude in French: reply in French in the conversation.

## Talking to the project owner

The project owner is **not a developer**. Explain everything as you would to a beginner:

- Use plain, everyday words. Avoid jargon; when a technical term is unavoidable (commit, branch, deploy, database…), explain it in one simple sentence.
- Give step-by-step instructions with exact button names and links when the owner has to do something themselves (GitHub, Vercel, Supabase, Resend).
- Say what changed on the beta site in concrete terms, not in code terms.
- Keep answers short and clear; one idea at a time.
- Never ask the owner to paste a secret key (Supabase service role key, Resend API key…) in the conversation. Tell them where to store it instead (Vercel → Settings → Environment Variables).

## Branches: stay on beta

- `main` = the live market test site at **twistmystory.com**. **Never touch it**: no commit, no push, no merge into `main`, unless the owner explicitly asks.
- `beta` = the real app, served at **beta.twistmystory.com** (Vercel branch domain, Preview environment). Work, commit and push on `beta` only.
- If a conversation starts on another branch, check out `beta` before changing anything.
- **Never open pull requests.** Commit and push directly to `beta`.
- Every push to `beta` updates beta.twistmystory.com within a minute or two. Before every push, run `npm run lint` and `npm run build` and only push if both pass.
- If beta breaks after a push: Vercel → Deployments → pick the previous beta deployment → "Redeploy", then fix the code.

## Project

Twist My Story: a web app where two people write a story together, taking turns, with no take-backs.

- Stack: Next.js 16 (App Router, TypeScript, React 19), plain CSS (**no Tailwind, no CSS framework**).
- Accounts and data: **Supabase** (auth + Postgres database).
- Emails: **Resend** (sign-up confirmation, magic link, password reset, co-author invitation, "your turn", reminders, story finished).
- Payment: first story free, then **€1.99 per new story**, once. The co-author never pays. **In the beta the payment is simulated**: "Yes, pay" opens the story as if it had been paid, nothing is charged. Keep a slot for a real Stripe form later.
- Turn length: 3 days, 1 week, 2 weeks or 1 month. Reminder email 2 days before the deadline, then 24 h grace ("last reminder"). The countdown starts only when the co-author accepts the invitation.
- Turn length can change during a story (Settings → Turn length): one author suggests (`periodProposal`), the other accepts or keeps the current one in a card at the end of the text (`periodAnswer` tells the first author). The agreed length (`nextPeriod`) applies from the next turn, never to the running one. No e-mail for this. While no co-author has joined, the owner changes it freely.
- Pause: on their own turn (Settings), an author can pause the story for 1 week, 2 weeks or 1 month, without a limit on the number of pauses. They keep the pen and get their remaining time back (at least 2 days). See README → Pause.
- French elision: "qu'Emie", "d'Emie" before a vowel.

## Code structure

- `components/app/logic.js`: the app's state, screens, logic and all FR / EN copy (`STR` object at the top). It comes from the mockup's script.
- `components/app/template.jsx`: the markup, converted from the mockup. `v.xxx` values come from `renderVals()` in `logic.js`.
- `components/app/H.js`: elements with hover / focus / pressed styles (`sHover`, `sFocus`, `sActive`). `sx.js`: inline CSS strings to React styles.
- `app/ds.css` + `app/app.css`: styles of the mockup. `public/icons/`: logo and icons (keep them all in this folder).
- `components/app/Notebook.jsx`, `notebookEditor.js`, `notebookImages.js`, `notebookDoc.js`: the notebook shared by the two authors (see README). Database: `supabase/notebook.sql`.
- `components/app/backend.js`: Supabase (auth, story sync, invitations, public pages). `supabase/schema.sql` (and `pen.sql`, `writing.sql`, `notebook.sql`): database structure; when it changes, give the owner the new SQL to run in Supabase → SQL Editor.
- Steps 1 (screens) and 2 (Supabase) are done. Next: Resend (step 3). See `README.md`.

## Design reference: `design-handoff/`

The design delivered by Claude Design lives in `design-handoff/`. Read `design-handoff/LISEZ-MOI.md` first.

- **`design-handoff/maquette/Twist My Story VF2.dc.html` is the source of truth** for design, flows and FR/EN copy. Reproduce it exactly (colors, fonts, sizes, bubbles, animations). No dark mode.
- `design-handoff/design/tokens.css`: CSS variables. `design-handoff/logo/`: logos and icons. `design-handoff/emails/`: the 8 emails (FR/EN). `design-handoff/ecrans/`: extra screens missing from the mockup (magic link, email check, 404, expired links, account deletion).
- The "open points" listed at the end of `LISEZ-MOI.md` are the owner's decisions: ask before settling them. Already decided:
  1. Beta payment notice: **no** "beta: no payment will be taken" line on the payment confirmation.
  2. Legal pages and the right of withdrawal: later, before real payments.
  3. A user who signed up through an invitation **pays €1.99** for their own first story (only accounts created from the home page get a free story).
  4. Account deletion: validated passages **stay** in co-authors' stories, signed "Former author" / « Ancien auteur ».
  5. Readers installing the app from a public reading page: later.

## Commands

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # tsc --noEmit
npm run build    # production build
```

Run `npm run lint` and `npm run build` before committing. There are no tests.

## Analytics and privacy

- The beta sends nothing to PostHog and is hidden from search engines (`noindex`). Keep it that way.
- Users' emails, names and stories are personal data: they live only in Supabase. Never log them or commit them.
- Never commit `.env.local` or any secret key. Public config (Supabase URL and anon key) goes in Vercel environment variables too.
