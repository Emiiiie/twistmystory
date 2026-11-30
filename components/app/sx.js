// @ts-nocheck
// Turns an inline CSS string ("color:red;font-size:12px") into a React style object.
const cache = new Map();

function split(css) {
  const out = [];
  let depth = 0, quote = null, cur = "";
  for (const ch of css) {
    if (quote) { if (ch === quote) quote = null; }
    else if (ch === "'" || ch === '"') quote = ch;
    else if (ch === "(") depth++;
    else if (ch === ")") depth--;
    else if (ch === ";" && depth === 0) { out.push(cur); cur = ""; continue; }
    cur += ch;
  }
  out.push(cur);
  return out;
}

export function sx(css) {
  if (!css) return undefined;
  let o = cache.get(css);
  if (o) return o;
  o = {};
  for (const decl of split(css)) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    const val = decl.slice(i + 1).trim();
    if (!prop) continue;
    const key = prop.startsWith("--") ? prop : prop.replace(/^-ms-/, "ms-").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    o[key] = val;
  }
  if (cache.size > 5000) cache.clear();
  cache.set(css, o);
  return o;
}
