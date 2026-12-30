/* eslint-disable */
// @ts-nocheck
// The notebook shared by the two authors, outside the story ("Carnet à deux").
// `n` comes from bookVals() in logic.js; the text itself is handled by notebookEditor.js. Styles: end of app/app.css.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Editor, PageSync, syncs, toHex } from "./notebookEditor";
import { EMPTY } from "./notebookDoc";
import * as api from "./backend";

const TINT = ["#f3cfc6", "#cfe0cd", "#f1dfb4", "#c9dbec", "#e3cfe6", "#d9d8d2"];
const PHONE = "(max-width:639px),(max-height:430px)";
const DAY = 864e5;

const Icon = ({ children }) => (
  <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const Cross = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9" /></svg>
);

// The open-book button under the sticky-note one, and the bubble that explains it once.
export function NotebookButton({ n }) {
  useEffect(() => {
    if (!n.tip) return;
    const f = () => n.tipClose();
    const t = setTimeout(() => document.addEventListener("click", f), 300); // a tap anywhere closes it
    return () => { clearTimeout(t); document.removeEventListener("click", f); };
  }, [n.tip]);
  return (
    <>
      <button type="button" className="tms-note-btn" data-tms-book="" style={n.alone ? { top: "calc(100% + 10px)" } : null} aria-label={n.label} title={n.L.title} onClick={n.open}>
        <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 6.5C10 5 7 4.500 3.500 4.700V18c3.500-.2 6.500.3 8.500 1.800 2-1.500 5-2 8.500-1.800V4.700C17 4.500 14 5 12 6.500ZM12 6.500V19.800M6.300 8.300c1.200 0 2.200.2 3 .5M6.300 11.800c1.200 0 2.200.2 3 .5" />
        </svg>
        {n.news ? <span className="tms-book-badge" style={{ background: n.theirColor }} /> : null}
      </button>
      {n.tip ? (
        <div className="tms-note-tip tms-book-tip" role="status">
          {n.tipText}
          <button type="button" onClick={n.tipClose}>{n.L.gotIt}</button>
        </div>
      ) : null}
    </>
  );
}

// "Carnet à deux" in the story's settings. The choice applies once the window is closed (see bookApply in logic.js).
export function NotebookSetting({ n }) {
  return (
    <label className="tms-switch">
      <span>
        <b>{n.L.title}</b>
        {/* Both texts share the same place, so the window never changes height. */}
        <span className="tms-switch-subs">
          <small aria-hidden={n.want}>{n.L.off(n.first ? n.name : "")}</small>
          <small aria-hidden={!n.want}>{n.L.on}</small>
        </span>
      </span>
      <input type="checkbox" role="switch" checked={n.want} onChange={(e) => n.setWant(e.target.checked)} />
    </label>
  );
}

