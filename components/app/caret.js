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

// Text edited in the page itself (not in a window with its own scrolling): when the keyboard comes up, the page moves
// just enough for the cursor's line to stay above it, then follows the writing. `after`: the buttons under the text,
// kept in sight too when the cursor is near them. Returns what stops it.
export function followCaret(el, after) {
  const vv = window.visualViewport, body = document.body, pad = body.style.paddingBottom, timers = [], offs = [];
  let open = false, until = 0, from = window.scrollY;
  const reveal = () => {
    const c = document.activeElement === el && caretLine(el);
    if (!c) return;
    const top = vv ? vv.offsetTop : 0, end = top + (vv ? vv.height : window.innerHeight), bar = document.querySelector("[data-tms-bar]");
    const b = after && after.isConnected ? after.getBoundingClientRect().bottom + 12 : 0, need = b > c.bottom && b - c.bottom < 130 ? b : c.bottom + 34;
    const high = Math.max(top, bar ? bar.getBoundingClientRect().bottom : 0) + 14;
    if (need > end) window.scrollBy(0, need - end);
    else if (c.top < high) window.scrollBy(0, c.top - high);
  };
  const check = () => {
    const kb = !!vv && vv.scale < 1.05 && document.activeElement === el && window.innerHeight - vv.height > 120;
    if (kb !== open) {
      open = kb;
      body.style.paddingBottom = kb ? window.innerHeight - vv.height + "px" : pad; // room to scroll at the end of the page
      if (kb) { until = Date.now() + 800; timers.push(setTimeout(check, 120), setTimeout(check, 350), setTimeout(check, 700)); }
    }
    if (!kb) return;
    // While it opens, phones also scroll by themselves, often too far: back to where the page was, then just enough.
    if (Date.now() < until) window.scrollTo(0, from);
    reveal();
  };
  const on = (x, k, f, p) => { if (x) { x.addEventListener(k, f, p); offs.push(() => x.removeEventListener(k, f, p)); } };
  on(vv, "resize", check); on(vv, "scroll", () => { if (Date.now() < until) check(); });
  on(el, "input", () => requestAnimationFrame(reveal));
  on(el, "focus", () => requestAnimationFrame(check)); on(el, "blur", () => requestAnimationFrame(check));
  on(document, "pointerdown", () => { until = 0; if (!open) from = window.scrollY; }, true);
  requestAnimationFrame(() => { reveal(); if (!open) from = window.scrollY; });
  return () => { offs.forEach((f) => f()); timers.forEach(clearTimeout); body.style.paddingBottom = pad; };
}
