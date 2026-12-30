// @ts-nocheck
// Images of a notebook page: click one to select it, then drag it anywhere on the page or pull a corner to resize it.
// An image is `w` % wide and `x` % away from what is on its left. Images dropped next to each other share a line.
const GAP = 2, MIN = 10;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// Images wanted at `left` % and `w` % wide on the same line -> the same ones, side by side, inside the page.
export function arrange(row) {
  const l = [...row].sort((a, b) => a.left - b.left), gaps = GAP * (l.length - 1), sum = l.reduce((n, i) => n + i.w, 0);
  if (sum + gaps > 100) l.forEach((i) => { i.w = Math.max(1, Math.floor((i.w * (100 - gaps)) / sum)); });
  let at = 0;
  l.forEach((i, q) => { i.x = Math.max(q ? GAP : 0, Math.round(i.left - at)); at += i.x + i.w; });
  for (let q = l.length - 1; q >= 0 && at > 100; q--) { const cut = Math.min(at - 100, l[q].x - (q ? GAP : 0)); l[q].x -= cut; at -= cut; }
  return l;
}

export class Pictures {
  constructor(ed, label) {
    this.ed = ed; this.el = ed.el; this.page = ed.el.parentElement; this.box = ed.el.closest(".tms-book");
    this.path = null; this.hold = null;
    const f = (this.frame = document.createElement("div"));
    f.className = "tms-book-frame"; f.hidden = true;
    for (const c of ["nw", "ne", "sw", "se"]) { const h = document.createElement("i"); h.dataset.c = c; f.append(h); }
    const b = document.createElement("button");
    b.type = "button"; b.title = label; b.setAttribute("aria-label", label);
    b.innerHTML = '<svg width="12" height="12" viewBox="0 0 10 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7"/></svg>';
    b.addEventListener("click", () => this.remove());
    f.append(b);
    this.line = document.createElement("div");
    this.line.className = "tms-book-drop"; this.line.hidden = true;
    this.page.append(f, this.line);
    const on = (t, n, g, o) => { t.addEventListener(n, g, o); this.off.push(() => t.removeEventListener(n, g, o)); };
    this.off = [];
    const noFocus = (e) => { if (e.target.tagName === "IMG") e.preventDefault(); }; // no keyboard popping up for an image
    on(this.el, "mousedown", noFocus);
    on(this.el, "click", (e) => { if (e.target.tagName === "IMG" && !this.moved) this.select(e.target.dataset.p); });
    on(document, "pointerdown", (e) => this.down(e));
    on(window, "pointermove", (e) => this.move(e));
    on(window, "pointerup", (e) => this.up(e));
    on(window, "pointercancel", (e) => this.up(e, true));
    on(document, "keydown", (e) => {
      if (!this.path || /^(Shift|Control|Alt|Meta)$/.test(e.key)) return;
      if (e.key === "Escape" && this.hold) { this.up({ pointerId: this.hold.id }, true); return; }
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); this.remove(); } else this.select(null);
    }, true);
    this.ro = new ResizeObserver(() => this.sync());
    this.ro.observe(this.el);
    on(this.el, "load", () => this.sync(), true);
  }
  destroy() { this.stop(); this.off.forEach((f) => f()); this.ro.disconnect(); this.frame.remove(); this.line.remove(); }
  img(p = this.path) { return p ? [...this.el.querySelectorAll("img")].find((i) => i.dataset.p === p) : null; }
  select(p) { this.path = p; this.sync(); }
  // The frame follows its image.
  sync() {
    const im = this.img();
    this.frame.hidden = !im;
    if (!im) { this.path = null; return; }
    const r = im.getBoundingClientRect(), o = this.page.getBoundingClientRect();
    Object.assign(this.frame.style, { left: r.left - o.left - this.page.clientLeft + "px", top: r.top - o.top - this.page.clientTop + "px", width: r.width + "px", height: r.height + "px" });
  }
  remove() { const p = this.path; this.select(null); this.ed.edit((d) => { take(d, p); }); }

  down(e) {
    if (e.button || this.hold) return;
    const t = e.target, corner = t.dataset && t.dataset.c && this.frame.contains(t) ? t.dataset.c : null;
    if (t.closest(".tms-book-frame button")) return;
    const im = corner || t === this.frame ? this.img() : t.tagName === "IMG" && this.el.contains(t) ? t : null;
    if (!im) { if (this.path) this.select(null); return; }
    this.moved = false;
    if (t !== this.frame && !corner && e.pointerType !== "mouse") return; // a finger first selects, or scrolls the page
    if (e.pointerType === "mouse") { e.preventDefault(); this.select(im.dataset.p); }
    const r = im.getBoundingClientRect();
    this.hold = { id: e.pointerId, p: im.dataset.p, corner, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: +im.dataset.w, m: +im.dataset.x, others: [...im.closest("p,li").querySelectorAll("img")].reduce((n, i) => (i === im ? n : n + +i.dataset.w + +i.dataset.x), 0) };
  }
  width() { return this.el.getBoundingClientRect().width; }
  move(e) {
    const h = this.hold;
    if (!h || e.pointerId !== h.id) return;
    h.x = e.clientX; h.y = e.clientY;
    if (!this.moved && Math.hypot(h.x - h.x0, h.y - h.y0) < 5) return;
    const im = this.img(h.p);
    if (!im) { this.up(e, true); return; }
    if (h.corner) {
      this.moved = true;
      const d = ((h.x - h.x0) / this.width()) * 100, room = 100 - h.others, left = h.corner[1] === "w";
      if (left) { h.nx = Math.round(clamp(h.m + d, 0, h.m + h.w - MIN)); h.nw = h.w + h.m - h.nx; }
      else { h.nw = Math.round(clamp(h.w + d, MIN, room)); h.nx = Math.min(h.m, room - h.nw); }
      im.style.width = h.nw + "%"; im.style.marginLeft = h.nx + "%"; im.style.marginRight = 0;
      this.sync();
      return;
    }
    if (!this.moved) {
      this.moved = true;
      this.ghost = im.cloneNode();
      this.ghost.className = "tms-book-ghost";
      Object.assign(this.ghost.style, { width: im.offsetWidth + "px", margin: 0 });
      this.box.append(this.ghost);
      this.frame.style.visibility = "hidden";
      document.documentElement.style.cursor = "grabbing";
      const roll = () => { // near the top or the bottom, the page scrolls
        const y = this.hold && this.hold.y, v = window.visualViewport, end = v ? v.height : innerHeight;
        if (!this.ghost) return;
        const by = y < 70 ? -10 : y > end - 70 ? 10 : 0;
        if (by) { this.box.scrollTop += by; this.aim(); }
        this.raf = requestAnimationFrame(roll);
      };
      this.raf = requestAnimationFrame(roll);
    }
    im.style.opacity = 0.3;
    this.aim();
  }
  // Where the image would land: on the line of another image, or between two paragraphs.
  aim() {
    const h = this.hold, blocks = [...this.el.querySelectorAll("p,li")], o = this.page.getBoundingClientRect(), E = this.el.getBoundingClientRect();
    this.ghost.style.transform = `translate(${h.x - h.dx}px,${h.y - h.dy}px)`;
    const left = clamp(((h.x - h.dx - E.left) / E.width) * 100, 0, 100 - h.w);
    let at = blocks.length, row = -1;
    for (const [i, b] of blocks.entries()) {
      const r = b.getBoundingClientRect(), own = [...b.querySelectorAll("img")].some((k) => k.dataset.p === h.p);
      if (h.y > r.bottom && i < blocks.length - 1 && h.y > (r.bottom + blocks[i + 1].getBoundingClientRect().top) / 2) continue;
      const edge = own ? 0 : Math.min(24, r.height / 4);
      if (b.querySelector("img") && h.y >= r.top + edge && h.y <= r.bottom - edge) row = i;
      else at = h.y < r.top + r.height / 2 ? i : i + 1;
      break;
    }
    h.to = { at, row, left };
    this.line.hidden = row >= 0;
    if (row >= 0) return;
    const y = at < blocks.length ? blocks[at].getBoundingClientRect().top - 5 : blocks[blocks.length - 1].getBoundingClientRect().bottom + 3;
    Object.assign(this.line.style, { top: y - o.top - this.page.clientTop + "px", left: E.left - o.left - this.page.clientLeft + "px", width: E.width + "px" });
  }
  stop() {
    cancelAnimationFrame(this.raf);
    if (this.ghost) { this.ghost.remove(); this.ghost = null; document.documentElement.style.cursor = ""; }
    this.line.hidden = true;
    this.frame.style.visibility = "";
    this.el.querySelectorAll("img").forEach((i) => { i.style.opacity = ""; });
  }
  up(e, cancel) {
    const h = this.hold;
    if (!h || e.pointerId !== h.id) return;
    this.hold = null;
    this.stop();
    if (this.moved && cancel) { const im = this.img(h.p); if (im) { im.style.width = h.w + "%"; im.style.marginLeft = h.m + "%"; } }
    else if (this.moved && h.corner) this.ed.edit((d) => { const i = find(d, h.p); if (i) { i.w = h.nw; i.x = h.nx; } });
    else if (this.moved && h.to) this.ed.edit((d) => drop(d, h.p, h.to));
    if (this.moved) setTimeout(() => { this.moved = false; }, 50); // the click that ends a move is not a click
    this.sync();
  }
}

