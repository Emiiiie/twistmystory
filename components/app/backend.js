// @ts-nocheck
// Everything that talks to Supabase: accounts, loading and saving stories, invitations, public pages.
//
// A story is stored once, as seen by its creator (the owner): "me" = owner, "partner" = co-author.
// The app always works with "me" = the person using it, so for the co-author the story is flipped
// on the way in (toView) and flipped back on the way out (toDoc).
import { createClient } from "@supabase/supabase-js";

const URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const sb = URL && KEY ? createClient(URL, KEY) : null;
export const backendOn = !!sb;

// ───────── Perspective ─────────

const flipWord = (v) => (v === "me" ? "partner" : v === "partner" ? "me" : v);

function swap(x) {
  if (Array.isArray(x)) return x.map(swap);
  if (x && typeof x === "object") {
    const o = {};
    for (const k of Object.keys(x)) o[flipWord(k)] = swap(x[k]);
    return o;
  }
  return typeof x === "string" ? flipWord(x) : x;
}

// Fields that only exist in the app, never stored.
const LOCAL = ["_public", "_invite", "inbound"];
const strip = (o) => { const c = { ...o }; LOCAL.forEach((k) => delete c[k]); return c; };

export function roleOf(row, uid) {
  return row.owner_id === uid ? "owner" : "coauthor";
}

// Old stories saved the automatic title ("Avec Mimi" / "With Mimi") as if it were a real title, so both
// authors saw the same name. Treat it as "no title": each author then sees "Avec <the other one>".
export function isAutoTitle(title, doc) {
  const t = String(title || "").trim(), m = t.match(/^(?:avec|with)\s+(.+)$/i);
  if (!m) return false;
  const names = [doc && doc.owner && doc.owner.name, doc && doc.partner && doc.partner.name].filter(Boolean).map((n) => String(n).trim().toLowerCase());
  return names.includes(m[1].trim().toLowerCase());
}

export function toView(row, uid) {
  const raw = row.data || {};
  // Stories used to fall asleep when nobody wrote; now they simply stay open.
  const doc0 = raw.status === "asleep" ? { ...raw, status: "active" } : raw;
  const doc = isAutoTitle(doc0.title, doc0) ? { ...doc0, title: "" } : doc0;
  if (roleOf(row, uid) === "owner") {
    const v = { ...doc, id: row.id, joinedNew: false };
    if (v.partner && row.coauthor_id) v.partner = { ...v.partner, uid: row.coauthor_id };
    return v;
  }
  const { partner, owner, acceptedNew, joinedNew, matchedNew, ...rest } = doc;
  const v = swap(rest);
  v.id = row.id;
  v.partner = { name: (owner && owner.name) || "?", g: (owner && owner.g) || "f", uid: row.owner_id };
  v.owner = owner;
  v.acceptedNew = false;
  v.joinedNew = !!joinedNew;
  if (partner && partner.invited) v.inbound = true;
  return v;
}

export function toDoc(view, base, role, me) {
  if (role === "owner") {
    const doc = strip(view);
    delete doc.id;
    doc.owner = { name: me.name, g: "f" };
    doc.joinedNew = base ? !!base.joinedNew : false;
    return doc;
  }
  const { partner, inbound, joinedNew, acceptedNew, matchedNew, owner, id, ...rest } = strip(view);
  const doc = swap(rest);
  doc.partner = { ...((base && base.partner) || {}) };
  if (!view.inbound) delete doc.partner.invited;
  doc.owner = base && base.owner;
  doc.acceptedNew = base ? !!base.acceptedNew : false;
  doc.joinedNew = !!joinedNew;
  return doc;
}

// ───────── Three-way merge (when both authors saved at the same time) ─────────

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const chKey = (c) => (c ? c.author + "@" + c.at : "");

