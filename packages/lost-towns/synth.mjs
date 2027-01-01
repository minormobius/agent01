// A made-up kingdom where distance really does govern who is named with whom: same towns, invented counts.
import { km } from './model.mjs';
export function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export function kingdom(E, seed, { slope = 1.5, k = 4, speed = 12, spread = 0.3 } = {}) {
  const u = rng(seed), n01 = () => Math.sqrt(-2 * Math.log(u() + 1e-12)) * Math.cos(2 * Math.PI * u()), gam = (a) => { if (a < 1) return gam(a + 1) * u() ** (1 / a); const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d); for (;;) { const x = n01(), v = (1 + c * x) ** 3; if (v > 0 && Math.log(u() + 1e-12) < 0.5 * x * x + d - d * v + d * Math.log(v)) return d * v; } };
  const poi = (m) => { if (m > 500) return Math.max(0, Math.round(m + Math.sqrt(m) * n01())); const e = Math.exp(-m); let q = 1, i = -1; do { q *= u(); i++; } while (q > e); return i; }, draw = (m) => poi(gam(k) * m / k);
  const T = Object.keys(E.at), size = Object.fromEntries(T.map((t) => [t, 2 + n01() * 0.8])), f = (a, b) => slope * Math.log(Math.max(km(E.at[a], E.at[b]), 10) / 60), pair = {}, spot = {};
  T.forEach((a, i) => T.slice(i + 1).forEach((b) => { pair[a + '|' + b] = draw(Math.exp(size[a] + size[b] - 1 - f(a, b))); }));
  for (const s of Object.keys(E.spot).filter((q) => E.at[q])) { spot[s] = { tablets: 1000, names: {} }; for (const t of T) if (t !== s) spot[s].names[t] = draw(Math.exp(size[t] + 1 - f(s, t))); }
  const legs = E.legs.filter((l) => l.kind === 'one way' && E.at[l.from] && E.at[l.to]).map((l) => ({ ...l, days: km(E.at[l.from], E.at[l.to]) / speed * Math.exp(spread * n01()) }));
  return { ...E, pair, spot, legs };
}
