// Ways of hanging flesh on joints: legs, arms, necks, heads, teeth, paint. Copied from
// ../../jungle/tools/sculpt.mjs, where they grew, and pointed at this place's skeletons.
// Not deployed (../../.assetsignore).
import { Clay, smin, smax, cone, loft, poly, chaikin, table, both, bake, spike, foil, eyes, join2, hex } from '../../kansas/tools/clay.mjs';
import { ANIMALS, bonesOf, FISHN } from '../engine/anatomy.js';
import { clamp, lerp, smooth, fbm, mix3 } from '../engine/maths.js';

export const TRUNK = ['tail7', 'tail6', 'tail5', 'tail4', 'tail3', 'tail2', 'tail1', 'pelvis', 'spine', 'chest'];

/** Clay that knows left from right, so feet set close together do not fuse. */
export class Body extends Clay {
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
export function leg(S, which, r, o = {}) {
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
export function arm(S, r, o = {}) {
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
export function neck(S, radii, k = .05, squash = .86) {
  const N = S.J.neck, w = S.chain(['chest', 'neck1', 'neck2', 'neck3', 'neck4', 'head']), pts = [];
  for (let i = 0; i < N.length - 1; i++) for (let t = 0; t < 1; t += .25) { const q = [Math.max(0, i - 1), i, i + 1, Math.min(N.length - 1, i + 2)].map((j) => N[j]), cr = (c) => .5 * (2 * q[1][c] + (q[2][c] - q[0][c]) * t + (2 * q[0][c] - 5 * q[1][c] + 4 * q[2][c] - q[3][c]) * t * t + (3 * q[1][c] - q[0][c] - 3 * q[2][c] + q[3][c]) * t * t * t); pts.push([cr(0), cr(1), lerp(radii[i], radii[i + 1], t)]); }
  pts.push([N[4][0], N[4][1], radii[4]]);
  S.add((x, y, z) => { let v = 1e9; const zz = z / squash; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)); v = smin(v, Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t, zz) - lerp(a[2], b[2], t), k * .4); } return v * squash; }, w, { k });
}
/** A head drawn in its own units: 0 at the joint, 1 at the snout. Returns what the face needs. */
export function head(S, o) {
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
export function teeth(m, F, rows, down, col = [.80, .75, .62]) {
  for (const [a, b, n, y, len, inset = .8, lean = .25, r = .16] of rows) for (let i = 0; i < n; i++) for (const s of [1, -1]) {
    const u = n > 1 ? i / (n - 1) : 0, q = F.P([lerp(a, b, u), typeof y === 'function' ? y(lerp(a, b, u)) : y]), l = (typeof len === 'function' ? len(u) : len) * F.L * (.85 + .15 * Math.sin(i * 2.4)), z = (down ? F.wide : F.jwide)(q[0]) * inset;
    spike(m, down ? F.hB : F.jB, [q[0], q[1] + (down ? .012 : -.012) * F.L, z * s], [q[0] - lean * l, q[1] + (down ? -l : l), z * .97 * s], l * r, col, 3, 5);
  }
}
export const grow = (S, h, pad) => { let b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (const q of S.bones) for (const p of [q.a, q.b]) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], p[i]); b[i + 3] = Math.max(b[i + 3], p[i]); } return [b[0] - pad * .4, -.02, b[2] - pad, b[3] + pad * .6, b[4] + pad, b[5] + pad]; };
/** Polygonise: body coarse, head and feet finer. */
export function finish(S, F, paint, { h, hh = h * .5, hf = h * .6, pad, feet = .20, cut = -.02, side = .45, over = .45, deep = .60, hand }) {
  const X = F.hx + cut * F.L, B = grow(S, h, pad), foot = feet * S.J.hip, top = Math.max(B[4], F.hy + (over + .05) * F.L), A = S.J.arm, q = hand ? hand * 7 : 0, H = hand && [Math.min(A[2][0], A[3][0]) - q * .6, Math.min(A[3][1], A[4][1]) - q, Math.min(A[2][2], A[4][2]) - q, Math.max(A[3][0], A[4][0]) + q * 1.4, A[2][1] + q * .6, Math.max(A[2][2], A[4][2]) + q], inH = (p) => H && p[0] > H[0] && p[0] < H[3] && p[1] > H[1] && p[1] < H[4] && Math.abs(p[2]) > H[2] && Math.abs(p[2]) < H[5], m = bake(S, [
    { box: [B[0], foot * .7, B[2], X + h * 2, top, B[5]], h, keep: (p) => p[0] < X + h * .5 && p[1] > foot - h * .5 && !inH(p) },
    ...(H ? [1, -1].map((s) => ({ box: [H[0] - hand * 3, H[1] - hand * 3, s > 0 ? H[2] - hand * 3 : -H[5] - hand * 3, H[3] + hand * 3, H[4] + hand * 3, s > 0 ? H[5] + hand * 3 : -H[2] + hand * 3], h: hand, keep: inH })) : []),
    { box: [B[0], -.02, B[2], B[3], foot + hf * 2, B[5]], h: hf, keep: (p) => p[1] <= foot && p[0] < X + .3 * F.L },
    { box: [X - h, F.hy - (side + .15) * F.L, -side * F.L, F.hx + 1.12 * F.L, F.hy + over * F.L, side * F.L], h: hh, keep: (p) => p[0] >= X - h * .2 && p[1] > foot }], paint);
  join2(m, bake(F.J, [{ box: [F.hx - .1 * F.L, F.hy - deep * F.L, -Math.max(.45, side) * F.L, F.hx + 1.08 * F.L, F.hy + .12 * F.L, Math.max(.45, side) * F.L], h: hh }], paint)); return m;
}
export const clawed = (S, m, c = [.15, .12, .10], n = 5) => { for (const [b, a, t, r] of S.spikes) spike(m, S.index[b], a, t, r, c, 3, n); };
export const volume = (m) => { let v = 0; for (let i = 0; i < m.t.length; i += 3) { const [a, b, c] = [0, 1, 2].map((k) => m.v[m.t[i + k]].p); v += (a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])) / 6; } return Math.abs(v); };

