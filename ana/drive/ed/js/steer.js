// STEER⁴: the steering mechanism of a 4D car, solved as a linkage (theory: ../../VEHICLE.md §5).
//
// Steering never involves up: every steering motion is a rotation of the 3D ground (forward, right, ana), so the
// whole mechanism lives in the ground and is drawn there, as a 3D machine seen from up. Ground vectors are [x fwd,
// y right, z ana] in the car's frame.
//
// The chain, driver to tyre:
//   stick ─ geared to ─ two crossed RACKS (one along right, one along ana) ─ move ─ a TIE PLATE in (right, ana)
//   ─ each steering ARM's end rides in a slot of the plate (free along forward, held in right and ana)
//   ─ the arm is fixed to a KNUCKLE ─ which turns about a joint at the wheel's centre ─ and carries the WHEEL.
// A 3D knuckle has one way to turn, so one tie rod sets it. A 4D knuckle turns two ways (toward right, toward ana),
// so its arm end is held in two directions: the plate. The knuckle's joint is one of:
//   'gimbal': two hinges in series. A hinge turning forward toward right holds the (ana, up) plane still: seen from
//      up, a pin along ana. Carried on it, a pin along the knuckle's right turns forward toward ana. Two real hinges,
//      but they don't commute: the knuckle ends up twisted about its own heading.
//   'cv': a ball that swings without twisting (a constant-velocity joint): every turn is a single rotation in the plane
//      of forward and the stick's direction. No twist, by construction.
import { LAYOUTS, LOCK, RHO, geometry, dot, add, sub, mul, norm, unit, cross, turnIn } from './car4.js';

export const ARM = 0.32;              // steering arm length (m)
export const MU = 0.9, MASS = 1200, G = 9.8;

