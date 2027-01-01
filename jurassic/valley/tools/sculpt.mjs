#!/usr/bin/env node
// Sculpts the animals of the valley and packs them into engine/animals.bin.gz.
// Bodies are distance fields hung on the joints in engine/anatomy.js, made with the
// modelling clay from ../kansas/tools/clay.mjs.
//
//   node tools/sculpt.mjs                      rebuild
//   node tools/sculpt.mjs --check              fail if it is stale
//   node tools/sculpt.mjs --only herrerasaurus --out x.gz    rebuild one, for looking at
//
// Reconstruction, not measurement. Skull outlines and proportions follow the
// descriptions named beside each animal; muscle, skin, fur and colour are ours.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Clay, smin, smax, cone, loft, poly, chaikin, table, both, bake, spike, eyes, join2, hex, pack } from '../../kansas/tools/clay.mjs';
import { ANIMALS, bonesOf } from '../engine/anatomy.js';
import { clamp, lerp, smooth, fbm, noise2, mix3, norm } from '../engine/maths.js';

const here = dirname(fileURLToPath(import.meta.url)), OUT = join(here, '../engine/animals.bin.gz'), STAMP = join(here, 'animals.stamp');
const TRUNK = ['tail7', 'tail6', 'tail5', 'tail4', 'tail3', 'tail2', 'tail1', 'pelvis', 'spine', 'chest'];

/** Clay that knows left from right, so feet set close together do not fuse. */
class Body extends Clay {
  constructor(kind) { super(bonesOf(kind)); this.kind = kind; this.J = ANIMALS[kind]; this.spikes = []; this.bump = null; }
  add(sdf, bones, o = {}) {
    const limb = typeof bones === 'string' && /^(shin|meta|toes|fore|hand|fing)([LR])$/.exec(bones), side = limb ? (limb[2] === 'R' ? 1 : -1) : 0;
    super.add(side ? (x, y, z) => Math.max(sdf(x, y, z), .004 - z * side) : sdf, bones, o); this.prims[this.prims.length - 1].side = side; return this;
  }
  sided(fn) { for (const s of [1, -1]) fn(s, s > 0 ? 'R' : 'L', (p) => [p[0], p[1], p[2] * s]); return this; }
  d(x, y, z) {
    let v = 1e9; for (const p of this.prims) { if (p.side * z < 0) continue; const q = p.sdf(x, y, z); v = q - v > p.k || v > 1e8 ? Math.min(v, q) : smin(v, q, p.k); }
    for (const c of this.cuts) v = smax(v, -c.sdf(x, y, z), c.k); return this.bump ? v - this.bump(x, y, z, v) : v;
  }
}

