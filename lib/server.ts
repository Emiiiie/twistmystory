// Server-only helpers for e-mails: Supabase with the secret key, and Resend.
// Needs SUPABASE_SECRET_KEY, RESEND_API_KEY and CRON_SECRET in Vercel (never in the code).
import "server-only";
import { createHmac } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { dueFor, isPaused, penClaim } from "./schedule";
import { excerpt, inactiveMail, titleMail, welcomeMail, acceptedMail, inviteMail, turnMail, reminderMail, lateMail, pausedMail, resumedMail, chooseMail, claimedMail, claimMail, wonMail, nudgeMail, endedMail, type Lang, type Mail } from "./emails";

const FROM = "Twist My Story <hello@twistmystory.com>";
const DAY = 864e5, HOUR = 36e5;

let admin: SupabaseClient | null = null;
export function db(): SupabaseClient {
  if (!admin) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
    if (!url || !key) throw new Error("Supabase secret key missing");
    admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return admin;
}

export const siteUrl = (req: { headers: Headers }) => {
  const h = req.headers;
  const host = h.get("x-forwarded-host") || h.get("host") || "beta.twistmystory.com";
  const proto = h.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
};

// What happened during this request (returned to the caller, without addresses), to check e-mails are sent.
let trail: string[] = [];
const note = (m: string) => { trail.push(m); };

async function send(to: string, mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  if (!key) { note("resend: key missing"); return false; }
  const r = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: FROM, to: [to], subject: mail.subject, html: mail.html }),
  });
  if (!r.ok) { const t = (await r.text()).slice(0, 200); console.error("Resend refused the e-mail", r.status, t); note(`resend: ${r.status} (to @${to.split("@")[1] || "?"}) ${t}`); }
  else note(`resend: sent to @${to.split("@")[1] || "?"}`);
  return r.ok;
}

// Unsubscribe links are signed so nobody can unsubscribe someone else.
export const sign = (uid: string) => createHmac("sha256", process.env.CRON_SECRET || "dev").update("unsub:" + uid).digest("hex").slice(0, 32);

type Person = { id: string; email: string; first: string; lang: Lang; noReminders: boolean };

async function person(id: string | null): Promise<Person | null> {
  if (!id) return null;
  const [{ data: u }, { data: p }] = await Promise.all([
    db().auth.admin.getUserById(id),
    db().from("profiles").select("first_name,lang,no_reminders").eq("id", id).maybeSingle(),
  ]);
  if (!u || !u.user || !u.user.email) return null;
  return {
    id, email: u.user.email,
    first: (p && p.first_name) || (u.user.user_metadata && u.user.user_metadata.first_name) || "",
    lang: p && p.lang === "en" ? "en" : "fr",
    noReminders: !!(p && p.no_reminders),
  };
}

// Sends each e-mail once: the (story, kind, key) row is written first, removed if sending fails.
async function once(storyId: string, kind: string, key: string, go: () => Promise<boolean>) {
  const { data, error } = await db().from("notifications").insert({ story_id: storyId, kind, key }).select("story_id");
  if (error || !data || !data.length) { note(`${kind}: ${error && error.code !== "23505" ? "log error " + error.message : "already sent"}`); return; }
  note(`${kind}: sending`);
  const ok = await go().catch(() => false);
  if (!ok) await db().from("notifications").delete().match({ story_id: storyId, kind, key });
}

export type StoryRow = { id: string; owner_id: string | null; coauthor_id: string | null; data: any };

// The story's own title, or "" when it has none. Old stories saved the automatic "Avec Mimi" / "With Mimi"
// as a real title: that counts as no title (same rule as isAutoTitle in components/app/backend.js).
export const realTitle = (row: StoryRow): string => {
  const d = row.data || {}, t = String(d.title || "").trim(), m = t.match(/^(?:avec|with)\s+(.+)$/i);
  if (!m) return t;
  const names = [d.owner && d.owner.name, d.partner && d.partner.name].filter(Boolean).map((n: string) => String(n).trim().toLowerCase());
  return names.includes(m[1].trim().toLowerCase()) ? "" : t;
};

const titleFor = (row: StoryRow, other: string, lang: Lang) =>
  realTitle(row) || (lang === "fr" ? "Avec " : "With ") + other;

const manageFor = (base: string, uid: string) => ({ url: `${base}/?account=notifications`, stopUrl: `${base}/api/unsubscribe?u=${uid}&t=${sign(uid)}` });

