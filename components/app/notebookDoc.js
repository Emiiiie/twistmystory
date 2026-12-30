// @ts-nocheck
// Content of a notebook page: comparing and merging two versions. Pure functions (no page, no database).
//
// A page is a list of blocks: { k: "p" | "li", c: 1 if centred, r: runs }.
// A run is { t: text, a: author id, b, i, u: 1, z: size (2, 5, 6; normal = none), h: link }
// or an image { img: path in the storage, w: width in %, x: space on its left in %, a: author id }.
// (The first images had a size `s` instead: 1 small, 3 large.)

export const EMPTY = [{ k: "p", r: [] }];

const FMT = ["b", "i", "u", "z", "h"];
const fmtOf = (r) => FMT.map((k) => r[k] || "").join("|");

// ───────── Page <-> flat list of words ─────────

const wide = (r) => Math.max(1, Math.min(100, Math.round(r.w) || { 1: 32, 3: 100 }[r.s] || 60));
const off = (r, w) => Math.max(0, Math.min(100 - w, Number.isFinite(r.x) ? Math.round(r.x) : Math.floor((100 - w) / 2)));

export function flat(doc) {
  const out = [];
  for (const b of doc && doc.length ? doc : EMPTY) {
    for (const r of b.r || []) {
      if (r.img) { const w = wide(r), x = off(r, w); out.push({ img: r.img, w, x, a: r.a, key: "\u0001" + r.img + "|" + w + "|" + x, txt: "\u0001" + r.img }); continue; }
      const f = fmtOf(r);
      for (const w of String(r.t || "").match(/\s|[^\s]+/g) || []) out.push({ t: w, r, a: r.a, key: w + "\u0002" + r.a + "\u0002" + f, txt: w + "\u0002" + r.a });
    }
    out.push({ end: 1, k: b.k === "li" ? "li" : "p", c: b.c ? 1 : 0, key: "\u0003" + (b.k === "li" ? "li" : "p") + (b.c ? 1 : 0), txt: "\u0003" });
  }
  return out;
}

export function build(tokens) {
  const doc = [];
  let runs = [];
  for (const t of tokens) {
    if (t.end) { doc.push(t.c ? { k: t.k, c: 1, r: runs } : { k: t.k, r: runs }); runs = []; continue; }
    if (t.img) { runs.push({ img: t.img, w: t.w, x: t.x, a: t.a }); continue; }
    const last = runs[runs.length - 1];
    if (last && !last.img && last.a === t.a && fmtOf(last) === fmtOf(t.r)) { last.t += t.t; continue; }
    const r = { t: t.t, a: t.a };
    for (const k of FMT) if (t.r[k]) r[k] = t.r[k];
    runs.push(r);
  }
  if (runs.length) doc.push({ k: "p", r: runs });
  return doc.length ? doc : [{ k: "p", r: [] }];
}

export const clean = (doc) => build(flat(doc));
export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export const isBlank = (doc) => !flat(doc).some((t) => t.img || (t.t && t.t.trim()));

// ───────── Differences ─────────

// For each item of `a`, its place in `b` (-1: not there any more). Shortest edit script (Myers).
export function match(a, b, by = "key") {
  const res = new Int32Array(a.length).fill(-1);
  let p = 0, ea = a.length, eb = b.length;
  while (p < ea && p < eb && a[p][by] === b[p][by]) { res[p] = p; p++; }
  while (ea > p && eb > p && a[ea - 1][by] === b[eb - 1][by]) { ea--; eb--; res[ea] = eb; }
  const n = ea - p, m = eb - p;
  if (!n || !m) return res;
  const max = Math.min(n + m, 3000), off = max + 1, trace = [];
  let v = new Int32Array(2 * max + 3), found = -1;
  for (let d = 0; d <= max && found < 0; d++) {
    for (let k = -d; k <= d; k += 2) {
      let x = k === -d || (k !== d && v[off + k - 1] < v[off + k + 1]) ? v[off + k + 1] : v[off + k - 1] + 1;
      let y = x - k;
      while (x < n && y < m && a[p + x][by] === b[p + y][by]) { x++; y++; }
      v[off + k] = x;
      if (x >= n && y >= m) { found = d; break; }
    }
    trace.push(v.slice(off - d - 1, off + d + 2));
  }
  if (found < 0) return res; // Nothing in common worth looking for: everything in between was rewritten.
  let x = n, y = m;
  for (let d = found; d > 0; d--) {
    const t = trace[d - 1], at = (k) => (Math.abs(k) <= d - 1 ? t[k + d] : -1), k = x - y;
    const pk = k === -d || (k !== d && at(k - 1) < at(k + 1)) ? k + 1 : k - 1, px = at(pk), py = px - pk;
    while (x > px && y > py && x > 0 && y > 0 && a[p + x - 1][by] === b[p + y - 1][by]) { x--; y--; res[p + x] = p + y; }
    x = px; y = py;
  }
  while (x > 0 && y > 0) { x--; y--; res[p + x] = p + y; }
  return res;
}

