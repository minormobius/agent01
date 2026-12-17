// GROW: a street plan grown by slime mould in the cube a DICE city fills (paper 1, section 8.3). No DOM.
//
// The rule is DICE's own (../../dice/js/physarum.js, the code the paper ran): every candidate street is a tube of
// conductance D; the land's homes push a flow to 64 sinks drawn by its jobs, by Kirchhoff's laws; each tube's D moves
// toward the flux it carries, D ← D + dt(|Q|^μ − D). This file adds what a page needs on top: the land rebuilt from
// centres you can move (`landParts` + `makeLand`, the same draws and formulas as assign.js `sampleLand`, held equal by
// the selftest), the plan cut to the cube's road and its counts (`plan`), and each tube's axis for colour (`axisOf`).
import { candidates, grower, selectRoad, mergeStraight } from '../../dice/js/physarum.js';
import { rng } from '../../dice/js/dice.js';
import { PITCH } from '../../dice/js/lanes.js';

/** The city: four blocks of 60 m a side, tubes n = 4 cells across, the cube a 4 × 4 × 4 grid fills, and its road. */
export const K = 4, B = 60, W = 4 * PITCH, P = B + W, S = K * P + W, ROAD = 3 * K * (K + 1) ** 2 * P;
/** The candidate lattices of the paper's table 9 (spacing a, face diagonals offered or not). */
export const LATTICES = {
  48: { a: 48, diag: false, name: '48 m lattice' },
  36: { a: 36, diag: false, name: '36 m lattice' },
  '72d': { a: 72, diag: true, name: '72 m + diagonals' },
};
/** Paper 1's table 9: capacity, median over eight cities, as a multiple of the realistic peak (the selftest holds these
 *  to the paper's runs). */
export const PAPER = { cube: 2.65, 48: 1.76, 36: 1.06, '72d': 1.12 };

/** A seed's land as assign.js `sampleLand` draws it on this city's cube: 1–4 centres of jobs { c, w, r } and the noise's salt. */
export function landParts(seed) {
  const rnd = rng(seed), box = [[0, 0, 0], [S, S, S]], scale = 1.5 * P;
  const nC = 1 + Math.floor(rnd() * 4), gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
  const centres = Array.from({ length: nC }, () => ({ c: box[0].map((lo, k) => lo + rnd() * (box[1][k] - lo)), w: Math.exp(0.5 * gauss()), r: scale * (0.6 + 1.4 * rnd()) }));
  return { centres, salt: Math.floor(rnd() * 2 ** 31) };
}
/** The land { centres, homes(p), jobs(p) } from parts, by sampleLand's formulas: jobs peak at the centres, homes thin there. */
export function makeLand({ centres: C, salt }) {
  const noise = (p, k) => { let h = salt ^ (k * 0x9e3779b1); for (const v of p) h = Math.imul(h ^ Math.round(v * 4), 0x85ebca6b) ^ (h >>> 13); h = Math.imul(h ^ (h >>> 16), 0xc2b2ae35); h ^= h >>> 16;
    const u1 = ((h >>> 0) + 0.5) / 2 ** 32, h2 = Math.imul(h ^ 0x27d4eb2f, 0x165667b1) >>> 0, u2 = (h2 + 0.5) / 2 ** 32; return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); };
  const field = (p) => C.reduce((s, k) => s + k.w * Math.exp(-p.reduce((t, v, i) => t + (v - k.c[i]) ** 2, 0) / (2 * k.r * k.r)), 0);
  const top = Math.max(...C.map((k) => field(k.c)));
  return { centres: C, jobs: (p) => (0.03 + field(p) / top) * Math.exp(0.3 * noise(p, 1)), homes: (p) => (1 - 0.8 * (field(p) / top)) * Math.exp(0.3 * noise(p, 2)) };
}

/** A fresh growth on a lattice: { key, cand, G } (G: physarum.js `grower`, stepped by the page). */
export function start(key, land, { mu = 1, seed = 1 } = {}) {
  const L = LATTICES[key], cand = candidates(L.a, S, W / 2, L.diag);
  return { key, cand, G: grower(cand, { land, mu, seed }) };
}

/** Each candidate's axis: 0 east, 1 north, 2 ana, −1 a diagonal. */
export function axisOf(cand) {
  return cand.edges.map(([i, j]) => { const a = cand.verts[i], b = cand.verts[j], d = a.map((v, k) => Math.abs(b[k] - v)), L = Math.hypot(...d); return d.findIndex((v) => v > 0.99 * L); });
}

/** The plan: the strongest tubes kept until the streets add up to the cube's road (physarum.js `selectRoad`, dead ends
 *  dropped), straight runs merged; its junctions (three or more streets), bends (two, not straight), streets a junction
 *  and the largest junction. */
export function plan(cand, D, target = ROAD) {
  const sel = selectRoad(cand, D, target), sk = mergeStraight(sel.sk), deg = new Array(sk.verts.length).fill(0);
  for (const [i, j] of sk.edges) { deg[i]++; deg[j]++; }
  const js = deg.filter((d) => d >= 3);
  return { sk, road: sel.road, streets: sk.edges.length, junctions: js.length, bends: deg.filter((d) => d === 2).length,
    perJunction: js.length ? js.reduce((s, d) => s + d, 0) / js.length : 0, largest: Math.max(0, ...deg) };
}
