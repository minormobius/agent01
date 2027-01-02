// The lie of the land: four kilometres by three, a river valley cut into a low
// coastal plain, and the sea at the end of it. Worked out on demand from a few
// formulas, so the whole place exists at once and none of it is stored.
//
// Hell Creek's rocks are the floodplains, bends, ponds and swamps of rivers that ran
// to a shallow sea close by (Fowler 2020; Kaskes 2016; Hoganson & Murphy 2002). Ours
// is a valley like the one at Tanis: cut deep, steep at the sides, and open to the
// seaway at its lower end, so that something can come up it (DePalma et al. 2019;
// LeVeque et al. 2024). Where each bend lies is ours.
//
// x runs west to east, z north to south, metres. The river runs east. y = 0 is
// ordinary water. The valley floor stands a metre or two above that, and the plain
// it is cut into about twelve.

import { clamp, lerp, smooth, noise2, fbm } from './maths.js';

export const WIDE = 4000, LONG = 3200, W2 = WIDE / 2, L2 = LONG / 2;
export const EDGE = { west: -1900, east: 1640, north: -1500, south: 1500 };
export const LOW = -.85, HIGH = .40, FLOOD = .95, PLAIN = 12;      // the river at the end of summer, in spring, in a flood; the plain

// ------------------------------------------------------------------- rivers
/** The middle of the valley, and the river's own line in it: z for a given x. */
export const valleyZ = (x) => -30 + 190 * Math.sin(x * .0019 + .6) + 60 * Math.sin(x * .0044 + 2);
export const mainZ = (x) => valleyZ(x) + 150 * Math.sin(x * .0079 + .4) * smooth(1700, 1300, x) + 42 * Math.sin(x * .0171 + 2.1) + 9 * Math.sin(x * .047);
const SIDE = [
  // channels that leave and come back, and two lakes that were bends once
  { z: (x) => 175 * Math.sin((x + 1250) / 720 * Math.PI), a: -1250, b: -530, w: 8, bed: -2.5 },
  { z: (x) => -185 * Math.sin((x - 180) / 800 * Math.PI), a: 180, b: 980, w: 9, bed: -2.6 },
  { z: (x) => -235 * Math.sin((x + 660) / 430 * Math.PI), a: -610, b: -280, w: 17, bed: -2.3, old: 1 },
  { z: (x) => 225 * Math.sin((x - 640) / 460 * Math.PI), a: 690, b: 1050, w: 19, bed: -2.4, old: 1 },
];
/** Creeks off the plain: x for a given z, from the edge down to the river. side −1 comes in from the north. */
const SPUR = [[-1560, -1], [-760, -1], [60, -1], [880, -1], [-1180, 1], [-330, 1], [470, 1], [1230, 1]].map(([x0, side], i) => ({ x0, side, i, w: 2.6 + .4 * (i % 3), x: (z) => x0 + 78 * Math.sin(z * .0052 + i * 1.9) + 24 * Math.sin(z * .019 + i) + 6 * Math.sin(z * .061 + i * 2) }));
const scour = (s, k) => { const n = noise2(s * .011 + k * 7.3, k * 3.1 + .5); return n > .1 ? 1.3 * smooth(.1, .62, n) : -.4 * smooth(-.05, -.5, n); };

const HIT = { d: 0, w: 1, bed: 0, old: 0, s: 0, side: 0 };
/** The nearest channel: signed metres outside its bank (negative inside), its half-width and bed. */
export function channel(x, z, out = HIT) {
  const m = mainZ(x), dm = (mainZ(x + 4) - mainZ(x - 4)) / 8, sea = smooth(1180, 1620, x);
  let w = 27 + 7 * Math.sin(x * .012 + 1) + 150 * sea * sea, d = Math.abs(z - m) / Math.sqrt(1 + dm * dm) - w; out.d = d; out.w = w; out.bed = -3.6 - scour(x, 0) * 1.3 - .6 * sea; out.old = 0; out.s = x; out.side = z - m;
  for (let i = 0; i < SIDE.length; i++) {
    const c = SIDE[i], over = x < c.a ? c.a - x : x > c.b ? x - c.b : 0; if (over > 120 || over && !c.old) continue; const X = clamp(x, c.a, c.b), f = (u) => (c.old ? valleyZ(u) : mainZ(u)) + c.z(u), Z = f(X); if (Math.abs(z - Z) > 240) continue; const e = 7, b = Math.min(c.b, X + e), a = Math.max(c.a, b - e), k = (f(b) - f(a)) / Math.max(b - a, 1), W = c.w * (.82 + .25 * Math.sin(x * .023 + i)) * (c.old ? 1 - .5 * smooth(40, 0, Math.min(X - c.a, c.b - X)) : 1), q = over ? Math.hypot(z - Z, over) : Math.abs(z - Z) / Math.sqrt(1 + k * k); d = q - W;
    if (d < out.d) { out.d = d; out.w = W; out.old = c.old || 0; out.s = x; out.side = z - Z; out.bed = c.bed - scour(x, i + 1) * .7; }
  }
  for (let i = 0; i < SPUR.length; i++) {
    const c = SPUR[i]; if (c.side < 0 ? z > m : z < m) continue; const X = c.x(z); if (Math.abs(x - X) > 240) continue; const k = (c.x(z + 5) - X) / 5; d = Math.abs(x - X) / Math.sqrt(1 + k * k) - c.w; if (d < out.d) { out.d = d; out.w = c.w; out.old = 2; out.s = z; out.side = x - X; out.bed = -1.15 - scour(z, i + 9) * .5; }
  }
  return out;
}