// ------------------------------------------------------------------- paint
/** back → flank → belly with something across the back. o.mark(p, n, down) → 0…1 of `bar`. */
export const paint = (o) => {
  const B = hex(o.back), F = hex(o.flank), W = hex(o.belly), M = hex(o.bar), mouth = hex(o.mouth || '#9a4a48'), acc = o.accent && hex(o.accent), f = o.grain ?? 24;
  return (p, n, mat) => {
    if (mat === 4) return mouth; const [x, y, z] = p, down = clamp(.5 - n[1] * .62);
    let c = mix3(B, F, smooth(.12, .54, down)); c = mix3(c, W, smooth(.60, .92, down)); if (o.mark) c = mix3(c, M, clamp(o.mark(p, n, down)));
    if (o.face) c = o.face(c, p, n, { mouth, acc, B, F, W, M }); const g = 1 + .15 * fbm(x * f, y * f + z * f * 1.2, 3); return c.map((q) => q * g);
  };
};
export const inMouth = (F, p, n, hi, lo, back = .2) => { const a = (p[0] - F.hx) / F.L, b = (p[1] - F.hy) / F.L; return a > back && ((n[1] < -.4 && b < hi && b > lo - .03) || (n[1] > .5 && b < lo + .03)) && Math.abs(p[2]) < F.wide(p[0]) * .66; };

// A crocodylian, and a fish.
export function crocodile(kind, o) {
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
export function fish(kind, o) {
  const A = ANIMALS[kind], L = A.L, D = A.deep * L / 2, W = A.wide * L / 2, S = new Clay(bonesOf(kind)); S.aoScale = .04 * L; const ch = [...Array(FISHN - 1)].map((_, i) => 'b' + (FISHN - 1 - i)).concat('head'), w = S.chain(ch);
  S.add(loft(o.rows.map(([u, t, b, z]) => [u * L, t * D, b * D, z * W]), 2.1), w, { k: .01 * L }); const P = o.paint, m = bake(S, [{ box: [-.52 * L, -1.2 * D, -1.2 * W, .52 * L, 1.2 * D, 1.2 * W], h: o.h * L }], P);
  for (const [a, b, c, d] of o.upright || []) foil(m, bonesOf(kind), [[[a[0] * L, a[1] * D, 0], [b[0] * L, b[1] * D, 0], .016 * L], [[lerp(a[0], c[0], .55) * L, lerp(a[1], c[1], .55) * D, 0], [lerp(b[0], d[0], .55) * L, lerp(b[1], d[1], .55) * D, 0], .009 * L], [[c[0] * L, c[1] * D, 0], [d[0] * L, d[1] * D, 0], .004 * L]], { up: [0, 0, 1], w: (p) => w(p[0], p[1], 0), paint: (p, n) => P(p, [0, .1, 1], 0).map((q) => q * .85), flat: true });
  for (const [x, y, len, back, rad, thread] of o.side || []) for (const s of [1, -1]) { const a = [x * L, y * D, W * .8 * s], b = [(x - back) * L, (y - .5) * D, (W + len * L) * s]; if (thread) spike(m, w(a[0], a[1], 0)[0][0], a, [(x - back) * L, y * D - .03 * L, W * s + .01 * L * s], rad * L, P(a, [0, 0, 1], 0), 0, 4); else foil(m, bonesOf(kind), [[[a[0] + rad * L, a[1], a[2]], [a[0] - rad * L, a[1], a[2]], .012 * L], [[b[0] + rad * .6 * L, b[1], b[2]], [b[0] - rad * .8 * L, b[1], b[2]], .004 * L]], { up: [0, 1, 0], w: (p) => w(p[0], p[1], 0), paint: (p, n) => P(p, [0, 0, 1], 0), flat: true }); }
  eyes(m, S.index.head, [o.eye[0] * L, o.eye[1] * D, o.eye[2] * W], o.eye[3] * L, { iris: o.iris || [.6, .5, .2], look: [.2, .1, 1], pupil: .55 }); return m;
}