// Who holds the pen: "me" = owner, "partner" = co-author.
const holderId = (row: StoryRow) => (row.data.turn === "me" ? row.owner_id : row.coauthor_id);
const otherId = (row: StoryRow, id: string | null) => (id === row.owner_id ? row.coauthor_id : row.owner_id);

// After a save: invitation of a past co-author, invitation accepted, "your turn", "story finished".
export async function notifyStory(row: StoryRow, callerId: string, base: string): Promise<string[]> {
  trail = [];
  await notifyInner(row, callerId, base);
  return trail;
}

async function notifyInner(row: StoryRow, callerId: string, base: string) {
  const d = row.data || {};
  const chapters: any[] = Array.isArray(d.chapters) ? d.chapters : [];
  const now = Date.now();

  if (d.partner && d.partner.invited && row.coauthor_id && callerId === row.owner_id) {
    const [to, from] = await Promise.all([person(row.coauthor_id), person(row.owner_id)]);
    if (to && from) await once(row.id, "invite", row.coauthor_id, () => send(to.email, inviteMail({
      lang: to.lang, from: from.first, story: titleFor(row, from.first, to.lang),
      quote: chapters[0] ? excerpt(chapters[0].text) : undefined, url: `${base}/j/${row.id}?m=1`,
    })));
  }

  if (!row.coauthor_id || d.partner?.invited) return;

  // The co-author just accepted (they haven't written anything yet): tell the person who invited them, once.
  if (callerId === row.coauthor_id && !d.partner?.declined && d.status === "active" && !chapters.some((c: any) => c && c.author === "partner")) {
    const [to, from] = await Promise.all([person(row.owner_id), person(row.coauthor_id)]);
    if (to && from) await once(row.id, "accepted", row.coauthor_id, () => send(to.email, acceptedMail({
      lang: to.lang, from: from.first, story: realTitle(row), ownerTurn: d.turn === "me", deadline: d.deadline, url: `${base}/j/${row.id}?m=1`, manage: manageFor(base, to.id),
    })));
  }

  // After the deadline, the other author took the pen (in the last 30 minutes): tell the late author, once.
  if (d.status === "active" && d.penTakenAt && now - d.penTakenAt < 30 * 60 * 1000) {
    const [to, from] = await Promise.all([person(otherId(row, callerId)), person(callerId)]);
    if (to && from) await once(row.id, "claimed", String(d.penTakenAt), () => send(to.email, claimedMail({
      lang: to.lang, from: from.first, story: realTitle(row), url: `${base}/j/${row.id}?m=1`, manage: manageFor(base, to.id),
    })));
  }
  // The other author asked for the pen (the 48 hours start now), or has just received it.
  await penMails(row, base);

  // The author who holds the pen paused the story (in the last 30 minutes): tell the other one, once.
  if (isPaused(d, now) && now - d.pause.at < 30 * 60 * 1000 && callerId === holderId(row)) {
    const [to, from] = await Promise.all([person(otherId(row, callerId)), person(callerId)]);
    if (to && from) await once(row.id, "paused", String(d.pause.at), () => send(to.email, pausedMail({
      lang: to.lang, from: from.first, story: realTitle(row), until: d.pause.until, url: `${base}/j/${row.id}?m=1`, manage: manageFor(base, to.id),
    })));
  }

  // Ended with a title proposal: the other author is asked to accept it or propose another one.
  // "Story complete!" only goes out once the title is settled.
  if (d.status === "ended" && d.titleProposal && d.titleProposal.title) {
    const p = d.titleProposal, fromId = p.by === "partner" ? row.coauthor_id : row.owner_id;
    if (fromId !== callerId) { note("title: waiting for the other author"); return; }
    const [to, from] = await Promise.all([person(otherId(row, fromId)), person(fromId)]);
    if (!to || !from) note(`title: person missing (${!to ? "recipient" : "sender"})`);
    if (to && from) await once(row.id, "title", String(p.at || p.title), () => send(to.email, titleMail({
      lang: to.lang, from: from.first, title: String(p.title), counter: !!p.counter, current: realTitle(row), url: `${base}/j/${row.id}?m=1`, manage: manageFor(base, to.id),
    })));
    return;
  }

  // Story finished (title settled): "Story complete!" to the other author, once.
  if (d.status === "ended") {
    const to = await person(otherId(row, callerId)), from = await person(callerId);
    if (to && from) await once(row.id, "ended", to.id, () => send(to.email, endedMail({
      lang: to.lang, other: from.first, story: realTitle(row), url: `${base}/r/${row.id}`, manage: manageFor(base, to.id),
    })));
    return;
  }

  const last = chapters[chapters.length - 1];
  note(`turn check: status=${d.status} last=${last ? last.author : "-"} turn=${d.turn} age=${last ? Math.round((now - (last.at || 0)) / 1000) + "s" : "-"}`);
  if (d.status === "active" && last && last.author !== d.turn && now - (last.at || 0) < 30 * 60 * 1000) {
    const toId = holderId(row);
    if (!toId || toId === callerId) return;
    const [to, from] = await Promise.all([person(toId), person(callerId)]);
    if (!to || !from) note(`turn: person missing (${!to ? "recipient" : "sender"})`);
    if (to && from) await once(row.id, "turn", String(chapters.length), () => send(to.email, turnMail({
      lang: to.lang, from: from.first, story: titleFor(row, from.first, to.lang), quote: excerpt(last.text),
      deadline: d.deadline, url: `${base}/j/${row.id}?m=1`, manage: manageFor(base, to.id),
    })));
  }
}

