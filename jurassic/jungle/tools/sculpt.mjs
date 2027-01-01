#!/usr/bin/env node
// Sculpts the animals of the jungle and packs them into engine/animals.bin.gz.
// Bodies are distance fields hung on the joints in engine/anatomy.js, made with the
// modelling clay from ../kansas/tools/clay.mjs and the legs, necks and heads of
// ../valley/tools/sculpt.mjs.
//
//   node tools/sculpt.mjs                      rebuild
//   node tools/sculpt.mjs --check              fail if it is stale
//   node tools/sculpt.mjs --only boa --out x.gz    rebuild one, for looking at
//
// Reconstruction, not measurement. Skull outlines and proportions follow the
// descriptions named beside each animal; muscle, skin and colour are ours.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Clay, smin, smax, cone, loft, poly, chaikin, table, both, bake, spike, foil, eyes, join2, hex, pack } from '../../kansas/tools/clay.mjs';
import { ANIMALS, bonesOf, FISHN } from '../engine/anatomy.js';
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
// The snake's head. Scale is its own length: 0 where the neck begins, 1 at the lips.
// Low, long and blunt, the quadrate lying back (Head et al. 2013); the rest after living anacondas.
function boa(lo) {
  const S = new Clay(bonesOf('boa')); S.aoScale = .05; const HB = 0, JB = 1;
  const top = [[-.42, .150], [-.20, .168], [.0, .186], [.16, .196], [.32, .190], [.48, .172], [.62, .146], [.76, .112], [.88, .076], [.95, .040], [.99, -.010], [1.0, -.045]], wide = table([[-.45, .205], [-.24, .214], [-.06, .262], [.08, .300], [.20, .296], [.34, .262], [.50, .216], [.66, .180], [.80, .152], [.91, .120], [.97, .080], [1.0, .03]]), T = table(top);
  const rnd = (x, y, z, hi, lo2, w) => { const yy = y > 0 ? y / Math.max(hi, .004) : y / Math.min(lo2, -.004), q = Math.pow(Math.pow(Math.abs(z) / w, 2.5) + Math.pow(Math.abs(yy), 2.5), 1 / 2.5); return (q - 1) * Math.min(w, Math.max(hi, -lo2)) * .8; };
  S.add((x, y, z) => smax(Math.max(rnd(x, y + .02, z, T(x) + .02, -.085, wide(x)), x - 1.0), -.44 - x, .04), () => [[HB, 1]], { k: .04 });
  S.add(both(cone([.06, .035, .215], [.20, .045, .205], .095, .085)), 'head', { k: .09 }); S.add(both(cone([.60, .120, .112], [.40, .155, .135], .030, .038)), 'head', { k: .05 });
  S.cut(both((x, y, z) => Math.hypot(x - .615, y - .082, z - .208) - .050), .02); S.cut(both(cone([.925, .030, .088], [.93, .034, .13], .012, .013)), .008); for (const x of [.86, .79, .72]) S.cut(both(cone([x, -.030, wide(x) * .99], [x, -.030, wide(x) * 1.3], .010, .012)), .008);
  const J = new Clay(bonesOf('boa')); J.aoScale = .04; const jw = (x) => wide(x) * .97; J.add((x, y, z) => smax(Math.max(rnd(x, y + .09, z, .016, lerp(-.085, -.055, smooth(.3, 1, x)), jw(x)), x - .985), -.42 - x, .03), (x) => { const t = smooth(-.30, .06, x); return [[HB, 1 - t], [JB, t]]; }, { k: .02 });
  const back = hex('#38361d'), flank = hex('#6f5c30'), pale = hex('#b59c62'), dark = hex('#15140e'), mouth = hex('#d9a79b');
  const P = (p, n) => { const [x, y, z] = p, a = Math.abs(z); if (x > -.2 && x < .97 && a < wide(x) * .90 && ((n[1] < -.55 && y < -.03 && y > -.12) || (n[1] > .55 && y < -.055))) return mouth; let c = mix3(flank, back, smooth(-.02, .12, y)); c = mix3(c, pale, smooth(-.02, -.09, y) * .8);
    const st = Math.exp(-(((y - lerp(.02, .083, smooth(-.1, .6, x))) / .032) ** 2)) * smooth(-.35, -.1, x) * smooth(.68, .58, x); c = mix3(c, dark, st * .95); c = mix3(c, hex('#8f5d2c'), Math.exp(-(((y - lerp(.075, .125, smooth(-.1, .6, x))) / .022) ** 2)) * smooth(-.35, -.1, x) * smooth(.62, .5, x) * .8); c = mix3(c, dark, smooth(.05, .02, a) * smooth(.62, .3, x) * smooth(-.3, .0, x) * smooth(.1, .15, y) * .7);
    const cell = Math.sin(x * 62) * Math.sin(z * 58 + y * 50); return c.map((q) => q * (.84 + .20 * smooth(-.3, .5, cell) + .12 * fbm(x * 12, z * 12 + y * 9, 2))); };
  const h = lo ? .034 : .0165, m = bake(S, [{ box: [-.5, -.18, -.36, 1.04, .26, .36], h }], P); join2(m, bake(J, [{ box: [-.5, -.24, -.36, 1.03, -.02, .36], h: h * .95 }], P));
  eyes(m, HB, [.615, .086, .172], .037, { iris: [.56, .36, .05], look: [.35, .25, 1], pupil: .40 });
  for (const [b, n, f] of [[HB, lo ? 7 : 15, -1], [JB, lo ? 7 : 14, 1]]) for (let i = 0; i < n; i++) for (const s of [1, -1]) { const u = i / (n - 1), x = lerp(.93, .24, u), z = wide(x) * .84 * s, l = lerp(.052, .026, u); spike(m, b, [x, f < 0 ? -.060 : -.088, z], [x - .034, (f < 0 ? -.060 : -.088) + f * l, z * .96], .0075, [.84, .80, .68], 3, 4); }
  if (!lo) for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const u = i / 8, x = lerp(.84, .30, u); spike(m, HB, [x, -.058, wide(x) * .46 * s], [x - .03, -.058 - .030, wide(x) * .45 * s], .006, [.84, .80, .68], 3, 4); }   // the second row, on the roof of the mouth
  const tg = hex('#2a1418'), v0 = m.v.length, rib = [[.80, .016], [1.05, .013], [1.14, .012]]; void v0; const quad = (a, b, r, q) => { spike(m, 2, a, b, r, tg, 4, 4); void q; }; quad([.78, -.072, 0], [1.16, -.070, 0], .014); quad([1.10, -.070, .004], [1.30, -.062, .045], .0075); quad([1.10, -.070, -.004], [1.30, -.062, -.045], .0075); void rib; return m;
}
// Dyrosaurids, after Hastings et al. (2010, 2011, 2014) for the heads and Scavezzoni &
// Fischer (2021) for the body: long shins, high spines, flat armour without keels, a deep tail.
function dyro(kind, o) {
  const A = ANIMALS[kind], { L, hip: h, skull: sk, wide: w } = A, S = new Body(kind); S.aoScale = .016 * L; const X = (u) => u * L, r = h * 2.05;
  S.add(loft([[-.515, .55, .50, .0010], [-.45, .71, .45, .0048], [-.38, .88, .45, .0090], [-.30, 1.05, .49, .0145], [-.22, 1.21, .57, .0210], [-.14, 1.35, .64, .0295], [-.06, 1.45, .68, .0395 * w], [.02, 1.49, .63, .0480 * w], [.10, 1.50, .58, .0545 * w], [.17, 1.47, .58, .0545 * w], [.225, 1.40, .66, .0480 * w], [.27, 1.36, .74, .0430 * w], [.31, 1.33, .86, .036 * w]].map(([a, t, b, z]) => [X(a), t * h, b * h, X(z)]), 2.35), S.chain(TRUNK), { k: .012 * L });
  neck(S, [.040 * L * w, .037 * L * w, .035 * L * w, .034 * L * w, .034 * L * w], .03 * L, 1.0); leg(S, 'leg', r, { top: .92, calf: .9, pad: .62, spread: 1.25, claws: .9 }); leg(S, 'arm', r * .92, { top: .9, pad: .6, spread: 1.2, claws: .8 });
  const F = head(S, { ...o.head, k: .09 }); const q = 62 / L * 2 * Math.sqrt(L / 2), tall = 1.15 * h;
  S.bump = (x, y, z) => { if (x > F.hx) return .0035 * sk * smooth(.3, .6, fbm(x * 26 / sk * .33, z * 30 / sk * .33, 2) + .3) * smooth(F.hy - .05 * sk, F.hy, y); const arm = Math.pow(Math.max(0, Math.sin(x * q)), .5) * Math.pow(Math.abs(Math.cos(z * q * .62)), .5); return .0036 * L * Math.sqrt(2 / L) * (o.armour || 1) * arm * smooth(tall * .82, tall * 1.02, y) * smooth(-.42 * L, -.25 * L, x); };
  const P = paint({ ...o.paint, grain: 34 / L * 2, mark: ([x, y, z], n, d) => { const u = x / L; return o.mark ? o.mark(u, y / h, z / L, d) : 0; }, face: (c, p, n, C) => { const a = (p[0] - F.hx) / F.L, b = (p[1] - F.hy) / F.L; if (inMouth(F, p, n, o.lip[0], o.lip[1], .1)) return C.mouth; return a > 0 && o.face ? o.face(c, a, b, n, C) : c; } });
  const m = finish(S, F, P, o.mesh); eyes(m, S.index.head, [F.E[0], F.E[1] + .008 * sk, F.E[2]], o.eyeR * sk, { iris: o.iris, look: [.3, .5, 1], pupil: .36 }); for (const t of o.up) teeth(m, F, [t], true); for (const t of o.down) teeth(m, F, [t], false); clawed(S, m);
  // the crest of scales along the tail: two rows, then one
  const at = S.prims[0].sdf.at; for (let i = 0; i < 26; i++) { const u = lerp(-.08, -.485, i / 25), two = u > -.27, y = at(X(u))[1], z = two ? .55 * at(X(u))[3] * smooth(-.27, -.16, u) + .004 * L : 0, up = lerp(.055, .085, smooth(-.08, -.3, u)) * h * (1 - .5 * smooth(-.38, -.49, u)); for (const s of two ? [1, -1] : [0]) spike(m, S.chain(TRUNK)(X(u), y, 0).sort((a, b) => b[1] - a[1])[0][0], [X(u), y - .03 * h, s * z], [X(u) - .008 * L, y + up, s * z * 1.1], .0078 * L, hex(o.paint.back).map((c) => c * .8), 0, 4); } return m;
}
const MESH = (L, k) => ({ h: .0090 * L * k, hh: .0046 * L * k, hf: .0052 * L * k, pad: .05 * L, feet: .24, cut: -.10 });
const cerrejonisuchus = (lo) => dyro('cerrejonisuchus', {
  head: { skull: [[-.10, -.10], [-.10, .09], [.05, .13], [.20, .135], [.34, .10], [.48, .05], [.64, .02], [.80, .0], [.93, -.005], [.985, -.045], [.99, -.115], [.93, -.135], [.7, -.125], [.4, -.125], [.1, -.15]], jaw: [[-.03, -.21], [.03, -.135], [.3, -.132], [.6, -.130], [.92, -.140], [.955, -.160], [.9, -.185], [.66, -.19], [.4, -.205], [.2, -.225], [.05, -.23]], wide: [[-.12, .22], [.02, .285], [.15, .285], [.28, .225], [.40, .155], [.55, .115], [.72, .098], [.86, .092], [.95, .080], [1, .035]], eye: [.335, .105, .50, .036], brow: .9, tuck: .18, low: -.1, high: .14, round: .07, tongue: -.14, cuts: [[[.12, .135], [.20, .135], .42, .045, .035, .03]] },
  lip: [-.108, -.145], eyeR: .034, iris: [.62, .44, .10], up: [[.95, .30, lo ? 8 : 15, -.118, (u) => lerp(.052, .034, u), .88]], down: [[.91, .32, lo ? 7 : 13, -.142, .036, .9]], mesh: MESH(2, lo ? 1.7 : .92),
  paint: { back: '#433a28', flank: '#7d6c4a', belly: '#cfc19a', bar: '#1f1b14', mouth: '#a85c50' }, mark: (u, y, z, d) => smooth(.0, .55, Math.sin(u * 74 + 2.2 * fbm(u * 14, z * 60, 2)) + .3 * fbm(u * 40, y * 4 + z * 60, 2)) * smooth(.88, .28, d) * .72 + (y < .7 && u > -.02 ? .3 * smooth(.7, .2, y) : 0), face: (c, a, b, n, C) => mix3(mix3(c, C.W, smooth(-.06, -.14, b) * .7), C.M, Math.exp(-(((b - .05 + a * .18) / .03) ** 2)) * smooth(.0, .1, a) * smooth(.55, .4, a) * .6) });
