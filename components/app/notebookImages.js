// @ts-nocheck
// Images of a notebook page: placed anywhere, the text goes around them (like "square" wrapping in a word processor).
//
// An image is `w` % wide, `x` % from the left edge and `y` px under the top of the paragraph it is attached to, so it
// follows that paragraph when text is added above. The images are on a layer over the text, never inside it: deleting
// text never deletes an image. The text avoids them thanks to invisible floating strips placed before it (`strips`).
// Above, a line may come 4 px over the edge: that much of a line is always empty.
const MIN = 8, SIDE = 14, UNDER = 5;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// The strips: for each height between two image edges, the widest free part of the line is left to the text.
export function bands(rects, W) {
  const ys = [...new Set([0, ...rects.flatMap((r) => [r.t, r.b])])].sort((a, b) => a - b), out = [], least = Math.min(110, W * 0.3);
  for (let i = 0; i < ys.length - 1; i++) {
    let free = [[0, W]];
    for (const r of rects) if (r.t < ys[i + 1] && r.b > ys[i]) free = free.flatMap(([a, b]) => (r.r <= a || r.l >= b ? [[a, b]] : [[a, r.l], [r.r, b]].filter(([p, q]) => q > p)));
    const best = free.reduce((m, f) => (f[1] - f[0] > m[1] - m[0] ? f : m), [0, 0]), ok = best[1] - best[0] >= least;
    out.push({ h: ys[i + 1] - ys[i], l: ok ? Math.ceil(best[0]) : W, r: ok ? Math.ceil(W - best[1]) : 0 });
  }
  return out;
}