// ------------------------------------------------------------------- anatomy
/** A muscled leg. r scales every radius; o.flat spreads the foot of a sprawler. */
function leg(S, which, r, o = {}) {
  const hind = which === 'leg', n = hind ? ['thigh', 'shin', 'meta', 'toes'] : ['arm', 'fore', 'hand', 'fing'], K = (o.k ?? .07) * r, T = o.top ?? 1, C = o.calf ?? 1;
  S.sided((s, side, m) => {
    const [h, k, a, t, tip] = S.J[which].map(m), at = (p, q, u, dx = 0, dy = 0, dz = 0) => [lerp(p[0], q[0], u) + dx * r, lerp(p[1], q[1], u) + dy * r, lerp(p[2], q[2], u) + dz * r * s], B = n.map((q) => q + side);
    if (hind) {
      S.add(cone(at(h, k, 0, .08, .03, .01), at(k, k, 0, -.01, .02), .135 * r * T, .072 * r), B[0], { k: K * 1.5 }); S.add(cone(at(h, k, 0, -.11, 0, .005), at(h, k, .86, -.05, 0), .125 * r * T, .062 * r), B[0], { k: K * 1.5 });
      S.add(cone(k, a, .060 * r, .038 * r), B[1], { k: K * .7 }); S.add(cone(at(k, a, .06, -.045), at(k, a, .62, -.025), .066 * r * C, .036 * r), B[1], { k: K * .6 });
    } else {
      S.add(cone(at(h, k, 0, .02, 0), k, .105 * r * T, .060 * r), B[0], { k: K * 1.6 }); S.add(cone(at(h, k, 0, -.06, .02), at(h, k, .8, -.03), .085 * r * T, .05 * r), B[0], { k: K * 1.5 });
      S.add(cone(k, a, .058 * r * C, .037 * r), B[1], { k: K * .7 });
    }
    S.add(cone(a, t, .036 * r * (o.ankle ?? 1), .042 * r * (o.ankle ?? 1)), B[2], { k: K * .4 });
    const L = tip[0] - t[0], gy = .020 * r, W = o.spread ?? 1;
    if (o.pad) S.add(cone([t[0] - .02 * r, .05 * r, t[2]], [t[0] + L * .45, .038 * r, t[2] + s * .01], .070 * r * o.pad, .058 * r * o.pad), B[3], { k: .03 * r });
    for (const [z, len, rr] of (o.toes ?? [[0, 1, 1], [-.085, .70, .92], [.085, .80, .9]])) {
      const mid = [t[0] + L * .42 * len, .040 * r, t[2] + s * r * z * .65 * W], end = [t[0] + L * len, gy, t[2] + s * r * z * 1.25 * W];
      S.add(cone([t[0] - .01 * r, .05 * r, t[2] + s * r * z * .25 * W], mid, .036 * r * rr, .030 * r * rr), B[3], { k: .022 * r }); S.add(cone(mid, end, .029 * r * rr, .020 * r * rr), B[3], { k: .012 * r });
      if (o.claws !== 0) S.spikes.push([B[3], [end[0] - .005 * r, end[1] + .004 * r, end[2]], [end[0] + .075 * r * (o.claws ?? 1), .004, end[2] + s * z * .12 * r], .017 * r * (o.thick ?? 1)]);
    }
    if (o.hallux) S.add(cone([t[0] - .045 * r, .12 * r, t[2] - s * .03 * r], [t[0] - .10 * r, .055 * r, t[2] - s * .055 * r], .018 * r, .011 * r), B[2], { k: .012 * r });
  });
}
/** Grasping arms: three fingers that matter. */
function arm(S, r, o = {}) {
  S.sided((s, side, m) => {
    const [h, e, w, k, t] = S.J.arm.map(m), n = ['arm', 'fore', 'hand', 'fing'].map((q) => q + side), K = .04 * r;
    S.add(cone(h, e, .070 * r, .040 * r), n[0], { k: K * 1.6 }); S.add(cone(e, w, .044 * r, .027 * r), n[1], { k: K * .7 }); S.add(cone(w, k, .027 * r, .030 * r), n[2], { k: K * .4 });
    const dx = t[0] - k[0], dy = t[1] - k[1], L = Math.hypot(dx, dy) || 1, px = -dy / L, py = dx / L, u = [dx / L, dy / L];
    for (const [off, len, rr] of (o.fingers ?? [[.036, .70, 1.1], [0, 1, 1], [-.034, 1.02, .9]])) {
      const a = [k[0] + px * off * .7 * r, k[1] + py * off * .7 * r, k[2]], b = [k[0] + dx * len + px * off * 1.5 * r, k[1] + dy * len + py * off * 1.5 * r, t[2]];
      S.add(cone(a, b, .0165 * r * rr, .0105 * r * rr), n[3], { k: .010 * r }); S.spikes.push([n[3], b, [b[0] + (u[0] * .05 - .018) * r * (o.claws ?? 1) * rr, b[1] + (u[1] * .05 - .012) * r * (o.claws ?? 1) * rr, b[2] - s * .018 * r], .0115 * r * rr]);
    }
  });
}
/** A neck as a tube through the joints, one radius per joint. */
function neck(S, radii, k = .05, squash = .86) {
  const N = S.J.neck, w = S.chain(['chest', 'neck1', 'neck2', 'neck3', 'neck4', 'head']), pts = [];
  for (let i = 0; i < N.length - 1; i++) for (let t = 0; t < 1; t += .25) { const q = [Math.max(0, i - 1), i, i + 1, Math.min(N.length - 1, i + 2)].map((j) => N[j]), cr = (c) => .5 * (2 * q[1][c] + (q[2][c] - q[0][c]) * t + (2 * q[0][c] - 5 * q[1][c] + 4 * q[2][c] - q[3][c]) * t * t + (3 * q[1][c] - q[0][c] - 3 * q[2][c] + q[3][c]) * t * t * t); pts.push([cr(0), cr(1), lerp(radii[i], radii[i + 1], t)]); }
  pts.push([N[4][0], N[4][1], radii[4]]);
  S.add((x, y, z) => { let v = 1e9; const zz = z / squash; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); v = smin(v, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, zz) - lerp(a[2], b[2], t), k * .4); } return v * squash; }, w, { k });
}
/** A head drawn in its own units: 0 at the joint, 1 at the snout. Returns what the face needs. */
function head(S, o) {
  const [hx, hy] = S.J.neck[4], L = S.J.headTip[0] - hx, P = ([a, b]) => [hx + a * L, hy + b * L], wide = table(o.wide.map(([a, w]) => [hx + a * L, w * L])), hB = S.index.head, nB = S.index.neck4, jB = S.index.jaw;
  const sk = poly(chaikin(o.skull.map(P), 2)), y0 = hy + (o.low ?? -.02) * L, y1 = hy + (o.high ?? .14) * L, tuck = o.tuck ?? .30;
  S.add((x, y, z) => smax(sk(x, y), Math.abs(z) - wide(x) * (1 - tuck * smooth(y0, y1, y)), (o.round ?? .08) * L), (x) => { const t = smooth(hx - .10 * L, hx + .14 * L, x); return [[nB, 1 - t], [hB, t]]; }, { k: (o.k ?? .08) * L });
  const e = o.eye, E = [...P(e), (wide(P(e)[0]) * (e[2] ?? .86))];
  if (e[4] !== 0) S.cut(both((x, y, z) => Math.hypot(x - E[0], y - E[1], z - E[2] - e[3] * L * .75) - e[3] * L * 1.22), .018 * L);
  if (o.brow) S.add(both(cone([...P([e[0] - .09, e[1] + e[3] * 1.15]), E[2] * .98], [...P([e[0] + .11, e[1] + e[3] * 1.0]), E[2] * .9], .020 * L * o.brow, .013 * L * o.brow)), 'head', { k: .03 * L });
  for (const c of o.cuts || []) S.cut(both(cone([...P(c[0]), wide(P(c[0])[0]) * c[2]], [...P(c[1]), wide(P(c[1])[0]) * c[2]], c[3] * L, c[4] * L)), (c[5] ?? .015) * L);
  // the lower jaw is its own lump, so the mouth can open
  const J = new Body(S.kind); J.aoScale = S.aoScale * .6; const jw = poly(chaikin(o.jaw.map(P), 2)), jwide = (x) => wide(x) * (o.jw ?? .86), a0 = hx + (o.hinge ?? .06) * L;
  J.add((x, y, z) => smax(jw(x, y), Math.abs(z) - jwide(x), (o.round ?? .08) * L * .6), (x) => { const t = smooth(a0, a0 + .20 * L, x); return [[hB, 1 - t], [jB, t]]; }, { k: .02 * L });
  if (o.tongue) J.add(cone([...P([.28, o.tongue]), 0], [...P([.78, o.tongue + .012]), 0], .045 * L, .020 * L), 'jaw', { k: .01 * L, mat: 4 });
  return { hx, hy, L, P, wide, jwide, E, J, hB, jB };
}
/** Teeth along a jaw: [from, to, count, y, length, inset, lean], or a list of single ones. */
function teeth(m, F, rows, down, col = [.80, .75, .62]) {
  for (const [a, b, n, y, len, inset = .8, lean = .25, r = .16] of rows) for (let i = 0; i < n; i++) for (const s of [1, -1]) {
    const u = n > 1 ? i / (n - 1) : 0, q = F.P([lerp(a, b, u), typeof y === 'function' ? y(lerp(a, b, u)) : y]), l = (typeof len === 'function' ? len(u) : len) * F.L * (.85 + .15 * Math.sin(i * 2.4)), z = (down ? F.wide : F.jwide)(q[0]) * inset;
    spike(m, down ? F.hB : F.jB, [q[0], q[1] + (down ? .012 : -.012) * F.L, z * s], [q[0] - lean * l, q[1] + (down ? -l : l), z * .97 * s], l * r, col, 3, 5);
  }
}
const grow = (S, h, pad) => { let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const q of S.bones) for (const p of [q.a, q.b]) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], p[i]); b[i + 3] = Math.max(b[i + 3], p[i]); } return [b[0] - pad * .4, -.02, b[2] - pad, b[3] + pad * .6, b[4] + pad, b[5] + pad]; };
/** Polygonise: body coarse, head and feet finer. */
function finish(S, F, paint, { h, hh = h * .5, hf = h * .6, pad, feet = .20, cut = -.02, side = .45, over = .45 }) {
  const X = F.hx + cut * F.L, B = grow(S, h, pad), foot = feet * S.J.hip, top = Math.max(B[4], F.hy + (over + .05) * F.L), m = bake(S, [
    { box: [B[0], foot * .7, B[2], X + h * 2, top, B[5]], h, keep: (p) => p[0] < X + h * .5 && p[1] > foot - h * .5 },
    { box: [B[0], -.02, B[2], B[3], foot + hf * 2, B[5]], h: hf, keep: (p) => p[1] <= foot && p[0] < X + .3 * F.L },
    { box: [X - h, F.hy - (side + .15) * F.L, -side * F.L, F.hx + 1.12 * F.L, F.hy + over * F.L, side * F.L], h: hh, keep: (p) => p[0] >= X - h * .2 && p[1] > foot }], paint);
  join2(m, bake(F.J, [{ box: [F.hx - .1 * F.L, F.hy - .6 * F.L, -.45 * F.L, F.hx + 1.08 * F.L, F.hy + .12 * F.L, .45 * F.L], h: hh }], paint)); return m;
}
const clawed = (S, m, c = [.15, .12, .10], n = 5) => { for (const [b, a, t, r] of S.spikes) spike(m, S.index[b], a, t, r, c, 3, n); };
const volume = (m) => { let v = 0; for (let i = 0; i < m.t.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => m.v[m.t[i + k]].p); v += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6; } return Math.abs(v); };

// ------------------------------------------------------------------- paint
/** back → flank → belly with something across the back. o.mark(p, n, down) → 0…1 of `bar`. */
const paint = (o) => {
  const B = hex(o.back), F = hex(o.flank), W = hex(o.belly), M = hex(o.bar), mouth = hex(o.mouth || '#9a4a48'), acc = o.accent && hex(o.accent), f = o.grain ?? 24;
  return (p, n, mat) => {
    if (mat === 4) return mouth; const [x, y, z] = p, down = clamp(.5 - n[1] * .62);
    let c = mix3(B, F, smooth(.12, .54, down)); c = mix3(c, W, smooth(.60, .92, down)); if (o.mark) c = mix3(c, M, clamp(o.mark(p, n, down)));
    if (o.face) c = o.face(c, p, n, { mouth, acc, B, F, W, M }); const g = 1 + .15 * fbm(x * f, y * f + z * f * 1.2, 3); return c.map((q) => q * g);
  };
};
const inMouth = (F, p, n, hi, lo, back = .2) => { const a = (p[0] - F.hx) / F.L, b = (p[1] - F.hy) / F.L; return a > back && ((n[1] < -.4 && b < hi && b > lo - .03) || (n[1] > .5 && b < lo + .03)) && Math.abs(p[2]) < F.wide(p[0]) * .78; };

