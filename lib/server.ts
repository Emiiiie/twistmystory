// Server-only helpers for e-mails: Supabase with the secret key, and Resend.
// Needs SUPABASE_SECRET_KEY, RESEND_API_KEY and CRON_SECRET in Vercel (never in the code).
import "server-only";
import { createHmac } from "node:crypto";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { excerpt, welcomeMail, acceptedMail, asleepMail, wokenMail, inviteMail, turnMail, reminderMail, lateMail, chooseMail, grantedMail, claimedMail, endedMail, type Lang, type Mail } from "./emails";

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

export const siteUrl = (req: Request) => {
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
  if (!r.ok) { const t = (await r.text()).slice(0, 200); console.error("Resend refused the e-mail", r.status, t); note(`resend: ${r.status} ${t}`); }
  else note("resend: sent");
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
const realTitle = (row: StoryRow): string => {
  const d = row.data || {}, t = String(d.title || "").trim(), m = t.match(/^(?:avec|with)\s+(.+)$/i);
  if (!m) return t;
  const names = [d.owner && d.owner.name, d.partner && d.partner.name].filter(Boolean).map((n: string) => String(n).trim().toLowerCase());
  return names.includes(m[1].trim().toLowerCase()) ? "" : t;
};

const titleFor = (row: StoryRow, other: string, lang: Lang) =>
  realTitle(row) || (lang === "fr" ? "Avec " : "With ") + other;

const manageFor = (base: string, uid: string) => ({ url: `${base}/?account=1`, stopUrl: `${base}/api/unsubscribe?u=${uid}&t=${sign(uid)}` });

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
      quote: chapters[0] ? excerpt(chapters[0].text) : undefined, url: `${base}/j/${row.id}`,
    })));
  }

  if (!row.coauthor_id || d.partner?.invited) return;

  // The co-author just accepted (they haven't written anything yet): tell the person who invited them, once.
  if (callerId === row.coauthor_id && !d.partner?.declined && d.status === "active" && !chapters.some((c: any) => c && c.author === "partner")) {
    const [to, from] = await Promise.all([person(row.owner_id), person(row.coauthor_id)]);
    if (to && from) await once(row.id, "accepted", row.coauthor_id, () => send(to.email, acceptedMail({
      lang: to.lang, from: from.first, story: realTitle(row), ownerTurn: d.turn === "me", deadline: d.deadline, url: `${base}/j/${row.id}`, manage: manageFor(base, to.id),
    })));
  }

  // After the deadline, the other author took the pen or gave more time (in the last 30 minutes): tell the late author, once.
  if (d.status === "active" && d.penTakenAt && now - d.penTakenAt < 30 * 60 * 1000) {
    const [to, from] = await Promise.all([person(otherId(row, callerId)), person(callerId)]);
    if (to && from) await once(row.id, "claimed", String(d.penTakenAt), () => send(to.email, claimedMail({
      lang: to.lang, from: from.first, story: realTitle(row), url: `${base}/j/${row.id}`, manage: manageFor(base, to.id),
    })));
  }
  if (d.status === "active" && d.timeGivenAt && now - d.timeGivenAt < 30 * 60 * 1000) {
    const [to, from] = await Promise.all([person(otherId(row, callerId)), person(callerId)]);
    if (to && from) await once(row.id, "granted", String(d.timeGivenAt), () => send(to.email, grantedMail({
      lang: to.lang, from: from.first, story: realTitle(row), deadline: d.deadline, url: `${base}/j/${row.id}`, manage: manageFor(base, to.id),
    })));
  }

  // Someone woke the story up (in the last 30 minutes): tell the other author, once.
  if (d.wokeAt && d.status === "active" && now - d.wokeAt < 30 * 60 * 1000) {
    const [to, from] = await Promise.all([person(otherId(row, callerId)), person(callerId)]);
    if (to && from) await once(row.id, "woken", String(d.wokeAt), () => send(to.email, wokenMail({
      lang: to.lang, from: from.first, story: realTitle(row), url: `${base}/j/${row.id}`, manage: manageFor(base, to.id),
    })));
  }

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
      deadline: d.deadline, url: `${base}/j/${row.id}`, manage: manageFor(base, to.id),
    })));
  }
}