/** The knuckle's frame [heading, right, ana] for joint parameters p (2 numbers). */
export function knuckle(kind, p) {
  if (kind === 'gimbal') {
    const [al, be] = p, ca = Math.cos(al), sa = Math.sin(al), cb = Math.cos(be), sb = Math.sin(be);
    const F1 = [ca, sa, 0], R1 = [-sa, ca, 0], A = [0, 0, 1];           // pin along ana: forward toward right by α
    return [add(mul(F1, cb), mul(A, sb)), R1, sub(mul(A, cb), mul(F1, sb))];   // then pin along R1: forward toward ana by β
  }
  const m = Math.hypot(p[0], p[1]); if (m < 1e-15) return [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const u = [0, p[0] / m, p[1] / m], X = [1, 0, 0];
  return [X, [0, 1, 0], [0, 0, 1]].map((v) => turnIn(v, X, u, m));
}
/** How far the knuckle is twisted about its heading, against the twist-free swing to the same heading (radians). */
export function twistOf(K) {
  const h = K[0], c = h[0];
  let rr = [0, 1, 0];
  const s = Math.hypot(h[1], h[2]);
  if (s > 1e-12) { const e2 = [0, h[1] / s, h[2] / s]; rr = turnIn(rr, [1, 0, 0], e2, Math.atan2(s, c)); }
  return Math.atan2(dot(cross(rr, K[1]), h), dot(rr, K[1]));
}
const inFrame = (K, a) => add(add(mul(K[0], a[0]), mul(K[1], a[1])), mul(K[2], a[2]));

/** The steered wheels of a layout and each one's arm (knuckle frame at rest = car frame). `ack` blends the arm from
 *  straight back toward the fixed plate (0) to pointing at the fixed plate's centre (1): Ackermann's rule. */
export function rig(layout, { ack = 1, joint = 'cv', wheel = 'disc' } = {}) {
  const L = LAYOUTS[layout], g = geometry({ layout, wheel });
  const half = wheel === 'drum' ? L.drum : [0.08, 0.08];
  const steered = L.wheels.filter((w) => w.steer !== 0).map((w) => {
    const toward = Math.sign(g.x0 - w.p[0]) || -1;                       // arms point toward the fixed plate
    const straight = [toward, 0, 0], aimed = unit(sub([g.x0, 0, 0], w.p));
    const a0 = mul(unit(add(mul(straight, 1 - ack), mul(aimed, ack))), ARM);
    return { p: w.p, steer: w.steer, a0, end0: add(w.p, a0) };
  });
  const fixed = L.wheels.filter((w) => w.steer === 0).map((w) => ({ p: w.p }));
  return { layout, joint, wheel, half, x0: g.x0, base: g.base, steered, fixed, all: L.wheels };
}
/** The racks' travel for a stick: the plate moves against the stick so the front wheels turn with it. */
export const plateFor = (stick) => { const m = Math.min(1, Math.hypot(stick[0], stick[1])), k = m ? 1 / Math.hypot(stick[0], stick[1]) : 0; return [-stick[0] * k * m * ARM * Math.sin(LOCK), -stick[1] * k * m * ARM * Math.sin(LOCK)]; };

/** Solve the linkage for a plate displacement d: each knuckle's joint parameters such that its arm end sits in the
 *  plate's slot (lateral position = rest + d). Newton on two unknowns, from the last solution. */
export function solve(R, d, prev = null) {
  return R.steered.map((w, i) => {
    let q = prev ? [...prev[i].q] : [0, 0];                              // the joint's two angles
    const f = (q) => { const e = inFrame(knuckle(R.joint, q), w.a0); return [e[1] - w.a0[1] - d[0], e[2] - w.a0[2] - d[1]]; };
    for (let it = 0; it < 30; it++) {
      const F = f(q); if (Math.abs(F[0]) + Math.abs(F[1]) < 1e-13) break;
      const e = 1e-7, J = [0, 1].map((j) => { const t = [...q]; t[j] += e; const G2 = f(t); return [(G2[0] - F[0]) / e, (G2[1] - F[1]) / e]; });
      const det = J[0][0] * J[1][1] - J[1][0] * J[0][1];
      q = [q[0] - (J[1][1] * F[0] - J[1][0] * F[1]) / det, q[1] - (-J[0][1] * F[0] + J[0][0] * F[1]) / det];
    }
    const K = knuckle(R.joint, q), end = add(w.p, inFrame(K, w.a0)), res = f(q);
    return { ...w, q, K, head: K[0], end, twist: twistOf(K), closure: Math.hypot(res[0], res[1]) };
  });
}
/** The turn the wheels agree on best: an axis line in the fixed plate, at radius R toward û (car frame), searched
 *  near the stick's command. Returns each wheel's ideal heading and its error, the worst error, and R and û. */
export function fit(R, sol, stick) {
  const ideal = (p, psi, rad) => { const u = [0, Math.cos(psi), Math.sin(psi)], c = [R.x0, rad * u[1], rad * u[2]], q = sub(p, c); return unit(sub(mul(u, q[0]), mul([1, 0, 0], dot(q, u)))); };
  const ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b))));
  const m = Math.min(1, Math.hypot(stick[0], stick[1]));
  if (m < 1e-3) return { psi: 0, R: Infinity, worst: Math.max(...sol.map((w) => ang(w.head, [1, 0, 0]))), wheels: sol.map((w) => ({ ideal: [1, 0, 0], err: ang(w.head, [1, 0, 0]) })) };
  const psi0 = Math.atan2(stick[1], stick[0]), r0 = R.base / Math.tan(m * LOCK);
  const cost = (psi, rad) => { let worst = 0; for (const w of sol) worst = Math.max(worst, ang(w.head, ideal(w.p, psi, rad))); for (const w of R.fixed) worst = Math.max(worst, ang([1, 0, 0], ideal(w.p, psi, rad))); return worst; };
  let best = [psi0, r0, cost(psi0, r0)], span = [0.4, 0.7];
  for (let pass = 0; pass < 4; pass++) {
    const [bp, br] = best;
    for (let i = -10; i <= 10; i++) for (let j = -10; j <= 10; j++) {
      const psi = bp + (i / 10) * span[0], rad = br * Math.exp((j / 10) * span[1]), c = cost(psi, rad);
      if (c < best[2]) best = [psi, rad, c];
    }
    span = span.map((s) => s / 4);
  }
  const [psi, rad, worst] = best;
  return { psi, R: rad, worst, wheels: sol.map((w) => { const id = ideal(w.p, psi, rad); return { ideal: id, err: ang(w.head, id) }; }) };
}
/** What steering costs. Rolling: each steered wheel slides sideways by sin(its error), and every wheel's patch
 *  scrubs by the part of its width across the turn (μ·width/4R, fully sliding). Standing still: the torque to swivel
 *  one steered wheel's patch, μN times its mean distance from the joint's still plane (patch 0.15 m long). */
