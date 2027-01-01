// The lie of the land: twelve kilometres by five, worked out on demand from a few
// formulas, so the whole valley exists at once and none of it has to be stored.
//
// The plan is the real basin's at a tenth of its size. A fault wall stands along
// the west, with fans of gravel at its foot. The floor is widest and wettest beside
// it. To the east the ground ramps up slowly and dries out. Rivers run down the
// middle from north to south, split around islands, leave old channels behind, and
// end in a shrinking lake (Shipman 2004; Tabor et al. 2006; Colombi et al. 2017).
// Where exactly each bend lies is ours.
//
// x runs west to east, z north to south, metres; y = 0 is the ordinary water level.
// One number, the height of the water table, decides which hollows hold water, so
// when it falls the rivers break up into pools by themselves.

import { clamp, lerp, smooth, noise2, fbm } from './maths.js';

export const WIDE = 5000, LONG = 12000, W2 = WIDE / 2, L2 = LONG / 2;
/** How far anything can walk before the slope, or the lake, turns it back. */
export const EDGE = { west: -2280, east: 2380, north: -5780, south: 5560 };
export const LOW = -1.62, HIGH = .42, FLOOD = 1.22;               // the water table: end of the dry, the wet season, a big flood

// ------------------------------------------------------------------- rivers
/** The big river's line: x for a given z. */
export const mainX = (z) => -420 + 330 * Math.sin(z * .00151 + .5) + 120 * Math.sin(z * .0041 + 2.0) + 38 * Math.sin(z * .0113 + 1.1);
const wave = (z, a, b, c) => a * Math.sin(z * b + c);
/** Channels beside it: where they lie, how wide, how deep, where they leave and rejoin. */
const SIDE = [
  { x: (z) => 430 * Math.sin((z + 4700) / 2900 * Math.PI) + wave(z, 46, .0121, .4) + wave(z, 20, .031, 2), a: -4700, b: -1800, w: 7.5, bed: -1.15 },
  { x: (z) => -390 * Math.sin((z + 2600) / 2500 * Math.PI) + wave(z, 40, .0135, 1.7) + wave(z, 18, .029, 0), a: -2600, b: -100, w: 6.5, bed: -1.05 },
  { x: (z) => 560 * Math.sin((z + 700) / 3100 * Math.PI) + wave(z, 60, .0109, 3.0) + wave(z, 22, .027, 1), a: -700, b: 2400, w: 8.5, bed: -1.2 },
  { x: (z) => -430 * Math.sin((z - 1500) / 2900 * Math.PI) + wave(z, 44, .0127, .9) + wave(z, 20, .033, 2), a: 1500, b: 4400, w: 7, bed: -1.1 },
  // old channels, cut off and filling up: only their deep ends hold water
  { x: (z) => 980 * Math.sin((z + 5200) / 4400 * Math.PI) + wave(z, 90, .0083, 2.2) + wave(z, 30, .024, .3), a: -5200, b: -800, w: 11, bed: -.25, old: 1 },
  { x: (z) => 1020 * Math.sin((z - 900) / 3900 * Math.PI) + wave(z, 84, .0091, .2) + wave(z, 26, .026, 1.3), a: 900, b: 4800, w: 12, bed: -.25, old: 1 },
];
/** Streams off the western fans and the eastern ramp: z for a given x, from the edge to the main river. */
const SPUR = [[-4300, -1], [-2350, -1], [-250, -1], [1750, -1], [3550, -1], [-3350, 1], [-1150, 1], [2850, 1]].map(([z0, side], i) => ({ z0, side, i, w: side < 0 ? 4.2 : 3.4, z: (x) => z0 + 190 * Math.sin(x * .0021 + i * 1.9) + 46 * Math.sin(x * .0087 + i) + side * x * .10 }));
/** How deep the bed is along a channel: shallow bars with deep scours between them. */
const scour = (s, k) => { const n = noise2(s * .0062 + k * 7.3, k * 3.1 + .5); return n > .12 ? 1.45 * smooth(.12, .62, n) : -.28 * smooth(-.05, -.5, n); };