function Dialog({ label, close, children }) {
  const ref = useRef(null);
  useEffect(() => {
    const before = document.activeElement;
    ref.current.focus();
    const key = (e) => { if (e.key === "Escape") { e.stopPropagation(); close(); } };
    document.addEventListener("keydown", key, true);
    return () => { document.removeEventListener("keydown", key, true); if (before && before.isConnected && before.focus && !before.isContentEditable) before.focus({ preventScroll: true }); };
  }, []);
  return (
    <div className="dialog-backdrop" style={{ zIndex: 40 }} onClick={close}>
      <div ref={ref} tabIndex={-1} className="dialog tms-book-dlg" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

export function Notebook({ n }) {
  const L = n.L, inkMe = toHex(n.myColor), theirs = toHex(n.theirColor), inkThem = theirs === inkMe ? "#5b5f6e" : theirs;
  const live = n.pages.filter((p) => !p.deleted_at);
  const gone = n.pages.filter((p) => p.deleted_at && !(p.blank && !p.name)).sort((a, b) => (a.deleted_at < b.deleted_at ? 1 : -1));
  const [cur, setCur] = useState(() => (live[0] || {}).id);
  const page = live.find((p) => p.id === cur) || live[0] || null, id = page && page.id;
  const [dlg, setDlg] = useState(null); // { k: "delete" | "trash", … }
  const [tools, setTools] = useState({ size: 3 });
  const [sizes, setSizes] = useState(false);
  const [state, setState] = useState("loading"); // of the page: loading | ready | failed
  const [tries, setTries] = useState(0);
  const edEl = useRef(null), nameEl = useRef(null), toolsEl = useRef(null), tabsEl = useRef(null), fileEl = useRef(null), box = useRef(null);
  const ed = useRef(null), sync = useRef(null), focusName = useRef(false), moved = useRef(0), now = useRef(null);
  now.current = { n, live, id };

  // ───────── The page on screen ─────────
  useEffect(() => {
    if (!id) return;
    let stop = false, editor = null;
    const s = syncs.get(id) || new PageSync(id, n.me, n.them);
    syncs.set(id, s); sync.current = s;
    s.onFail = () => now.current.n.notice(L.notSaved);
    setState(s.base ? "ready" : "loading");
    setSizes(false);
    (async () => {
      const ok = await s.load();
      if (stop) return;
      if (!ok) { setState("failed"); return; }
      editor = ed.current = new Editor(edEl.current, {
        me: s.me, them: s.them, inkMe, inkThem,
        onInput: () => { s.touch(); seeLine.current(); }, fresh: (doc) => s.fresh(doc),
        onState: (x) => setTools((t) => ({ ...t, ...x })),
        imgOff: L.imgOff, onFile: addImage,
        imgAlt: (mine) => L.imgAlt(mine ? n.myName : n.name),
      });
      s.attach(editor);
      setState("ready");
      now.current.n.seePage(id);
      if (focusName.current && nameEl.current) { focusName.current = false; nameEl.current.focus(); }
    })();
    return () => {
      stop = true;
      if (!editor) return;
      s.detach();
      editor.destroy();
      ed.current = null;
      now.current.n.seePage(id, s.rev);
    };
  }, [id, inkMe, inkThem, tries]);

  // A change by the other author on the page being read: it comes in by itself.
  useEffect(() => { const s = sync.current; if (page && s && s.id === id && s.base && page.rev > s.rev) s.pull(); }, [page && page.rev]);
  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState !== "hidden") now.current.n.refresh(); }, 4000);
    now.current.n.refresh();
    const hide = () => { const s = sync.current; if (document.visibilityState !== "hidden" || !s) return; if (s.dirty) { s.look(); s.keep(); s.flush(); } if (s.ed) { s.look(); s.markSeen(); } };
    document.addEventListener("visibilitychange", hide);
    window.addEventListener("pagehide", hide);
    const html = document.documentElement, before = html.style.overflow;
    html.style.overflow = "hidden"; // the story behind doesn't scroll
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", hide); window.removeEventListener("pagehide", hide); html.style.overflow = before; };
  }, []);
  // The page on screen was deleted by the other author.
  const shown = useRef(null);
  useEffect(() => {
    const was = shown.current && n.pages.find((p) => p.id === shown.current.id);
    if (was && was.deleted_at && !was.byMe && shown.current.id !== id) n.notice(L.deletedBy(n.name, was.name || L.untitled));
    shown.current = page;
  }, [id]);
  const show = (to) => { if (to === id) return; setCur(to); if (box.current) box.current.scrollTop = Math.min(box.current.scrollTop, 200); };

  // ───────── Tabs ─────────
  // On two lines, the tabs that don't touch the page are closed at the bottom.
  const rows = () => { const l = tabsEl.current ? [...tabsEl.current.children] : []; if (!l.length) return; const y = Math.max(...l.map((b) => b.offsetTop)); l.forEach((b) => b.toggleAttribute("data-up", b.offsetTop < y - 9)); };
  useLayoutEffect(rows);
  useEffect(() => { window.addEventListener("resize", rows); if (document.fonts) document.fonts.ready.then(rows); return () => window.removeEventListener("resize", rows); }, []);
  const add = () => {
    const row = { id: crypto.randomUUID(), story_id: n.id, name: "", pos: Math.max(0, ...n.pages.map((p) => p.pos)) + 1, hue: Math.max(-1, ...n.pages.map((p) => p.hue)) + 1 };
    const s = new PageSync(row.id, n.me, n.them);
    s.born(n.addPage(row));
    syncs.set(row.id, s);
    focusName.current = true;
    setCur(row.id);
  };
  const place = (list) => {
    const i = list.findIndex((p) => p.id === press.current.id), a = list[i - 1], b = list[i + 1];
    const pos = !a && !b ? 0 : !a ? b.pos - 1 : !b ? a.pos + 1 : (a.pos + b.pos) / 2;
    if ((a && pos <= a.pos) || (b && pos >= b.pos)) list.forEach((p, q) => n.changePage(p.id, { pos: q }));
    else n.changePage(list[i].id, { pos });
  };
  // Moving a tab: press and move, with the mouse or a finger. During the move only the CSS order changes:
  // the tab under the finger never leaves the page (phones would drop it).
  const press = useRef(null);
  useEffect(() => {
    const tabs = () => [...tabsEl.current.querySelectorAll("[data-id]")];
    const byOrder = () => tabs().sort((a, b) => (+a.style.order || 0) - (+b.style.order || 0));
    const lift = () => { const p = press.current; if (!p) return; p.on = true; tabs().forEach((b, i) => { b.style.order = i; }); tabsEl.current.lastElementChild.style.order = 999; p.el.classList.add("drag"); follow(p.x, p.y); };
    const follow = (x, y) => {
      const p = press.current, el = p.el, list = byOrder(), from = list.indexOf(el);
      p.x = x; p.y = y;
      for (const [i, o] of list.entries()) {
        if (o === el) continue;
        const b = o.getBoundingClientRect();
        if (x < b.left || x > b.right || y < b.top || y > b.bottom) continue;
        const mid = (b.left + b.right) / 2;
        if ((i > from && x > mid) || (i < from && x < mid)) { list.splice(i, 0, list.splice(from, 1)[0]); list.forEach((k, q) => { k.style.order = q; }); }
        break;
      }
      rows();
      el.style.transform = "none";
      const b = el.getBoundingClientRect();
      el.style.transform = `translate(${x - p.dx - b.left}px,${y - p.dy - b.top}px)`;
    };
    const down = (e) => {
      const el = e.target.closest("[data-id]");
      if (!el || e.button) return;
      const b = el.getBoundingClientRect();
      press.current = { el, id: el.dataset.id, pid: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, dx: e.clientX - b.left, dy: e.clientY - b.top, touch: e.pointerType !== "mouse" };
      if (press.current.touch) press.current.t = setTimeout(lift, 350);
    };
    const move = (e) => {
      const p = press.current;
      if (!p || e.pointerId !== p.pid) return;
      if (p.on) { follow(e.clientX, e.clientY); return; }
      if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) > (p.touch ? 9 : 6)) { clearTimeout(p.t); p.x = e.clientX; p.y = e.clientY; lift(); }
    };
    const drop = () => {
      const p = press.current;
      if (!p) return;
      clearTimeout(p.t);
      if (p.on) {
        moved.current = Date.now();
        const ids = byOrder().map((b) => b.dataset.id), was = now.current.live.map((x) => x.id);
        tabs().forEach((b) => { b.style.order = ""; });
        tabsEl.current.lastElementChild.style.order = "";
        p.el.classList.remove("drag"); p.el.style.transform = "";
        if (ids.join() !== was.join()) placeRef.current(ids.map((i) => now.current.live.find((x) => x.id === i)).filter(Boolean));
        rows();
      }
      press.current = null;
    };
    const t = tabsEl.current, still = (e) => { if (press.current && press.current.on) e.preventDefault(); }, menu = (e) => { if (press.current && press.current.touch) e.preventDefault(); };
    t.addEventListener("pointerdown", down); t.addEventListener("touchmove", still, { passive: false }); t.addEventListener("contextmenu", menu);
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", drop); window.addEventListener("pointercancel", drop);
    return () => {
      t.removeEventListener("pointerdown", down); t.removeEventListener("touchmove", still); t.removeEventListener("contextmenu", menu);
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", drop); window.removeEventListener("pointercancel", drop);
    };
  }, []);
  const placeRef = useRef(null);
  placeRef.current = place;
  const tabClick = (e, p) => {
    if (Date.now() - moved.current < 350) return; // the end of a move, not a click
    if (e.target.closest("[data-x]")) setDlg({ k: "delete", page: p });
    else show(p.id);
  };
  const tabKey = (e, p, i) => {
    if (e.key === "Delete" && p.id === id && live.length > 1) { e.preventDefault(); setDlg({ k: "delete", page: p }); return; }
    const k = i + (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0);
    if (k === i || !live[k]) return;
    e.preventDefault();
    if (!e.altKey) { tabsEl.current.querySelectorAll("[data-id]")[k].focus(); return; }
    const list = [...live];
    list.splice(k, 0, list.splice(i, 1)[0]);
    press.current = { id: p.id };
    place(list);
    press.current = null;
  };
  const remove = (p) => {
    const i = live.findIndex((x) => x.id === p.id), next = live[i - 1] || live[i + 1];
    setDlg(null);
    if (p.id === id && next) setCur(next.id);
    n.changePage(p.id, { deleted_at: new Date().toISOString() }, { byMe: true, blank: !!(syncs.get(p.id) && syncs.get(p.id).doc && JSON.stringify(syncs.get(p.id).doc) === JSON.stringify(EMPTY)) });
  };
  const restore = (p) => {
    setDlg(null);
    n.changePage(p.id, { deleted_at: null, pos: Math.max(0, ...n.pages.map((x) => x.pos)) + 1 });
    setCur(p.id);
  };

  // ───────── Tools ─────────
  // The on-screen keyboard. The notebook shrinks to what is left above it, the tools sit just over it (phones), and the
  // line being written stays in sight above them.
  const seeLine = useRef(() => {});
  useEffect(() => {
    const vv = window.visualViewport, el = edEl.current, b = box.current, t = toolsEl.current, timers = [];
    let open = false, from = 0, until = 0;
    const phone = () => window.matchMedia(PHONE).matches;
    const line = () => {
      const s = getSelection(), n = s.rangeCount && s.focusNode;
      if (!n || !el.contains(n)) return null;
      const r = document.createRange();
      r.setStart(n, s.focusOffset);
      const c = r.getClientRects()[0];
      if (c && c.height) return c;
      const k = n.nodeType === 1 ? n.childNodes[s.focusOffset] || n.lastChild || n : n.parentElement; // an empty line
      const q = k.nodeType === 1 ? k.getBoundingClientRect() : (r.selectNodeContents(k), r.getBoundingClientRect());
      return { top: q.top, bottom: q.top + Math.min(q.height || 25, 40) };
    };
    const reveal = () => {
      const c = document.activeElement === el && line();
      if (!c) return;
      const o = b.getBoundingClientRect(), low = (t.hasAttribute("data-kb") ? t.getBoundingClientRect().top : o.bottom) - 34, high = o.top + (open || !phone() ? 14 : 74);
      if (c.bottom > low) b.scrollTop += c.bottom - low;
      else if (c.top < high) b.scrollTop -= high - c.top;
    };
    const dock = () => {
      const kb = !!vv && vv.scale < 1.05 && b.contains(document.activeElement) && window.innerHeight - vv.height > 120, up = kb && document.activeElement === el;
      b.style.top = kb ? vv.offsetTop + "px" : "";
      b.style.height = kb ? vv.height + "px" : "";
      t.toggleAttribute("data-kb", up && phone());
      t.style.top = !kb ? "" : phone() ? (up ? vv.offsetTop + vv.height - t.offsetHeight - 8 + "px" : "") : vv.offsetTop + vv.height / 2 + "px";
      if (up && !open) { until = Date.now() + 800; timers.push(setTimeout(dock, 120), setTimeout(dock, 350), setTimeout(dock, 700)); }
      open = up;
      if (!up) return;
      // While it opens, phones also scroll by themselves, often too far: back to where the page was, then just enough.
      if (Date.now() < until) b.scrollTop = from;
      reveal();
    };
    const soon = () => requestAnimationFrame(dock);
    const touch = () => { until = 0; if (!open) from = b.scrollTop; };
    seeLine.current = () => { if (open || phone()) requestAnimationFrame(reveal); };
    const on = (x, k, f) => { if (x) { x.addEventListener(k, f); offs.push(() => x.removeEventListener(k, f)); } }, offs = [];
    on(vv, "resize", dock); on(vv, "scroll", dock);
    on(b, "pointerdown", touch); on(b, "focusin", soon); on(b, "focusout", soon);
    return () => { offs.forEach((f) => f()); timers.forEach(clearTimeout); };
  }, []);
  useEffect(() => {
    if (!sizes) return;
    const out = (e) => { if (!e.target.closest(".tms-book-sizes,[data-t=size]")) setSizes(false); }, key = (e) => { if (e.key === "Escape") setSizes(false); };
    document.addEventListener("pointerdown", out); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("pointerdown", out); document.removeEventListener("keydown", key); };
  }, [sizes]);
  const addImage = async (f) => {
    if (!f || !ed.current) return;
    const editor = ed.current;
    let blob;
    try {
      const bm = await createImageBitmap(f), r = Math.min(1, 1000 / Math.max(bm.width, bm.height)), cv = document.createElement("canvas");
      cv.width = Math.max(1, Math.round(bm.width * r)); cv.height = Math.max(1, Math.round(bm.height * r));
      const x = cv.getContext("2d");
      x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(bm, 0, 0, cv.width, cv.height);
      blob = await new Promise((ok) => cv.toBlob(ok, "image/jpeg", 0.8));
    } catch (e) {}
    if (!blob) { n.notice(L.imgBad); return; }
    n.notice(L.imgAdding);
    const path = n.id + "/" + crypto.randomUUID() + ".jpg", ok = await api.addImage(path, blob).catch(() => null);
    if (!ok) { n.notice(ok === false ? L.imgFull : L.netErr); return; }
    n.noticeEnd(L.imgAdding);
    if (ed.current === editor) editor.insertImage(path, URL.createObjectURL(blob));
  };
  const T = [
    ["size", L.tSize, <span style={{ font: "21px 'EB Garamond',Georgia,serif" }}>Aa</span>],
    ["bold", L.tBold, <b>{L.kBold}</b>],
    ["italic", L.tItalic, <i style={{ font: "italic 21px 'EB Garamond',Georgia,serif" }}>I</i>],
    ["underline", L.tUnder, <u>{L.kUnder}</u>],
    ["center", L.tCenter, <Icon><path d="M4 6h16M7 12h10M5 18h14" /></Icon>],
    ["list", L.tList, <Icon><path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" /></Icon>],
    ["image", L.tImage, <Icon><rect x="3.5" y="5" width="17" height="14" rx="2" /><circle cx="9" cy="10" r="1.6" /><path d="M4 17l5-4 3.5 3 3-2.5 4.5 3.5" /></Icon>],
    ["undo", L.tUndo, <Icon><path d="M8 5L4 9l4 4M4 9h10a5 5 0 0 1 0 10h-3" /></Icon>],
    ["redo", L.tRedo, <Icon><path d="M16 5l4 4-4 4M20 9H10a5 5 0 0 0 0 10h3" /></Icon>],
  ];
  const tool = (k) => {
    if (k === "size") { setSizes(!sizes); return; }
    if (!ed.current) return;
    if (k === "image") fileEl.current.click(); else ed.current.tool(k);
  };
  const daysLeft = (p) => Math.max(1, 30 - Math.floor((Date.now() - new Date(p.deleted_at).getTime()) / DAY));
  const X = <button type="button" className="btn btn-ghost btn-icon" onClick={() => setDlg(null)} aria-label={L.close} title={L.close} style={{ margin: "-6px -8px -6px auto", color: "var(--color-neutral-500)" }}><Cross /></button>;

  return (
    <div className="tms-book" ref={box} role="dialog" aria-modal="true" aria-label={L.title} style={{ "--me": inkMe, "--them": inkThem }}>
      <style>{`.tms-book-ed ins :is([color="${inkMe}"],[style*="${inkMe}"],[style*="${rgb(inkMe)}"]){text-shadow:none}`}</style>
      <div className="tms-book-head">
        <button type="button" onClick={n.close}><span aria-hidden="true">‹</span> {L.back}</button>
        {gone.length ? <button type="button" className="tms-book-trash" onClick={() => setDlg({ k: "trash" })}>{L.trash}</button> : null}
      </div>
      <div className="tms-book-wrap">
        <div className="tms-book-tools" ref={toolsEl} role="toolbar" aria-label={L.tools} onMouseDown={(e) => e.preventDefault()}>
          {T.map(([k, label, icon]) => (
            <button key={k} type="button" data-t={k} title={label} aria-label={label} onClick={() => tool(k)} aria-expanded={k === "size" ? sizes : undefined} aria-pressed={/bold|italic|underline|center|list/.test(k) ? !!tools[k] : undefined}>{icon}</button>
          ))}
          {sizes ? (
            <div className="tms-book-sizes">
              {[[2, 16], [3, 20], [5, 26], [6, 32]].map(([z, px], i) => (
                <button key={z} type="button" style={{ fontSize: px }} aria-pressed={tools.size === z} onClick={() => { setSizes(false); if (ed.current) ed.current.tool("size", z); }}>{L.sizes[i]}</button>
              ))}
            </div>
          ) : null}
        </div>
        <div className="tms-book-tabs" ref={tabsEl} role="tablist" aria-label={L.pages}>
          {live.map((p, i) => (
            <button key={p.id} type="button" role="tab" data-id={p.id} aria-selected={p.id === id} tabIndex={p.id === id ? 0 : -1} style={{ "--c": TINT[p.hue % 6] }} onClick={(e) => tabClick(e, p)} onKeyDown={(e) => tabKey(e, p, i)}>
              {p.name || L.untitled}
              {p.news && p.id !== id ? <span className="tms-book-dot" role="img" aria-label={L.fresh} /> : null}
              {p.id === id && live.length > 1 ? (
                <span className="tms-book-x" data-x="" title={L.delPage}><svg width="7" height="7" viewBox="0 0 10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" /></svg></span>
              ) : null}
            </button>
          ))}
          <button type="button" className="tms-book-add" hidden={!n.pages.length} onClick={add}>{L.add}</button>
        </div>
        <div className="tms-book-page" hidden={!page}>
          {page ? <PageName key={id} el={nameEl} name={page.name} L={L} save={(v) => n.changePage(id, { name: v })} next={() => { if (ed.current) ed.current.back(); }} /> : null}
          {state === "failed" ? (
            <p className="tms-book-fail">{L.loadErr} <button type="button" className="btn btn-secondary" onClick={() => setTries(tries + 1)}>{L.retry}</button></p>
          ) : null}
          <div className="tms-book-text">
          <div className="tms-book-strips" aria-hidden="true" />
          <div ref={edEl} className="tms-book-ed" hidden={state === "failed"} contentEditable={state === "ready"} suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={L.page} data-ph={L.placeholder} spellCheck={false} data-loading={state === "loading" ? "" : undefined} />
          <div className="tms-book-pics" />
          </div>
        </div>
      </div>
      <input ref={fileEl} type="file" accept="image/*" hidden aria-label={L.tImage} onChange={(e) => { const f = e.target.files[0]; e.target.value = ""; addImage(f); }} />
      {dlg && dlg.k === "delete" ? (
        <Dialog label={L.delAsk} close={() => setDlg(null)}>
          <div className="dialog-title">{L.delAsk}</div>
          <p className="dialog-body" style={{ margin: 0 }}>{L.delBody(dlg.page.name || L.untitled)}</p>
          <div className="dialog-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setDlg(null)}>{L.cancel}</button>
            <button type="button" className="btn btn-primary" onClick={() => remove(dlg.page)}>{L.del}</button>
          </div>
        </Dialog>
      ) : null}
      {dlg && dlg.k === "trash" ? (
        <Dialog label={L.trash} close={() => setDlg(null)}>
          <div style={{ display: "flex", alignItems: "center" }}><div className="dialog-title">{L.trash}</div>{X}</div>
          <ul className="tms-book-gone">
            {gone.map((p) => (
              <li key={p.id}><span><b>{p.name || L.untitled}</b><small>{L.daysLeft(daysLeft(p))}</small></span><button type="button" className="btn btn-primary" onClick={() => restore(p)}>{L.restore}</button></li>
            ))}
          </ul>
        </Dialog>
      ) : null}
    </div>
  );
}
const rgb = (h) => `rgb(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)})`;

// The page's name, at the top of the page. A change by the other author shows up unless it is being typed here.
function PageName({ el, name, L, save, next }) {
  const [v, setV] = useState(name), t = useRef(0), last = useRef(name), val = useRef(name);
  useEffect(() => { if (document.activeElement !== el.current) { setV(name); last.current = val.current = name; } }, [name]);
  const send = () => { clearTimeout(t.current); const x = val.current.trim(); if (x !== last.current) { last.current = x; save(x); } };
  useEffect(() => send, []);
  return (
    <input ref={el} className="tms-book-name" value={v} maxLength={30} placeholder={L.name} aria-label={L.name} autoComplete="off"
      onChange={(e) => { setV(e.target.value); val.current = e.target.value; clearTimeout(t.current); t.current = setTimeout(send, 500); }}
      onBlur={send} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); send(); next(); } }} />
  );
}
