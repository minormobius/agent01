// Where could a town be, given who it travels to, who it is named with, and whose archive names it?
// Pure functions, no dependencies. Distances are straight lines in km.
const RAD = Math.PI / 180;
export const km = (a, b) => { const x = (a[0] - b[0]) * Math.cos(31.8 * RAD) * 111.32, y = (a[1] - b[1]) * 110.9; return Math.hypot(x, y); };
const L = (d) => Math.log(Math.max(d, 10)); // below 10 km, nearer makes no difference
const med = (v) => { const s = [...v].sort((a, b) => a - b), n = s.length; return n ? (n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2) : NaN; };
const lg = (x) => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 1.208650973866179e-3, -5.395239384953e-6]; let y = x, t = x + 5.5; t -= (x + 0.5) * Math.log(t); let s = 1.000000000190015; for (const q of c) s += q / ++y; return -t + Math.log(2.5066282746310005 * s / x); };
// counts with more scatter than chance alone (negative binomial, size k); the part that depends on the mean
const nb = (y, m, k) => y * Math.log(m / (m + k)) - k * Math.log1p(m / k);
const full = (y, m, k) => lg(y + k) - lg(k) - lg(y + 1) + nb(y, m, k);

// cells: [{ r, c, y, d }] ; log mean = row[r] + col[c] - slope * L(d). `same` = rows and columns are one set of towns.
export function gravity(cells, rows, cols, same) {
  const A = new Float64Array(rows), B = same ? A : new Float64Array(cols); let slope = 1, k = 1; const x = cells.map((z) => L(z.d));
  const eta = (z, i) => A[z.r] + B[z.c] - slope * x[i];
  const sweep = () => {
    for (const [V, n, hit] of same ? [[A, rows, (z, j) => z.r === j || z.c === j]] : [[A, rows, (z, j) => z.r === j], [B, cols, (z, j) => z.c === j]]) for (let j = 0; j < n; j++) {
      let g = 0, h = 1e-3; g -= 1e-3 * V[j]; cells.forEach((z, i) => { if (!hit(z, j)) return; const m = Math.exp(eta(z, i)); g += (z.y - m) / (1 + m / k); h += m / (1 + m / k); }); V[j] += Math.max(-2, Math.min(2, g / h)); }
    let g = 0, h = 1e-6; const mx = x.reduce((s, v) => s + v, 0) / x.length; cells.forEach((z, i) => { const m = Math.exp(eta(z, i)), w = 1 / (1 + m / k); g -= (z.y - m) * w * (x[i] - mx); h += m * w * (x[i] - mx) ** 2; }); const step = Math.max(-0.5, Math.min(0.5, g / h)); slope += step; for (let j = 0; j < rows; j++) A[j] += step * mx / (same ? 2 : 1); };
  const ll = (q) => cells.reduce((s, z, i) => s + full(z.y, Math.exp(eta(z, i)), q), 0);
  for (let t = 0; t < 60; t++) { sweep(); if (t % 5 === 4) { let lo = Math.log(0.05), hi = Math.log(50); for (let n = 0; n < 25; n++) { const a = lo + (hi - lo) * 0.382, b = lo + (hi - lo) * 0.618; if (ll(Math.exp(a)) > ll(Math.exp(b))) hi = b; else lo = a; } k = Math.exp((lo + hi) / 2); } }
  return { A, B, slope, k };
}
// best log-likelihood of one town's counts at a cell, its own size left free
const free = (obs, k) => { let a = 0; { let y = 0, m = 0; for (const o of obs) { y += o.y; m += Math.exp(o.e); } a = Math.log((y + 0.5) / m); } for (let t = 0; t < 6; t++) { let g = 0, h = 1e-9; for (const o of obs) { const m = Math.exp(a + o.e), w = 1 / (1 + m / k); g += (o.y - m) * w; h += m * w; } a += Math.max(-2, Math.min(2, g / h)); } let s = 0; for (const o of obs) s += nb(o.y, Math.exp(a + o.e), k); return s; };

export const BOX = { x0: 44.0, x1: 47.2, y0: 30.5, y1: 33.6, step: 3 }; // km
export function grid(box = BOX) { const dx = box.step / (Math.cos(31.8 * RAD) * 111.32), dy = box.step / 110.9, out = []; for (let y = box.y0; y <= box.y1; y += dy) for (let x = box.x0; x <= box.x1; x += dx) out.push([x, y]); return out; }