const acherontisuchus = () => dyro('acherontisuchus', {
  head: { skull: [[-.08, -.09], [-.08, .07], [.05, .10], [.16, .10], [.26, .07], [.36, .015], [.5, -.02], [.7, -.045], [.90, -.055], [.985, -.065], [.995, -.115], [.95, -.125], [.7, -.115], [.4, -.112], [.1, -.14]], jaw: [[-.02, -.19], [.03, -.125], [.3, -.118], [.6, -.120], [.94, -.130], [.965, -.145], [.9, -.160], [.6, -.160], [.35, -.170], [.2, -.20], [.05, -.21]], wide: [[-.1, .17], [.02, .205], [.12, .205], [.24, .155], [.34, .090], [.46, .066], [.7, .050], [.9, .048], [.96, .052], [1, .02]], eye: [.245, .078, .50, .026], brow: .8, tuck: .16, low: -.1, high: .1, round: .05, tongue: null },
  lip: [-.098, -.13], eyeR: .025, iris: [.55, .48, .16], up: [[.97, .26, 20, -.112, (u) => lerp(.050, .034, u), 1.0, .05, .12]], down: [[.94, .28, 18, -.126, .040, 1.02, .05, .12]], mesh: MESH(5.5, .95),
  paint: { back: '#2f362c', flank: '#66694c', belly: '#cfc79f', bar: '#171b15', mouth: '#9c5a52' }, mark: (u, y, z, d) => smooth(.1, .6, Math.sin(u * 52 + 3 * fbm(u * 9, z * 30, 2))) * smooth(.85, .3, d) * .55 });