// -------------------------------------------------------------- the animals
// Herrerasaurus: skull after Sereno & Novas (1994), long and low with a square
// snout and a slim jaw; hand after Sereno (1994), three raking claws.
function herrerasaurus(lo) {
  const S = new Body('herrerasaurus'); S.aoScale = .055;
  S.add(loft([[-2.55, 1.126, 1.106, .007], [-2.2, 1.122, 1.070, .018], [-1.9, 1.120, 1.040, .028], [-1.5, 1.118, .996, .041], [-1.1, 1.125, .945, .056], [-.75, 1.142, .892, .075], [-.42, 1.172, .842, .098], [-.15, 1.196, .792, .118], [.05, 1.210, .770, .128], [.22, 1.212, .712, .142], [.40, 1.206, .672, .152], [.58, 1.190, .674, .150], [.74, 1.166, .716, .134], [.87, 1.135, .782, .108], [.97, 1.10, .87, .076], [1.04, 1.06, .96, .04]], 2.2), S.chain(TRUNK), { k: .05 });
  S.sided((s) => S.add(cone([-.08, .97, .078 * s], [-.86, 1.01, .034 * s], .098, .040), S.chain(['tail3', 'tail2', 'tail1', 'pelvis']), { k: .08 }));
  neck(S, [.142, .122, .108, .099, .094], .08, .82); leg(S, 'leg', .98, { top: 1.02, hallux: true, toes: [[0, 1, 1], [-.085, .72, .95], [.085, .80, .9]] }); arm(S, 1.0, { claws: 1.5 });
  S.sided((s) => S.add(cone([.88, .84, .100 * s], [.58, 1.07, .124 * s], .056, .028), 'chest', { k: .06 }));
  const F = head(S, {
    skull: [[-.07, -.10], [-.06, .10], [.04, .170], [.16, .205], [.30, .212], [.46, .205], [.64, .192], [.80, .172], [.92, .140], [.985, .075], [1.0, -.02], [.97, -.092], [.80, -.092], [.62, -.100], [.44, -.112], [.26, -.146], [.10, -.175], [-.02, -.170]],
    jaw: [[-.03, -.19], [.03, -.125], [.24, -.138], [.44, -.108], [.70, -.096], [.94, -.096], [.968, -.122], [.93, -.168], [.72, -.190], [.46, -.218], [.24, -.262], [.05, -.262]],
    wide: [[-.08, .150], [.06, .178], [.22, .182], [.34, .155], [.50, .120], [.70, .096], [.88, .078], [.97, .052], [1, .022]], eye: [.285, .098, .82, .038], brow: 1.25, tuck: .26, low: .0, high: .21,
    cuts: [[[.44, .050], [.60, .055], 1.14, .060, .038, .05], [[.86, .062], [.91, .045], .98, .013, .008], [[.06, .0], [.07, -.06], 1.06, .026, .020, .03]], tongue: -.135 });
  const eyeY = F.hy + .098 * F.L, P = paint({
    back: '#2e2c25', flank: '#7a5f3a', belly: '#c3ab78', bar: '#141613', accent: '#a83c1a', mouth: '#93464a', grain: 26,
    mark: ([x, y, z], n, d) => { const w = x + .09 * fbm(x * 3, y * 6 + z * 4, 3), q = smooth(.10, .55, Math.sin(w * (x < -.35 ? 15 : 17)) + .3 * fbm(x * 9, z * 14 + y * 9, 3)); return (y > .55 && x < 1.05 ? q * smooth(.82, .36, d) * .80 : 0) + (x < -1.5 ? smooth(-1.5, -2.4, x) * .5 : 0) + (y < .5 && x < .5 ? smooth(.5, .1, y) * .55 : 0); },
    face: (c, p, n, C) => { const [x, y, z] = p, a = (x - F.hx) / F.L, b = (y - F.hy) / F.L; if (x < .98) return c;
      if (inMouth(F, p, n, -.072, -.115)) return C.mouth; const t = smooth(.99, 1.30, x); c = mix3(c, C.acc, t * smooth(.15, -.25, n[1]) * smooth(.5, .05, a) * .75);            // rust at the throat
      c = mix3(c, C.M, Math.exp(-(((b - .098 + a * .05 - .012) / .034) ** 2)) * smooth(-.02, .12, a) * smooth(.66, .46, a) * .92);                          // a dark line through the eye
      c = mix3(c, C.W, smooth(-.03, -.12, b) * smooth(.02, .2, a) * .6); return mix3(c, C.B, smooth(.08, .18, b) * .75 * smooth(-.05, .1, a)); } });
  const m = finish(S, F, P, lo ? { h: .040, hh: .019, hf: .022, pad: .20, feet: .2 } : { h: .0215, hh: .0092, hf: .0115, pad: .20, feet: .2 });
  eyes(m, S.index.head, [F.E[0], eyeY, F.E[2] * .985], .0178, { iris: [.72, .44, .05], look: [.34, .05, 1], pupil: .42 });
  teeth(m, F, [[.955, .86, 3, -.082, .056, .72], [.80, .36, lo ? 6 : 11, (a) => lerp(-.114, -.084, smooth(.3, .8, a)), (u) => lerp(.080, .034, Math.abs(u - .25) * 1.3), .88]], true); if (!lo) teeth(m, F, [[.92, .34, 14, (a) => lerp(-.126, -.102, smooth(.3, .9, a)), .036, .86]], false); clawed(S, m); return m;
}
// Eoraptor: a slight animal with leaf-shaped teeth behind sharp ones (Sereno et al. 1993, 2012).
function eoraptor() {
  const S = new Body('eoraptor'); S.aoScale = .02;
  S.add(loft([[-.775, .414, .406, .003], [-.6, .410, .386, .008], [-.4, .408, .356, .015], [-.2, .414, .322, .026], [-.05, .430, .295, .035], [.06, .438, .278, .042], [.17, .436, .262, .047], [.26, .422, .276, .042], [.32, .402, .312, .028], [.36, .386, .345, .012]], 2.2), S.chain(TRUNK), { k: .02 });
  neck(S, [.044, .034, .028, .025, .024], .026, .82); leg(S, 'leg', .33, { top: .95, hallux: true }); arm(S, .33, { claws: 1.1 });
  const F = head(S, { skull: [[-.06, -.10], [-.05, .09], [.06, .16], [.22, .19], [.38, .17], [.56, .125], [.76, .085], [.93, .045], [1, -.01], [.97, -.05], [.7, -.07], [.4, -.09], [.15, -.14], [0, -.15]], jaw: [[.0, -.15], [.05, -.11], [.3, -.10], [.6, -.078], [.93, -.058], [.95, -.085], [.7, -.125], [.4, -.16], [.15, -.19], [.02, -.19]], wide: [[-.08, .14], [.1, .18], [.28, .18], [.45, .13], [.7, .08], [.92, .05], [1, .02]], eye: [.30, .065, .80, .066], brow: .7, k: .10, tongue: -.10 });
  const m = finish(S, F, paint({ back: '#7a3f22', flank: '#b5733c', belly: '#ead9b4', bar: '#3a2418', grain: 60, mark: ([x, y, z], n, d) => (y > .2 ? smooth(.25, .7, Math.sin(x * 44 + 2 * fbm(x * 20, y * 20, 2))) * smooth(.75, .3, d) * .55 : .35 * smooth(.2, .02, y)) }), { h: .0098, hh: .0052, hf: .0062, pad: .07, feet: .22 });
  eyes(m, S.index.head, [F.E[0], F.E[1], F.E[2]], .0088, { iris: [.60, .30, .08], pupil: .55 }); clawed(S, m, undefined, 4); return m;
}
// Saurosuchus: deep narrow skull, two rows of bony plates down the back, legs
// straight under it (Alcober 2000; Trotteyn et al. 2011).
function saurosuchus() {
  const S = new Body('saurosuchus'); S.aoScale = .09;
  S.add(loft([[-3.42, .78, .735, .012], [-2.9, .825, .715, .04], [-2.3, .915, .735, .070], [-1.7, 1.045, .775, .108], [-1.1, 1.215, .830, .155], [-.5, 1.375, .850, .215], [-.1, 1.465, .835, .250], [.3, 1.500, .735, .285], [.7, 1.500, .675, .315], [1.1, 1.465, .690, .310], [1.42, 1.415, .760, .268], [1.64, 1.355, .865, .205], [1.80, 1.30, .98, .14], [1.9, 1.26, 1.10, .07]], 2.25), S.chain(TRUNK), { k: .10 });
  S.sided((s) => S.add(cone([-.08, 1.10, .15 * s], [-1.3, 1.0, .07 * s], .19, .08), S.chain(['tail3', 'tail2', 'tail1', 'pelvis']), { k: .16 }));
  neck(S, [.27, .225, .195, .175, .165], .16, .78); leg(S, 'leg', 1.30, { top: 1.12, pad: .9, toes: [[-.02, 1, 1.1], [.07, .96, 1], [-.10, .8, 1.05], [.14, .66, .85]] }); leg(S, 'arm', 1.28, { top: 1.1, pad: .9, toes: [[0, 1, 1], [.07, .9, .9], [-.07, .9, .95], [.13, .7, .8], [-.13, .66, .9]] });
  S.sided((s) => S.add(cone([1.56, 1.0, .19 * s], [1.20, 1.34, .22 * s], .12, .06), 'chest', { k: .12 }));
  const F = head(S, {
    skull: [[-.08, -.12], [-.06, .09], [.05, .150], [.20, .175], [.36, .168], [.54, .165], [.72, .165], [.86, .145], [.955, .09], [.995, .0], [.985, -.085], [.93, -.125], [.78, -.108], [.62, -.118], [.45, -.110], [.28, -.140], [.10, -.19], [-.02, -.18]],
    jaw: [[-.02, -.19], [.04, -.135], [.26, -.135], [.46, -.108], [.72, -.110], [.93, -.126], [.955, -.155], [.91, -.195], [.72, -.200], [.46, -.222], [.24, -.270], [.05, -.262]],
    wide: [[-.1, .14], [.05, .170], [.2, .176], [.34, .145], [.52, .105], [.72, .086], [.88, .072], [.97, .046], [1, .02]], eye: [.285, .075, .80, .030], brow: 1.7, tuck: .30, low: -.02, high: .18,
    cuts: [[[.46, .03], [.60, .045], 1.14, .055, .030, .05], [[.84, .060], [.90, .035], .98, .018, .010], [[.05, 0], [.06, -.07], 1.06, .028, .022, .03]], tongue: -.15 });
  const P = paint({ back: '#4a2f26', flank: '#8f6248', belly: '#c9ab83', bar: '#2a1a17', accent: '#d8b98a', mouth: '#a3564e', grain: 14,
    mark: ([x, y, z], n, d) => smooth(.05, .5, Math.sin(x * 4.1 + 1.2 * fbm(x * 1.5, y * 2, 3)) + .4 * fbm(x * 5, y * 6 + z * 5, 3)) * smooth(.80, .30, d) * .7 + (y < .6 ? smooth(.6, .15, y) * .4 : 0),
    face: (c, p, n, C) => { if (p[0] < F.hx - .1) return c; if (inMouth(F, p, n, -.08, -.13)) return C.mouth; const b = (p[1] - F.hy) / F.L; return mix3(c, C.W, smooth(-.06, -.16, b) * .6); } });
  const m = finish(S, F, P, { h: .050, hh: .0195, hf: .030, pad: .34, feet: .2, cut: -.06 });
  // the plates, in two staggered rows from the neck to half way down the tail
  const A = S.prims[0].sdf.at, w = S.chain(TRUNK), pc = hex('#b39a72'); for (let i = 0; i < 58; i++) { const x = lerp(1.62, -2.3, i / 57), r = A(x), q = lerp(1, .55, smooth(-.4, -2.3, x)); for (const s of [1, -1]) { const X = x + (s > 0 ? .034 : 0), y = r[1] - .006, z = .050 * q * s; spike(m, w(X, y, z).sort((a, b) => b[1] - a[1])[0][0], [X, y - .012, z], [X - .040 * q, y + .044 * q, z * 1.1], .040 * q, pc, 0, 5); } }
  eyes(m, S.index.head, [F.E[0], F.E[1] - .004, F.E[2] * .97], .0215, { iris: [.66, .30, .04], look: [.38, .05, 1], pupil: .40 });
  teeth(m, F, [[.96, .87, 3, -.108, .062, .74], [.78, .34, 11, (a) => -.112, (u) => lerp(.092, .045, Math.abs(u - .3) * 1.2), .88]], true); teeth(m, F, [[.91, .36, 12, -.128, .052, .84]], false); clawed(S, m, [.20, .17, .14]); return m;
}
// Hyperodapedon: wide triangular skull, a beak of two hooked bones over two
// curved-up jaw tips, barrel body, digging claws behind (Sill 1970; Gentil & Ezcurra 2018, 2021).
function hyperodapedon() {
  const S = new Body('hyperodapedon'); S.aoScale = .035;
  S.add(loft([[-.61, .192, .174, .006], [-.45, .262, .198, .022], [-.28, .352, .222, .048], [-.12, .450, .205, .100], [.04, .520, .165, .160], [.20, .550, .135, .195], [.36, .535, .135, .195], [.50, .500, .175, .160], [.60, .465, .245, .115], [.68, .43, .31, .06]], 2.15), S.chain(TRUNK), { k: .04 });
  neck(S, [.125, .118, .112, .105, .10], .06, .95); leg(S, 'leg', .50, { top: 1.25, pad: 1, claws: 1.7, thick: 1.25, toes: [[-.06, .94, 1.1], [.02, 1, 1.1], [.09, .88, 1], [-.12, .7, 1]] }); leg(S, 'arm', .50, { top: 1.15, pad: 1, claws: 1.2, toes: [[-.05, .96, 1], [.03, 1, 1], [.10, .84, .9], [-.11, .7, .95]] });
  const F = head(S, {
    skull: [[-.12, -.16], [-.10, .12], [.04, .175], [.22, .185], [.44, .150], [.64, .100], [.80, .050], [.92, -.02], [1.0, -.14], [.985, -.235], [.955, -.22], [.90, -.155], [.78, -.145], [.52, -.155], [.28, -.19], [.06, -.24]],
    jaw: [[-.02, -.30], [.06, -.19], [.3, -.185], [.56, -.165], [.76, -.158], [.87, -.155], [.885, -.19], [.80, -.255], [.56, -.315], [.28, -.355], [.06, -.36]],
    wide: [[-.14, .32], [.02, .40], [.18, .385], [.36, .275], [.54, .175], [.72, .105], [.90, .060], [1, .025]], eye: [.43, .070, .86, .050], brow: .8, tuck: .42, low: -.06, high: .2, round: .10, k: .12, cuts: [[[.74, .02], [.79, .0], .9, .018, .01]], tongue: -.20 });
  const horn = hex('#4b3f33'), P = paint({ back: '#4c5136', flank: '#8d8a56', belly: '#cfc48e', bar: '#2b2f22', accent: '#c07a33', grain: 40,
    mark: ([x, y, z], n, d) => smooth(.22, .46, fbm(x * 11, y * 11 + z * 12, 2) + .06) * smooth(.85, .3, d) * .8, face: (c, p, n, C) => { const a = (p[0] - F.hx) / F.L; if (a < -.1) return c; if (a > .83) return mix3(c, horn, smooth(.80, .88, a)); if (inMouth(F, p, n, -.13, -.19)) return C.mouth; return mix3(c, C.acc, smooth(-.02, .14, a) * smooth(.52, .30, a) * smooth(.9, .1, Math.abs(n[1])) * .45); } });
  const m = finish(S, F, P, { h: .0205, hh: .0112, hf: .0125, pad: .13, feet: .2, cut: -.10 }); eyes(m, S.index.head, [F.E[0], F.E[1], F.E[2] * .96], .0125, { iris: [.50, .36, .12], look: [.30, .25, 1], pupil: .5 }); clawed(S, m, [.22, .18, .13]); return m;
}
// Exaeretodon: huge head with flaring cheeks, incisors that stick out, low body
// (Bonaparte 1962; Wynd et al. 2022). Whether it had hair is not known, so: a few bristles' worth.
function exaeretodon() {
  const S = new Body('exaeretodon'); S.aoScale = .045;
  S.add(loft([[-.61, .272, .25, .007], [-.46, .352, .285, .025], [-.30, .455, .31, .05], [-.12, .585, .285, .105], [.06, .665, .245, .165], [.26, .700, .195, .205], [.48, .695, .175, .215], [.68, .665, .215, .185], [.82, .63, .30, .14], [.92, .59, .40, .07]], 2.1), S.chain(TRUNK), { k: .05 });
  neck(S, [.155, .145, .135, .128, .125], .08, .95); leg(S, 'leg', .62, { top: 1.2, pad: 1.05, claws: .8, toes: [[-.06, .94, 1.1], [.02, 1, 1.1], [.09, .9, 1], [-.12, .72, 1]] }); leg(S, 'arm', .66, { top: 1.2, pad: 1.05, claws: .9, toes: [[-.05, .96, 1.05], [.03, 1, 1.05], [.10, .84, .95], [-.11, .72, 1]] });
  const F = head(S, {
    skull: [[-.10, -.14], [-.10, .09], [.02, .165], [.16, .185], [.32, .150], [.50, .130], [.70, .125], [.86, .110], [.965, .065], [1.0, -.01], [.97, -.085], [.84, -.105], [.64, -.115], [.42, -.135], [.22, -.19], [.02, -.22]],
    jaw: [[-.04, -.27], [.02, -.15], [.24, -.155], [.46, -.130], [.70, -.112], [.91, -.100], [.935, -.14], [.86, -.215], [.64, -.262], [.38, -.30], [.16, -.345], [.0, -.335]],
    wide: [[-.12, .22], [.02, .285], [.16, .300], [.32, .270], [.44, .175], [.60, .125], [.80, .120], [.94, .088], [1, .035]], eye: [.415, .068, .92, .034], brow: 1.0, tuck: .40, low: -.08, high: .18, round: .10, k: .10, cuts: [[[.93, .045], [.965, .02], .62, .020, .012]], tongue: -.16 });
  const P = paint({ back: '#4b4038', flank: '#86705c', belly: '#bba488', bar: '#2c2420', mouth: '#8f4a4a', grain: 30, mark: ([x, y, z], n, d) => smooth(.1, .5, fbm(x * 5 + 2, y * 5 + z * 5, 3)) * smooth(.9, .3, d) * .45, face: (c, p, n, C) => { const a = (p[0] - F.hx) / F.L, b = (p[1] - F.hy) / F.L; if (a < 0) return c; if (inMouth(F, p, n, -.09, -.13)) return C.mouth; c = mix3(c, hex('#2a2220'), smooth(.88, .97, a) * .7); return mix3(c, C.W, smooth(.02, -.16, b) * .35); } });
  const m = finish(S, F, P, { h: .0265, hh: .0150, hf: .0160, pad: .16, feet: .2, cut: -.10 }); eyes(m, S.index.head, [F.E[0], F.E[1], F.E[2]], .0118, { iris: [.16, .09, .04], look: [.42, .22, 1], pupil: .6 });
  for (const s of [1, -1]) { spike(m, F.hB, [...F.P([.95, -.085]), .020 * s], [...F.P([1.0, -.175]), .018 * s], .0115, [.84, .78, .6], 3, 5); spike(m, F.hB, [...F.P([.86, -.10]), .042 * s], [...F.P([.865, -.19]), .042 * s], .011, [.84, .78, .6], 3, 5); spike(m, F.jB, [...F.P([.90, -.12]), .018 * s], [...F.P([.965, -.065]), .016 * s], .010, [.84, .78, .6], 3, 5); } clawed(S, m, [.2, .17, .14]); return m;
}
// Chiniquodon: a small hunter with wide cheekbones and a long pointed snout.
// Hair, whiskers and a wet nose are inferred for its branch of the cynodonts (Benoit et al. 2016); it had no ears to prick.
function chiniquodon(lo) {
  const S = new Body('chiniquodon'); S.aoScale = .022;
  S.add(loft([[-.415, .163, .150, .004], [-.30, .182, .148, .012], [-.18, .218, .158, .022], [-.06, .282, .142, .046], [.06, .318, .122, .062], [.18, .328, .112, .068], [.29, .320, .116, .068], [.37, .310, .146, .056], [.43, .30, .19, .036], [.47, .285, .225, .02]], 2.1), S.chain(TRUNK), { k: .024 });
  neck(S, [.076, .074, .072, .070, .068], .034, .96); leg(S, 'leg', .285, { top: 1.2, pad: 1, claws: 1.2, toes: [[-.05, .94, 1.05], [.03, 1, 1.05], [.10, .88, .95], [-.11, .74, 1]] }); leg(S, 'arm', .30, { top: 1.15, pad: 1.05, claws: 1.7, toes: [[-.05, .96, 1], [.03, 1, 1], [.10, .86, .9], [-.11, .74, .95]] });
  const F = head(S, {
    skull: [[-.10, -.14], [-.10, .09], [.02, .175], [.16, .205], [.32, .185], [.50, .140], [.68, .110], [.84, .105], [.95, .078], [1.0, .012], [.975, -.060], [.84, -.072], [.64, -.080], [.42, -.10], [.22, -.16], [.04, -.21]],
    jaw: [[-.02, -.24], [.03, -.14], [.24, -.13], [.46, -.095], [.70, -.078], [.90, -.070], [.915, -.105], [.84, -.155], [.62, -.190], [.38, -.235], [.16, -.285], [.02, -.285]],
    wide: [[-.12, .25], [.02, .325], [.15, .345], [.30, .305], [.44, .205], [.60, .140], [.78, .122], [.92, .100], [1, .045]], eye: [.405, .082, .92, .052], tuck: .40, low: -.06, high: .2, round: .10, k: .10, tongue: -.12 });
  const nose = hex('#1d1413'), P = paint({ back: '#4a3323', flank: '#8a623c', belly: '#d6ba8d', bar: '#1f1612', mouth: '#a85a58', grain: 90, mark: ([x, y, z], n, d) => smooth(.2, .0, Math.abs(z) * 9) * (n[1] > .3 && x < .4 ? .7 : 0) + smooth(.15, .5, fbm(x * 16, y * 16 + z * 16, 2)) * .25 + (y < .07 ? .5 : 0),
    face: (c, p, n, C) => { const a = (p[0] - F.hx) / F.L, b = (p[1] - F.hy) / F.L; if (a < 0) return c; if (a > .955 && b > -.035) return nose; if (inMouth(F, p, n, -.055, -.09)) return C.mouth; const e = Math.hypot((a - .44) * .8, b - .07); c = mix3(c, hex('#cfb58c'), smooth(.03, -.05, b) * .8 + smooth(.5, .8, a) * .25); return mix3(c, C.M, smooth(.13, .06, e) * .85); } });
  const m = finish(S, F, P, lo ? { h: .0175, hh: .0110, hf: .0120, pad: .07, feet: .2, cut: -.10 } : { h: .0098, hh: .0054, hf: .0064, pad: .07, feet: .2, cut: -.10 });
  for (const v of m.v) if (v.mat === 0) { const a = (v.p[0] - F.hx) / F.L; v.mat = a > .955 && v.p[1] > F.hy - .035 * F.L ? 6 : 5; }                         // fur everywhere but the nose
  eyes(m, S.index.head, [F.E[0], F.E[1], F.E[2] * .99], .0098, { iris: [.10, .055, .02], look: [.50, .22, 1], pupil: .72 });
  for (const s of [1, -1]) { spike(m, F.hB, [...F.P([.845, -.070]), .0165 * s], [...F.P([.835, -.185]), .0160 * s], .0042, [.88, .83, .68], 3, 5); spike(m, F.jB, [...F.P([.875, -.085]), .0115 * s], [...F.P([.885, .005]), .0110 * s], .0036, [.88, .83, .68], 3, 5);
    for (let i = 0; i < 7; i++) { const a = F.P([.80 + .016 * (i % 3), -.005 - .018 * (i % 4)]), L = .070 + .018 * ((i * 7) % 4) / 3; spike(m, F.hB, [...a, .0155 * s], [a[0] - .012 + i * .004, a[1] - .018 + i * .006, (.0155 + L) * s], .00105, [.86, .80, .70], 3, 3); } }
  teeth(m, F, [[.96, .90, 3, -.056, .030, .6, .1, .2], [.78, .44, 6, -.080, .034, .86, .2, .28]], true); clawed(S, m, [.16, .12, .10], 4); return m;
}
// Ischigualastia: big dicynodont, beak and no tusks, pillar behind and crooked elbows in front (Cox 1965).
function ischigualastia() {
  const S = new Body('ischigualastia'); S.aoScale = .11;
  S.add(loft([[-.80, .59, .52, .02], [-.62, .84, .60, .07], [-.42, 1.14, .66, .14], [-.18, 1.42, .58, .28], [.10, 1.60, .46, .42], [.45, 1.73, .38, .52], [.80, 1.76, .36, .54], [1.12, 1.70, .42, .48], [1.38, 1.60, .58, .37], [1.56, 1.50, .80, .25], [1.68, 1.42, 1.0, .12]], 2.15), S.chain(TRUNK), { k: .12 });
  neck(S, [.37, .34, .32, .30, .29], .18, .92); leg(S, 'leg', 1.62, { top: 1.25, pad: 1.25, claws: .55, thick: 1.7, ankle: 1.35, toes: [[-.05, .9, 1.5], [.03, .94, 1.5], [.10, .86, 1.4], [-.11, .78, 1.4]] }); leg(S, 'arm', 1.75, { top: 1.25, pad: 1.25, claws: .55, thick: 1.7, ankle: 1.35, toes: [[-.05, .9, 1.5], [.03, .94, 1.5], [.10, .86, 1.4], [-.11, .78, 1.4]] });
  const F = head(S, {
    skull: [[-.16, -.24], [-.15, .12], [.0, .22], [.16, .215], [.34, .13], [.52, .05], [.70, -.03], [.84, -.12], [.95, -.24], [.995, -.40], [.97, -.50], [.90, -.47], [.80, -.385], [.66, -.345], [.46, -.34], [.22, -.36], [.0, -.36]],
    jaw: [[.04, -.50], [.10, -.37], [.34, -.375], [.60, -.38], [.78, -.41], [.885, -.455], [.90, -.50], [.83, -.57], [.62, -.60], [.34, -.60], [.10, -.58]],
    wide: [[-.18, .28], [.0, .34], [.18, .345], [.36, .285], [.54, .210], [.72, .165], [.88, .125], [.98, .07]], eye: [.44, -.035, .94, .024], brow: 1.3, tuck: .38, low: -.16, high: .2, round: .12, k: .12, jw: .80, cuts: [[[.80, -.17], [.83, -.21], .95, .020, .013]], tongue: -.42 });
  const horn = hex('#53473f'), P = paint({ back: '#57504f', flank: '#87776d', belly: '#a99783', bar: '#3a3434', accent: '#a5533a', grain: 9, mark: ([x, y, z], n, d) => smooth(.05, .5, fbm(x * 1.6, y * 1.6 + z * 2, 3)) * smooth(.9, .3, d) * .35, face: (c, p, n, C) => { const a = (p[0] - F.hx) / F.L; if (a < 0) return c; if (inMouth(F, p, n, -.33, -.40, .3)) return C.mouth; return mix3(c, horn, smooth(.68, .80, a) * .9); } });
  const m = finish(S, F, P, { h: .062, hh: .0265, hf: .038, pad: .42, feet: .2, cut: -.14, side: .82, over: .80 }); eyes(m, S.index.head, [F.E[0], F.E[1], F.E[2]], .0190, { iris: [.18, .10, .05], look: [.30, .05, 1], pupil: .55 }); clawed(S, m, [.24, .20, .16]); return m;
}
// Aetosauroides: bands of armour plates from neck to tail (Casamiquela 1961; Taborda et al. 2013).
function aetosauroides() {
  const S = new Body('aetosauroides'); S.aoScale = .035;
  S.add(loft([[-1.25, .165, .145, .006], [-1.0, .205, .145, .025], [-.7, .285, .165, .048], [-.4, .385, .175, .080], [-.15, .475, .165, .125], [.08, .530, .145, .165], [.28, .545, .135, .185], [.48, .525, .150, .175], [.66, .475, .200, .135], [.78, .45, .27, .10], [.87, .43, .32, .05]], 2.3), S.chain(TRUNK), { k: .04 });
  neck(S, [.105, .092, .083, .076, .072], .05, .98); leg(S, 'leg', .50, { top: 1.1, pad: .9 }); leg(S, 'arm', .48, { top: 1.0, pad: .9, claws: 1.1 });
  const F = head(S, { skull: [[-.1, -.14], [-.1, .1], [.03, .17], [.2, .185], [.4, .145], [.6, .09], [.8, .05], [.95, .035], [1.03, .03], [1.0, -.03], [.9, -.07], [.65, -.09], [.4, -.11], [.15, -.17], [0, -.18]], jaw: [[0, -.2], [.05, -.13], [.3, -.115], [.6, -.095], [.84, -.075], [.86, -.10], [.7, -.155], [.45, -.21], [.2, -.24], [.03, -.24]], wide: [[-.12, .22], [.05, .255], [.2, .24], [.4, .17], [.6, .11], [.85, .085], [.97, .075], [1.03, .03]], eye: [.38, .055, .9, .042], tuck: .35, k: .1, tongue: -.12 });
  const ring = (x) => .5 + .5 * Math.sin(x * 104), P = paint({ back: '#6a5b35', flank: '#a78d52', belly: '#d8c795', bar: '#2c2a1e', grain: 40, mark: ([x, y, z], n, d) => { if (x > .9 || y < .18) return y < .18 ? .3 : 0; const q = smooth(.35, .05, ring(x)) * .55, c = smooth(.35, .62, fbm(x * 9, z * 12, 2) + .5); return clamp(q + c * .55) * smooth(.95, .6, d); } });
  S.bump = (x, y, z) => { if (x > .88) return 0; const a = Math.atan2(z, Math.max(y - .30, .001)), q = ring(x), up = smooth(.18, .30, y); return up * (.0075 * q * q * (.55 + .45 * Math.abs(Math.cos(a * 5))) + .004 * smooth(.9, 1, Math.cos(a * 10)) * q); };
  const m = finish(S, F, P, { h: .0178, hh: .0092, hf: .0120, pad: .12, feet: .2, cut: -.10 }); eyes(m, S.index.head, [F.E[0], F.E[1], F.E[2]], .0076, { iris: [.4, .25, .08], pupil: .5 }); clawed(S, m, [.2, .17, .13]); return m;
}
// Proterochampsa: a skull like a shovel, flat and knobbed, eyes on top (Trotteyn 2011; Dilkes & Arcucci 2012).
function proterochampsa() {
  const S = new Body('proterochampsa'); S.aoScale = .03;
  S.add(loft([[-1.17, .125, .100, .005], [-.9, .175, .098, .018], [-.6, .215, .100, .038], [-.3, .255, .100, .075], [-.05, .285, .085, .125], [.2, .300, .070, .165], [.45, .298, .068, .165], [.65, .285, .080, .135], [.80, .270, .105, .105], [.90, .26, .13, .06]], 2.3), S.chain(TRUNK), { k: .035 });
  neck(S, [.10, .098, .096, .096, .096], .05, 1.15); leg(S, 'leg', .40, { top: 1.0, pad: .8 }); leg(S, 'arm', .40, { top: 1.0, pad: .8 });
  const F = head(S, { skull: [[-.10, -.10], [-.10, .07], [.05, .11], [.2, .125], [.34, .10], [.5, .03], [.7, -.02], [.9, -.05], [1, -.085], [.99, -.125], [.9, -.13], [.6, -.12], [.3, -.125], [.05, -.14]], jaw: [[-.02, -.20], [.03, -.13], [.3, -.128], [.6, -.123], [.93, -.133], [.96, -.15], [.9, -.175], [.6, -.18], [.3, -.20], [.05, -.215]], wide: [[-.12, .25], [.02, .315], [.14, .310], [.28, .23], [.42, .145], [.6, .105], [.8, .092], [.94, .085], [1, .04]], eye: [.285, .105, .42, .034], brow: .8, tuck: .15, low: -.1, high: .12, round: .07, k: .09, tongue: -.135 });
  S.bump = (x, y, z) => (x > F.hx ? .005 * smooth(.3, .6, fbm(x * 30, z * 34, 2) + .3) * smooth(.15, .2, y) : .0055 * Math.max(0, Math.sin(x * 72)) * Math.max(0, Math.cos(z * 90)) * smooth(.2, .24, y));
  const P = paint({ back: '#3b4230', flank: '#6d6b47', belly: '#c8bd90', bar: '#22261b', grain: 36, mark: ([x, y, z], n, d) => smooth(.1, .6, Math.sin(x * 15 + fbm(x * 6, z * 9, 2) * 3)) * smooth(.9, .3, d) * .65, face: (c, p, n, C) => (inMouth(F, p, n, -.105, -.14, .1) ? C.mouth : c) });
  const m = finish(S, F, P, { h: .0178, hh: .0118, hf: .0105, pad: .11, feet: .2, cut: -.10 }); eyes(m, S.index.head, [F.E[0], F.E[1] + .003, F.E[2]], .0140, { iris: [.66, .52, .12], look: [.25, .6, 1], pupil: .4 }); teeth(m, F, [[.95, .2, 16, -.115, .040, .86]], true); teeth(m, F, [[.90, .25, 14, -.140, .034, .9]], false); clawed(S, m); return m;
}
// Trialestes: slim, leggy, near the root of the crocodiles (Lecuona et al. 2016).
function trialestes() {
  const S = new Body('trialestes'); S.aoScale = .024;
  S.add(loft([[-.815, .374, .366, .003], [-.6, .386, .358, .010], [-.35, .412, .362, .020], [-.12, .462, .355, .036], [.03, .498, .340, .050], [.18, .512, .318, .058], [.34, .505, .318, .057], [.46, .485, .350, .043], [.54, .475, .40, .028]], 2.2), S.chain(TRUNK), { k: .024 });
  neck(S, [.058, .044, .036, .032, .031], .03, .84); leg(S, 'leg', .40, { top: .92, toes: [[0, 1, 1], [-.06, .8, .9], [.06, .88, .9]] }); leg(S, 'arm', .36, { top: .8, toes: [[0, 1, 1], [-.05, .85, .9], [.05, .88, .9]] });
  const F = head(S, { skull: [[-.06, -.09], [-.05, .07], [.06, .115], [.2, .125], [.36, .105], [.56, .07], [.78, .045], [.94, .02], [1, -.02], [.97, -.055], [.7, -.062], [.4, -.07], [.15, -.10], [0, -.12]], jaw: [[0, -.13], [.05, -.085], [.3, -.078], [.6, -.068], [.93, -.06], [.95, -.078], [.7, -.105], [.4, -.13], [.15, -.155], [.02, -.15]], wide: [[-.08, .10], [.08, .135], [.25, .130], [.42, .09], [.65, .055], [.9, .040], [1, .018]], eye: [.28, .045, .84, .045], brow: .8, k: .08, tongue: -.08 });
  const P = paint({ back: '#8a6a44', flank: '#b8965f', belly: '#e6d6ae', bar: '#40301f', grain: 50, mark: ([x, y, z], n, d) => smooth(.34, .48, fbm(x * 26, y * 26 + z * 28, 2) + .12) * smooth(.9, .4, d) * .75 }), m = finish(S, F, P, { h: .0110, hh: .0060, hf: .0070, pad: .085, feet: .2 });
  const A = S.prims[0].sdf.at, w = S.chain(TRUNK), pc = hex('#57452e'); for (let i = 0; i < 44; i++) { const x = lerp(.46, -.55, i / 43), r = A(x); for (const s of [1, -1]) spike(m, w(x, r[1], 0).sort((a, b) => b[1] - a[1])[0][0], [x, r[1] - .004, .011 * s], [x - .012, r[1] + .009, .012 * s], .010, pc, 0, 4); }
  eyes(m, S.index.head, F.E, .0094, { iris: [.62, .46, .10], pupil: .45 }); teeth(m, F, [[.93, .35, 9, -.062, .040, .85]], true); clawed(S, m, undefined, 4); return m;
}