// The 48 hours given to a late author who has a draft: two e-mails to them (when it starts, 6 hours before the end),
// then one to the other author when the pen is theirs. Called after a save and every hour; each goes out once.
async function penMails(row: StoryRow, base: string, count = (ok: boolean) => ok): Promise<boolean> {
  const d = row.data || {}, due = dueFor(d, Date.now());
  if (!due || (due.kind !== "claim" && due.kind !== "won")) return false;
  const toId = holderId(row);
  const [to, other] = await Promise.all([person(toId), person(otherId(row, toId))]);
  if (!to || !other) return true;
  const url = `${base}/j/${row.id}?m=1`, story = realTitle(row), manage = manageFor(base, to.id), end = endAsked(d);
  if (due.kind === "won") {
    await once(row.id, "penwon", due.key, async () => count(await send(to.email, wonMail({ lang: to.lang, from: other.first, story, open: !!d.lateOk, url, manage }))));
    return true;
  }
  const until = penClaim(d)!.until;
  await once(row.id, due.last ? "penlast" : "penclaim", due.key, async () => count(await send(to.email, claimMail({ lang: to.lang, from: other.first, story, until, last: due.last, end, url, manage }))));
  return true;
}

// The passage on hold proposes the end of the story: the holder has to answer it.
const endAsked = (d: any): boolean => !!d.endProposal && d.endProposal !== d.turn;

// Does this person have something written in their draft? Yes or no only (see supabase/pen.sql). null: unknown.
async function hasDraft(storyId: string, uid: string): Promise<boolean | null> {
  const { data, error } = await db().rpc("has_draft", { p_story: storyId, p_user: uid });
  if (error) { console.error("has_draft", error.message); return null; }
  return !!data;
}

// Every hour: reminder before the deadline (2 days, or 1 day for 3-day turns); when it passes, one e-mail to each author;
// if nobody moves, one more to both a week later and a last one a month later. Also ends the 48 hours of a late author.
export async function sendReminders(base: string) {
  const { data: rows, error } = await db().from("stories").select("id,owner_id,coauthor_id,data").not("coauthor_id", "is", null);
  if (error || !rows) return { checked: 0 };
  let sent = 0;
  const count = (ok: boolean) => { if (ok) sent++; return ok; };
  for (let row of rows as StoryRow[]) {
    if (dueFor(row.data, Date.now())?.kind === "settle") {
      const { error: e } = await db().rpc("settle_pen", { p_id: row.id });
      if (e) { console.error("settle_pen", e.message); continue; }
      const { data: fresh } = await db().from("stories").select("id,owner_id,coauthor_id,data").eq("id", row.id).maybeSingle();
      if (!fresh) continue;
      row = fresh as StoryRow;
    }
    const d = row.data || {}, due = dueFor(d, Date.now());
    if (!due || due.kind === "settle" || (await penMails(row, base, count))) continue;
    const toId = holderId(row);
    if (!toId) continue;
    const url = `${base}/j/${row.id}?m=1`, story = realTitle(row), end = endAsked(d);
    const [holder, other] = await Promise.all([person(toId), person(otherId(row, toId))]);
    if (!holder || !other) continue;
    if (due.kind === "reminder") {
      if (holder.noReminders) continue;
      await once(row.id, "reminder", due.key, async () => count(await send(holder.email, reminderMail({
        lang: holder.lang, from: other.first, story, deadline: d.deadline, days: due.days, end, url, manage: manageFor(base, holder.id),
      }))));
      continue;
    }
    // The pause is over: always sent, like "your turn".
    if (due.kind === "resumed") {
      await once(row.id, "resumed", due.key, async () => count(await send(holder.email, resumedMail({
        lang: holder.lang, story, deadline: d.deadline, url, manage: manageFor(base, holder.id),
      }))));
      continue;
    }
    if (due.kind === "nudge") {
      for (const [to, from, late] of [[holder, other, true], [other, holder, false]] as const) {
        if (to.noReminders) continue;
        await once(row.id, due.last ? "nudge2" : "nudge1", `${due.key}:${to.id}`, async () => count(await send(to.email, nudgeMail({
          lang: to.lang, from: from.first, story, late, last: due.last, end, url, manage: manageFor(base, to.id),
        }))));
      }
      continue;
    }
    if (due.kind !== "late") continue;
    // Deadline passed: the late author can still commit, the other one may take the pen back.
    await once(row.id, "late", due.key, async () => count(await send(holder.email, lateMail({ lang: holder.lang, from: other.first, story, end, url, manage: manageFor(base, holder.id) }))));
    await once(row.id, "choose", due.key, async () => count(await send(other.email, chooseMail({ lang: other.lang, from: holder.first, story, draft: !!(await hasDraft(row.id, holder.id)), end, url, manage: manageFor(base, other.id) }))));
  }
  return { checked: rows.length, sent };
}

