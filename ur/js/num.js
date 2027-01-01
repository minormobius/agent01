// Ur III numbers. Five counting systems share a handful of signs; what a sign is worth
// depends on what it counts. Everything is kept as an exact integer of TICKS so that
// thirds, sixths and grains add without rounding: 1 sila (or mina, or sheep) = 10800 ticks.
import { bare, lost } from './atf.js';
export const TICK = 10800;
const SIGN = { disz: 1, asz: 1, u: 10, gesz2: 60, "gesz'u": 600, szar2: 3600, "szar'u": 36000, szargal: 216000 };
const CAP = { barig: 60, ban2: 10 }, AREA = { iku: 100, ubu: 50, esze3: 600, bur3: 1800, "bur'u": 18000, szar2: 108000, "szar'u": 1080000 };
// unit → [dimension, size]
const UNIT = { sila3: ['v', 1], gin2: ['s', 1 / 60], 'ma-na': ['w', 1], gu2: ['w', 60], gur: ['v', 300], sar: ['a', 1] };
const NUM = /^(\d+)(?:\/(\d+))?\(([a-z0-9'@]+)\)(-[a-z].*)?$/;
export const isNum = (w) => NUM.test(bare(w));

// Read the quantity starting at word i. Returns null, or
// { from, to, v (ticks), dim: n count | v volume | w weight | a area | s shekels of either, lost, unsure, restored, signs, tail }
export function quantity(w, i) {
  const at = i, nums = []; let dim = '', gone = false, unsure = false, restored = false, minus = false, tail = '', open = false;
  for (; i < w.length; i++) {
    const r = w[i], b = bare(r); if (r.includes('[')) open = true;
    const m = NUM.exec(b);
    if (m) { if (m[4]) tail = m[4]; nums.push({ n: +m[1], d: +(m[2] || 1), s: m[3].replace(/@[a-z]$/, ''), minus, i }); minus = false; if (/\?/.test(r)) unsure = true; if (open) restored = true; if (r.includes(']')) open = false; if (m[4]) { i++; break; } continue; }
    if (/^n(\(.*\))?$/.test(b) && (nums.length || /^\[?n/.test(r))) { gone = true; nums.push({ n: 0, d: 1, s: 'disz', i }); if (r.includes(']')) open = false; continue; }
    if (b === 'la2' && nums.length && isNum(w[i + 1] || '')) { minus = true; continue; }
    const u = /^(sila3|gin2|ma-na|gu2|gur|sar)(-.*)?$/.exec(b);
    if (u && nums.length && (u[1] !== 'gu2' || i + 1 >= w.length || !/^gu/.test(bare(w[i + 1] || '')))) { nums.push({ unit: u[1], i }); if (r.includes(']')) open = false; if (u[2] && u[2] !== '-bi') { tail = u[2]; i++; break; } continue; }
    // grains of silver: "15 sze" only straight after shekels or before silver
    if (b === 'sze' && nums.length && /^ku3/.test(bare(w[i + 1] || ''))) { nums.push({ unit: 'sze', i }); continue; }
    break;
  }
  if (!nums.length || nums.every((x) => x.unit)) return null;
  const has = (k) => nums.some((x) => x.s in k), gur = nums.some((x) => x.unit === 'gur') || bare(w[i] || '') === 'gur' || (bare(w[i + 1] || '') === 'gur' && !isNum(w[i])), area = nums.some((x) => x.s === 'iku' || x.s === 'esze3' || x.s === 'bur3' || x.s === 'ubu' || x.s === "bur'u"), cap = gur || has(CAP);
  let v = 0, buf = [];
  const val = (x, mult) => (x.minus ? -1 : 1) * Math.round(TICK * x.n * mult / x.d);
  const flush = (mult) => { for (const x of buf) v += val(x, SIGN[x.s] === undefined ? NaN : SIGN[x.s] * mult); buf = []; };
  for (let k = 0; k < nums.length; k++) {
    const x = nums[k];
    if (x.unit) { if (x.unit === 'gur') { flush(300); dim = 'v'; } else if (x.unit === 'sze') { flush(1 / 10800); dim = !dim || dim === 's' ? 'w' : dim; } else { const [d, s] = UNIT[x.unit]; flush(s); if (!dim || dim === 's') dim = d; } continue; }
    if (x.s in CAP) { if (buf.length) flush(300); v += val(x, CAP[x.s]); dim = 'v'; continue; }
    if (area && x.s in AREA) { v += val(x, AREA[x.s]); dim = 'a'; continue; }
    if (cap && x.s === 'asz') { v += val(x, 300); dim = 'v'; continue; }
    buf.push(x);
  }
  if (buf.length) { const unitLeft = nums.at(-1).unit; flush(gur && !unitLeft && !buf.every((x) => x.s === 'disz' && nums.length > 1) ? 300 : 1); }
  if (gur) dim = 'v';
  if (!Number.isFinite(v)) return null;
  // a bare "1(asz)" in a grain account is one gur; the caller decides when that applies
  const count = !dim, fam = has({ asz: 1 }) ? 'asz' : has({ disz: 1 }) ? 'disz' : '';
  return { from: at, to: i, v, dim: dim || 'n', gur, fam, asGur: count && fam !== 'disz' ? v * 300 : null, lost: gone, unsure, restored, tail };
}

const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });
const FR = [[1 / 2, '½'], [1 / 3, '⅓'], [2 / 3, '⅔'], [1 / 4, '¼'], [3 / 4, '¾'], [1 / 6, '⅙'], [5 / 6, '⅚']];
export const figure = (x) => { const s = Math.abs(x), n = Math.floor(s + 1e-9), f = s - n; if (f < 1e-9) return nf.format(x); for (const [v, c] of FR) if (Math.abs(f - v) < 1e-6) return (x < 0 ? '−' : '') + (n ? nf.format(n) : '') + c; return nf.format(x); };
// ticks → words a reader knows. Volumes in sila (about a litre), weights in shekels below a mina.
export function say(v, dim) {
  const x = v / TICK;
  if (dim === 's') return Math.abs(x) < 1 ? figure(x * 60) + ' shekels' : figure(x);
  if (dim === 'v') return Math.abs(x) < 1 ? figure(x * 60) + ' shekels' : figure(x) + ' sila';
  if (dim === 'w') return Math.abs(x) < 1 ? figure(x * 60) + ' shekels' : Math.abs(x) >= 60 ? figure(x / 60) + ' talents' : figure(x) + (x === 1 ? ' mina' : ' minas');
  if (dim === 'a') return Math.abs(x) >= 100 ? figure(x / 100) + ' iku' : figure(x) + ' sar';
  return figure(x);
}
export { lost };