const HIT = { d: 0, w: 1, bed: 0, old: 0, s: 0 };
/** The nearest channel: signed metres outside its bank (negative inside), its half-width and bed. */
export function channel(x, z, out = HIT) {
  const m = mainX(z), dm = .498 * Math.cos(z * .00151 + .5) + .492 * Math.cos(z * .0041 + 2) + .43 * Math.cos(z * .0113 + 1.1), lake = smooth(4750, 5500, z);
  let w = 17 + 5 * Math.sin(z * .0071 + 1) + 90 * lake, d = Math.abs(x - m) / Math.sqrt(1 + dm * dm) - w; out.d = d; out.w = w; out.bed = -1.42 - scour(z, 0) * 1.05 - 1.6 * lake; out.old = 0; out.s = z; out.side = x - m;
  for (let i = 0; i < SIDE.length; i++) {
    const c = SIDE[i]; if (z < c.a || z > c.b) continue; const X = m + c.x(z); if (Math.abs(x - X) > 420) continue; const e = 9, k = (mainX(z + e) + c.x(Math.min(c.b, z + e)) - X) / e, W = c.w * (.8 + .3 * Math.sin(z * .013 + i)) * (c.old ? .75 + .5 * noise2(z * .004, i) : 1); d = Math.abs(x - X) / Math.sqrt(1 + k * k) - W;
    if (d < out.d) { out.d = d; out.w = W; out.old = c.old || 0; out.s = z; out.side = x - X; out.bed = c.bed - scour(z, i + 1) * (c.old ? 1.35 : .85); }
  }
  for (let i = 0; i < SPUR.length; i++) {
    const c = SPUR[i]; if (c.side < 0 ? x > m : x < m) continue; const Z = c.z(x); if (Math.abs(z - Z) > 420) continue; const k = (c.z(x + 9) - Z) / 9; d = Math.abs(z - Z) / Math.sqrt(1 + k * k) - c.w; if (d < out.d) { out.d = d; out.w = c.w; out.old = 2; out.s = x; out.side = z - Z; out.bed = -.95 - scour(x, i + 9) * .8; }
  }
  return out;
}

// ------------------------------------------------------------------ heights
export const fanness = (x, z) => smooth(-1180 - 190 * noise2(z * .0013 + 4, 1), -2150, x);
export const rampness = (x, z) => smooth(1150 + 240 * noise2(z * .0011, 7), 2350, x);
const C0 = { d: 0, w: 1, bed: 0, old: 0, s: 0 };
export function heightAt(x, z, want) {
  const c = channel(x, z, C0), a = c.d, broad = noise2(x * .0017 + 3, z * .0017), roll = fbm(x * .0062 + 9, z * .0062, 3), fine = noise2(x * .047, z * .047), fan = fanness(x, z), ramp = rampness(x, z);
  // the floor: a low bank beside each channel, wet flats behind it, then drier ground
  let h = 1.34 + .58 * smooth(-.35, .5, broad) + .52 * roll + .10 * fine + .55 * Math.exp(-(((a - 14) / 16) ** 2)) * (c.old === 2 ? .4 : 1) - .30 * smooth(40, 120, a) * smooth(420, 200, a);
  h += .07 * noise2(x * .21, z * .21) + .035 * noise2(x * .53 + 7, z * .53);
  // the western fans and the wall; the long eastern ramp
  if (fan > 0) h += 26 * fan * fan + 5 * fan * (.5 + .5 * Math.sin(z * .0031 + 2)) + fan * 1.3 * fbm(x * .018, z * .018, 3);
  const wx = x + 170 * noise2(z * .00115, 21) + 74 * noise2(z * .0042, 3) + 26 * noise2(z * .019, 5), wall = smooth(-2150, -2600, wx); if (wall > 0) h += wall * (150 + 70 * noise2(z * .0017, 11)) + wall * (1 - wall) * 34 * fbm(x * .011, z * .024, 3);
  if (x < -2450) h += smooth(-2450, -5200, x) * (260 + 210 * fbm(x * .0011, z * .0011, 4));
  if (ramp > 0) { const q = fbm(x * .0034 + 2, z * .0026, 3); h += 30 * ramp + 7 * ramp * q + ramp * (1 - .4 * ramp) * 5 * smooth(.02, .2, q); }
  const ex = x + 190 * noise2(z * .0013, 31) + 60 * noise2(z * .006, 33); if (ex > 2300) h += smooth(2300, 5600, ex) * (130 + 120 * fbm(x * .0012 + 9, z * .0012, 4)) + smooth(2300, 2760, ex) * (17 + 9 * noise2(x * .006, z * .006));
  const nz = z + 150 * noise2(x * .0016, 41) + 50 * noise2(x * .006, 43), north = smooth(-5560, -6200, nz) * smooth(20, 260, Math.abs(x - mainX(z))); if (north > 0) h += north * (46 + 40 * noise2(x * .0022, 9)) + smooth(-5900, -8600, z) * north * (160 + 130 * fbm(x * .0012, z * .0012, 4));
  const far = smooth(7300, 9400, z); if (far > 0) h += far * (60 + 70 * fbm(x * .0011, z * .0011 + 3, 4));
  // channels are cut into all of that, steeper on the way down off the slopes
  const shore = Math.hypot((x + 260) / 1900, (z - 6450) / 1420) + .11 * noise2(x * .0019, z * .0019) + .05 * noise2(x * .0071, z * .0071), lake = z > 4300 ? smooth(1.06, .86, shore) : 0; if (lake > 0) h = lerp(h, -3.6 + .5 * broad, lake * smooth(-.2, .5, lake - .2 + .3 * roll));
  const up = h - 1.6, lift = Math.max(0, up) * (c.old === 2 ? .93 : 1), bank = c.old === 1 ? 20 : c.old === 2 ? 8 + lift * .6 : 9 + 9 * smooth(-.5, .6, Math.sin(c.s * .0113 + 1.1) * Math.sign(c.side)) ;
  if (a < bank) { const bed = c.bed + lift + .16 * noise2(x * .09, z * .09), lip = bed + (c.old === 1 ? .35 : .55); h = a < 0 ? lerp(bed, lip, smooth(.45, 1, 1 + a / c.w)) : lerp(lip, h, smooth(0, 1, a / bank)); h = Math.min(h, 1e3); }
  if (want) { want.river = a; want.old = c.old; want.w = c.w; want.fan = fan; want.ramp = ramp; want.wall = wall; want.lake = lake; want.h = h; }
  return h;
}
/** How much green a spot can carry, 0 to 1: water near by, and not too steep. */
export function lush(x, z, q) { const c = q || channel(x, z), d = Math.max(0, q ? q.river : c.d), base = smooth(330, 20, d) * (1 - .45 * (q ? q.ramp : rampness(x, z))) * (1 - .35 * (q ? q.fan : fanness(x, z))); return clamp(base * .85 + .18 + .22 * fbm(x * .011 + 5, z * .011, 2)); }

