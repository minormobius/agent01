// The lie of the land: 2.4 kilometres by 3.2 of river plain, worked out on demand
// from a few formulas, so the whole place exists at once and none of it is stored.
//
// Cerrejón's rocks are coal, black mud and river sand, laid down flat and wet on a
// low coast: lakes, swamps, channels and their banks, with the sea's influence
// fading upwards through the pile (Jaramillo et al. 2007; Wing et al. 2009). That is
// the kind of place this is. Where each bend lies is ours.
//
// x runs west to east, z north to south, metres. The river runs north, to an estuary.
// y = 0 is an ordinary bank's foot. The river rises and falls through the year, and
// at high water it walks into the forest.

import { clamp, lerp, smooth, noise2, fbm, hash2 } from './maths.js';

export const WIDE = 2400, LONG = 3200, W2 = WIDE / 2, L2 = LONG / 2;
export const EDGE = { west: -1120, east: 1120, north: -1500, south: 1520 };
export const LOW = -.95, HIGH = 1.50;                         // the water table, end of the low season and top of the flood

// ------------------------------------------------------------------- rivers
/** The big river's line: x for a given z. */
export const mainX = (z) => 30 + 250 * Math.sin(z * .0031 + .5) + 88 * Math.sin(z * .0083 + 2.0) + 20 * Math.sin(z * .0227 + 1.1);
const dMain = (z) => .775 * Math.cos(z * .0031 + .5) + .7304 * Math.cos(z * .0083 + 2) + .454 * Math.cos(z * .0227 + 1.1);
const wave = (z, a, b, c) => a * Math.sin(z * b + c);
/** Beside it: two channels that leave and come back, and three lakes that were bends once. old: cut off, still water. */
const SIDE = [
  { x: (z) => 300 * Math.sin((z + 900) / 900 * Math.PI) + wave(z, 30, .021, .4) + wave(z, 9, .053, 2), a: -900, b: 0, w: 9, bed: -3.3 },
  { x: (z) => -330 * Math.sin((z - 150) / 1000 * Math.PI) + wave(z, 34, .019, 1.7) + wave(z, 10, .047, 0), a: 150, b: 1150, w: 10, bed: -3.4 },
  { x: (z) => -470 * Math.sin((z + 820) / 620 * Math.PI), a: -760, b: -260, w: 19, bed: -3.0, old: 1 },
  { x: (z) => 560 * Math.sin((z - 260) / 640 * Math.PI), a: 340, b: 830, w: 21, bed: -3.1, old: 1 },
  { x: (z) => 640 + 90 * Math.sin((z - 1010) / 420 * Math.PI), a: 1060, b: 1390, w: 16, bed: -2.7, old: 1 },
];
/** Creeks, roofed over by the trees: z for a given x, from the edge to the river. */
const SPUR = [[-1180, -1], [-170, -1], [760, -1], [1330, -1], [-1050, 1], [-420, 1], [240, 1], [960, 1]].map(([z0, side], i) => ({ z0, side, i, w: 3.0 + .5 * (i % 3), z: (x) => z0 + 95 * Math.sin(x * .0045 + i * 1.9) + 26 * Math.sin(x * .019 + i) + 7 * Math.sin(x * .061 + i * 2) }));
const scour = (s, k) => { const n = noise2(s * .012 + k * 7.3, k * 3.1 + .5); return n > .1 ? 1.5 * smooth(.1, .62, n) : -.35 * smooth(-.05, -.5, n); };

