// @ts-nocheck
// Keeping the line being written in sight, above the on-screen keyboard.

// Where the writing cursor is in `el` ({ top, bottom } on the screen), or null.
export function caretLine(el) {
  const s = getSelection(), n = s.rangeCount && s.focusNode, o = s.focusOffset;
  if (!n || !el.contains(n)) return null;
  const r = document.createRange();
  r.setStart(n, o);
  let c = r.getClientRects()[0];
  if ((!c || !c.height) && n.nodeType === 3 && o) { r.setStart(n, o - 1); r.setEnd(n, o); c = [...r.getClientRects()].pop(); }
  if (c && c.height) return c;
  const k = n.nodeType === 1 ? n.childNodes[o] || n.lastChild || n : n.parentElement; // an empty line
  const q = k.nodeType === 1 ? k.getBoundingClientRect() : (r.selectNodeContents(k), r.getBoundingClientRect());
  return { top: q.top, bottom: q.top + Math.min(q.height || 25, 40) };
}

// Text edited in the page itself (not in a window with its own scrolling): when the keyboard is up, the page moves just
// enough for the cursor's line to stay above it, then follows the writing. `after`: the buttons under the text, kept in
// sight too when the cursor is near them. Returns what stops it.
//
// Phones also scroll by themselves when the keyboard comes up, and apply our scrolling a little later. So: wait until
// nothing moves any more, correct once, and never answer to a scroll (the two would fight and the screen would flicker).
export function followCaret(el, after) {
  const vv = window.visualViewport, body = document.body, pad = body.style.paddingBottom, offs = [];
  let open = false, settling = 0, soon = 0, last = 0, start = null;
  const top = () => (vv ? vv.offsetTop : 0);
  const fix = (opening) => {
    const c = document.activeElement === el && caretLine(el);
    if (!c) return;
    const end = top() + (vv ? vv.height : window.innerHeight), bar = document.querySelector("[data-tms-bar]");
    const b = after && after.isConnected ? after.getBoundingClientRect().bottom + 12 : 0, need = b > c.bottom && b - c.bottom < 130 ? b : c.bottom + 34;
    const high = Math.max(top(), bar ? bar.getBoundingClientRect().bottom : 0) + 14;
    let by = need > end ? need - end : c.top < high ? c.top - high : 0;
    // The phone went too far: back towards where the line was when it was touched.
    if (opening && start !== null && by <= 0) { const back = Math.min(start - (c.bottom - top()), end - need); if (back > 40) by = -back; }
    if (Math.abs(by) < 2) return;
    last = Date.now();
    window.scrollBy(0, by);
  };
  // While writing: at most one move every 150 ms, so that the previous one has been applied.
  const write = () => { if (!soon && !settling) soon = setTimeout(() => { soon = 0; fix(); }, Math.max(30, last + 150 - Date.now())); };
  const settle = () => { clearTimeout(settling); settling = setTimeout(() => { settling = 0; fix(true); }, 180); };
  const on = (x, k, f, p) => { if (x) { x.addEventListener(k, f, p); offs.push(() => x.removeEventListener(k, f, p)); } };
  on(vv, "resize", () => {
    const kb = vv.scale < 1.05 && window.innerHeight - vv.height > 120;
    if (kb && (!open || settling)) settle();
    open = kb;
  });
  on(vv, "scroll", () => { if (settling) settle(); }); // still moving: wait a little more
  on(document, "touchmove", () => { clearTimeout(settling); settling = 0; }, { passive: true }); // the person scrolls: hands off
  on(el, "input", write);
  if (window.matchMedia("(pointer:coarse)").matches) body.style.paddingBottom = "50vh"; // room to scroll at the end of the page
  const first = requestAnimationFrame(() => { const c = caretLine(el); if (c) start = c.bottom - top(); if (!vv || window.innerHeight - vv.height < 120) fix(); });
  return () => { offs.forEach((f) => f()); clearTimeout(settling); clearTimeout(soon); cancelAnimationFrame(first); body.style.paddingBottom = pad; };
}