export function cost(R, sol, ft) {
  const n = R.all.length, N = (MASS * G) / n, rows = [];
  const u = [0, Math.cos(ft.psi), Math.sin(ft.psi)], c = [R.x0, ft.R * u[1], ft.R * u[2]];
  let drag = 0;
  const wheels = [...sol.map((w, i) => ({ p: w.p, K: w.K, err: ft.wheels[i].err })), ...R.fixed.map((w) => ({ p: w.p, K: [[1, 0, 0], [0, 1, 0], [0, 0, 1]], err: 0 }))];
  for (const w of wheels) {
    const across = Number.isFinite(ft.R) ? Math.abs(dot(w.K[1], u)) * 2 * R.half[0] + Math.abs(dot(w.K[2], u)) * 2 * R.half[1] : 0;
    const ri = Number.isFinite(ft.R) ? Math.max(0.5, norm(sub(w.p, c))) : Infinity;
    const slip = Math.sin(w.err) + (Number.isFinite(ri) ? across / (4 * ri) : 0);
    drag += MU * N * slip; rows.push(slip);
  }
  // swivel torque of one steered wheel's patch, turning toward the stick's direction
  const dir = Number.isFinite(ft.R) ? u : [0, 1, 0]; let sum = 0, k = 0;
  for (let a = -1; a <= 1.001; a += 0.2) for (let b = -1; b <= 1.001; b += 0.2) for (let e = -1; e <= 1.001; e += 0.5) {
    const q = [0.075 * e, R.half[0] * a, R.half[1] * b]; sum += Math.hypot(q[0], dot(q, dir)); k++;
  }
  return { drag, dragShare: drag / (MASS * G), swivel: MU * N * (sum / k), perWheel: rows };
}
/** Sweep the stick round every direction at a given lock: the worst Ackermann error and twist for each. */
export function sweep(R, mag = 0.8, n = 24) {
  const out = []; let prev = null;
  for (let i = 0; i < n; i++) {
    const t = (i / n) * 2 * Math.PI, st = [mag * Math.cos(t), mag * Math.sin(t)];
    const sol = solve(R, plateFor(st), prev); prev = sol;
    const ft = fit(R, sol, st);
    out.push({ dir: t, worst: ft.worst, twist: Math.max(...sol.map((w) => Math.abs(w.twist))), drag: cost(R, sol, ft).dragShare });
  }
  return out;
}
/**
 * The cross-slide: the parts that carry the stick to the tie plate(s), laid out for plate travel d = [right, ana].
 * Each rack slides only along its own axis, at a fixed place, so it stays meshed with its pinion, which never moves.
 * It drives the plate through a post fixed to the plate's edge, sliding in a cup on the rack: the right rack's cup
 * lets the post run along ana, the ana rack's lets it run along right. Index k: 0 the right rack (below the plate,
 * along y), 1 the ana rack (beside it, along z). Pinion angles roll without slip on the rack's pitch line.
 */
export const PINION = 0.12, RACK_T = 0.04;
export function mechanism(R, d) {
  const T = ARM * Math.sin(LOCK), G = 3 * T + 0.25, CUP = 2 * T + 0.1;
  const groups = [-1, 1].map((sg) => R.steered.filter((w) => Math.sign(w.a0[0]) === sg)).filter((g) => g.length);
  return groups.map((g) => {
    const x = g.reduce((s, w) => s + w.end0[0], 0) / g.length;
    const lo = [0, 1].map((k) => Math.min(...g.map((w) => w.end0[k + 1])) - 0.25), hi = [0, 1].map((k) => Math.max(...g.map((w) => w.end0[k + 1])) + 0.25);
    const mid = [0, 1].map((k) => (lo[k] + hi[k]) / 2), span = [0, 1].map((k) => (hi[k] - lo[k]) / 2);
    const plate = { x, lo: lo.map((v, k) => v + d[k]), hi: hi.map((v, k) => v + d[k]) };
    const slots = g.map((w) => [x, w.end0[1] + d[0], w.end0[2] + d[1]]);
    const P = (k, along, across) => (k === 0 ? [x, along, across] : [x, across, along]);   // a point by (its own axis, the other)
    const parts = [0, 1].map((k) => {
      const side = k === 0 ? -1 : 1, edge = k === 0 ? lo[1] : hi[0];   // the right rack sits below (−ana), the ana rack beside (+right)
      const at = edge + side * G;                                       // the rack's fixed line across its axis
      const centre = P(k, mid[k] + d[k], at);
      const rack = { k, centre, axis: k, half: span[k] + T + 0.15, travel: d[k] };
      const pc = P(k, mid[k], at + side * (RACK_T + PINION * 1.1));    // pinion: fixed, its teeth on the rack's far face
      const ang = -d[k] / PINION;
      const pinion = { c: pc, r: PINION, ang, gap: Math.abs(dot(sub(pc, centre), k === 0 ? [0, 0, 1] : [0, 1, 0])) };
      // the cup on the rack's near face, and the post from the plate's edge into it
      const cup0 = at - side * RACK_T, cup1 = cup0 - side * CUP;
      const tipAcross = cup0 - side * (0.05 + T) + (k === 0 ? d[1] : d[0]);
      const post = { from: P(k, mid[k] + d[k], edge + (k === 0 ? d[1] : d[0])), to: P(k, mid[k] + d[k], tipAcross) };
      const cup = { from: P(k, mid[k] + d[k], cup0), to: P(k, mid[k] + d[k], cup1) };
      const inCup = Math.min(Math.abs(tipAcross - cup0), Math.abs(tipAcross - cup1)) * (Math.sign(tipAcross - cup0) === -Math.sign(tipAcross - cup1) ? 1 : -1);
      return { rack, pinion, post, cup, inCup, clear: side * (cup1 - (k === 0 ? plate.lo[1] : plate.hi[0])) };
    });
    return { plate, slots, x, rear: g[0].a0[0] > 0, parts };
  });
}
export { RHO };