// Right after sign-up: the welcome e-mail, once per account (logged under "user:<id>" in the e-mail log).
export async function sendWelcome(uid: string, base: string): Promise<string[]> {
  trail = [];
  const to = await person(uid);
  if (!to) { note("welcome: person missing"); return trail; }
  await once("user:" + uid, "welcome", uid, () => send(to.email, welcomeMail({ lang: to.lang, url: `${base}/`, manage: manageFor(base, uid) })));
  return trail;
}

// ───────── Account deletion (My account → Delete my account) ─────────
// Committed passages stay in the co-authors' stories, signed "Ancien auteur" / "Former author".
// A story under way is treated as if the person had left it. Stories nobody else joined are deleted.

const flipWord = (v: any) => (v === "me" ? "partner" : v === "partner" ? "me" : v);
// Same as swap() in components/app/backend.js: "me" ⇄ "partner" in keys and values.
function swap(x: any): any {
  if (Array.isArray(x)) return x.map(swap);
  if (x && typeof x === "object") {
    const o: any = {};
    for (const k of Object.keys(x)) o[flipWord(k)] = swap(x[k]);
    return o;
  }
  return typeof x === "string" ? flipWord(x) : x;
}

const formerName = (lang: Lang) => (lang === "en" ? "Former author" : "Ancien auteur");

export async function deleteAccount(uid: string): Promise<{ ok: boolean; stories: number; removed: number }> {
  const { data: rows, error } = await db().from("stories").select("id,owner_id,coauthor_id,version,data").or(`owner_id.eq.${uid},coauthor_id.eq.${uid}`);
  if (error) throw new Error("stories: " + error.message);
  let kept = 0, removed = 0;
  for (const row of (rows || []) as (StoryRow & { version: number })[]) {
    const d = row.data || {};
    const isOwner = row.owner_id === uid;
    const otherUid = isOwner ? row.coauthor_id : row.owner_id;
    const joined = !!otherUid && !(d.partner && d.partner.invited);
    const done = d.status === "ended";

    // Nobody else in it (no co-author, or the invitation was never accepted).
    if (isOwner && !joined) {
      await db().from("notifications").delete().eq("story_id", row.id);
      const { error: e } = await db().from("stories").delete().eq("id", row.id);
      if (e) throw new Error("delete story: " + e.message);
      removed++;
      continue;
    }
    const other = otherUid ? await person(otherUid) : null;
    const label = formerName(other ? other.lang : "fr");
    let data: any, owner_id: string | null, coauthor_id: string | null;

    if (!isOwner && d.partner && d.partner.invited) {
      // Invited but never accepted: like declining the invitation.
      const { invited, uid: _u, ...p } = d.partner;
      data = { ...d, partner: { ...p, name: label, declined: true } };
      owner_id = row.owner_id; coauthor_id = null;
    } else if (!isOwner) {
      // The co-author leaves: the owner keeps the story and can invite someone else.
      const { uid: _u, ...p } = d.partner || {};
      data = { ...d, partner: { ...p, name: label }, ...(done ? {} : { leftBy: "partner", leftAt: Date.now() }) };
      owner_id = row.owner_id; coauthor_id = null;
    } else {
      // The owner leaves: the co-author becomes the owner (the story is stored as seen by its owner).
      const { partner, owner, acceptedNew, joinedNew, matchedNew, ...rest } = d;
      data = swap(rest);
      data.owner = { name: (partner && partner.name) || "", g: (partner && partner.g) || "f" };
      data.partner = { name: label, g: (owner && owner.g) || "f" };
      data.acceptedNew = false; data.joinedNew = false;
      if (!done) { data.leftBy = "partner"; data.leftAt = Date.now(); }
      owner_id = otherUid; coauthor_id = null;
    }
    const { error: e } = await db().from("stories").update({ data, owner_id, coauthor_id, version: (row.version || 0) + 1 }).eq("id", row.id);
    if (e) throw new Error("update story: " + e.message);
    kept++;
  }
  await db().from("notifications").delete().eq("story_id", "user:" + uid);
  // The images they added to notebooks stay there, like their text, without belonging to anyone (Supabase refuses to
  // delete an account that still owns files). Does nothing if supabase/notebook.sql hasn't been run.
  await db().rpc("release_notebook_images", { p_user: uid });
  // Removes the account itself; the profile and the drafts go with it (on delete cascade).
  const { error: e } = await db().auth.admin.deleteUser(uid);
  if (e) throw new Error("delete user: " + e.message);
  return { ok: true, stories: kept, removed };
}