const BACK = 1.5; // out towed, home faster: a round trip counts as one and a half
export const routes = (legs) => { const o = {}; for (const l of legs) { if (l.kind !== 'one way' && l.kind !== 'there and back') continue; const key = [l.from, l.to].sort().join('|'); (o[key] ||= []).push(Math.log(l.days / (l.kind === 'there and back' ? BACK : 1))); } return Object.entries(o).map(([q, v]) => ({ a: q.split('|')[0], b: q.split('|')[1], n: v.length, y: med(v) })); };

// E: the evidence tables; at: { town: [lon, lat] } for the towns we may use; h: the town to place.
// effort: optional { from(town) -> km-like cost to every cell, pair(a, b) }; straight lines when left out.
export function place(E, at, h, cells = grid(), use = 'ABC', effort = null) {
  const gap = effort ? effort.pair : (a, b) => km(at[a], at[b]);
  const T = Object.keys(at).filter((k) => k !== h), score = new Float64Array(cells.length), D = T.map((t) => (effort ? effort.from(t) : cells.map((c) => km(c, at[t])))), info = {};
  const pair = (a, b) => E.pair[a + '|' + b] ?? E.pair[b + '|' + a] ?? 0;
  if (use.includes('A')) {
    const R = routes(E.legs), known = R.filter((r) => at[r.a] && at[r.b] && r.a !== h && r.b !== h), e = known.map((r) => Math.log(Math.max(gap(r.a, r.b), 5)) - r.y);
    const v = med(e), s = Math.max(0.25, 1.4826 * med(e.map((q) => Math.abs(q - v)))), mine = R.filter((r) => (r.a === h && T.includes(r.b)) || (r.b === h && T.includes(r.a)));
    info.speed = Math.exp(v); info.spread = s; info.routes = mine.length; info.knownRoutes = known.length;
    for (const r of mine) { const d = D[T.indexOf(r.a === h ? r.b : r.a)]; for (let i = 0; i < cells.length; i++) { const z = (Math.log(Math.max(d[i], 5)) - v - r.y) / s; score[i] -= 2 * Math.log(1 + z * z / 3); } }
  }
  if (use.includes('B')) {
    const c = []; T.forEach((a, i) => T.forEach((b, j) => { if (j > i) c.push({ r: i, c: j, y: pair(a, b), d: gap(a, b) }); }));
    const m = gravity(c, T.length, T.length, true); info.companySlope = m.slope;
    for (let i = 0; i < cells.length; i++) score[i] += free(T.map((t, j) => ({ y: pair(h, t), e: m.A[j] - m.slope * L(D[j][i]) })), m.k);
  }
  if (use.includes('C')) {
    const S = Object.keys(E.spot).filter((s) => at[s] && s !== h), c = []; S.forEach((a, i) => T.forEach((b, j) => { if (a !== b) c.push({ r: i, c: j, y: E.spot[a].names[b] || 0, d: gap(a, b) }); }));
    const m = gravity(c, S.length, T.length, false); info.archiveSlope = m.slope; const own = E.spot[h];
    for (let i = 0; i < cells.length; i++) { score[i] += free(S.map((a, j) => ({ y: E.spot[a].names[h] || 0, e: m.A[j] - m.slope * L(D[T.indexOf(a)][i]) })), m.k);
      if (own) score[i] += free(T.map((t, j) => ({ y: own.names[t] || 0, e: m.B[j] - m.slope * L(D[j][i]) })), m.k); }
  }
  let top = -Infinity; for (const s of score) top = Math.max(top, s); let sum = 0; const p = score.map((s) => { const q = Math.exp(s - top); sum += q; return q; }); for (let i = 0; i < p.length; i++) p[i] /= sum;
  let x = 0, y = 0; p.forEach((q, i) => { x += q * cells[i][0]; y += q * cells[i][1]; }); let best = 0; p.forEach((q, i) => { if (q > p[best]) best = i; });
  const order = [...p.keys()].sort((a, b) => p[b] - p[a]); let acc = 0, n = 0; while (acc < 0.8 && n < order.length) acc += p[order[n++]];
  return { at: [x, y], best: cells[best], p, cut: p[order[n - 1]], area: n * BOX.step ** 2, info };
}
export const inside = (r, cells, pt) => { let b = 0, d = Infinity; cells.forEach((c, i) => { const q = km(c, pt); if (q < d) { d = q; b = i; } }); return r.p[b] >= r.cut; };
export const middle = (at, h, w = () => 1) => { let x = 0, y = 0, s = 0; for (const t of Object.keys(at)) if (t !== h) { const q = w(t); x += q * at[t][0]; y += q * at[t][1]; s += q; } return [x / s, y / s]; };
export const median = med;