const HIT = { d: 0, w: 1, bed: 0, old: 0, s: 0, side: 0 };
/** The nearest channel: signed metres outside its bank (negative inside), its half-width and bed. */
export function channel(x, z, out = HIT) {
  const m = mainX(z), dm = dMain(z), sea = smooth(-1180, -1560, z);
  let w = 27 + 6 * Math.sin(z * .013 + 1) + 120 * sea, d = Math.abs(x - m) / Math.sqrt(1 + dm * dm) - w; out.d = d; out.w = w; out.bed = -5.2 - scour(z, 0) * 1.3 + 1.2 * sea; out.old = 0; out.s = z; out.side = x - m;
  for (let i = 0; i < SIDE.length; i++) {
    const c = SIDE[i], over = z < c.a ? c.a - z : z > c.b ? z - c.b : 0; if (over > 130 || over && !c.old) continue; const Z = clamp(z, c.a, c.b), X = mainX(Z) * (c.old ? .55 : 1) + c.x(Z); if (Math.abs(x - X) > 260) continue; const e = 7, Zb = Math.min(c.b, Z + e), Za = Math.max(c.a, Zb - e), k = ((mainX(Zb) - mainX(Za)) * (c.old ? .55 : 1) + c.x(Zb) - c.x(Za)) / Math.max(Zb - Za, 1), W = c.w * (.82 + .25 * Math.sin(z * .023 + i)) * (c.old ? 1 - .5 * smooth(40, 0, Math.min(Z - c.a, c.b - Z)) : 1), q = over ? Math.hypot(x - X, over) : Math.abs(x - X) / Math.sqrt(1 + k * k); d = q - W;
    if (d < out.d) { out.d = d; out.w = W; out.old = c.old || 0; out.s = z; out.side = x - X; out.bed = c.bed - scour(z, i + 1) * .8; }
  }
  for (let i = 0; i < SPUR.length; i++) {
    const c = SPUR[i]; if (c.side < 0 ? x > m : x < m) continue; const Z = c.z(x); if (Math.abs(z - Z) > 260) continue; const k = (c.z(x + 5) - Z) / 5; d = Math.abs(z - Z) / Math.sqrt(1 + k * k) - c.w; if (d < out.d) { out.d = d; out.w = c.w; out.old = 2; out.s = x; out.side = z - Z; out.bed = -1.75 - scour(x, i + 9) * .8; }
  }
  return out;
}

// ------------------------------------------------------------------ heights
const C0 = { d: 0, w: 1, bed: 0, old: 0, s: 0, side: 0 };
/** How high and dry the country is, 0 back swamp … 1 the ridges that never flood. */
export const highness = (x, z, d) => clamp(smooth(.02, .42, fbm(x * .0043 + 11, z * .0043 - 5, 3)) * smooth(30, 110, d) + smooth(880, 1190, Math.abs(x) + 60 * noise2(z * .006, 3)) * .9);
export function heightAt(x, z, want) {
  const c = channel(x, z, C0), a = c.d, hi = highness(x, z, a), broad = noise2(x * .0062 + 3, z * .0062), fine = noise2(x * .11, z * .11), sea = smooth(-1150, -1480, z);
  const levee = Math.exp(-(((a - 11) / 13) ** 2)) * (c.old === 2 ? .35 : c.old ? .6 : 1), hollow = smooth(.28, .62, fbm(x * .013 - 7, z * .013 + 2, 2)) * (1 - hi) * smooth(18, 50, a);
  let h = .62 + .34 * broad + 1.25 * levee + 3.6 * hi + 1.6 * hi * smooth(.1, .7, broad) - 1.75 * hollow + .11 * fine + .05 * noise2(x * .43, z * .43); h = lerp(h, Math.min(h, .35 + .25 * broad), sea * .85);
  // mounds round the feet of old trees, and the pits beside them
  const q = noise2(x * .055 + 30, z * .055); h += .26 * smooth(.35, .8, q) - .20 * smooth(-.45, -.8, q);
  const bank = c.old === 2 ? 5 + Math.max(0, h - 1) * .8 : c.old ? 11 : 8 + 9 * smooth(-.4, .7, Math.sin(c.s * .019 + 1.1) * Math.sign(c.side));
  if (a < bank) { const bed = c.bed + .22 * noise2(x * .07, z * .07), lip = c.old === 2 ? Math.min(-.55, bed + .9) : -1.15; h = a < 0 ? lerp(bed, lip, smooth(.35, 1, 1 + a / c.w)) : lerp(lip, h, smooth(0, 1, a / bank)); }
  if (want) { want.river = a; want.old = c.old; want.w = c.w; want.sideSign = Math.sign(c.side); want.high = hi; want.hollow = hollow; want.sea = sea; want.h = h; }
  return h;
}

