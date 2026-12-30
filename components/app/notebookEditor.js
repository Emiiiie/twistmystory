// @ts-nocheck
// The writing area of a notebook page: turns a page (see notebookDoc.js) into editable text and back,
// keeps each author's words in their own ink, and saves / merges with the server.
import * as api from "./backend";
import { EMPTY, adds, build, clean, flat, follow, merge, news, same } from "./notebookDoc";
import { Pictures } from "./notebookImages";

const SIZES = [[2, 16], [0, 20], [5, 26], [6, 32]];
const sizeOf = (px) => SIZES.reduce((a, b) => (Math.abs(b[1] - px) < Math.abs(a[1] - px) ? b : a))[0];

export const hex = (v) => {
  const s = String(v || "").trim();
  if (/^#[0-9a-f]{6}$/i.test(s)) return s.toLowerCase();
  const m = s.startsWith("rgb") && s.match(/[\d.]+/g);
  return m && m.length >= 3 ? "#" + m.slice(0, 3).map((x) => Math.round(+x).toString(16).padStart(2, "0")).join("") : "";
};
// The story's colours are written in oklch: the browser gives their plain #rrggbb value.
const hexes = {};
export function toHex(css) {
  if (hexes[css]) return hexes[css];
  const c = document.createElement("canvas");
  c.width = c.height = 1;
  const x = c.getContext("2d");
  x.fillStyle = css;
  x.fillRect(0, 0, 1, 1);
  const d = x.getImageData(0, 0, 1, 1).data;
  return (hexes[css] = "#" + [d[0], d[1], d[2]].map((n) => n.toString(16).padStart(2, "0")).join(""));
}

// ───────── Web addresses ─────────
const URLS = "(?:https?:\\/\\/|www\\.)[^\\s<>\"]+|[a-z0-9-]+(?:\\.[a-z0-9-]+)*\\.(?:com|fr|org|net|be|ch|ca|eu|io|app)(?:\\/[^\\s<>\"]*)?(?![a-z0-9@])";
const trimUrl = (u) => u.replace(/[.,;:!?)»\]]+$/, "");
const href = (u) => (/^https?:\/\//i.test(u) ? u : "https://" + u);
export const safeHref = (h) => (/^https?:\/\//i.test(String(h || "")) ? String(h) : "");

const cmd = (n, v) => document.execCommand(n, false, v);

export class Editor {
  // o: { me, them, inkMe, inkThem, onInput(), onState({...}), imgAlt(mine), imgOff, onFile(file) }
  constructor(el, o) {
    this.el = el; this.o = o;
    this.range = null; this.busy = false; this.composing = false;
    this.undoL = []; this.redoL = []; this.before = null; this.stepT = 0; this.stepAt = 0;
    const on = (t, f, opt) => { el.addEventListener(t, f, opt); this.off.push(() => el.removeEventListener(t, f, opt)); };
    this.off = [];
    on("beforeinput", (e) => this.beforeInput(e));
    on("input", () => this.changed());
    on("compositionstart", () => { this.composing = true; });
    on("compositionend", () => { this.composing = false; if (this.late) { const f = this.late; this.late = null; setTimeout(f); } });
    on("paste", (e) => this.paste(e));
    on("drop", (e) => e.preventDefault());
    on("dragstart", (e) => e.preventDefault());
    on("click", (e) => {
      const a = e.target.closest("a");
      if (a) { e.preventDefault(); if (getSelection().isCollapsed && safeHref(a.getAttribute("href"))) window.open(a.href, "_blank", "noopener,noreferrer"); }
    });
    on("keydown", (e) => {
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && !e.altKey && (k === "z" || k === "y")) { e.preventDefault(); this.undo(k === "y" || e.shiftKey); }
    });
    const sel = () => { const s = getSelection(); if (!s.rangeCount || !el.contains(s.anchorNode)) return; this.range = s.getRangeAt(0).cloneRange(); this.state(); };
    document.addEventListener("selectionchange", sel);
    this.off.push(() => document.removeEventListener("selectionchange", sel));
    cmd("defaultParagraphSeparator", "p");
    this.pics = new Pictures(this, o.imgOff);
  }
  // Lines written small are closer together (app.css). An empty line follows the one above.
  fit() {
    let was = false;
    this.el.querySelectorAll("p,li").forEach((b) => {
      const w = document.createTreeWalker(b, 5), all = [];
      while (w.nextNode()) { const n = w.currentNode; if (n.nodeType === 3 ? n.data.trim() : n.tagName === "BR") { const f = n.parentElement.closest("font[size]"); all.push([n.nodeType === 3, f && b.contains(f) ? f.getAttribute("size") : ""]); } }
      const text = all.filter((x) => x[0]), l = text.length ? text : all;
      const small = l.some((x) => x[1] === "2") || (!text.length && was);
      if (small !== b.hasAttribute("data-small")) b.toggleAttribute("data-small", small);
      was = small;
    });
    this.pics.sync();
  }
  // Changes the page itself (images), as one step that can be undone.
  edit(f) {
    this.step();
    const d = this.read();
    f(d);
    const to = clean(d);
    this.show(to, this.o.fresh(to), true);
    this.step();
    this.o.onInput();
  }
  destroy() { this.pics.destroy(); clearTimeout(this.stepT); this.off.forEach((f) => f()); }

  // ───────── Page -> screen ─────────
  show(doc, fresh, keepCaret) {
    const caret = keepCaret && document.activeElement === this.el ? this.caret() : null;
    const from = caret && this.read(), imgs = new Map([...this.el.querySelectorAll("img[data-p]")].map((x) => [x.dataset.p, x]));
    const frag = document.createDocumentFragment();
    let ul = null, runs = [];
    const close = (k, c) => {
      const b = document.createElement(k === "li" ? "li" : "p");
      if (c) b.style.textAlign = "center";
      let used = 0;
      runs.forEach((x, q) => {
        if (x.img) { used += x.x + x.w; x.last = !runs.slice(q + 1).some((y) => y.img); x.rest = 100 - used; }
        b.append(this.node(x, imgs));
      });
      const last = runs[runs.length - 1];
      if (!last || last.img || (last.text && last.text.endsWith("\n"))) b.append(document.createElement("br"));
      if (k === "li") { if (!ul) { ul = document.createElement("ul"); frag.append(ul); } ul.append(b); } else { ul = null; frag.append(b); }
      runs = [];
    };
    flat(doc).forEach((t, q) => {
      if (t.end) { close(t.k, t.c); return; }
      const isNew = !!(fresh && fresh.has(q)), last = runs[runs.length - 1];
      if (t.img) runs.push({ img: t.img, w: t.w, x: t.x, a: t.a, isNew });
      else if (last && last.r === t.r && last.isNew === isNew) last.text += t.t;
      else runs.push({ r: t.r, a: t.a, text: t.t, isNew });
    });
    this.el.replaceChildren(frag);
    this.fit();
    this.range = null;
    if (caret) {
      const A = flat(from), to = (p) => this.fromFlat(doc, follow(from, doc, this.toFlat(A, p)));
      this.place(to(caret.a), to(caret.f));
    }
    if (this.before === null) this.before = doc;
  }
  node(x, imgs) {
    const mine = x.a === this.o.me;
    let el;
    if (x.img) {
      el = imgs.get(x.img) || document.createElement("img");
      imgs.delete(x.img);
      el.dataset.p = x.img; el.alt = this.o.imgAlt(mine); el.draggable = false;
      el.dataset.w = x.w; el.dataset.x = x.x;
      // Little room left beside it: the text goes on below.
      const rest = Math.max(0, x.rest);
      el.style.cssText = `width:${x.w}%;margin-left:${x.x}%;margin-right:${!x.last ? 0 : rest < 30 ? rest + "%" : "14px"}`;
      if (mine) el.dataset.me = ""; else delete el.dataset.me;
      if (!el.getAttribute("src")) this.image(el);
    } else {
      el = document.createElement("font");
      el.setAttribute("color", mine ? this.o.inkMe : this.o.inkThem);
      if (x.r.z) el.setAttribute("size", x.r.z);
      let inner = el;
      for (const k of ["b", "i", "u"]) if (x.r[k]) { const w = document.createElement(k); inner.append(w); inner = w; }
      x.text.split("\n").forEach((s, i) => { if (i) inner.append(document.createElement("br")); if (s) inner.append(s); });
      const h = safeHref(x.r.h);
      if (h) { const a = document.createElement("a"); a.setAttribute("href", h); a.append(el); el = a; }
    }
    if (!x.isNew) return el;
    const n = document.createElement("ins");
    n.append(el);
    return n;
  }
  // Asks for the links of the images shown at the same time in one go.
  image(el) {
    const have = Editor.urls.get(el.dataset.p);
    if (have && have.until > Date.now()) { el.src = have.url; return; }
    this.asked = this.asked || new Set();
    this.asked.add(el);
    clearTimeout(this.askT);
    this.askT = setTimeout(async () => {
      const list = [...this.asked];
      this.asked = null;
      const got = await api.imageUrls([...new Set(list.map((x) => x.dataset.p))]).catch(() => ({}));
      for (const x of list) { const url = got[x.dataset.p]; if (url) { Editor.urls.set(x.dataset.p, { url, until: Date.now() + 72e6 }); x.src = url; } }
    });
  }

  // ───────── Screen -> page ─────────
  // `points`: places to translate, as [node, offset]; the answers go in `this.found` as { b: block, ch: characters }.
  read(points = []) {
    const { me, them, inkMe, inkThem } = this.o, blocks = [], found = points.map(() => null);
    let cur = null;
    const len = () => (cur ? cur.n : 0), here = () => ({ b: blocks.length, ch: len() });
    const start = (k, c) => {
      if (cur && !cur.r.length) { if (k === "li") cur.k = k; if (c) cur.c = 1; return; }
      end();
      cur = { k, c: c ? 1 : 0, r: [], n: 0 };
    };
    const end = () => {
      if (!cur) return;
      const last = cur.r[cur.r.length - 1]; // The line break the browser keeps at the end of a block is not text.
      if (last && last.t && last.t.endsWith("\n")) { last.t = last.t.slice(0, -1); if (!last.t) cur.r.pop(); }
      blocks.push(cur.c ? { k: cur.k, c: 1, r: cur.r } : { k: cur.k, r: cur.r });
      cur = null;
    };
    const text = (t, x) => {
      if (!cur) start(x.k, x.c);
      const r = { t, a: x.a };
      for (const k of ["b", "i", "u", "z", "h"]) if (x[k]) r[k] = x[k];
      cur.r.push(r); cur.n += t.length;
    };
    const walk = (n, x) => {
      if (n.nodeType === 3) {
        const t = n.data.replace(/[\u200b\ufeff]/g, "");
        points.forEach(([p, o], q) => { if (p === n) { const h = here(); found[q] = { b: h.b, ch: h.ch + Math.min(o, t.length) }; } });
        if (t && (cur || t.trim())) text(t, x);
        return;
      }
      if (n.nodeType !== 1) return;
      const T = n.tagName, st = n.style, y = { ...x };
      if (T === "BR") { text("\n", x); return; }
      if (T === "IMG") {
        if (!n.dataset.p) return;
        if (!cur) start(x.k, x.c);
        cur.r.push({ img: n.dataset.p, w: +n.dataset.w, x: +n.dataset.x, a: n.dataset.me === undefined ? them : me }); cur.n++;
        return;
      }
      const color = hex(st.color) || hex(n.getAttribute("color"));
      if (color === inkMe) y.a = me; else if (color === inkThem) y.a = them;
      if (T === "B" || T === "STRONG") y.b = 1;
      if (T === "I" || T === "EM") y.i = 1;
      if (T === "U") y.u = 1;
      if (st.fontWeight) y.b = st.fontWeight === "bold" || +st.fontWeight >= 600 ? 1 : 0;
      if (st.fontStyle) y.i = st.fontStyle === "italic" ? 1 : 0;
      if (/underline/.test(st.textDecoration || st.textDecorationLine)) y.u = 1;
      if (T === "FONT" && n.getAttribute("size")) { const z = +n.getAttribute("size"); y.z = z === 3 || z === 4 ? 0 : z < 3 ? 2 : z > 5 ? 6 : 5; }
      else if (/px$/.test(st.fontSize)) y.z = sizeOf(parseFloat(st.fontSize));
      if (T === "A") y.h = safeHref(n.getAttribute("href"));
      const block = /^(P|DIV|LI|H[1-6]|BLOCKQUOTE|PRE|UL|OL)$/.test(T) && n !== this.el;
      if (block) {
        if (T === "LI") y.k = "li";
        if (st.textAlign || n.getAttribute("align")) y.c = (st.textAlign || n.getAttribute("align")) === "center" ? 1 : 0;
        if (T === "UL" || T === "OL") end(); else start(y.k, y.c);
      }
      [...n.childNodes].forEach((k, i) => {
        points.forEach(([p, o], q) => { if (p === n && o === i) found[q] = here(); });
        walk(k, y);
      });
      points.forEach(([p, o], q) => { if (p === n && o >= n.childNodes.length) found[q] = here(); });
      if (block) end();
    };
    walk(this.el, { a: me, k: "p", c: 0 });
    end();
    this.found = found;
    return clean(blocks.length ? blocks : EMPTY);
  }

  // ───────── Writing cursor ─────────
  caret() {
    const s = getSelection();
    if (!s.rangeCount || !this.el.contains(s.anchorNode) || !this.el.contains(s.focusNode)) return null;
    this.read([[s.anchorNode, s.anchorOffset], [s.focusNode, s.focusOffset]]);
    const [a, f] = this.found;
    return a && f ? { a, f } : null;
  }
  toFlat(A, p) {
    let b = 0, n = 0;
    for (let q = 0; q < A.length; q++) {
      const t = A[q];
      if (t.end) { if (b === p.b) return { at: q, o: 0 }; b++; n = 0; continue; }
      const l = t.img ? 1 : t.t.length;
      if (b === p.b && p.ch < n + l) return { at: q, o: p.ch - n };
      n += l;
    }
    return { at: Math.max(0, A.length - 1), o: 0 };
  }
  fromFlat(doc, pos) {
    let b = 0, n = 0;
    const A = flat(doc);
    for (let q = 0; q < A.length; q++) {
      if (q === pos.at) return { b, ch: n + pos.o };
      if (A[q].end) { b++; n = 0; } else n += A[q].img ? 1 : A[q].t.length;
    }
    return { b: Math.max(0, b - 1), ch: 0 };
  }
  point(p) {
    const bl = this.el.querySelectorAll("p,li"), b = bl[Math.min(p.b, bl.length - 1)];
    if (!b) return [this.el, 0];
    let n = 0, last = [b, 0];
    const w = document.createTreeWalker(b, 5);
    while (w.nextNode()) {
      const k = w.currentNode;
      if (k.nodeType === 3) { if (p.ch <= n + k.data.length) return [k, p.ch - n]; n += k.data.length; last = [k, k.data.length]; continue; }
      if (k.tagName !== "BR" && k.tagName !== "IMG") continue;
      const at = [...k.parentNode.childNodes].indexOf(k);
      if (p.ch <= n) return [k.parentNode, at];
      n++; last = [k.parentNode, at + 1];
    }
    return last;
  }
  place(a, f = a) { const [x, i] = this.point(a), [y, j] = this.point(f); try { getSelection().setBaseAndExtent(x, i, y, j); } catch (e) {} }
  back() {
    const s = getSelection();
    // Already there: selecting again would forget a size or a style chosen just before typing.
    if (document.activeElement === this.el && s.rangeCount && this.el.contains(s.anchorNode)) return;
    this.el.focus({ preventScroll: true });
    if (this.range && this.el.contains(this.range.startContainer)) { s.removeAllRanges(); s.addRange(this.range); }
    else if (!s.rangeCount || !this.el.contains(s.anchorNode)) { s.selectAllChildren(this.el); s.collapseToEnd(); }
  }

  // ───────── Undo / redo: only what this person wrote, never what the other one added meanwhile ─────────
  changed() {
    if (!this.composing) this.fit();
    this.o.onInput();
    if (!this.stepAt) this.stepAt = Date.now();
    clearTimeout(this.stepT);
    this.stepT = setTimeout(() => this.step(), Date.now() - this.stepAt > 3000 ? 0 : 450);
  }
  step() {
    clearTimeout(this.stepT);
    this.stepAt = 0;
    const now = this.read();
    if (this.before && !same(now, this.before)) { this.undoL.push([this.before, now]); if (this.undoL.length > 200) this.undoL.shift(); this.redoL = []; }
    this.before = now;
  }
  undo(redo) {
    this.step();
    const from = redo ? this.redoL : this.undoL, e = from.pop();
    if (!e) return;
    const now = this.read(), to = redo ? merge(e[0], e[1], now) : merge(e[1], e[0], now);
    (redo ? this.undoL : this.redoL).push(redo ? [now, to] : [to, now]);
    this.before = to;
    this.el.focus({ preventScroll: true });
    this.show(to, this.o.fresh(to), true);
    this.o.onInput();
  }

  // ───────── Typing ─────────
  // Whatever I type is in my colour, even in the middle of the other author's sentence.
  myInk() { if (hex(document.queryCommandValue("foreColor")) !== this.o.inkMe) { cmd("styleWithCSS", true); cmd("foreColor", this.o.inkMe); cmd("styleWithCSS", false); } }
  beforeInput(e) {
    if (e.inputType === "historyUndo" || e.inputType === "historyRedo") { e.preventDefault(); this.undo(e.inputType === "historyRedo"); return; }
    if (this.busy) return;
    if (/^format(Bold|Italic|Underline)$/.test(e.inputType)) return;
    if (e.inputType === "insertParagraph") { this.run(() => this.autolink()); return; }
    if (e.inputType !== "insertText" && e.inputType !== "insertCompositionText") return;
    const s = getSelection();
    if (!s.rangeCount) return;
    if (e.inputType === "insertText" && e.cancelable && e.data) {
      e.preventDefault();
      this.run(() => { if (!s.isCollapsed) cmd("delete"); if (/^\s$/.test(e.data)) this.autolink(); this.myInk(); cmd("insertText", e.data); });
    } else if (s.isCollapsed) this.run(() => this.myInk());
  }
  run(f) { this.busy = true; try { f(); } finally { this.busy = false; } }
  // Addresses become links by themselves: after a space or Enter, and when pasted.
  autolink() {
    const g = getSelection(), n = g.anchorNode;
    if (!g.isCollapsed || !n || n.nodeType !== 3 || n.parentElement.closest("a")) return;
    const at = g.anchorOffset, m = n.data.slice(0, at).match(new RegExp("(?:^|[\\s(«])(" + URLS + ")$", "i"));
    if (!m) return;
    const u = trimUrl(m[1]), from = at - m[1].length, rest = m[1].length - u.length;
    const r = document.createRange();
    r.setStart(n, from); r.setEnd(n, from + u.length);
    g.removeAllRanges(); g.addRange(r);
    cmd("createLink", href(u));
    g.collapseToEnd();
    for (let i = 0; i < rest; i++) g.modify("move", "forward", "character");
  }
  // Pasted text comes without its look; its lines become paragraphs.
  paste(e) {
    e.preventDefault();
    const t = (e.clipboardData.getData("text/plain") || "").replace(/\r\n?/g, "\n"), g = getSelection();
    const file = [...(e.clipboardData.files || [])].find((f) => /^image\//.test(f.type));
    if (!t && file) { this.o.onFile(file); return; }
    if (!t) return;
    const one = t.trim().match(new RegExp("^(?:" + URLS + ")$", "i"));
    if (one && !g.isCollapsed) { this.run(() => cmd("createLink", href(t.trim()))); return; }
    this.step();
    if (!g.isCollapsed) this.run(() => cmd("delete"));
    const c = this.caret();
    if (!c) return;
    const a = this.o.me, now = this.read(), A = flat(now), pos = this.toFlat(A, c.a), lines = t.split("\n");
    const cur = A[pos.at], add = [];
    lines.forEach((line, i) => {
      const r = [], re = new RegExp("(^|[\\s(«])(" + URLS + ")", "gi");
      let o = 0;
      for (const m of line.matchAll(re)) { const u = trimUrl(m[2]), q = m.index + m[1].length; if (q > o) r.push({ t: line.slice(o, q), a }); r.push({ t: u, a, h: href(u) }); o = q + u.length; }
      if (o < line.length) r.push({ t: line.slice(o), a });
      const f = flat([{ k: "p", r }]);
      if (i === lines.length - 1) f.pop();
      add.push(...f);
    });
    const cut = pos.o && cur.t ? [flat([{ k: "p", r: [{ ...cur.r, t: cur.t.slice(0, pos.o) }] }])[0], flat([{ k: "p", r: [{ ...cur.r, t: cur.t.slice(pos.o) }] }])[0]] : null;
    const head = [...A.slice(0, pos.at), ...(cut ? [cut[0]] : []), ...add], tail = [...(cut ? [cut[1]] : []), ...A.slice(cut ? pos.at + 1 : pos.at)];
    const to = build([...head, ...tail]);
    this.show(to, this.o.fresh(to));
    let b = 0, ch = 0;
    for (const w of head) { if (w.end) { b++; ch = 0; } else ch += w.img ? 1 : w.t.length; }
    this.place({ b, ch });
    const at = getSelection().getRangeAt(0).getBoundingClientRect();
    if (at.bottom > window.innerHeight - 60) getSelection().anchorNode.parentElement.scrollIntoView({ block: "center" });
    this.step();
    this.o.onInput();
  }

  // ───────── Tools ─────────
  state() {
    const n = getSelection().anchorNode, el = n && (n.nodeType === 1 ? n : n.parentElement), f = el && this.el.contains(el) && el.closest("font[size]");
    const q = (k) => { try { return document.queryCommandState(k); } catch (e) { return false; } };
    this.o.onState({ size: f ? +f.getAttribute("size") : 3, bold: q("bold"), italic: q("italic"), underline: q("underline"), center: q("justifyCenter"), list: q("insertUnorderedList") });
  }
  tool(k, v) {
    if (k === "undo" || k === "redo") { this.undo(k === "redo"); return; }
    this.back();
    this.run(() => {
      cmd("styleWithCSS", false);
      if (k === "size") cmd("fontSize", v);
      else if (k === "center") cmd(document.queryCommandState("justifyCenter") ? "justifyLeft" : "justifyCenter");
      else cmd({ bold: "bold", italic: "italic", underline: "underline", list: "insertUnorderedList" }[k]);
    });
    this.fit();
    this.state();
    if (k !== "size") return;
    this.o.onState({ size: +v });
  }
  insertImage(path, url) {
    this.back();
    Editor.urls.set(path, { url, until: Infinity });
    const c = this.caret();
    let at = 0;
    this.edit((d) => { // On its own line, under the one being written; writing goes on below it.
      const b = c ? Math.min(c.a.b, d.length - 1) : d.length - 1;
      at = d[b].r.length ? b + 1 : b;
      d.splice(at, 0, { k: "p", r: [{ img: path, w: 60, x: 20, a: this.o.me }] });
      if (!d[at + 1]) d.push({ k: "p", r: [] });
    });
    this.place({ b: at + 1, ch: 0 });
    this.pics.select(path);
  }
}
Editor.urls = new Map();

// ───────── One page: what is on the server, what is on the screen, and the way between them ─────────
// Kept while the app is open, so a page can be left while its last words are still being sent.
const KEY = "tms-nb:";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const syncs = new Map();
export function forgetNotebooks() {
  syncs.forEach((s) => { s.dead = true; });
  syncs.clear();
  Editor.urls.clear();
  try { Object.keys(localStorage).filter((k) => k.startsWith(KEY)).forEach((k) => localStorage.removeItem(k)); } catch (e) {}
}
export const unsaved = () => [...syncs.values()].some((s) => s.dirty || s.busy);

// Before signing out: the last words get a moment to be saved.
export async function settled(ms = 4000) { const end = Date.now() + ms; syncs.forEach((s) => { if (s.dirty && !s.busy) s.flush(); }); while (unsaved() && Date.now() < end) await sleep(100); }

export class PageSync {
  constructor(id, me, them) {
    this.id = id; this.me = me; this.them = them || "-";
    this.base = null; this.doc = null; this.rev = 0; this.added = {}; this.seen = undefined;
    this.ed = null; this.dirty = false; this.busy = false; this.fails = 0;
  }
  // The other author's words all get the same name here, even those of a former co-author.
  norm(doc) { return clean((doc && doc.length ? doc : EMPTY).map((b) => ({ ...b, r: (b.r || []).map((r) => (r.a === this.me ? r : { ...r, a: this.them })) }))); }
  fresh(doc) { return this.seen === undefined ? new Set() : news(this.seen, doc, this.me); }

  // A page this person has just added: nothing to load, but it must exist before it is saved.
  born(ready) { this.base = this.doc = EMPTY; this.rev = 1; this.seen = EMPTY; this.ready = ready; ready.then(() => { this.ready = null; }); }

  async load() {
    if (this.base) { this.pull(); return true; }
    const [page, seen] = await Promise.all([api.loadPage(this.id).catch(() => null), api.loadSeen(this.me, this.id).catch(() => null)]);
    if (this.base) return true;
    if (!page || !seen) return false;
    this.seen = seen.doc ? this.norm(seen.doc) : null;
    this.base = this.doc = this.norm(page.doc); this.rev = page.rev; this.added = page.added || {};
    // Words typed here that never reached the server (connection lost, app closed too early).
    try {
      const l = JSON.parse(localStorage.getItem(KEY + this.id) || "null");
      if (l && l.u === this.me) { this.doc = merge(this.norm(l.base), this.norm(l.doc), this.base); if (!same(this.doc, this.base)) this.touch(); else this.unkeep(); }
    } catch (e) {}
    return true;
  }
  attach(ed) { this.ed = ed; ed.show(this.doc, this.fresh(this.doc)); }
  // Leaving the page: what was new on it has been read.
  detach() {
    if (!this.ed) return;
    this.look();
    this.ed = null;
    this.markSeen();
    if (this.dirty) this.flush();
  }
  markSeen() {
    if (!this.doc || !this.base) return;
    const doc = this.doc, rev = this.rev;
    if (!this.seen || !same(this.seen, doc) || this.seenRev !== rev) (async () => { if (this.ready) await this.ready; for (let i = 0; i < 3; i++) { if (await api.saveSeen(this.me, this.id, rev, doc).catch(() => false)) { this.seenRev = rev; return; } await sleep(3000); } })();
    if (!this.ed) this.seen = doc;
  }
  look() { if (this.ed) this.doc = this.ed.read(); }

  keep() { try { localStorage.setItem(KEY + this.id, JSON.stringify({ u: this.me, base: this.base, doc: this.doc })); } catch (e) {} }
  unkeep() { try { localStorage.removeItem(KEY + this.id); } catch (e) {} }

  // Something was typed: saved a little later, at most once a second.
  touch() { this.dirty = true; if (!this.t) this.t = setTimeout(() => this.flush(), 900); }
  async flush() {
    clearTimeout(this.t); this.t = 0;
    if (this.dead) return;
    if (this.busy) { this.again = true; return; }
    this.look();
    if (same(this.doc, this.base)) { this.dirty = false; this.unkeep(); return; }
    this.keep();
    this.busy = true;
    const doc = this.doc, added = adds(this.base, doc, this.me) ? { ...this.added, [this.me]: this.rev + 1 } : this.added;
    if (this.ready) await this.ready;
    const ok = await api.savePage(this.id, this.rev, doc, added).catch(() => null);
    this.busy = false;
    if (this.dead) return;
    if (ok) {
      this.base = doc; this.rev++; this.added = added; this.fails = 0;
      this.look();
      this.dirty = !same(this.doc, doc);
      if (this.dirty) { this.keep(); this.touch(); } else this.unkeep();
    } else if (ok === false) { // The other author saved in between: both texts are merged, then saved without waiting.
      await this.pull(true);
      if (this.dead) return;
      clearTimeout(this.t); this.t = setTimeout(() => this.flush(), 50);
    }
    else {
      this.fails++;
      if (this.fails === 3 && this.onFail) this.onFail();
      this.t = setTimeout(() => this.flush(), Math.min(30000, 2000 * this.fails));
    }
    if (this.again) { this.again = false; this.touch(); }
  }
  // The latest version of the page, merged with what is being written here.
  pull(force) {
    if (this.busy || (this.ready && !force)) return Promise.resolve(false);
    if (!this.pulling) this.pulling = this.fetch().finally(() => { this.pulling = null; });
    return this.pulling;
  }
  async fetch() {
    const p = await api.loadPage(this.id).catch(() => null);
    if (!p || this.dead) return false;
    if (this.busy || p.rev <= this.rev) return p.rev === this.rev;
    if (this.ed && this.ed.composing) { this.ed.late = () => this.pull(true); return false; }
    const theirs = this.norm(p.doc);
    this.look();
    const mine = this.doc, to = same(mine, this.base) ? theirs : merge(this.base, mine, theirs);
    this.base = theirs; this.rev = p.rev; this.added = p.added || {}; this.doc = to;
    if (this.ed && !same(to, mine)) { this.ed.step(); this.ed.show(to, this.fresh(to), true); this.ed.before = to; }
    if (!same(to, theirs)) this.touch(); else { this.dirty = false; this.unkeep(); }
    return true;
  }
}