// ------------------------------------------------------- without a skeleton
const ROCK = { bones: [{ name: 'body', a: [-.5, 0, 0], b: [.5, 0, 0] }], index: { body: 0 } };
function beetle() { const S = new Clay(ROCK), a = hex('#241a14'), b = hex('#5a3f22'); S.aoScale = .05; S.add(loft([[-.5, .10, .02, .05], [-.35, .26, .03, .24], [-.05, .33, .03, .31], [.15, .28, .03, .28], [.30, .22, .04, .20], [.44, .16, .05, .12], [.52, .11, .07, .04]], 2), 'body', { k: .02 }); S.cut((x, y, z) => Math.max(Math.abs(z) - .008, .2 - y, x - .14), .02); return bake(S, [{ box: [-.56, 0, -.36, .58, .38, .36], h: .045 }], (p) => mix3(a, b, smooth(.2, -.4, p[0]))); }
function grub() { const S = new Clay(ROCK), c = hex('#d9c39a'), d = hex('#6b4426'); S.aoScale = .05; for (let i = 0; i < 8; i++) { const a = -1.15 + i * .33, r = .11 + .035 * Math.sin(i / 7 * 3.14); S.add(cone([Math.sin(a) * .34, .13, Math.cos(a) * .34 - .2], [Math.sin(a + .1) * .34, .13, Math.cos(a + .1) * .34 - .2], r, r), 'body', { k: .03 }); } return bake(S, [{ box: [-.6, 0, -.5, .6, .36, .34], h: .045 }], (p) => mix3(c, d, smooth(.27, .36, p[0]))); }
/** A young chigutisaurid, the valley's own kind of amphibian (Marsicano 1999): a wide flat head, a low body, a swimmer's tail. */
function amphibian() {
  const S = new Clay(ROCK), a = hex('#3a4030'), b = hex('#b5a777'), c = hex('#6d7146'); S.aoScale = .04; const w = (x) => .035 * Math.sin(x * 6.2 + .6), bend = (f) => (x, y, z) => f(x, y, z - w(x));
  S.add(bend(loft([[-.55, .035, .012, .004], [-.44, .062, .004, .010], [-.28, .070, .0, .020], [-.12, .078, .0, .052], [.06, .082, .0, .078], [.20, .074, .002, .066], [.27, .070, .004, .074], [.33, .074, .004, .112], [.41, .062, .004, .104], [.50, .044, .006, .066], [.56, .028, .010, .024]], 2)), 'body', { k: .02 });
  S.add(bend(both(cone([.30, .058, .085], [.235, .060, .112], .020, .008))), 'body', { k: .016 }); S.add(bend(both(cone([.43, .066, .040], [.44, .070, .040], .017, .014))), 'body', { k: .010 });
  const limb = (x, k) => { const q = [[x, .045, .055], [x + .035 * k, .050, .125], [x + .085 * k, .012, .150]]; S.add(bend(both(cone(q[0], q[1], .022, .016))), 'body', { k: .016 }); S.add(bend(both(cone(q[1], q[2], .016, .012))), 'body', { k: .010 }); for (const t of [-.5, 0, .5]) S.add(bend(both(cone(q[2], [q[2][0] + .038 * Math.cos(t) * (k > 0 ? 1 : 1), .006, q[2][2] + .038 * Math.sin(t) + .01], .007, .004))), 'body', { k: .006 }); }; limb(.19, 1); limb(-.10, .6);
  S.cut(bend((x, y, z) => Math.max(Math.abs(y - .030) - .004, .40 - x, Math.abs(z) - .2)), .006);
  return bake(S, [{ box: [-.60, -.01, -.24, .60, .12, .24], h: .0155 }], (p, n) => { const e = Math.hypot(p[0] - .445, p[1] - .078, Math.abs(p[2] - w(p[0])) - .046); return e < .017 ? hex('#0e0c08') : mix3(b, mix3(a, c, smooth(.35, .6, fbm(p[0] * 16, p[2] * 16, 2))), smooth(-.35, .35, n[1])); });
}
/** Bones on the ground: a skull and a run of ribs, whoever they were. */
function bones() { const S = new Clay(ROCK), a = hex('#cfc3a6'), b = hex('#8a7659'); S.aoScale = .05; S.add(loft([[.26, .10, -.02, .07], [.36, .12, -.02, .075], [.48, .08, -.02, .035], [.55, .03, -.01, .015]], 2), 'body', { k: .02 }); S.cut(both(cone([.37, .075, .06], [.37, .075, .09], .022, .026)), .01); for (let i = 0; i < 12; i++) { const x = .18 - i * .055; S.add(cone([x - .02, .035, 0], [x + .02, .035, 0], .020, .016), 'body', { k: .012 }); if (i < 7) S.add(both((X, Y, Z) => { const q = [[x, .04, .01], [x - .02, .13, .07], [x - .04, .15, .13], [x - .05, .05, .19], [x - .05, -.02, .19]]; let v = 1; for (let j = 0; j < 4; j++) v = Math.min(v, cone(q[j], q[j + 1], .0085, .0075)(X, Y, Z)); return v; }), 'body', { k: .012 }); } S.add(cone([-.1, .01, .24], [.08, .01, .30], .016, .014), 'body', { k: .01 }); S.add(cone([-.34, .01, -.2], [-.2, .01, -.28], .016, .014), 'body', { k: .01 }); return bake(S, [{ box: [-.56, -.04, -.34, .6, .22, .34], h: .0165 }], (p) => mix3(a, b, smooth(.02, -.03, p[1]) + .4 * smooth(.1, .5, fbm(p[0] * 20, p[2] * 20, 2)))); }