// "Delete this story" (offered once the co-author declined or the invitation was cancelled): only its
// owner can delete it, and only while nobody else is writing in it. Removes it for good.
export async function deleteStory(uid: string, id: string): Promise<boolean> {
  const { data: row, error } = await db().from("stories").select("id,owner_id,coauthor_id,data").eq("id", id).maybeSingle();
  if (error) throw new Error("story: " + error.message);
  if (!row) return true; // Already gone.
  const d = (row as StoryRow).data || {}, p = d.partner || {};
  if (row.owner_id !== uid) return false;
  if (row.coauthor_id && !p.invited && !p.declined) return false;
  await db().from("notifications").delete().eq("story_id", id);
  const { error: e } = await db().from("stories").delete().eq("id", id);
  if (e) throw new Error("delete story: " + e.message);
  return true;
}

// ───────── Inactive accounts (called by the hourly job) ─────────
// 3 years without opening the app: a warning e-mail. 30 days later, still no visit: the account is deleted
// (same as "Delete my account"). Opening the app resets both (touchSeen in components/app/backend.js).
const INACTIVE_AFTER = 3 * 365 * DAY, NOTICE = 30 * DAY;

export async function sweepInactive(base: string): Promise<{ warned: number; deleted: number }> {
  const now = Date.now();
  let warned = 0, deleted = 0;
  const { data: toWarn } = await db().from("profiles").select("id").is("inactivity_warned_at", null)
    .lt("last_seen_at", new Date(now - INACTIVE_AFTER).toISOString()).limit(50);
  for (const { id } of toWarn || []) {
    const p = await person(id);
    if (!p) continue;
    const { error } = await db().from("profiles").update({ inactivity_warned_at: new Date(now).toISOString() }).eq("id", id).is("inactivity_warned_at", null);
    if (error) continue;
    if (await send(p.email, inactiveMail({ lang: p.lang, date: now + NOTICE, url: `${base}/` }))) warned++;
    else await db().from("profiles").update({ inactivity_warned_at: null }).eq("id", id);
  }
  const { data: toDelete } = await db().from("profiles").select("id,last_seen_at,inactivity_warned_at")
    .lt("inactivity_warned_at", new Date(now - NOTICE).toISOString()).limit(20);
  for (const r of toDelete || []) {
    if (new Date(r.last_seen_at).getTime() > new Date(r.inactivity_warned_at).getTime()) continue; // came back
    try { await deleteAccount(r.id); deleted++; } catch (e) { console.error("inactive deletion failed", e instanceof Error ? e.message : e); }
  }
  return { warned, deleted };
}

// Notebooks (see supabase/notebook.sql): deleted pages and earlier versions go after 30 days, then the images that are
// on no page any more. Called every hour with the reminders.
export async function sweepNotebooks(): Promise<number> {
  const { data, error } = await db().rpc("sweep_notebooks");
  if (error) { if (error.code !== "PGRST202") throw new Error("notebooks: " + error.message); return 0; } // PGRST202: notebook.sql not run yet
  const names = ((data || []) as string[]).filter(Boolean);
  for (let i = 0; i < names.length; i += 100) {
    const { error: e } = await db().storage.from("notebook").remove(names.slice(i, i + 100));
    if (e) throw new Error("notebook images: " + e.message);
  }
  return names.length;
}