const anthracosuchus = () => dyro('anthracosuchus', { armour: 1.8,
  head: { skull: [[-.12, -.12], [-.12, .10], [.04, .15], [.2, .165], [.34, .145], [.48, .085], [.64, .055], [.80, .045], [.93, .03], [.99, -.02], [.99, -.12], [.92, -.145], [.7, -.13], [.4, -.13], [.1, -.16]], jaw: [[-.03, -.23], [.03, -.145], [.3, -.138], [.6, -.138], [.92, -.150], [.955, -.175], [.9, -.21], [.66, -.215], [.4, -.235], [.2, -.26], [.05, -.26]], wide: [[-.14, .32], [.02, .40], [.16, .41], [.30, .35], [.42, .255], [.56, .20], [.74, .175], [.88, .165], [.96, .13], [1, .05]], eye: [.345, .115, .70, .034], brow: 1.3, tuck: .20, low: -.1, high: .16, round: .08, tongue: -.15, cuts: [[[.12, .16], [.2, .16], .42, .06, .05, .03]] },
  lip: [-.115, -.155], eyeR: .032, iris: [.60, .34, .06], up: [[.94, .26, 13, -.125, (u) => lerp(.070, .048, u), .88, .2, .24]], down: [[.90, .28, 12, -.15, .050, .9, .2, .24]], mesh: MESH(4.6, 1.0),
  paint: { back: '#1f1f1c', flank: '#4d4636', belly: '#a89674', bar: '#0f0f0d', mouth: '#9a4f46' }, mark: (u, y, z, d) => smooth(.1, .5, fbm(u * 26 + 3, y * 2 + z * 30, 3)) * .6 * smooth(.9, .3, d) });