/** The mouth of a burrow: a low crescent of dug earth round a dark hole that goes down at a slant. */
function burrow() { const S = new Clay(ROCK), a = hex('#4d3a2b'), a2 = hex('#6a5543'), b = hex('#140c08'); S.aoScale = .08; S.add((x, y, z) => { const r = Math.hypot(x, z), t = .5 + .5 * x / (r + .01), q = Math.hypot(r - .34, y * 1.9 + .06) - (.13 + .11 * t); return q + .055 * fbm(x * 7, z * 7 + y * 5, 4) + .018 * fbm(x * 31, z * 31 + y * 20, 2); }, 'body', { k: .03 }); S.add((x, y, z) => Math.max(Math.hypot(x, z) - .30, y - .012), 'body', { k: .01 }); return bake(S, [{ box: [-.66, -.05, -.66, .72, .28, .66], h: .022 }], (p) => mix3(mix3(a, a2, smooth(-.3, .35, fbm(p[0] * 17, p[2] * 17 + p[1] * 9, 3))), b, smooth(.27, .19, Math.hypot(p[0], p[2])) * smooth(.07, .0, p[1]))); }
/** A scrape with a rim. Nobody has found one here; this one is ours. */
function nest() { const S = new Clay(ROCK), a = hex('#6a4a34'), c = hex('#4b5a2c'); S.aoScale = .08; S.add((x, y, z) => Math.hypot(Math.hypot(x, z) - .62, y * 1.7 + .05) - .20 + .035 * fbm(x * 6, z * 6 + y * 4, 3), 'body', { k: .03 }); return bake(S, [{ box: [-.95, -.05, -.95, .95, .26, .95], h: .034 }], (p) => mix3(a, c, smooth(.1, .5, fbm(p[0] * 14, p[2] * 14, 2)) * .7)); }
function egg() { const S = new Clay(ROCK), a = hex('#d8ccb0'), b = hex('#8d6f4f'); S.aoScale = .03; S.add(loft([[-.5, .33, .33, .01], [-.42, .47, .19, .14], [-.2, .58, .08, .25], [.05, .60, .06, .27], [.3, .53, .13, .20], [.45, .42, .24, .09], [.5, .33, .33, .01]], 2), 'body', { k: .02 }); return bake(S, [{ box: [-.55, -.02, -.34, .55, .7, .34], h: .05 }], (p) => mix3(a, b, smooth(.15, .5, fbm(p[0] * 9, p[2] * 9 + p[1] * 9, 2)) * .5)); }
/** Underground. The solid is the soil, so what you see is the inside of the hole: a chamber, and a passage slanting up to the day. */
function den() {
  const S = new Clay(ROCK); S.aoScale = .3; const room = (x, y, z) => { const e = (Math.hypot(x / .78, (y - .16) / .36, z / .60) - 1) * .36, t = cone([-.45, .22, -.05], [-1.35, .78, -.30], .185, .165)(x, y, z), t2 = cone([-1.35, .78, -.30], [-1.95, 1.42, -.22], .165, .17)(x, y, z), k = .10, m = Math.min(t, t2), h = Math.max(k - Math.abs(e - m), 0) / k; return Math.max(Math.min(e, m) - h * h * k * .25, -(y + .02 * fbm(x * 7, z * 7, 2))); };
  S.add((x, y, z) => -room(x, y, z) - .022 * fbm(x * 9 + y * 4, z * 9 - y * 5, 3), 'body', { k: .01, mat: 8 }); const m = bake(S, [{ box: [-1.96, -.06, -.72, .90, 1.42, .66], h: .030 }], () => [.3, .2, .14]);
  const O = new Clay(ROCK); O.add(cone([-2.02, 1.50, -.21], [-2.0, 1.46, -.21], .20, .20), 'body', { k: .01, mat: 9 }); join2(m, bake(O, [{ box: [-2.3, 1.2, -.5, -1.75, 1.8, .1], h: .05 }], () => [1, 1, 1])); return m;
}