function mergeChapters(base = [], mine = [], theirs = []) {
  const out = theirs.map((c) => ({ ...c }));
  const baseBy = new Map(base.map((c) => [chKey(c), c]));
  const outBy = new Map(out.map((c, i) => [chKey(c), i]));
  for (const c of mine) {
    const k = chKey(c), b = baseBy.get(k);
    if (!b) { if (!outBy.has(k)) out.push(c); continue; }
    if (!same(b, c) && outBy.has(k)) out[outBy.get(k)] = { ...out[outBy.get(k)], ...c };
  }
  return out.sort((a, b) => (a.at || 0) - (b.at || 0));
}

export function merge3(base, mine, theirs) {
  if (!base) return mine;
  const out = { ...theirs };
  for (const k of new Set([...Object.keys(mine), ...Object.keys(base)])) {
    if (same(mine[k], base[k])) continue;
    out[k] = k === "chapters" ? mergeChapters(base.chapters, mine.chapters, theirs.chapters) : mine[k];
  }
  return out;
}

// ───────── Accounts ─────────

export async function currentUser() {
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return (data && data.session && data.session.user) || null;
}

export async function loadProfile(user) {
  const { data } = await sb.from("profiles").select("first_name,last_name,no_reminders").eq("id", user.id).maybeSingle();
  const meta = user.user_metadata || {};
  return {
    first: (data && data.first_name) || meta.first_name || "",
    last: (data && data.last_name) || "",
    email: user.email || "",
    reminders: !(data && data.no_reminders),
  };
}

export async function signUp(first, email, password, lang) {
  const { data, error } = await sb.auth.signUp({
    email,
    password,
    options: { data: { first_name: first, lang }, emailRedirectTo: window.location.origin + "/" },
  });
  if (error) return { error: /registered|exists/i.test(error.message) ? "taken" : "other", message: error.message };
  // Supabase answers "ok" without a session when the address already has an account.
  if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) return { error: "taken" };
  return { user: data.user, session: data.session };
}

export async function signIn(email, password) {
  const { data, error } = await sb.auth.signInWithPassword({ email, password });
  return error ? { error } : { user: data.user };
}

export const signOut = () => sb && sb.auth.signOut();

export const sendReset = (email) =>
  sb.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/?reset=1" });

export async function checkPassword(email, password) {
  const { error } = await sb.auth.signInWithPassword({ email, password });
  return !error;
}

export const setPassword = (password) => sb.auth.updateUser({ password });
export const setEmail = (email) => sb.auth.updateUser({ email }, { emailRedirectTo: window.location.origin + "/" });

// The person opened the app: they are active (an account is deleted only after 3 years without any visit).
export async function touchSeen(uid) {
  await sb.from("profiles").update({ last_seen_at: new Date().toISOString(), inactivity_warned_at: null }).eq("id", uid);
}

export async function saveLang(uid, lang) {
  await sb.from("profiles").update({ lang }).eq("id", uid);
}

// Right after sign-up: asks the server to send the welcome e-mail.
export async function welcome() {
  try {
    const { data } = await sb.auth.getSession();
    const token = data && data.session && data.session.access_token;
    if (!token) return;
    await fetch("/api/welcome", { method: "POST", headers: { Authorization: "Bearer " + token } });
  } catch (e) {}
}

// Asks the server to send the e-mails this change calls for ("your turn", invitation, end…).
export async function notify(id) {
  try {
    const { data } = await sb.auth.getSession();
    const token = data && data.session && data.session.access_token;
    if (!token) return;
    await fetch("/api/notify", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify({ id }) });
  } catch (e) {}
}

// "Reminders before the deadline" switch (My account → Notifications). Same column as the e-mail "stop reminders" link.
export async function saveReminders(uid, on) {
  const { data, error } = await sb.from("profiles").update({ no_reminders: !on }).eq("id", uid).select("no_reminders");
  return !error && Array.isArray(data) && data.length === 1;
}