// ------------------------------------------------------------- the ground underfoot
// The finest mesh has a corner every metre. Feet, plants and triangles all read the
// same corners, so nothing floats and nothing sinks. A small cache makes it cheap.
const CB = 15, CN = 1 << CB, ck = new Int32Array(CN).fill(0x7fffffff), cj = new Int32Array(CN), cv = new Float32Array(CN);
export function corner(i, j) { const h = ((i * 73856093) ^ (j * 19349663)) & (CN - 1); if (ck[h] === i && cj[h] === j) return cv[h]; const v = heightAt(i, j); ck[h] = i; cj[h] = j; cv[h] = v; return v; }
export function ground(x, z) { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, b = corner(i + 1, j), c = corner(i, j + 1); if (u + v < 1) { const a = corner(i, j); return a + (b - a) * u + (c - a) * v; } const d = corner(i + 1, j + 1); return d + (c - d) * (1 - u) + (b - d) * (1 - v); }
export const slopeAt = (x, z, e = 1.5) => Math.hypot(ground(x + e, z) - ground(x - e, z), ground(x, z + e) - ground(x, z - e)) / (2 * e);

/** The deep places: where water lasts. Found once by walking each bed. [{x, z, bed, r, old}] */
export function findPools() {
  const P = [], walk = (at, from, to, k) => { let best = null; for (let s = from; s <= to; s += 14) { const [x, z] = at(s), c = channel(x, z, {}); const wet = c.bed < LOW - .12 && Math.abs(x) < W2 && z > EDGE.north && z < EDGE.south; if (wet) { if (!best) best = { x, z, bed: c.bed, n: 0, old: c.old, w: c.w }; best.n++; if (c.bed < best.bed) { best.bed = c.bed; best.x = x; best.z = z; best.w = c.w; } } if (!wet || s + 14 > to) { if (best && best.n > 1) P.push({ x: best.x, z: best.z, bed: best.bed, r: best.n * 7, w: best.w, old: best.old, k }); best = null; } } };
  walk((z) => [mainX(z), z], -5700, 5000, 0); SIDE.forEach((c, i) => walk((z) => [mainX(z) + c.x(z), z], c.a + 120, c.b - 120, i + 1)); return P;
}
/** The height of the water table through a year, 0 = the first rain. It jumps when the rains come and drains for months. */
export const table = (y) => { y -= Math.floor(y); return y < .06 ? lerp(LOW, HIGH - .25, smooth(0, .06, y)) : y < .30 ? lerp(HIGH - .25, HIGH, smooth(.06, .2, y)) : y < .97 ? lerp(HIGH, LOW, Math.pow((y - .30) / .67, .82)) : LOW; };
/** Points along every channel, 50 m apart, with the height of the bed: where there is water when the table stands above it. */
export function reaches() { const P = [], walk = (at, from, to) => { for (let s = from; s <= to; s += 50) { const [x, z] = at(s), c = channel(x, z, {}); if (Math.abs(x) < W2 && z > EDGE.north && z < EDGE.south) P.push({ x, z, bed: c.bed, w: c.w }); } }; walk((z) => [mainX(z), z], -5700, 4700); SIDE.forEach((c) => walk((z) => [mainX(z) + c.x(z), z], c.a + 60, c.b - 60)); return P; }
/** Every channel as a line, for drawing it on a map: [{ kind: main | side | old | spur, pts: [{ x, z, bed, w }] }]. */
export function courses(step = 40) { const out = [], walk = (kind, at, from, to) => { const pts = []; for (let s = from; s <= to; s += step) { const [x, z] = at(s), c = channel(x, z, {}); pts.push({ x, z, bed: c.bed, w: c.w }); } out.push({ kind, pts }); }; walk('main', (z) => [mainX(z), z], -6000, 6000); SIDE.forEach((c) => walk(c.old ? 'old' : 'side', (z) => [mainX(z) + c.x(z), z], c.a, c.b)); SPUR.forEach((c) => { const m = mainX(c.z(-420)), f = (x) => [x, c.z(x)]; c.side < 0 ? walk('spur', f, -W2, m) : walk('spur', f, m, W2); }); return out; }