// ------------------------------------------------------------------ heights
/** Up on the plain (1) or down on the valley floor (0). */
export function plain(x, z) { const e = Math.abs(z - valleyZ(x)) + 44 * noise2(x * .0085, z * .0085) + 15 * noise2(x * .031, z * .031 + 4), V = 285 + 46 * Math.sin(x * .0037 + 1) + 90 * smooth(900, 1600, x); return smooth(V, V + 78, e); }
const C0 = { d: 0, w: 1, bed: 0, old: 0, s: 0, side: 0 };
export function heightAt(x, z, want) {
  const c = channel(x, z, C0), a = c.d, hi = plain(x, z), broad = noise2(x * .0058 + 3, z * .0058), fine = noise2(x * .11, z * .11), coast = x + 60 * noise2(z * .006 + 7, 2) + 17 * noise2(z * .027, 5), sea = smooth(1560, 1700, coast);
  const levee = Math.exp(-(((a - 11) / 14) ** 2)) * (c.old === 2 ? .3 : c.old ? .6 : 1), hollow = smooth(.16, .5, fbm(x * .011 - 7, z * .011 + 2, 2)) * (1 - hi) * smooth(20, 60, a);
  let h = .98 + .36 * broad + 1.0 * levee - 1.35 * hollow + .10 * fine + .05 * noise2(x * .43, z * .43);
  if (hi > 0) h += hi * (PLAIN - 1.2 + 2.6 * fbm(x * .0042 + 20, z * .0042, 3) + 1.0 * fbm(x * .019, z * .019, 2)) + hi * (1 - hi) * 5 * fbm(x * .03, z * .03 - 3, 2);
  const q = noise2(x * .055 + 30, z * .055); h += .22 * smooth(.35, .8, q) - .16 * smooth(-.45, -.8, q);
  // the bluff at the end of the plain, the beach, and the bed of the sea
  const beach = smooth(1395, 1500, coast + 30 * noise2(z * .012, 9)); if (beach > 0) h = lerp(h, Math.min(h, .95 + .35 * broad + .12 * fine + .35 * smooth(1560, 1520, coast)), beach); if (sea > 0) h = lerp(h, -1.5 - 5.2 * smooth(1660, 2050, coast) + .3 * broad, sea);
  const lift = Math.max(0, h - 1.3) * (c.old === 2 ? .66 : 1), bank = c.old === 2 ? 6 + lift * 1.6 : c.old ? 12 : 8 + 10 * smooth(-.4, .7, Math.sin(c.s * .0079 + .4 + Math.PI / 2) * Math.sign(-c.side));
  if (a < bank) { const bed = c.bed + lift + .2 * noise2(x * .07, z * .07), lip = c.old === 2 ? bed + .55 : -1.0; h = Math.min(h, a < 0 ? lerp(bed, lip, smooth(.35, 1, 1 + a / c.w)) : lerp(lip, h, smooth(0, 1, a / bank))); }
  if (want) { want.river = a; want.old = c.old; want.w = c.w; want.sideSign = Math.sign(c.side); want.high = hi; want.hollow = hollow; want.sea = smooth(1470, 1560, coast); want.h = h; want.s = c.s; }
  return h;
}
/** Sand: the inside of the big river's bends, and the beach. */
export const sandy = (x, z, q) => Math.max(q.sea, q.old || q.w < 20 ? 0 : smooth(-9, -2, q.river) * smooth(13, 5, q.river) * smooth(-.1, .6, -Math.sin(q.s * .0079 + .4) * q.sideSign));