// Side-necked turtles. Carbonemys: a big triangular skull with a hooked beak (Cadena et
// al. 2012). Puentemys: a shell almost as round as a plate (Cadena et al. 2012).
function turtle(kind, o) {
  const A = ANIMALS[kind], Z = A.shell, W = A.wide * Z / 2, H = A.high * Z, sk = A.skull, S = new Body(kind); S.aoScale = .05 * Z; const cx = .31 * Z, sp = () => [[S.index.spine, 1]], yb = .075 * Z, yr = .165 * Z;
  const form = (x, z) => { const u = (x - cx) / (Z / 2), v = z / W, k = 2 + .5 * smooth(-.2, .8, Math.abs(u)); return Math.pow(Math.pow(Math.abs(u) * (1 + .03 * u), k) + Math.pow(Math.abs(v) * (1 + (o.egg || 0) * u), k), 1 / k); };
  // doorways in the shell for the legs and the head
  const door = (x, y, z) => { const a = Math.abs(z) * .8 / A.wide; return Math.min(Math.hypot(x - .70 * Z, (y - .125 * Z) * 1.4, a - .31 * Z) - .125 * Z, Math.hypot(x + .08 * Z, (y - .12 * Z) * 1.4, a - .29 * Z) - .115 * Z, Math.hypot(x - .86 * Z, (y - .150 * Z) * 1.2, z * .75) - .11 * Z); };
  S.add((x, y, z) => { const q = form(x, z), t = yr + (H - yr + yb) * Math.pow(Math.max(0, 1 - q * q * .98), .56), b = yr - (yr - yb) * Math.pow(Math.max(0, 1 - Math.pow(q, 3)), .5); return smax(Math.max((q - 1) * W * .75, (y - t) * .72, (b - y) * .8), -door(x, y, z), .02 * Z); }, sp, { k: .02 * Z });
  S.add((x, y, z) => { const q = form(x, z); return smax(Math.hypot((q - .965) * W * .8, y - yr + .012 * Z) - .020 * Z, -door(x, y - .03 * Z, z), .02 * Z); }, sp, { k: .02 * Z });
  neck(S, [.062 * Z, .058 * Z, .054 * Z, .052 * Z, .050 * Z], .02 * Z, 1.0); const r = .46 * Z; leg(S, 'leg', r, { top: 1.25, pad: 1.3, spread: 1.5, ankle: 1.6, claws: .7, toes: [[0, 1, 1], [-.10, .86, 1], [.10, .9, 1], [-.19, .66, .9], [.19, .7, .9]] }); leg(S, 'arm', r, { top: 1.3, pad: 1.3, spread: 1.5, ankle: 1.6, claws: .8, toes: [[0, 1, 1], [-.10, .9, 1], [.10, .9, 1], [-.19, .7, .9], [.19, .7, .9]] });
  S.add(cone([-.15 * Z, .125 * Z, 0], [-.33 * Z, .075 * Z, 0], .032 * Z, .008 * Z), S.chain(['tail7', 'tail5', 'tail3', 'tail1', 'pelvis']), { k: .02 * Z });
  const F = head(S, { ...o.head, k: .1 }); const scute = (x, z) => { const u = (x - cx) / Z * 4.6, v = Math.abs(z) / W; const col = v < .30 ? 0 : v < .80 ? 1 : 2, uu = u + (col === 1 ? .5 : 0), a = Math.abs(uu - Math.round(uu)), e = Math.min(Math.abs(v - .30 - (col < 2 ? .04 * Math.cos(u * 6.283) : 0)), Math.abs(v - .80)) * 2.2; return Math.min(.5 - a, e); };
  S.bump = (x, y, z) => { if (x > F.hx - .05 * Z || y < yr * 1.06) return 0; const q = form(x, z); if (q > 1.0) return 0; const d = scute(x, z); return -.010 * Z * smooth(.05, .0, d) + .0035 * Z * smooth(0, .4, d) - .0018 * Z * Math.sin(d * 46) * smooth(.06, .2, d); };
  const P = paint({ ...o.paint, grain: 9 / Z * 1.7, face: (c, p, n, C) => { const [x, y, z] = p; if (x > F.hx) { if (inMouth(F, p, n, -.13, -.17, .1)) return C.mouth; const b = (y - F.hy) / F.L, a = (x - F.hx) / F.L; return a > .78 ? mix3(c, hex('#5a4a34'), smooth(.78, .86, a)) : mix3(c, C.acc, Math.exp(-(((b + .03 - .05 * a) / .022) ** 2)) * .8); } if (form(x, z) < 1.03 && y > yr * .95 && n[1] > -.2) { const d = scute(x, z), g = .6 + .5 * fbm(x * 5 / Z, z * 5 / Z, 3); let k = mix3(hex(o.shell[0]), hex(o.shell[1]), smooth(.05, .45, d) * .55 + .25 * Math.sin(d * 46)); k = mix3(k, hex('#3f4a22'), smooth(.5, .9, fbm(x * 3 / Z + 9, z * 3 / Z, 3) + .5) * .55); return k.map((v) => v * (g + .35) * lerp(.45, 1, smooth(.0, .05, d))); } if (form(x, z) < 1.03 && n[1] < -.2 && y < yr && Math.abs(z) < .25 * Z) return hex('#b39a62').map((v) => v * (.8 + .3 * fbm(x * 9 / Z, z * 9 / Z, 2))); return c; } });
  const m = finish(S, F, P, { h: .026 * Z, hh: .0078 * Z, hf: .0135 * Z, pad: .16 * Z, feet: .32, cut: -.05 }); eyes(m, S.index.head, [F.E[0], F.E[1] + .01 * sk, F.E[2]], .045 * sk, { iris: [.52, .42, .12], look: [.35, .35, 1], pupil: .42 }); clawed(S, m); return m;
}
const TH = (wd, beak) => ({ skull: [[-.12, -.18], [-.12, .13], [.05, .19], [.24, .205], [.44, .185], [.64, .145], [.82, .09], [.95, .02], [1.0, -.10], [.985, beak], [.94, -.155], [.7, -.14], [.4, -.15], [.1, -.19]], jaw: [[-.04, -.30], [.02, -.165], [.3, -.158], [.6, -.148], [.88, -.158], [.925, -.19], [.86, -.245], [.6, -.285], [.3, -.32], [.06, -.33]], wide: [[-.14, .28 * wd], [.02, .38 * wd], [.16, .40 * wd], [.34, .345 * wd], [.52, .265 * wd], [.70, .19 * wd], [.86, .125 * wd], [.96, .07 * wd], [1, .03]], eye: [.60, .095, .74, .050], brow: .8, tuck: .32, low: -.1, high: .2, round: .09, tongue: -.18 });
const carbonemys = () => turtle('carbonemys', { egg: .06, head: TH(1.08, -.235), shell: ['#2a2618', '#5c4e30'], paint: { back: '#3b3c2a', flank: '#5f5c40', belly: '#8f8760', bar: '#23241a', accent: '#c9a24a', mouth: '#a86a5c' } }), puentemys = () => turtle('puentemys', { egg: -.02, head: TH(1.0, -.18), shell: ['#33281a', '#7a5c34'], paint: { back: '#433a28', flank: '#6f6244', belly: '#9c8c60', bar: '#2a2419', accent: '#d0642e', mouth: '#a86a5c' } });