export const MAKE = { herrerasaurus: () => herrerasaurus(), herrerasaurusLo: () => herrerasaurus(true), chiniquodon: () => chiniquodon(), chiniquodonLo: () => chiniquodon(true), saurosuchus, hyperodapedon, exaeretodon, ischigualastia, aetosauroides, proterochampsa, eoraptor, trialestes, beetle, grub, amphibian, bones, burrow, nest, egg, den };
export const sourceHash = () => { const h = createHash('sha256'); for (const f of [fileURLToPath(import.meta.url), join(here, '../../kansas/tools/clay.mjs'), join(here, '../engine/anatomy.js')]) h.update(readFileSync(f)); return h.digest('hex').slice(0, 16); };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) { const ok = existsSync(STAMP) && existsSync(OUT) && readFileSync(STAMP, 'utf8').trim() === sourceHash(); console.log(ok ? 'animals.bin.gz matches its recipe' : 'animals.bin.gz is stale: run node tools/sculpt.mjs'); process.exit(ok ? 0 : 1); }
  const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null), only = arg('--only')?.split(','), out = arg('--out') || OUT, M = {};
  for (const [n, f] of Object.entries(MAKE)) { if (only && !only.includes(n)) continue; const t = Date.now(); M[n] = f(); console.log(n.padEnd(18), String(M[n].t.length / 3).padStart(6), 'tris', String(M[n].v.length).padStart(6), 'verts', (volume(M[n]) * 1000).toFixed(1).padStart(8), 'litres', `${Date.now() - t} ms`); }
  const buf = gzipSync(pack(M), { level: 9 }); writeFileSync(out, buf); if (!only) writeFileSync(STAMP, sourceHash() + '\n'); console.log(out, (buf.length / 1024).toFixed(0) + ' kB');
}