const find = (d, p) => { for (const b of d) for (const r of b.r) if (r.img === p) return r; return null; };
// Takes an image off the page, with its paragraph if nothing else was in it. Returns the paragraph's place.
function take(d, p) {
  const i = d.findIndex((b) => b.r.some((r) => r.img === p));
  if (i < 0) return -1;
  d[i].r = d[i].r.filter((r) => r.img !== p);
  if (!d[i].r.length) d.splice(i, 1); else return -1;
  if (!d.length) d.push({ k: "p", r: [] });
  return i;
}
function drop(d, p, { at, row, left }) {
  const im = find(d, p);
  if (!im) return;
  if (row >= 0 && d[row]) {
    const b = d[row];
    let x = 0;
    const l = [];
    for (const r of b.r) if (r.img) { x += r.x; if (r.img !== p) l.push({ r, left: x, w: r.w }); x += r.w; }
    l.push({ r: im, left, w: im.w });
    const done = arrange(l);
    done.forEach((i) => { i.r.w = i.w; i.r.x = i.x; });
    const rest = b.r.filter((r) => !r.img);
    if (!b.r.includes(im)) take(d, p);
    b.r = [...done.map((i) => i.r), ...rest];
    return;
  }
  const from = take(d, p);
  im.x = Math.round(left);
  d.splice(from >= 0 && from < at ? at - 1 : at, 0, { k: "p", r: [im] });
}