// Fish, known from Cerrejón only as "lungfish" and "osteoglossomorphs": the shapes are living relatives'.
function fish(kind, o) {
  const A = ANIMALS[kind], L = A.L, D = A.deep * L / 2, W = A.wide * L / 2, S = new Clay(bonesOf(kind)); S.aoScale = .04 * L; const ch = [...Array(FISHN - 1)].map((_, i) => 'b' + (FISHN - 1 - i)).concat('head'), w = S.chain(ch);
  S.add(loft(o.rows.map(([u, t, b, z]) => [u * L, t * D, b * D, z * W]), 2.1), w, { k: .01 * L }); const P = o.paint, m = bake(S, [{ box: [-.52 * L, -1.2 * D, -1.2 * W, .52 * L, 1.2 * D, 1.2 * W], h: o.h * L }], P);
  for (const [a, b, c, d] of o.upright || []) foil(m, bonesOf(kind), [[[a[0] * L, a[1] * D, 0], [b[0] * L, b[1] * D, 0], .016 * L], [[lerp(a[0], c[0], .55) * L, lerp(a[1], c[1], .55) * D, 0], [lerp(b[0], d[0], .55) * L, lerp(b[1], d[1], .55) * D, 0], .009 * L], [[c[0] * L, c[1] * D, 0], [d[0] * L, d[1] * D, 0], .004 * L]], { up: [0, 0, 1], w: (p) => w(p[0], p[1], 0), paint: (p, n) => P(p, [0, .1, 1], 0).map((q) => q * .85), flat: true });
  for (const [x, y, len, back, rad, thread] of o.side || []) for (const s of [1, -1]) { const a = [x * L, y * D, W * .8 * s], b = [(x - back) * L, (y - .5) * D, (W + len * L) * s]; if (thread) spike(m, w(a[0], a[1], 0)[0][0], a, [(x - back) * L, y * D - .03 * L, W * s + .01 * L * s], rad * L, P(a, [0, 0, 1], 0), 0, 4); else foil(m, bonesOf(kind), [[[a[0] + rad * L, a[1], a[2]], [a[0] - rad * L, a[1], a[2]], .012 * L], [[b[0] + rad * .6 * L, b[1], b[2]], [b[0] - rad * .8 * L, b[1], b[2]], .004 * L]], { up: [0, 1, 0], w: (p) => w(p[0], p[1], 0), paint: (p, n) => P(p, [0, 0, 1], 0), flat: true }); }
  eyes(m, S.index.head, [o.eye[0] * L, o.eye[1] * D, o.eye[2] * W], o.eye[3] * L, { iris: o.iris || [.6, .5, .2], look: [.2, .1, 1], pupil: .55 }); return m;
}
const fp = (back, side, belly, mark) => { const B = hex(back), F = hex(side), W = hex(belly); return (p, n) => { const c = mix3(mix3(B, F, smooth(.7, -.1, n[1])), W, smooth(-.3, -.8, n[1])); return c.map((q) => q * (1 + (mark ? mark(p) : 0) + .1 * fbm(p[0] * 30, p[1] * 40 + p[2] * 30, 2))); }; };
const lungfish = () => fish('lungfish', { h: .0095, rows: [[-.5, .05, -.05, .02], [-.42, .42, -.42, .22], [-.3, .72, -.72, .5], [-.15, .92, -.94, .8], [.05, 1, -1, 1], [.22, .98, -1, 1.02], [.34, .86, -.92, 1.0], [.43, .58, -.72, .8], [.485, .22, -.5, .52], [.5, 0, -.3, .2]], upright: [[[.0, .9], [-.44, .3], [-.12, 1.5], [-.47, .9]], [[-.18, -.85], [-.44, -.3], [-.24, -1.4], [-.47, -.9]]], side: [[.28, -.45, 0, .17, .010, 1], [-.14, -.6, 0, .14, .009, 1]], eye: [.415, .30, .74, .0065], iris: [.5, .4, .2], paint: fp('#2c2b22', '#56503a', '#a4946a', (p) => .3 * smooth(.1, .5, fbm(p[0] * 14, p[1] * 20 + p[2] * 20, 2))) });
const bonytongue = () => fish('bonytongue', { h: .0092, rows: [[-.42, .30, -.30, .12], [-.34, .46, -.48, .3], [-.2, .74, -.78, .6], [0, .96, -.98, .9], [.18, 1, -1, 1], [.30, .86, -.94, 1.0], [.38, .64, -.82, .86], [.45, .42, -.6, .66], [.49, .26, -.3, .42], [.5, .16, -.02, .2]], upright: [[[-.14, .78], [-.40, .34], [-.20, 1.35], [-.44, .9]], [[-.14, -.82], [-.40, -.36], [-.20, -1.4], [-.44, -.95]], [[-.40, .40], [-.40, -.40], [-.50, .75], [-.50, -.75]]], side: [[.27, -.55, .09, .09, .035], [-.02, -.85, .05, .07, .025]], eye: [.405, .22, .74, .0085], paint: fp('#26332e', '#76806a', '#cfc7a4', (p) => .35 * Math.max(0, Math.sin(p[0] * 92) * Math.sin(p[1] * 190)) + (p[0] < -.3 ? .35 : 0)) });
const minnow = () => fish('minnow', { h: .021, rows: [[-.36, .2, -.2, .15], [-.2, .6, -.62, .5], [.05, 1, -1, 1], [.28, .9, -.85, 1], [.43, .5, -.5, .6], [.5, .05, -.1, .1]], upright: [[[.02, .9], [-.14, .7], [-.06, 1.6], [-.16, 1.0]], [[-.34, .25], [-.34, -.25], [-.5, .95], [-.5, -.95]], [[-.04, -.9], [-.2, -.6], [-.1, -1.5], [-.2, -.9]]], eye: [.36, .2, .8, .020], iris: [.8, .75, .6], paint: fp('#31403a', '#a9b0a0', '#dcd8c4') });

