# Twist My Story — app (beta)

The real Twist My Story web app: two people write a story together, taking turns, with no take-backs.
This is the `beta` branch, served at **beta.twistmystory.com**. The live market test site is the `main` branch.

## Status

- **Step 1 (done): screens.** The whole app from the Claude Design mockup runs in the browser with sample data. Nothing is saved on a server yet: accounts, stories and invitations are simulated and disappear on reload (only drafts are kept in the browser).
- **Step 2 (done): Supabase.** Real accounts (sign-up, sign-in, forgotten password, profile), stories saved in the database and shared between the two authors (refreshed every 15 s and when the tab comes back), invitation links `/j/<id>` and public reading pages `/r/<id>`. Unvalidated drafts are saved in the account too (table `drafts`, readable only by their writer, never by the co-author), so they follow the writer on every device. The database structure is in `supabase/schema.sql` (run it in Supabase → SQL Editor). Google / Apple sign-in buttons are hidden until set up.
- **Step 3: Resend (e-mails).** Account e-mails (password reset, e-mail change…) are sent by Supabase through Resend SMTP, with the templates in `supabase/emails/`. App e-mails are sent by the server (`lib/emails.ts` for the content, `lib/server.ts` for who gets what):
  - `POST /api/welcome` — called by the app right after sign-up: welcome e-mail (accounts less than an hour old only);
  - `POST /api/notify` — called by the app after a save or when an invitation is accepted: invitation of a past co-author, invitation accepted, "your turn", pen taken back, the 48 hours of a late author, story paused, "story finished";
  - `GET /api/cron/reminders` — called every hour by Supabase (pg_cron): reminder 2 days before the deadline (1 day for 3-day turns); "the pause is over" to the author who paused; when the deadline passes, one e-mail to the late author and one to the other; a reminder to both a week later and a last one a month later if nobody moved; the start, last 6 hours and end of the 48 hours (see below);
  - `/api/unsubscribe` — "stop reminders" link: the page asks for a click on a button first (`GET`), then turns reminders off (`POST`), because e-mail security scanners open links on their own.
  - "Manage notifications" link (`/?account=notifications`): opens My account → Notifications (after signing in if needed), where the "Reminders before the deadline" switch saves `profiles.no_reminders`.
  Each e-mail is sent once (table `notifications`). Server variables (Vercel, Sensitive, beta): `SUPABASE_SECRET_KEY`, `RESEND_API_KEY`, `CRON_SECRET`.

## Inactive accounts

The app writes `profiles.last_seen_at` each time it opens. The hourly job (`/api/cron/reminders` → `sweepInactive` in `lib/server.ts`) e-mails accounts unused for 3 years ("your account will be deleted on …"), then deletes them 30 days later (same as "Delete my account") unless the person came back. Needs the two `profiles` columns from `supabase/schema.sql`.

## Legal pages

`/mentions-legales`, `/conditions`, `/confidentialite` (English with `?lang=en`), content in `lib/legal.ts`. The publisher's details are in `OWNER` at the top of that file: empty fields show "à compléter". Discreet links at the bottom of the home page, My stories, the library, My account and the reading page, and at sign-up. Update the pages whenever data, e-mails, providers or payment change. Fonts are self-hosted (`@fontsource`, imported in `app/layout.tsx`): no request goes to Google.

## Account deletion

My account → "Supprimer mon compte" / "Delete my account" opens a confirmation (tick "this is permanent", then "Delete permanently"). `POST /api/account/delete` (`deleteAccount` in `lib/server.ts`) then, for each of the person's stories:
- nobody else joined it (no co-author, or invitation never accepted): the story is deleted;
- invited but never accepted: treated as a declined invitation;
- otherwise the story stays with the co-author, as if the person had left it (`leftBy`), and their name becomes "Ancien auteur" / "Former author" (in the co-author's language). When the owner leaves, the co-author becomes the owner.
Finally the account is removed from Supabase Auth; the profile and drafts go with it.

## Links in e-mails

E-mails to a story's authors link to `/j/<id>?m=1`. Signed out, that link (or any `/j/` link to a story that already has a co-author) opens the sign-in page; once signed in, the person lands on the story itself. Only someone who really isn't one of its authors sees the "pen already taken" page.

## Story deletion

Once the co-author declined or the invitation was cancelled, the owner can "Supprimer cette histoire" / "Delete this story". `POST /api/story/delete` (`deleteStory` in `lib/server.ts`) deletes the story row and its e-mail log for good (owner only, and only while nobody else is writing in it); the app then deletes the person's draft of it. The story is removed from the screen only once the server confirms, so it never comes back at the next sign-in.

## Shared links

The buttons that send an invitation (`/j/<id>`) or a story (`/r/<id>`) fill in the link only: no ready-made message and no e-mail subject, the words are the sender's own. Messaging apps show a card under the link, built by `lib/preview.ts` ("Emie vous invite à écrire une histoire à deux", or the story's title and its authors), in the language of the story's creator, with the picture `public/icons/link-preview.png`.

## The deadline has passed

Database functions: `supabase/pen.sql` (run it once in Supabase → SQL Editor). The rules, with Tonny late and Jean waiting:

- Tonny can still write and commit, as long as Jean hasn't taken the pen back. There is no "give more time" button and stories never fall asleep.
- Tonny has no draft: "Reprendre la plume" / "Take the pen back" (after a confirmation window) gives Jean the pen at once (`take_pen`).
- Tonny has a draft (even one started late): the same button starts 48 hours (`penClaim` in the story). Tonny gets an e-mail at the start and one 6 hours before the end. If the draft is committed, the story goes on as usual.
- The 48 hours end (`settle_pen`, called by the app or the hourly job): the pen and a full turn go to Jean, but Tonny can still commit as long as Jean's page is empty (`lateOk` in the story: Jean's app clears it at the first words and puts it back if everything is erased, see `lateToggle`). A passage that reaches the server too late is not added: `StorySync.save` refuses it and the text goes back to the draft.
- If the passage on hold proposes the end, cards and e-mails ask for an answer instead of a text, and taking the pen back cancels the proposal.
- After a month without news, the story goes to the bottom of its section in My stories, without the purple frame.
- A draft never disappears: during the other author's turn it stays on screen and can be edited, not committed.
- The other author only ever learns whether a draft exists, and only after the deadline (`late_drafts`), never what it says.

The card that explains all this is built by `penCard()` in `components/app/logic.js`.

## "Mimi is writing…"

In My stories, the other author's stories say "au tour de Mimi" / "Mimi's turn", or "Mimi est en train d'écrire…" / "Mimi is writing…" when they typed something in the last 45 seconds. Database: `supabase/writing.sql` (until it is run, the app always shows "Mimi's turn"). `writingCheck()` in `logic.js` asks every 5 seconds. The story page says it too, above the time left.

## Pause

Settings → "Mettre en pause" / "Pause", only on one's own turn and before the deadline: 1 week, 2 weeks or 1 month (the switch opens a window to choose, and is on only once confirmed), as many times as wanted. The author keeps the pen and can go on writing (committing ends the pause), the clock and the reminders stop, both see "Paused until …" (a card for the co-author; next to "Commit" for the author), and the co-author gets an e-mail. The pause ends by itself on the date (e-mail to the author who paused) or earlier by turning the same switch off in Settings (shown in the app only). The time that was left is given back, at least 2 days. Stored in the story as `pause` = `{ by, at, until, resumedAt }`; the deadline is moved as soon as the pause starts, so nothing has to run when it ends.

## Updates

When the app comes back to the screen, it asks `/api/version` which version is online. If it runs an older one, it reloads itself, but only when nothing can be lost: no dialog open, no story, draft or form waiting to be saved. It then reopens the story or page the person was on.

## Notes between authors

Once both authors are in a story, a sticky-note button (top right) opens their private notes ("petits mots"): 300 characters at most, any time, not only on one's turn. A note can also be slipped in when committing a turn. Notes live in their own table (`notes` in `supabase/schema.sql`), readable only by the two authors: they are never part of the story data nor of the public reading page. Their writer can edit or delete them until the other author has read them (`edit_note` / `delete_note`); there is no read receipt and no e-mail, and they disappear with the story or with their writer's account. If the table can't be read, the button is simply hidden.

## Shared notebook

"Carnet à deux" / "Shared notebook": pages of notes for the two authors, outside the story (`components/app/Notebook.jsx`). It is off until one author switches it on in the story's settings (nothing in the app suggests it). The first time opens it for both; after that each author shows or hides it for themselves only (`notebooks.hidden`).

- **Database**: `supabase/notebook.sql` (tables, access rules, private image storage). Until it is run, the app hides the whole feature. The local sample mode (no Supabase) hides it too.
- **Text**: a page is a list of blocks and runs, each run signed with its author's id (`notebookDoc.js`), never HTML. `notebookEditor.js` turns it into editable text and back.
- **Two people writing at once**: a page has a revision number; a save only goes through if nobody saved in between, otherwise the two texts are merged word by word (`merge`) and saved again. While the notebook is open, changes are fetched every 4 s. Words not saved yet are also kept on the device.
- **What is new**: `notebook_seen` keeps what each author last saw of each page. The other author's words added since then glow until the page is left; a dot shows on the tab and on the notebook button.
- **Deleting**: a deleted page can be recovered for 30 days ("Supprimées récemment"). Earlier versions of each page are kept 30 days in `notebook_versions` (not shown in the app). The hourly job (`sweepNotebooks` in `lib/server.ts`) erases what is older and the images that are on no page.
- **Images** (`notebookImages.js`): click one, then drag it anywhere on the page or pull a corner. The text goes around it, on its wider side (CSS can't put text on both sides). An image is attached to the paragraph beside it and moves with it.
- **Limits**: 60 pages and 20 images per story; images are reduced to 1000 px before being sent.

## Structure

- `app/layout.tsx`: fonts, icons, `noindex` outside production.
- `app/page.tsx`: renders the app.
- `app/ds.css`: base design-system styles of the mockup. `app/app.css`: the mockup's own styles (tokens, animations, mobile rules).
- `app/manifest.ts` + `public/icons/`: install manifest, logo and icons.
- `components/app/logic.js`: the app's state, screens and logic, plus **all FR / EN copy** (the `STR` object at the top).
- `components/app/template.jsx`: the app's markup. Every value it shows comes from `renderVals()` in `logic.js`.
- `components/app/Notes.jsx`: the notes between the two authors (button, reading screen, note slipped in when committing a turn).
- `components/app/Notebook.jsx`, `notebookEditor.js`, `notebookImages.js`, `notebookDoc.js`: the shared notebook (screens, writing area and saving, moving and resizing images, comparing and merging texts).
- `components/app/caret.js`: keeps the line being written above the phone's keyboard (notebook, edited passage).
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