// Deletes one story for good on the server (see app/api/story/delete), and this person's draft of it. True when done.
export async function deleteStory(id) {
  const { data } = await sb.auth.getSession();
  const token = data && data.session && data.session.access_token;
  if (!token) return false;
  const r = await fetch("/api/story/delete", { method: "POST", headers: { Authorization: "Bearer " + token, "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
  if (!r.ok) return false;
  try { await sb.from("drafts").delete().eq("story_id", id); } catch (e) {}
  return true;
}

// Deletes the signed-in person's account on the server (see app/api/account/delete). True when done.
export async function deleteAccount() {
  const { data } = await sb.auth.getSession();
  const token = data && data.session && data.session.access_token;
  if (!token) return false;
  const r = await fetch("/api/account/delete", { method: "POST", headers: { Authorization: "Bearer " + token } });
  if (!r.ok) return false;
  try { await sb.auth.signOut({ scope: "local" }); } catch (e) {}
  return true;
}

export async function saveProfile(uid, first, last) {
  await sb.from("profiles").update({ first_name: first, last_name: last }).eq("id", uid);
  await sb.auth.updateUser({ data: { first_name: first } });
}

// ───────── Drafts: private to their writer (the co-author never sees them) ─────────

export async function loadDrafts() {
  const { data, error } = await sb.from("drafts").select("story_id, html, saved_at");
  return error ? null : data;
}

// An emptied draft is kept as an empty row, so other devices know it was cleared.
export async function saveDraft(uid, id, html, at) {
  const { error } = await sb.from("drafts").upsert({ user_id: uid, story_id: id, html: html || "", saved_at: at });
  return !error;
}

// ───────── Notes between the two authors (table "notes") ─────────

const NOTE_COLS = "id, story_id, author_id, body, created_at, read_at";

// The latest 1000, oldest first. Null when they can't be read (offline, or the table doesn't exist yet).
export async function loadNotes() {
  const { data, error } = await sb.from("notes").select(NOTE_COLS).order("created_at", { ascending: false }).limit(1000);
  return error || !data ? null : data.reverse();
}

export async function sendNote({ id, story_id, author_id, body }) {
  const { error } = await sb.from("notes").insert({ id, story_id, author_id, body });
  return !error || error.code === "23505"; // 23505: already saved by a first try whose answer got lost
}

// Changing or deleting one's own note: true if done, false if it has already been read, null if the server can't be reached.
export async function editNote(id, body) {
  const { data, error } = await sb.rpc("edit_note", { note_id: id, new_body: body });
  return error ? null : !!data;
}
export async function deleteNote(id) {
  const { data, error } = await sb.rpc("delete_note", { note_id: id });
  return error ? null : !!data;
}

export async function markNoteRead(id) {
  const { error } = await sb.from("notes").update({ read_at: new Date().toISOString() }).eq("id", id);
  return !error;
}

// ───────── Notebook shared by the two authors (supabase/notebook.sql) ─────────
// Results: true = done, false = refused, null = the server can't be reached.

// Every notebook of the person (or one story's), without the text of the pages. Null when it can't be read
// (offline, or supabase/notebook.sql not run yet: the notebook is then hidden).
export async function loadBooks(storyId) {
  const { data, error } = await sb.rpc("my_notebooks", storyId ? { p_story: storyId } : {});
  return error || !Array.isArray(data) ? null : data;
}
export async function setBook(storyId, on) {
  const { data, error } = await sb.rpc("set_notebook", { p_story: storyId, p_on: on });
  return error ? null : !!data;
}
export async function loadPage(id) {
  const { data, error } = await sb.from("notebook_pages").select("rev, doc, added").eq("id", id).maybeSingle();
  return error || !data ? null : data;
}
export async function loadSeen(uid, id) {
  const { data, error } = await sb.from("notebook_seen").select("rev, doc").eq("user_id", uid).eq("page_id", id).maybeSingle();
  return error ? null : data || { rev: 0, doc: null };
}
export async function saveSeen(uid, id, rev, doc) {
  const { error } = await sb.from("notebook_seen").upsert({ user_id: uid, page_id: id, rev, doc });
  return !error;
}
export async function addPage(row) {
  const { error } = await sb.from("notebook_pages").insert(row);
  return !error || error.code === "23505" ? true : error.code ? false : null; // 23505: a first try whose answer got lost
}
// Only goes through if nobody saved the page since `rev`.
export async function savePage(id, rev, doc, added) {
  const { data, error } = await sb.from("notebook_pages").update({ doc, rev: rev + 1, added }).eq("id", id).eq("rev", rev).select("rev");
  return error ? null : data.length === 1;
}
export async function changePage(id, fields) {
  const { data, error } = await sb.from("notebook_pages").update(fields).eq("id", id).select("id");
  return error ? null : data.length === 1;
}
export async function addImage(path, blob) {
  const { error } = await sb.storage.from("notebook").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
  if (!error) return true;
  return /row-level security|policy|unauthorized/i.test(error.message || "") ? false : null;
}
// Private images: links that work for one day.
export async function imageUrls(paths) {
  const { data, error } = await sb.storage.from("notebook").createSignedUrls(paths, 86400);
  return error || !data ? {} : Object.fromEntries(data.filter((x) => x.signedUrl).map((x) => [x.path, x.signedUrl]));
}

// ───────── Taking the pen back after a missed deadline (see supabase/pen.sql) ─────────

// Stories whose late author has started a draft (yes or no only, never the text). null: couldn't be asked.
export async function lateDrafts() {
  const { data, error } = await sb.rpc("late_drafts");
  return error || !Array.isArray(data) ? null : data.map((x) => (typeof x === "string" ? x : x.late_drafts));
}

// Stories where the other author is typing right now (supabase/writing.sql). null: couldn't be asked.
export async function writingNow() {
  const { data, error } = await sb.rpc("writing_now");
  return error || !Array.isArray(data) ? null : data.map((x) => (typeof x === "string" ? x : x.writing_now));
}

// { ok, waiting }: waiting = the late author has a draft and gets 48 hours first. null: not reached.
export async function takePen(id) {
  const { data, error } = await sb.rpc("take_pen", { p_id: id });
  return error ? null : data;
}

// The 48 hours are over: the pen changes hands (the server checks the time). True if it just did.
export async function settlePen(id) {
  const { data, error } = await sb.rpc("settle_pen", { p_id: id });
  return !error && data === true;
}

// ───────── Invitations and public pages ─────────

export async function getInvite(id) {
  const { data, error } = await sb.rpc("get_invite", { p_id: id });
  return error ? null : data;
}

export async function acceptInvite(id, name) {
  const { data, error } = await sb.rpc("accept_invite", { p_id: id, p_name: name });
  return error ? { ok: false } : data;
}

export async function getPublicStory(id) {
  const { data, error } = await sb.rpc("get_public_story", { p_id: id });
  return error ? null : data;
}

// ───────── Story sync ─────────
// Keeps the last saved copy of each story (to know what changed, and to merge when both
// authors saved at once), saves changed stories, and fetches the co-author's changes.

export class StorySync {
  constructor(uid, me) {
    this.uid = uid;
    this.me = me; // { name } of the signed-in person
    this.rows = new Map(); // id -> { owner_id, coauthor_id, version, data }
    this.timers = new Map();
    this.pending = new Map(); // id -> latest view waiting to be saved
    this.busy = new Map();
    this.onRemote = null; // (views[]) => void
    this.onRefused = null; // (id) => void: a passage came too late, the other author has the pen
  }

  known(id) { return this.rows.has(id); }

  // A story deleted on the server: forget it here, and drop any save still waiting for it.
  forget(id) {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id); this.pending.delete(id); this.rows.delete(id);
  }

  async loadAll() {
    const { data, error } = await sb.from("stories").select("id,owner_id,coauthor_id,version,data").order("created_at", { ascending: false });
    if (error) throw error;
    const views = [];
    for (const row of data) {
      this.rows.set(row.id, row);
      views.push(toView(row, this.uid));
    }
    return views;
  }

  // Remote changes from the co-author (or another device).
  async pull() {
    if (this.pending.size || this.busy.size) return;
    const { data, error } = await sb.from("stories").select("id,owner_id,coauthor_id,version,data");
    if (error || !data) return;
    const changed = [];
    for (const row of data) {
      const old = this.rows.get(row.id);
      if (old && old.version === row.version && old.coauthor_id === row.coauthor_id) continue;
      if (this.pending.has(row.id) || this.busy.has(row.id)) continue;
      this.rows.set(row.id, row);
      changed.push(toView(row, this.uid));
    }
    if (changed.length && this.onRemote) this.onRemote(changed);
  }

  // True while a change is waiting to be saved or being saved.
  get saving() { return this.pending.size > 0 || this.busy.size > 0; }

  schedule(view) {
    this.pending.set(view.id, view);
    clearTimeout(this.timers.get(view.id));
    this.timers.set(view.id, setTimeout(() => this.flush(view.id), 500));
  }

  async flush(id) {
    if (this.busy.get(id)) { this.timers.set(id, setTimeout(() => this.flush(id), 300)); return; }
    const view = this.pending.get(id);
    if (!view) return;
    this.pending.delete(id);
    this.busy.set(id, true);
    try { await this.save(view); } catch (e) { console.error("Story not saved", e && e.message); }
    finally { this.busy.delete(id); }
  }

  async save(view) {
    const row = this.rows.get(view.id);
    if (!row) {
      const data = toDoc(view, null, "owner", this.me);
      const coauthor = view.partner && view.partner.invited && view.partner.uid ? view.partner.uid : null;
      const ins = { id: view.id, owner_id: this.uid, coauthor_id: coauthor, data };
      const { data: out, error } = await sb.from("stories").insert(ins).select("id,owner_id,coauthor_id,version,data").single();
      if (error) throw error;
      this.rows.set(view.id, out);
      if (coauthor) notify(view.id);
      return;
    }
    const role = roleOf(row, this.uid);
    let base = row.data, doc = toDoc(view, base, role, this.me), version = row.version;
    for (let attempt = 0; attempt < 3; attempt++) {
      const { data: out, error } = await sb.from("stories").update({ data: doc, version: version + 1 })
        .eq("id", view.id).eq("version", version).select("id,owner_id,coauthor_id,version,data");
      if (error) throw error;
      if (out && out.length) {
        this.rows.set(view.id, out[0]);
        const before = row.data || {}, after = out[0].data || {};
        const invited = (x) => !!(x.partner && x.partner.invited);
        if ((after.chapters || []).length !== (before.chapters || []).length || after.status !== before.status || invited(after) !== invited(before) || after.penTakenAt !== before.penTakenAt || (after.pause && after.pause.at) !== (before.pause && before.pause.at) || same(after.titleProposal || null, before.titleProposal || null) === false) notify(view.id);
        return;
      }
      // Someone else saved in between: merge both changes, then try again.
      const { data: fresh } = await sb.from("stories").select("id,owner_id,coauthor_id,version,data").eq("id", view.id).single();
      if (!fresh) return;
      // A passage committed just after the other author took the pen and started writing: not added, the app gives the text back.
      const k = role === "owner" ? "me" : "partner", old = new Set((base.chapters || []).map(chKey));
      if ((doc.chapters || []).some((c) => c.author === k && !old.has(chKey(c))) && fresh.data.turn !== k && fresh.data.lateOk !== k) {
        this.rows.set(view.id, fresh);
        if (this.onRemote) this.onRemote([toView(fresh, this.uid)]);
        if (this.onRefused) this.onRefused(view.id);
        return;
      }
      doc = merge3(base, doc, fresh.data);
      base = fresh.data;
      version = fresh.version;
      this.rows.set(view.id, { ...fresh });
      if (this.onRemote) this.onRemote([toView({ ...fresh, data: doc }, this.uid)]);
    }
  }
}

export const declineInvite = (id) => sb.rpc("decline_invite", { p_id: id });