// ------------------------------------------------------------------- overhead
/** Where an old tree has come down, and light comes in: [x, z, radius] or null, one chance per 70 m square. */
const GAP = 70; export function gapIn(i, j) { const r = hash2(i * 3 + 101, j * 7 - 55); if (r > .46) return null; return [(i + .2 + .6 * hash2(i, j + 900)) * GAP, (j + .2 + .6 * hash2(i + 900, j)) * GAP, 7 + 8 * hash2(i - 300, j + 41)]; }
export function gapAt(x, z) { let g = 0; const i = Math.floor(x / GAP), j = Math.floor(z / GAP); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const q = gapIn(i + a, j + b); if (q) g = Math.max(g, smooth(q[2] + 3, q[2] - 3, Math.hypot(x - q[0], z - q[1]) + 2.2 * noise2(x * .21, z * .21))); } return g; }
/** How closed the roof is, 0 open sky … 1 shut. Rivers are open, creeks are not. q: what heightAt found here. */
export function coverAt(x, z, q) { const c = q || channel(x, z, {}), d = q ? q.river : c.d, w = c.w, narrow = smooth(6.5, 4, w), open = smooth(3, -8, d + 2.5 * noise2(x * .09, z * .09)) * (1 - narrow), sea = q ? q.sea : smooth(-1150, -1480, z); return clamp((1 - open) * (1 - gapAt(x, z)) * (1 - .55 * sea)); }
/** Floating fern: how thickly it covers still water, 0 … 1. None where the current runs. */
export function matAt(x, z, q) { const c = q || channel(x, z, {}), d = q ? q.river : c.d, n = fbm(x * .021 + 60, z * .021, 2), still = c.old === 1 ? 1 : c.old === 2 ? .55 : d > 0 ? .5 : smooth(-c.w * .45, -1, d) * (c.w < 16 ? .8 : .55); return still * smooth(.18, -.15, n - .34 * (c.old === 1 ? 1 : 0)) * smooth(-.35, .2, fbm(x * .11, z * .11, 2) + .15); }

// ------------------------------------------------------------- the ground underfoot
// The finest mesh has a corner every metre. Bellies, feet, plants and triangles all
// read the same corners, so nothing floats and nothing sinks.
const CB = 15, CN = 1 << CB, ck = new Int32Array(CN).fill(0x7fffffff), cj = new Int32Array(CN), cv = new Float32Array(CN);
export function corner(i, j) { const h = ((i * 73856093) ^ (j * 19349663)) & (CN - 1); if (ck[h] === i && cj[h] === j) return cv[h]; const v = heightAt(i, j); ck[h] = i; cj[h] = j; cv[h] = v; return v; }
export function ground(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, b = corner(i + 1, j), c = corner(i, j + 1); if (u + v < 1) { const a = corner(i, j); return a + (b - a) * u + (c - a) * v; } const d = corner(i + 1, j + 1); return d + (c - d) * (1 - u) + (b - d) * (1 - v); }
export const slopeAt = (x, z, e = 1.5) => Math.hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)) / (2 * e);

/** The height of the river through a year, 0 = it begins to rise. Up over a third of the year, then down slowly. */
export const table = (y) => { y -= Math.floor(y); return y < .30 ? lerp(LOW, HIGH, smooth(0, .30, y)) : y < .46 ? HIGH : lerp(HIGH, LOW, smooth(.46, 1, y)); };
/** Points along every channel, with the height of the bed. */
export function reaches(step = 30) { const P = [], walk = (at, from, to) => { for (let s = from; s <= to; s += step) { const [x, z] = at(s), c = channel(x, z, {}); if (x > EDGE.west && x < EDGE.east && z > EDGE.north && z < EDGE.south) P.push({ x, z, bed: c.bed, w: c.w, old: c.old }); } }; walk((z) => [mainX(z), z], -1480, 1500); SIDE.forEach((c) => walk((z) => [mainX(z) * (c.old ? .55 : 1) + c.x(z), z], c.a + 20, c.b - 20)); SPUR.forEach((c) => { const m = mainX(c.z(0)); c.side < 0 ? walk((x) => [x, c.z(x)], -W2 + 60, m - 45) : walk((x) => [x, c.z(x)], m + 45, W2 - 60); }); return P; }
/** Every channel as a line, for drawing it on a map. */
export function courses(step = 20) { const out = [], walk = (kind, at, from, to) => { const pts = []; for (let s = from; s <= to; s += step) { const [x, z] = at(s), c = channel(x, z, {}); pts.push({ x, z, bed: c.bed, w: c.w }); } out.push({ kind, pts }); }; walk('main', (z) => [mainX(z), z], -1600, 1600); SIDE.forEach((c) => walk(c.old ? 'old' : 'side', (z) => [mainX(z) * (c.old ? .55 : 1) + c.x(z), z], c.a, c.b)); SPUR.forEach((c) => { const m = mainX(c.z(0)); c.side < 0 ? walk('spur', (x) => [x, c.z(x)], -W2, m) : walk('spur', (x) => [x, c.z(x)], m, W2); }); return out; }