// ------------------------------------------------------------------- woods
/** How wooded a spot is, 0 an open glade … 1 shut. Dinosaurs kept it open (Weaver et al. 2025); how open is ours. q: what heightAt found here. */
export function woodAt(x, z, q) { const d = q.river, n = fbm(x * .0088 + 40, z * .0088, 3) + .35 * noise2(x * .041, z * .041); return clamp(smooth(-.20, .24, n + .16 * smooth(60, 8, d) * (q.old === 2 ? 1.5 : 1) + .35 * q.hollow - .07 * q.high) * smooth(-1, 5, d) * (1 - q.sea)); }
export const coverAt = (x, z, q) => woodAt(x, z, q) * (.72 + .28 * smooth(-.5, .3, noise2(x * .12, z * .12)));
/** Floating fern on still water, 0 … 1. None where a current runs. */
export function matAt(x, z, q) { const n = fbm(x * .021 + 60, z * .021, 2), still = q.old === 1 ? 1 : q.old === 2 ? .2 : q.river > 0 && q.hollow > .2 ? .7 : 0; return q.sea > .1 ? 0 : still * smooth(.10, -.2, n) * smooth(-.35, .2, fbm(x * .11, z * .11, 2) + .15); }
/** How much there is to eat at mouth height, 0 … 1: most in the glades, near water. */
export function lush(x, z, q) { const Q = q || (heightAt(x, z, Q0), Q0), g = 1 - .55 * woodAt(x, z, Q); return clamp((smooth(420, 30, Math.max(0, Q.river)) * .55 + .35 + .3 * fbm(x * .012 + 5, z * .012, 2)) * g * (1 - Q.sea) * smooth(-1, 3, Q.river)); }
const Q0 = {};

// ------------------------------------------------------------- the ground underfoot
// The finest mesh has a corner every metre. Feet, plants and triangles all read the
// same corners, so nothing floats and nothing sinks.
const CB = 15, CN = 1 << CB, ck = new Int32Array(CN).fill(0x7fffffff), cj = new Int32Array(CN), cv = new Float32Array(CN);
export function corner(i, j) { const h = ((i * 73856093) ^ (j * 19349663)) & (CN - 1); if (ck[h] === i && cj[h] === j) return cv[h]; const v = heightAt(i, j); ck[h] = i; cj[h] = j; cv[h] = v; return v; }
export function ground(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, b = corner(i + 1, j), c = corner(i, j + 1); if (u + v < 1) { const a = corner(i, j); return a + (b - a) * u + (c - a) * v; } const d = corner(i + 1, j + 1); return d + (c - d) * (1 - u) + (b - d) * (1 - v); }
export const slopeAt = (x, z, e = 1.5) => Math.hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)) / (2 * e);

/** The height of the river through a year, 0 = the first day of spring. Full in spring, lowest as summer ends, filling through autumn. */
export const table = (y) => { y -= Math.floor(y); return y < .18 ? HIGH : y < .52 ? lerp(HIGH, LOW, smooth(.18, .52, y)) : y < .62 ? LOW : lerp(LOW, HIGH, smooth(.62, .98, y)); };
/** Points along every channel, with the height of the bed. */
export function reaches(step = 40) { const P = [], walk = (at, from, to) => { for (let s = from; s <= to; s += step) { const [x, z] = at(s), q = {}; const h = heightAt(x, z, q); if (x > EDGE.west && x < EDGE.east - 80 && z > EDGE.north && z < EDGE.south) P.push({ x, z, bed: h, w: q.w, old: q.old }); } }; walk((x) => [x, mainZ(x)], -1880, 1560); SIDE.forEach((c) => walk((x) => [x, (c.old ? valleyZ(x) : mainZ(x)) + c.z(x)], c.a + 20, c.b - 20)); SPUR.forEach((c) => { const m = mainZ(c.x(0)); c.side < 0 ? walk((z) => [c.x(z), z], -L2 + 60, m - 40) : walk((z) => [c.x(z), z], m + 40, L2 - 60); }); return P; }
/** Every channel as a line, for drawing it on a map. */
export function courses(step = 24) { const out = [], walk = (kind, at, from, to) => { const pts = []; for (let s = from; s <= to; s += step) { const [x, z] = at(s), c = channel(x, z, {}); pts.push({ x, z, w: c.w }); } out.push({ kind, pts }); }; walk('main', (x) => [x, mainZ(x)], -2000, 1640); SIDE.forEach((c) => walk(c.old ? 'old' : 'side', (x) => [x, (c.old ? valleyZ(x) : mainZ(x)) + c.z(x)], c.a, c.b)); SPUR.forEach((c) => { const m = mainZ(c.x(0)); c.side < 0 ? walk('spur', (z) => [c.x(z), z], -L2, m) : walk('spur', (z) => [c.x(z), z], m, L2); }); return out; }