// Both authors changed the page since `base`: keeps what each of them wrote.
export function merge(base, mine, theirs) {
  const B = flat(base), M = flat(mine), T = flat(theirs), bm = match(B, M), bt = match(B, T), out = [];
  let i = 0, m = 0, t = 0;
  while (i <= B.length) {
    // Next item that nobody touched.
    let j = i;
    while (j < B.length && (bm[j] < 0 || bt[j] < 0)) j++;
    const me = j < B.length ? bm[j] : M.length, te = j < B.length ? bt[j] : T.length;
    const keptM = new Set(), keptT = new Set();
    for (let q = i; q < j; q++) { if (bm[q] >= 0) keptM.add(bm[q]); if (bt[q] >= 0) keptT.add(bt[q]); }
    const part = (X, from, to) => X.slice(from, to), sig = (l) => l.map((w) => w.key).join("\u0004");
    const bp = B.slice(i, j), mp = part(M, m, me), tp = part(T, t, te), bs = sig(bp), ms = sig(mp), ts = sig(tp);
    if (ms === bs || ms === ts) out.push(...tp);
    else if (ts === bs) out.push(...mp);
    else if (mp.map((w) => w.txt).join("\u0004") === tp.map((w) => w.txt).join("\u0004")) out.push(...mp); // same words, two looks
    else {
      const addM = mp.filter((_, q) => !keptM.has(m + q)), addT = tp.filter((_, q) => !keptT.has(t + q));
      const real = (l) => l.some((w) => !w.end && (w.img || w.t.trim()));
      out.push(...addM);
      if (real(addM) && real(addT)) {
        const last = addM[addM.length - 1], first = addT[0];
        // Two sentences written at the same place: one paragraph each at the end of a paragraph, a space in the middle.
        if (!last.end && !first.end) out.push(j >= B.length || B[j].end || addT.some((w) => w.end) ? { ...(B[j] && B[j].end ? B[j] : { end: 1, k: "p", c: 0, key: "\u0003p0", txt: "\u0003" }) } : { t: " ", r: { a: last.a }, a: last.a, key: " ", txt: " " });
      }
      out.push(...addT);
    }
    if (j < B.length) out.push(M[me]);
    i = j + 1; m = me + 1; t = te + 1;
    if (j >= B.length) break;
  }
  // An image moved by both, or moved by one and resized by the other, stays in one place.
  const once = new Set();
  const left = out.filter((w) => !w.img || (!once.has(w.img) && once.add(w.img)));
  // An image that had its own line keeps it.
  const alone = (X) => new Set(X.filter((w, q) => w.img && X[q + 1].end && (!q || X[q - 1].end)).map((w) => w.img)), am = alone(M), at = alone(T), all = [];
  const cut = { end: 1, k: "p", c: 0 };
  left.forEach((w, q) => {
    const own = w.img && (am.has(w.img) || at.has(w.img)), prev = left[q - 1], next = left[q + 1];
    if (own && prev && !prev.end && !prev.img) all.push(cut);
    all.push(w);
    if (own && next && !next.end && !next.img) all.push(cut);
  });
  return build(all);
}

// Places (in flat(doc)) of what the other author wrote since `seen` (null: page never opened).
export function news(seen, doc, me) {
  const N = flat(doc), res = new Set(), known = new Set();
  if (seen) for (const q of match(flat(seen), N, "txt")) if (q >= 0) known.add(q);
  N.forEach((w, q) => { if (!w.end && w.a !== me && !known.has(q)) res.add(q); });
  // A space alone is not news, except between two new words.
  for (const q of [...res]) if (N[q].t && !N[q].t.trim() && !(res.has(q - 1) && res.has(q + 1))) res.delete(q);
  return res;
}

// Did `me` add anything worth a dot for the other author?
export const adds = (base, doc, me) => {
  const N = flat(doc), known = new Set(match(flat(base), N, "txt"));
  return N.some((w, q) => !w.end && w.a === me && !known.has(q) && (w.img || w.t.trim()));
};

// Where the writing cursor goes when a page changes: `pos` = { at: index in flat(from), o: characters inside it }.
export function follow(from, to, pos) {
  const A = flat(from), B = flat(to), mt = match(A, B);
  if (pos.at < A.length && mt[pos.at] >= 0) return { at: mt[pos.at], o: pos.o };
  for (let q = Math.min(pos.at, A.length) - 1; q >= 0; q--) if (mt[q] >= 0) return { at: Math.min(mt[q] + 1, B.length - 1), o: 0 };
  return { at: 0, o: 0 };
}