// A frog, a heap of leaves with eggs in it, an egg, and a shell with nobody home.
const ONE = { bones: [{ name: 'b', parent: -1, a: [0, 0, 0], b: [0, .1, 0] }], index: { b: 0 } };
function frog() { const S = new Clay(ONE); S.aoScale = .2; S.add(cone([-.28, .22, 0], [.18, .36, 0], .22, .24), 'b', { k: .1 }); S.add(cone([.20, .34, 0], [.42, .33, 0], .22, .15), 'b', { k: .1 }); S.add(both(cone([.24, .50, .15], [.25, .52, .15], .085, .085)), 'b', { k: .03 }); S.add(both(cone([-.30, .20, .20], [.10, .16, .40], .13, .10)), 'b', { k: .05 }); S.add(both(cone([.10, .15, .40], [-.28, .07, .42], .085, .05)), 'b', { k: .04 }); S.add(both(cone([-.28, .05, .42], [.06, .03, .50], .045, .05)), 'b', { k: .03 }); S.add(both(cone([.22, .28, .20], [.24, .05, .32], .07, .045)), 'b', { k: .04 }); S.add(both(cone([.24, .04, .32], [.38, .03, .36], .045, .05)), 'b', { k: .03 }); const P = paint({ back: '#5a7a24', flank: '#8a9a3c', belly: '#e0d8a0', bar: '#22300f', grain: 9, mark: ([x, y, z], n, d) => smooth(.1, .3, fbm(x * 7, z * 9, 2)) * smooth(.6, .2, d) * .8 }); const m = bake(S, [{ box: [-.6, -.02, -.62, .62, .66, .62], h: .05 }], P); eyes(m, 0, [.27, .525, .175], .075, { iris: [.75, .5, .1], look: [.5, .2, 1], pupil: .45 }); return m; }
function mound() { const S = new Clay(ONE); S.aoScale = .2; S.add((x, y, z) => { const r = Math.hypot(x, z), h = .42 * Math.exp(-r * r * 2.2) - .10 * Math.exp(-r * r * 22) + .07 * noise2(x * 5, z * 5) * smooth(1.05, .3, r) - .05 * smooth(.8, 1.05, r); return (y - h) * .7; }, 'b'); S.cut((x, y, z) => 1.06 - Math.hypot(x, z), .04); const a = hex('#3a2818'), b = hex('#7d5c34'), g = hex('#4c5a22'); const m = bake(S, [{ box: [-1.1, -.06, -1.1, 1.1, .6, 1.1], h: .055 }], ([x, y, z]) => { const q = fbm(x * 9 + y * 20, z * 12, 2); return q > .3 ? g : mix3(a, b, clamp(q + .5)); }); for (let i = 0; i < 90; i++) { const t = i * 2.4, r = .95 * Math.sqrt((i + .5) / 90), x = Math.cos(t) * r, z = Math.sin(t) * r, y = .42 * Math.exp(-r * r * 2.2) - .02, e = t * 1.7; spike(m, 0, [x, y, z], [x + .20 * Math.cos(e), y + .10 + .05 * Math.sin(i), z + .20 * Math.sin(e)], .035, i % 4 ? b : g, 0, 3); } return m; }
function egg() { const S = new Clay(ONE); S.add((x, y, z) => (Math.hypot(x / .62, (y - .42) / .42, z / .42) - 1) * .40, 'b'); return bake(S, [{ box: [-.7, -.05, -.5, .7, .95, .5], h: .10 }], () => hex('#d8cdb0')); }
// A long-necked dinosaur and a meat-eater, seen only at the top of the page. Abelisaurids are
// on record from Colombia (Ezcurra 2009); the giant is not, and the page says so.
function titanosaur() {
  const S = new Body('titanosaur'); S.aoScale = .2; S.add(loft([[-6.6, 1.46, 1.38, .02], [-5.5, 1.48, 1.33, .05], [-4.2, 1.60, 1.37, .09], [-3, 1.85, 1.42, .16], [-1.9, 2.22, 1.50, .27], [-.9, 2.62, 1.55, .42], [-.1, 2.92, 1.50, .56], [.7, 3.02, 1.28, .74], [1.5, 3.03, 1.18, .80], [2.1, 2.95, 1.30, .70], [2.55, 2.80, 1.60, .50], [2.9, 2.76, 1.95, .34]], 2.15), S.chain(TRUNK), { k: .2 });
  neck(S, [.46, .33, .26, .215, .19], .25, .84); leg(S, 'leg', 2.35, { top: 1.25, calf: 1.35, pad: 1.5, ankle: 2.3, claws: .3, toes: [[0, .42, 1.5], [-.05, .36, 1.4], [.05, .36, 1.4]] }); leg(S, 'arm', 2.2, { top: 1.2, calf: 1.35, pad: 1.35, ankle: 2.1, claws: 0, toes: [[0, .3, 1.5]] });
  const F = head(S, { skull: [[-.10, -.12], [-.10, .12], [.06, .22], [.22, .25], [.40, .20], [.62, .10], [.84, .06], [.96, .0], [1, -.10], [.96, -.17], [.7, -.16], [.4, -.17], [.1, -.22]], jaw: [[-.03, -.32], [.02, -.18], [.4, -.175], [.94, -.175], [.965, -.22], [.9, -.29], [.5, -.31], [.1, -.35]], wide: [[-.12, .22], [.08, .28], [.3, .26], [.5, .19], [.75, .18], [.92, .16], [1, .06]], eye: [.27, .10, .86, .05], brow: .6, tuck: .3, high: .25, low: 0, round: .1, tongue: null });
  const P = paint({ back: '#4d4a42', flank: '#7d7261', belly: '#b3a58a', bar: '#2f2c27', grain: 3, mark: ([x, y, z], n, d) => smooth(.1, .5, fbm(x * .8, y * 1.4 + z, 3)) * .5 * smooth(.85, .3, d) }); const m = finish(S, F, P, { h: .115, hh: .030, hf: .085, pad: .9, feet: .14, cut: -.1 }); eyes(m, S.index.head, F.E, .028, { iris: [.2, .1, .04], pupil: .6 }); return m;
}
function abelisaur() {
  const S = new Body('abelisaur'); S.aoScale = .085; S.add(loft([[-3.86, 1.72, 1.69, .012], [-3.3, 1.72, 1.64, .03], [-2.6, 1.73, 1.57, .06], [-1.8, 1.76, 1.46, .10], [-1.1, 1.82, 1.34, .145], [-.5, 1.88, 1.24, .19], [0, 1.92, 1.14, .225], [.4, 1.92, 1.06, .245], [.8, 1.89, 1.06, .24], [1.15, 1.84, 1.16, .205], [1.4, 1.79, 1.30, .155], [1.56, 1.76, 1.44, .10]], 2.25), S.chain(TRUNK), { k: .1 });
  S.sided((s) => S.add(cone([-.1, 1.50, .12 * s], [-1.3, 1.56, .05 * s], .155, .06), S.chain(['tail3', 'tail2', 'tail1', 'pelvis']), { k: .12 })); neck(S, [.25, .235, .225, .215, .205], .12, .86); leg(S, 'leg', 1.56, { top: 1.05, hallux: true }); arm(S, .5, { claws: .4 });
  const F = head(S, { skull: [[-.08, -.10], [-.06, .12], [.05, .25], [.2, .325], [.36, .335], [.54, .325], [.72, .30], [.88, .24], [.97, .13], [1.0, .0], [.97, -.11], [.8, -.115], [.6, -.12], [.4, -.14], [.2, -.17], [0, -.19]], jaw: [[-.03, -.21], [.03, -.14], [.3, -.145], [.6, -.126], [.94, -.118], [.965, -.15], [.92, -.215], [.6, -.255], [.3, -.29], [.05, -.28]], wide: [[-.1, .18], [.06, .22], [.24, .235], [.4, .19], [.6, .145], [.82, .12], [.95, .085], [1, .03]], eye: [.34, .19, .86, .038], brow: 1.7, tuck: .24, high: .32, low: 0, cuts: [[[.52, .10], [.66, .11], 1.12, .065, .045, .05], [[.92, .12], [.96, .09], .95, .018, .012]], tongue: -.16 });
  const P = paint({ back: '#3a2a22', flank: '#7c5238', belly: '#c4a47c', bar: '#1b1512', grain: 17, mark: ([x, y, z], n, d) => smooth(.05, .55, Math.sin(x * 9 + 1.4 * fbm(x * 2, y * 4, 3))) * smooth(.8, .3, d) * .7, face: (c, p, n, C) => (inMouth(F, p, n, -.095, -.135) ? C.mouth : c) }); const m = finish(S, F, P, { h: .046, hh: .018, hf: .026, pad: .3, feet: .2 }); eyes(m, S.index.head, [F.E[0], F.E[1], F.E[2] * .98], .023, { iris: [.7, .36, .05], look: [.34, .05, 1], pupil: .42 }); teeth(m, F, [[.95, .34, 12, -.118, (u) => lerp(.075, .045, u), .88]], true); clawed(S, m); return m;
}
export const MAKE = { boa: () => boa(), boaLo: () => boa(true), cerrejonisuchus: () => cerrejonisuchus(), cerrejonisuchusLo: () => cerrejonisuchus(true), acherontisuchus, anthracosuchus, carbonemys, puentemys, lungfish, bonytongue, minnow, frog, mound, egg, titanosaur, abelisaur };
export const sourceHash = () => { const h = createHash('sha256'); for (const f of [fileURLToPath(import.meta.url), join(here, '../../kansas/tools/clay.mjs'), join(here, '../engine/anatomy.js')]) h.update(readFileSync(f)); return h.digest('hex').slice(0, 16); };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) { const ok = existsSync(STAMP) && existsSync(OUT) && readFileSync(STAMP, 'utf8').trim() === sourceHash(); console.log(ok ? 'animals.bin.gz matches its recipe' : 'animals.bin.gz is stale: run node tools/sculpt.mjs'); process.exit(ok ? 0 : 1); }
  const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null), only = arg('--only')?.split(','), out = arg('--out') || OUT, M = {};
  for (const [n, f] of Object.entries(MAKE)) { if (only && !only.includes(n)) continue; const t = Date.now(); M[n] = f(); console.log(n.padEnd(18), String(M[n].t.length / 3).padStart(6), 'tris', String(M[n].v.length).padStart(6), 'verts', (volume(M[n]) * 1000).toFixed(1).padStart(8), 'litres', `${Date.now() - t} ms`); }
  const buf = gzipSync(pack(M), { level: 9 }); writeFileSync(out, buf); if (!only) writeFileSync(STAMP, sourceHash() + '\n'); console.log(out, (buf.length / 1024).toFixed(0) + ' kB');
}