export class Pictures {
  constructor(ed, label) {
    this.ed = ed; this.el = ed.el; this.wrap = ed.el.parentElement; this.box = ed.el.closest(".tms-book");
    this.strips = this.wrap.querySelector(".tms-book-strips"); this.layer = this.wrap.querySelector(".tms-book-pics");
    this.list = []; this.path = null; this.hold = null; this.off = []; this.shape = "";
    const f = (this.frame = document.createElement("div"));
    f.className = "tms-book-frame"; f.hidden = true;
    for (const c of ["nw", "ne", "sw", "se"]) { const h = document.createElement("i"); h.dataset.c = c; f.append(h); }
    const b = document.createElement("button");
    b.type = "button"; b.title = label; b.setAttribute("aria-label", label);
    b.innerHTML = '<svg width="12" height="12" viewBox="0 0 10 10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7"/></svg>';
    b.addEventListener("click", () => this.remove());
    f.append(b);
    this.layer.append(f);
    const on = (t, n, g, o) => { t.addEventListener(n, g, o); this.off.push(() => t.removeEventListener(n, g, o)); };
    on(this.layer, "mousedown", (e) => e.preventDefault()); // the writing cursor stays where it is
    on(this.layer, "click", (e) => { if (e.target.tagName === "IMG" && !this.moved) this.select(e.target.dataset.p); });
    on(document, "pointerdown", (e) => this.down(e));
    on(window, "pointermove", (e) => this.move(e));
    on(window, "pointerup", (e) => this.up(e));
    on(window, "pointercancel", (e) => this.up(e));
    on(document, "keydown", (e) => {
      if (!this.path || /^(Shift|Control|Alt|Meta)$/.test(e.key)) return;
      if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); this.remove(); } else this.select(null);
    }, true);
    on(this.layer, "load", () => this.layout(), true);
    this.ro = new ResizeObserver(() => { if (this.W !== this.el.clientWidth) this.layout(); });
    this.ro.observe(this.el);
  }
  destroy() { cancelAnimationFrame(this.raf); this.off.forEach((f) => f()); this.ro.disconnect(); this.layer.replaceChildren(); this.strips.replaceChildren(); }

  // `list`: [{ p, w, x, y, a, block, isNew, el }], the elements already on screen being kept.
  set(list) {
    const kept = new Set(list.map((i) => i.el));
    this.list.forEach((i) => { if (!kept.has(i.el)) i.el.remove(); });
    this.list = list;
    list.forEach((i) => { if (i.el.parentNode !== this.layer) this.layer.insertBefore(i.el, this.frame); });
    this.layout();
  }
  of(block) { return this.list.filter((i) => i.block === block); }
  get(p) { return this.list.find((i) => i.p === p); }
  blocks() { const l = [...this.el.querySelectorAll("p,li")]; return l.length ? l : [this.el]; }
  // The paragraph an image was attached to is gone: it goes to the one now at the same height.
  attach() {
    const lost = this.list.filter((i) => i.block !== this.el ? !this.el.contains(i.block) : this.el.querySelector("p,li"));
    if (lost.length) { const l = this.blocks(); lost.forEach((i) => this.pin(i, i.top || 0, l)); }
  }
  // Enter and Backspace cut a paragraph in two or join two: the images go with the text they were beside.
  line() {
    const s = getSelection(), n = s.rangeCount && s.anchorNode, at = n && (n.nodeType === 1 ? n : n.parentElement), b = at && this.el.contains(at) && at.closest("p,li");
    if (!b) return null;
    const r = s.getRangeAt(0).getClientRects()[0], t = b.getBoundingClientRect().top;
    return { b, y: r ? Math.max(0, r.top - t) : 0 };
  }
  before() { this.was = this.list.length ? this.line() : null; this.all = this.was && this.blocks(); }
  after() {
    const a = this.was, now = a && this.line();
    this.was = null;
    if (!now || now.b === a.b) return;
    if (this.el.contains(a.b)) { if (!this.all.includes(now.b)) this.of(a.b).forEach((i) => { if (i.y >= a.y - 6) { i.block = now.b; i.y = Math.max(0, Math.round(i.y - a.y)); } }); } // cut
    else this.of(a.b).forEach((i) => { i.block = now.b; i.y = Math.round(i.y + now.y); }); // joined to the one above
  }
  top(b) { return b.getBoundingClientRect().top - this.wrap.getBoundingClientRect().top; }
  pin(i, top, l = this.blocks()) {
    let b = l[0], t = this.top(b);
    for (const k of l) { const y = this.top(k); if (y > top + 1) break; b = k; t = y; }
    i.block = b; i.y = Math.max(0, Math.round(top - t));
  }
  rect(i) {
    const W = this.W, n = i.el, h = ((W * i.w) / 100) * (n.naturalWidth ? n.naturalHeight / n.naturalWidth : 0.66), l = (W * i.x) / 100;
    return { l: l - SIDE, r: l + (W * i.w) / 100 + SIDE, t: i.top + 4, b: i.top + h + UNDER, h };
  }
  flow(list) {
    const s = bands(list.map((i) => this.rect(i)), this.W), key = JSON.stringify(s);
    if (key === this.shape) return;
    this.shape = key;
    const kids = this.strips.children;
    while (kids.length > s.length * 2) kids[kids.length - 1].remove();
    while (kids.length < s.length * 2) this.strips.append(document.createElement("i"));
    s.forEach((k, q) => { kids[2 * q].style.cssText = `float:left;clear:left;width:${k.l}px;height:${k.h}px`; kids[2 * q + 1].style.cssText = `float:right;clear:right;width:${k.r}px;height:${k.h}px`; });
  }
  layout() {
    this.W = this.el.clientWidth;
    if (!this.W) return;
    this.attach();
    const order = this.blocks(), l = [...this.list].sort((a, b) => order.indexOf(a.block) - order.indexOf(b.block) || a.y - b.y);
    // An image only moves the text under it: placing them from top to bottom is enough. Usually nothing has moved.
    this.flow(l.filter((i) => i.top !== undefined));
    if (l.some((i) => i.top === undefined || Math.abs(this.top(i.block) + i.y - i.top) > 0.5)) l.forEach((i, q) => { this.flow(l.slice(0, q)); i.top = this.top(i.block) + i.y; });
    this.flow(l);
    l.forEach((i) => { const r = this.rect(i); i.el.style.cssText = `left:${i.x}%;width:${i.w}%;top:${i.top}px;height:${r.h}px`; });
    this.sync();
  }
  select(p) { this.path = p; this.sync(); }
  // The frame follows its image.
  sync() {
    const i = this.path && this.get(this.path);
    this.frame.hidden = !i;
    if (!i) { this.path = null; return; }
    this.frame.style.cssText = i.el.style.cssText;
  }
  remove() { const p = this.path; this.select(null); this.ed.step(); this.set(this.list.filter((i) => i.p !== p)); this.ed.step(); this.ed.o.onInput(); }
  add(i, top) { this.ed.step(); i.top = top; this.pin(i, top); this.set([...this.list, i]); this.select(i.p); this.ed.step(); this.ed.o.onInput(); }

  down(e) {
    if (e.button || this.hold) return;
    const t = e.target, corner = t.dataset && t.dataset.c && this.frame.contains(t) ? t.dataset.c : null;
    if (t.closest(".tms-book-frame button")) return;
    const p = corner || t === this.frame ? this.path : t.tagName === "IMG" && this.layer.contains(t) ? t.dataset.p : null, i = p && this.get(p);
    if (!i) { if (this.path) this.select(null); return; }
    this.moved = false;
    if (t !== this.frame && !corner && e.pointerType !== "mouse") return; // a finger first selects, or scrolls the page
    if (e.pointerType === "mouse") { e.preventDefault(); this.select(p); }
    const r = i.el.getBoundingClientRect();
    this.hold = { id: e.pointerId, p, corner, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: e.clientX - r.left, dy: e.clientY - r.top, w: i.w, l: i.x, top: i.top, ratio: r.height / r.width };
  }
  move(e) {
    const h = this.hold;
    if (!h || e.pointerId !== h.id) return;
    h.x = e.clientX; h.y = e.clientY;
    if (!this.moved) {
      if (Math.hypot(h.x - h.x0, h.y - h.y0) < 5) return;
      this.moved = true;
      this.ed.step();
      if (!h.corner) document.documentElement.style.cursor = "grabbing";
      const roll = () => { // near the top or the bottom, the page scrolls
        if (!this.hold) return;
        const v = window.visualViewport, end = v ? v.height : innerHeight, by = h.y < 60 ? -9 : h.y > end - 60 ? 9 : 0;
        if (by && !h.corner) { this.box.scrollTop += by; this.follow(); }
        this.raf = requestAnimationFrame(roll);
      };
      this.raf = requestAnimationFrame(roll);
    }
    this.follow();
  }
  follow() {
    const h = this.hold, i = this.get(h.p), o = this.wrap.getBoundingClientRect(), W = this.W;
    if (!i) { this.up({ pointerId: h.id }); return; }
    let top;
    const one = (v) => Math.round(v * 10) / 10;
    if (h.corner) {
      const d = ((h.x - h.x0) / W) * 100, right = h.l + h.w;
      i.w = one(h.corner[1] === "w" ? clamp(h.w - d, MIN, right) : clamp(h.w + d, MIN, 100 - h.l));
      i.x = h.corner[1] === "w" ? one(right - i.w) : h.l;
      top = h.corner[0] === "n" ? Math.max(0, h.top + ((h.w - i.w) / 100) * W * h.ratio) : h.top;
    } else {
      i.x = one(clamp(((h.x - h.dx - o.left) / W) * 100, 0, 100 - i.w));
      top = Math.max(0, h.y - h.dy - o.top);
    }
    this.flow(this.list.filter((k) => k !== i && k.top < top)); // the text as it is above the image
    i.top = top;
    this.pin(i, top);
    i.top = undefined;
    this.layout();
  }
  up(e) {
    const h = this.hold;
    if (!h || e.pointerId !== h.id) return;
    this.hold = null;
    cancelAnimationFrame(this.raf);
    document.documentElement.style.cursor = "";
    if (!this.moved) return;
    this.ed.step();
    this.ed.o.onInput();
    setTimeout(() => { this.moved = false; }, 50); // the click that ends a move is not a click
  }
}