// Every hour: reminder before the deadline (2 days, or 1 day for 3-day turns, none after extra time); when it passes, "time's up" to the late author and "your call" to the other; then "asleep".
export async function sendReminders(base: string) {
  const { data: rows, error } = await db().from("stories").select("id,owner_id,coauthor_id,data").not("coauthor_id", "is", null);
  if (error || !rows) return { checked: 0 };
  const now = Date.now();
  let sent = 0;
  for (const row of rows as StoryRow[]) {
    const d = row.data || {};
    if (await notifyAsleep(row, now, base)) continue;
    if (d.status !== "active" || d.leftBy || (d.partner && (d.partner.invited || d.partner.declined)) || !d.deadline) continue;
    const toId = holderId(row);
    if (!toId) continue;
    const url = `${base}/j/${row.id}`, story = realTitle(row);

    // Reminder to the author who holds the pen (unless they turned reminders off): 2 days before the deadline,
    // 1 day before for 3-day turns. None after extra time was given: that e-mail already says the new deadline.
    const days = (Number(d.period) || 7) <= 3 ? 1 : 2;
    const period = (Number(d.period) || 7) * DAY;
    const extended = !!d.timeGivenAt && d.deadline - d.timeGivenAt <= Math.max(DAY, Math.floor(period / 2 / DAY) * DAY) + 60 * 1000;
    if (now >= d.deadline - days * DAY && now < d.deadline) {
      if (extended) continue;
      const to = await person(toId);
      if (!to || to.noReminders) continue;
      const from = await person(otherId(row, toId));
      await once(row.id, "reminder", String(d.deadline), async () => {
        const ok = await send(to.email, reminderMail({ lang: to.lang, from: (from && from.first) || "", story, deadline: d.deadline, days, url, manage: manageFor(base, to.id) }));
        if (ok) sent++;
        return ok;
      });
      continue;
    }

    // Deadline passed (before the story falls asleep): the late author is told, the other one chooses.
    if (now >= d.deadline && now < d.deadline + (Number(d.period) || 7) * DAY) {
      const [late, other] = await Promise.all([person(toId), person(otherId(row, toId))]);
      if (!late || !other) continue;
      await once(row.id, "late", String(d.deadline), async () => {
        const ok = await send(late.email, lateMail({ lang: late.lang, from: other.first, story, url, manage: manageFor(base, late.id) }));
        if (ok) sent++;
        return ok;
      });
      await once(row.id, "choose", String(d.deadline), async () => {
        const ok = await send(other.email, chooseMail({ lang: other.lang, from: late.first, story, url, manage: manageFor(base, other.id) }));
        if (ok) sent++;
        return ok;
      });
    }
  }
  return { checked: rows.length, sent };
}

// Nobody wrote in time (deadline + one more turn, as on the site), or the story was put to sleep:
// tells both authors once that the first one to wake it takes the pen. Returns true if the story is asleep.
async function notifyAsleep(row: StoryRow, now: number, base: string): Promise<boolean> {
  const d = row.data || {};
  if (!d.deadline || d.leftBy || (d.partner && (d.partner.invited || d.partner.declined))) return false;
  const timedOut = d.status === "active" && now >= d.deadline + (Number(d.period) || 7) * DAY;
  if (!timedOut && d.status !== "asleep") return false;
  const [a, b] = await Promise.all([person(row.owner_id), person(row.coauthor_id)]);
  for (const [to, other] of [[a, b], [b, a]] as const) {
    if (!to) continue;
    await once(row.id, "asleep", `${d.deadline}:${to.id}`, () => send(to.email, asleepMail({
      lang: to.lang, other: (other && other.first) || "", story: realTitle(row), url: `${base}/j/${row.id}`, manage: manageFor(base, to.id),
    })));
  }
  return true;
}

// Right after sign-up: the welcome e-mail, once per account (logged under "user:<id>" in the e-mail log).
export async function sendWelcome(uid: string, base: string): Promise<string[]> {
  trail = [];
  const to = await person(uid);
  if (!to) { note("welcome: person missing"); return trail; }
  await once("user:" + uid, "welcome", uid, () => send(to.email, welcomeMail({ lang: to.lang, url: `${base}/`, manage: manageFor(base, uid) })));
  return trail;
}
