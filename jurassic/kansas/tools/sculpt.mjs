#!/usr/bin/env node
// Sculpts everything that lives in the Kansas sea and packs it into
// engine/animals.bin.gz. Bodies are distance fields hung on the spines in
// engine/bodies.js; fins, flukes and wings are aerofoils lofted along their
// bones; the small fry are the same clay with no skeleton.
//
//   node tools/sculpt.mjs            rebuild
//   node tools/sculpt.mjs --check    fail if it is stale
//   node tools/sculpt.mjs --only tylosaurus   rebuild one, for looking at
//
// Reconstruction, not measurement. Proportions follow the sources named beside
// each animal; muscle, skin and colour are ours unless a comment says otherwise.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Clay, smin, smax, cone, loft, poly, chaikin, table, both, bake, foil, sheet, tube, spike, eyes, join2, hex, pack } from './clay.mjs';
import { BODIES } from '../engine/bodies.js';
import { clamp, lerp, smooth, fbm, noise2, mix3, norm } from '../../dilophosaurus/engine/math.js';

const here = dirname(fileURLToPath(import.meta.url)), OUT = join(here, '../engine/animals.bin.gz'), STAMP = join(here, 'animals.stamp');
const mid = (...c) => { const t = c.pop(); return mix3(c[0], c[1], clamp(t)); };

// ------------------------------------------------------------------- paint
// Countershading: dark back, pale belly, a soft ragged line between. For the
// mosasaurs the dark is measured: Lindgren et al. (2014) found eumelanin in the
// skin of one. Everywhere else it is what open-water animals do today.
const shaded = ({ back, side, belly, line = 0, soft = 0.35, blotch = 0.3, scale = 3, spots = null, ragged = .30, mouth = '#7a3b3a' }) => {
  const B = hex(back), S = hex(side), W = hex(belly), M = hex(mouth);
  return (p, n, mat) => {
    if (mat === 4) return M;
    const q = fbm(p[0] * scale + 3, p[1] * scale * 1.3 + p[2] * scale * .8 + 9, 4) - 0.5, u = n[1] + line + q * ragged;
    let c = mid(W, S, smooth(-soft - .25, -.1 + soft * .3, u)); c = mid(c, B, smooth(-.05, soft + .35, u));
    c = c.map((x) => x * (1 + q * blotch * 2)); if (spots) c = spots(c, p, n, q); return c;
  };
};
const finPaint = (body, dark = 0.8) => (p, n, mat, s, c) => body(p, [n[0], n[1] * 0.9 + 0.1, n[2]], 0).map((x) => x * lerp(1, dark, smooth(0.1, 0.9, s)) * lerp(1.05, 0.9, c));
/** A fin on its two bones, blended at the knuckle. */
const finBones = (B, n) => { const a = B.index[n], b = B.index[n + '2']; return (p, s) => { const t = smooth(0.3, 0.7, s); return [[a, 1 - t], [b, t]]; }; };
/** A paired flipper: rows of [along 0–1, leading offset, trailing offset, thickness], offsets in metres fore and aft. */
function flipper(m, B, n, rows, paint, mat = 0) {
  const b0 = B.bones[B.index[n + 'R']], b1 = B.bones[B.index[n + 'R2']];
  for (const [s, S] of [[1, 'R'], [-1, 'L']]) {
    const A = b0.a, K = b0.b, T = b1.b, at = (t) => (t < .5 ? mix3(A, K, t * 2) : mix3(K, T, t * 2 - 1)), d = norm([T[0] - A[0], T[1] - A[1], T[2] - A[2]]);
    const fwd = norm([1 - d[0] * d[0], -d[0] * d[1], -d[0] * d[2]]), up = norm([d[1] * fwd[2] - d[2] * fwd[1], d[2] * fwd[0] - d[0] * fwd[2], d[0] * fwd[1] - d[1] * fwd[0]]).map((x) => -x);
    const R = rows.map(([t, le, te, th]) => { const p = at(t); const q = (o) => [p[0] + fwd[0] * o, p[1] + fwd[1] * o, (p[2] + fwd[2] * o) * s]; return [q(le), q(-te), th]; });
    foil(m, B, R, { up: [up[0], up[1], up[2] * s], w: finBones(B, n + S), mat, paint: finPaint(paint), steps: 2 });
  }
}
/** An upright fin or fluke lobe in the plane of symmetry. */
const upright = (m, B, rows, bones, paint, mat = 0, steps = 2) => foil(m, B, rows.map(([L, T, th]) => [[...L, 0], [...T, 0], th]), { up: [0, 0, 1], w: bones, mat, paint: finPaint(paint, 0.7), steps });
const teeth = (m, bone, xs, yTop, z, len, r, down, lean = 0.1, col = [.78, .74, .62]) => { xs.forEach((x, i) => { for (const s of [1, -1]) { const y = yTop(x), L = len * (0.75 + 0.25 * Math.sin(i * 2.3)); spike(m, bone, [x, y, z(x) * s], [x - lean * L, y + (down ? -L : L), z(x) * s * 1.02], r, col, 3, 5); } }); };
const range = (a, b, n) => Array.from({ length: n }, (_, i) => lerp(a, b, i / (n - 1)));
const slab = (shape, half, k) => (x, y, z) => smax(shape(x, y), Math.abs(z) - half(x, y), k);

// ---------------------------------------------------------------- mosasaurs
// Outline and fluke after Platecarpus LACM 128319 (Lindgren et al. 2010): trunk
// deep at the chest, tail bent down behind, a paired fluke. The head is drawn in
// its own units (1 = skull length) so the two animals differ by numbers.
function mosasaur(kind, o) {
  const B = BODIES[kind], S = new Clay(B), k = B.len / 12, [hx, hy] = B.spine[0], L = B.bones[0].b[0] - hx, paint = shaded(o.paint); S.aoScale = .22 * k;
  const trunk = ['t7', 't6', 't5', 't4', 't3', 't2', 't1', 'loin', 'back', 'chest', 'neck', 'head'];
  S.add(loft(o.trunk, 2.1), S.chain(trunk), { k: .2 * k });
  const H = (pts) => pts.map(([a, b]) => [hx + a * L, hy + b * L]), wide = table(o.wide.map(([a, w]) => [hx + a * L, w * L]));
  const skull = poly(chaikin(H(o.skull), 2));
  S.add((x, y, z) => smax(skull(x, y), Math.abs(z) - wide(x) * (1 - .42 * smooth(hy - .01 * L, hy + .16 * L, y)), .10 * k), (x) => { const t = smooth(hx - .12 * L, hx + .16 * L, x); return [[B.index.neck, 1 - t], [B.index.head, t]]; }, { k: .10 * k });
  S.cut(both(cone([hx + .235 * L, hy + .065 * L, wide(hx + .235 * L) * .98], [hx + .24 * L, hy + .065 * L, wide(hx + .235 * L) * 1.3], .030 * L, .042 * L)), .016 * L);           // the eye socket
  S.cut(both(cone([hx + .60 * L, hy + .065 * L, wide(hx + .6 * L) * .62], [hx + .74 * L, hy + .045 * L, wide(hx + .74 * L) * .66], .009 * L, .006 * L)), .01 * L);         // nostril, a long slot
  const J = new Clay(B); J.aoScale = .08 * k; const jaw = poly(chaikin(H(o.jaw), 2));
  const hinge = (x) => { const t = smooth(hx - .02 * L, hx + .2 * L, x); return [[B.index.head, 1 - t], [B.index.jaw, t]]; };
  J.add((x, y, z) => smax(jaw(x, y), Math.abs(z) - wide(x) * .90, .06 * k), hinge, { k: .03 * k });
  J.add(cone([hx + .2 * L, hy - .098 * L, 0], [hx + .78 * L, hy - .085 * L, 0], .035 * L, .014 * L), 'jaw', { k: .01 * k, mat: 4 });
  const m = bake(S, [{ box: o.box, h: o.h, keep: (p) => p[0] < hx - .02 * L + o.h }, { box: [hx - .16 * L, hy - .30 * L, -.24 * L, hx + 1.04 * L, hy + .30 * L, .24 * L], h: o.hh, keep: (p) => p[0] >= hx - .02 * L }], paint);
  join2(m, bake(J, [{ box: [hx - .06 * L, hy - .30 * L, -.24 * L, hx + 1.04 * L, hy + .06 * L, .24 * L], h: o.hh }], paint));
  eyes(m, 'head', [hx + .236 * L, hy + .062 * L, wide(hx + .235 * L) * .80], .036 * L, { iris: [.20, .12, .03], look: [.35, .12, 1], pupil: .62 });
  const roof = (x) => hy - .046 * L, zz = (x) => wide(x) * .76;
  teeth(m, 'head', range(hx + .30 * L, hx + .955 * L, 15), roof, zz, .037 * L, .0092 * L, true, .35); teeth(m, 'jaw', range(hx + .32 * L, hx + .93 * L, 14), (x) => hy - .082 * L, (x) => wide(x) * .66, .032 * L, .0085 * L, false, .3);
  flipper(m, B, 'f', o.front, paint); flipper(m, B, 'h', o.hind, paint);
  const tail = S.chain(['t3', 't4', 't5', 't6', 't7']);
  upright(m, B, o.upper, (p) => tail(p[0], p[1], 0), paint); upright(m, B, o.lower, (p) => tail(p[0], p[1], 0), paint);
  return m;
}
const MOSA = {
  tylosaurus: {
    box: [-7.7, -1.35, -.85, 3.4, .95, .85], h: .062, hh: .030,
    trunk: [[-7.62, -.96, -1.02, .02], [-6.9, -.52, -.72, .05], [-6.2, -.10, -.42, .09], [-5.4, .17, -.34, .13], [-4.6, .27, -.38, .17], [-3.7, .33, -.44, .22], [-2.7, .40, -.50, .30], [-1.7, .47, -.58, .40], [-.8, .54, -.68, .52], [.2, .60, -.76, .61], [1.1, .58, -.72, .58], [1.8, .48, -.58, .47], [2.4, .36, -.42, .34], [2.9, .30, -.34, .27], [3.2, .22, -.22, .20]],
    skull: [[-.10, -.10], [-.10, .09], [.02, .125], [.16, .130], [.28, .118], [.42, .096], [.60, .078], [.78, .058], [.92, .038], [1.00, .012], [1.012, -.012], [1.00, -.034], [.94, -.054], [.70, -.060], [.40, -.064], [.16, -.090], [.02, -.13]],
    jaw: [[-.06, -.13], [-.02, -.075], [.14, -.066], [.40, -.072], [.70, -.068], [.94, -.062], [.985, -.072], [.96, -.100], [.74, -.122], [.44, -.150], [.20, -.170], [.02, -.170]],
    wide: [[-.12, .155], [.05, .158], [.20, .135], [.36, .100], [.55, .074], [.75, .056], [.90, .044], [1.0, .024], [1.02, .01]],
    front: [[0, .20, .20, .16], [.22, .19, .20, .13], [.45, .20, .24, .10], [.68, .17, .24, .07], [.88, .10, .19, .045], [1, .02, .08, .02]], hind: [[0, .16, .17, .13], [.25, .16, .18, .11], [.5, .17, .20, .08], [.75, .13, .18, .055], [.92, .07, .13, .035], [1, .01, .06, .02]],
    upper: [[[-4.9, .22], [-6.35, -.06], .10], [[-5.35, .42], [-6.45, .06], .085], [[-5.82, .66], [-6.62, .30], .06], [[-6.30, .84], [-6.80, .58], .04], [[-6.74, .93], [-6.95, .82], .02]],
    lower: [[[-5.5, -.26], [-6.4, .00], .09], [[-6.2, -.58], [-6.85, -.24], .08], [[-6.9, -.98], [-7.35, -.62], .06], [[-7.5, -1.24], [-7.72, -1.02], .035], [[-7.82, -1.34], [-7.90, -1.26], .015]],
    paint: { back: '#1a2129', side: '#33414a', belly: '#c9c7b6', line: .10, soft: .28, blotch: .30, scale: 1.1 },
  },
  platecarpus: {
    box: [-3.5, -.66, -.42, 1.6, .48, .42], h: .046, hh: .021,
    trunk: [[-3.44, -.52, -.55, .01], [-3.1, -.26, -.38, .03], [-2.75, -.03, -.22, .05], [-2.4, .09, -.17, .07], [-2.0, .14, -.20, .10], [-1.5, .18, -.24, .135], [-.9, .225, -.30, .19], [-.3, .265, -.36, .255], [.2, .28, -.37, .275], [.6, .255, -.33, .25], [.95, .195, -.24, .19], [1.2, .155, -.175, .15], [1.45, .11, -.11, .10]],
    skull: [[-.10, -.12], [-.10, .11], [.04, .155], [.20, .165], [.34, .145], [.48, .115], [.66, .092], [.84, .065], [.95, .035], [.99, .0], [.98, -.035], [.90, -.060], [.66, -.066], [.38, -.070], [.16, -.10], [.02, -.15]],
    jaw: [[-.06, -.15], [-.02, -.085], [.14, -.074], [.40, -.080], [.68, -.076], [.90, -.070], [.95, -.082], [.91, -.115], [.70, -.142], [.42, -.172], [.20, -.19], [.02, -.19]],
    wide: [[-.12, .19], [.05, .195], [.20, .172], [.36, .128], [.55, .096], [.75, .072], [.90, .050], [.98, .022]],
    front: [[0, .09, .10, .075], [.22, .09, .10, .06], [.45, .11, .13, .048], [.68, .10, .14, .034], [.88, .06, .11, .022], [1, .01, .05, .01]], hind: [[0, .07, .08, .06], [.25, .075, .085, .05], [.5, .085, .10, .038], [.75, .07, .10, .026], [.92, .04, .07, .017], [1, .005, .03, .01]],
    upper: [[[-2.16, .11], [-2.86, -.02], .05], [[-2.38, .22], [-2.93, .04], .042], [[-2.62, .36], [-3.02, .17], .03], [[-2.86, .47], [-3.10, .33], .02], [[-3.08, .52], [-3.17, .46], .01]],
    lower: [[[-2.5, -.14], [-2.9, .0], .045], [[-2.84, -.30], [-3.10, -.13], .04], [[-3.14, -.52], [-3.34, -.33], .03], [[-3.40, -.66], [-3.50, -.55], .018], [[-3.55, -.72], [-3.58, -.68], .008]],
    paint: { back: '#233036', side: '#4a5b58', belly: '#cfcdb9', line: .05, soft: .3, blotch: .35, scale: 3, spots: (c, p, n, q) => { const b = smooth(.25, .6, Math.sin(p[0] * 9 + q * 5)) * smooth(-.3, .2, n[1]) * smooth(-3.2, -1, p[0]); return c.map((x) => x * (1 - .38 * b)); } },
  },
};

// --------------------------------------------------------------------- fish
// Xiphactinus: a five-metre tarpon with fangs and an underbite (Bardack 1965 by
// way of Ferrón 2019; the fork of the tail from the mounted skeletons).
function xiphactinus() {
  const B = BODIES.xiphactinus, S = new Clay(B); S.aoScale = .08; const paint = shaded({ back: '#1d343e', side: '#6f868c', belly: '#d4d6ca', line: .22, soft: .24, blotch: .16, scale: 5 }), ch = ['b7', 'b6', 'b5', 'b4', 'b3', 'b2', 'b1', 'head'];
  S.add(loft([[-2.5, .06, -.04, .02], [-2.3, .085, -.07, .034], [-2.05, .11, -.09, .05], [-1.6, .19, -.17, .085], [-1.0, .30, -.30, .135], [-.3, .39, -.41, .18], [.4, .42, -.46, .205], [1.0, .40, -.45, .205], [1.5, .345, -.37, .185], [1.85, .29, -.24, .145], [1.98, .235, -.08, .118], [2.07, .185, .01, .088], [2.12, .14, .05, .05]], 2.0), S.chain(ch), { k: .05 });
  S.cut(both(cone([1.80, .125, .13], [1.80, .125, .24], .045, .062)), .02); S.cut(both(cone([1.30, .17, .235], [1.25, -.30, .20], .018, .016)), .03);
  const J = new Clay(B); J.aoScale = .04; const jaw = poly(chaikin([[1.60, -.24], [1.70, -.10], [1.90, .0], [2.05, .11], [2.13, .19], [2.17, .17], [2.15, .04], [2.06, -.12], [1.86, -.29], [1.64, -.36]], 2));
  J.add(slab(jaw, (x) => lerp(.125, .062, smooth(1.65, 2.14, x)), .04), (x) => { const t = smooth(1.62, 1.82, x); return [[B.index.head, 1 - t], [B.index.jaw, t]]; }, { k: .02 });
  const m = bake(S, [{ box: [-2.6, -.52, -.26, 2.2, .5, .26], h: .042, keep: (p) => p[0] < 1.49 }, { box: [1.3, -.52, -.26, 2.2, .5, .26], h: .024, keep: (p) => p[0] >= 1.45 }], paint);
  join2(m, bake(J, [{ box: [1.5, -.42, -.18, 2.25, .26, .18], h: .017 }], paint));
  eyes(m, 'head', [1.80, .128, .128], .056, { iris: [.30, .26, .12], look: [.2, .05, 1], pupil: .62, ring: .93 });
  for (const s of [1, -1]) { for (const [x, l] of [[2.03, .10], [1.985, .155], [1.93, .085], [1.87, .07], [1.81, .05]]) spike(m, 'head', [x, lerp(.03, -.13, (2.03 - x) / .22), lerp(.075, .105, (2.03 - x) / .2) * s], [x + .012, lerp(.03, -.13, (2.03 - x) / .22) - l, lerp(.078, .108, (2.03 - x) / .2) * s], .013, [.8, .77, .66]); for (const [x, y, l] of [[2.085, .12, .065], [2.04, .07, .06], [1.97, .015, .05], [1.9, -.03, .045]]) spike(m, 'jaw', [x, y, lerp(.05, .085, (2.12 - x) / .2) * s], [x - .012, y + l, lerp(.05, .085, (2.12 - x) / .2) * s], .012, [.8, .77, .66]); }
  flipper(m, B, 'f', [[0, .09, .09, .04], [.3, .10, .08, .03], [.6, .08, .07, .02], [.85, .05, .05, .013], [1, .01, .01, .006]], paint); flipper(m, B, 'h', [[0, .07, .07, .03], [.5, .06, .06, .016], [1, .01, .02, .006]], paint);
  const w = S.chain(ch), W = (p) => w(p[0], p[1], 0);
  upright(m, B, [[[-.62, .26], [-.98, .24], .04], [[-.78, .44], [-1.02, .32], .026], [[-.96, .58], [-1.06, .48], .012]], W, paint); upright(m, B, [[[-.72, -.30], [-1.55, -.16], .04], [[-.92, -.46], [-1.50, -.22], .024], [[-1.12, -.58], [-1.30, -.44], .012]], W, paint);
  for (const s of [1, -1]) upright(m, B, [[[-2.20, .02], [-2.52, .0], .07], [[-2.38, .17 * s], [-2.60, .08 * s], .055], [[-2.62, .40 * s], [-2.76, .24 * s], .036], [[-2.84, .62 * s], [-2.91, .47 * s], .02], [[-3.00, .76 * s], [-3.02, .70 * s], .008]], W, paint, 0, 2);
  return m;
}
// Sharks. Cretoxyrhina: body of a white shark, tail of a fast one (Shimada 1997;
// Ferrón 2017). Squalicorax: slimmer, with a long upper lobe (Shimada & Cicimurri 2005).
function shark(kind, o) {
  const B = BODIES[kind], S = new Clay(B), k = B.len / 6; S.aoScale = .10 * k; const paint = shaded(o.paint), ch = ['b7', 'b6', 'b5', 'b4', 'b3', 'b2', 'b1', 'head'];
  S.add(loft(o.trunk, 2.05), S.chain(ch), { k: .06 * k });
  const [e, er] = o.eye; for (let i = 0; i < 5; i++) { const x = o.gill[0] - i * o.gill[1]; S.cut(both(cone([x, o.gill[2], o.gill[4]], [x - .03 * k, o.gill[3], o.gill[4] * .92], .010 * k, .010 * k)), .022 * k); }
  S.cut(both(cone(e.map((v, i) => i === 2 ? v * 1.02 : v), [e[0], e[1], e[2] * 1.5], er * .9, er * 1.3)), .02 * k);
  const mouth = o.mouth; S.cut((x, y, z) => { const ax = mouth[0] - Math.pow(Math.abs(z) / mouth[2], 2) * mouth[3]; return Math.hypot((x - ax) * .55, y - mouth[1] - Math.abs(z) * .25) - .020 * k + Math.max(0, Math.abs(z) - mouth[2]) * 2; }, .03 * k);
  const J = new Clay(B); J.aoScale = .05 * k; J.add(o.jaw, (x) => { const t = smooth(B.bones[1].a[0] - .05 * k, B.bones[1].a[0] + .22 * k, x); return [[B.index.head, 1 - t], [B.index.jaw, t]]; }, { k: .03 * k });
  const hx = B.spine[0][0], m = bake(S, [{ box: [B.spine.at(-1)[0] - .1, -.8 * k, -.6 * k, hx + .02, .8 * k, .6 * k], h: .058 * k, keep: (p) => p[0] < hx - .02 + .058 * k }, { box: [hx - .12, -.7 * k, -.6 * k, B.bones[0].b[0] + .06, .6 * k, .6 * k], h: .030 * k, keep: (p) => p[0] >= hx - .02 }], paint);
  join2(m, bake(J, [{ box: [hx - .05, -.7 * k, -.5 * k, B.bones[0].b[0], .1, .5 * k], h: .022 * k }], paint));
  eyes(m, 'head', e, er, { iris: [.012, .012, .016], look: [.25, .05, 1], pupil: .6, ring: .96 });
  const tb = B.index.jaw; for (let i = 0; i < 9; i++) { const a = (i / 8 - .5) * 2, z = a * mouth[2] * .8, x = mouth[0] - a * a * mouth[3] * .8; spike(m, 'head', [x - .01 * k, mouth[1] + .03 * k, z], [x - .035 * k, mouth[1] - .055 * k, z], .017 * k, [.86, .84, .78], 3, 4); spike(m, 'jaw', [x - .05 * k, mouth[1] - .05 * k, z * .9], [x - .07 * k, mouth[1] + .018 * k, z * .9], .014 * k, [.86, .84, .78], 3, 4); }
  flipper(m, B, 'f', o.pec, paint); flipper(m, B, 'h', o.pel, paint);
  const w = S.chain(ch), W = (p) => w(p[0], p[1], 0); for (const f of o.fins) upright(m, B, f, W, paint);
  return m;
}
const SHARK = {
  cretoxyrhina: {
    trunk: [[-2.95, .46, .36, .02], [-2.7, .28, .16, .04], [-2.42, .15, .0, .085], [-2.2, .13, -.05, .12], [-1.8, .20, -.13, .14], [-1.2, .34, -.28, .24], [-.4, .50, -.46, .37], [.4, .60, -.58, .46], [1.1, .60, -.58, .46], [1.7, .52, -.48, .41], [2.2, .385, -.33, .315], [2.55, .26, -.19, .205], [2.78, .155, -.09, .11], [2.90, .07, -.02, .04]],
    eye: [[2.36, .085, .245], .042], gill: [1.64, .085, .22, -.26, .44], mouth: [2.50, -.235, .22, .34], jaw: loft([[1.86, -.10, -.34, .20], [2.05, -.20, -.37, .25], [2.25, -.235, -.345, .21], [2.40, -.240, -.315, .14], [2.46, -.25, -.29, .07]], 2),
    pec: [[0, .22, .28, .10], [.25, .20, .24, .08], [.5, .16, .18, .055], [.75, .10, .12, .035], [.93, .05, .06, .018], [1, .01, .02, .008]], pel: [[0, .12, .14, .05], [.5, .09, .10, .03], [1, .02, .04, .01]],
    fins: [[[[.62, .52], [-.16, .44], .10], [[.36, .80], [-.16, .62], .07], [[.12, 1.02], [-.18, .88], .045], [[-.06, 1.15], [-.22, 1.08], .02]], [[[-1.55, .20], [-1.78, .16], .03], [[-1.66, .30], [-1.83, .26], .015]], [[[-1.6, -.16], [-1.82, -.12], .03], [[-1.70, -.25], [-1.87, -.22], .015]],
      [[[-2.3, .10], [-2.66, .10], .10], [[-2.56, .44], [-2.82, .36], .08], [[-2.86, .88], [-3.06, .76], .05], [[-3.14, 1.24], [-3.26, 1.16], .025], [[-3.32, 1.42], [-3.36, 1.39], .01]], [[[-2.3, .06], [-2.66, .08], .09], [[-2.52, -.28], [-2.76, -.18], .07], [[-2.80, -.64], [-2.96, -.54], .045], [[-3.02, -.90], [-3.10, -.85], .015]]],
    paint: { back: '#37444d', side: '#56656c', belly: '#dddcd0', line: -.02, soft: .12, blotch: .10, scale: 2.5 },
  },
  squalicorax: {
    trunk: [[-1.40, .25, .21, .008], [-1.2, .15, .08, .018], [-1.02, .06, -.01, .03], [-.9, .05, -.03, .045], [-.7, .075, -.06, .055], [-.4, .125, -.11, .09], [-.05, .165, -.15, .128], [.3, .18, -.168, .148], [.6, .165, -.15, .142], [.85, .125, -.11, .118], [1.02, .085, -.068, .088], [1.14, .045, -.035, .055], [1.2, .01, -.01, .02]],
    eye: [[.97, .032, .098], .015], gill: [.70, .032, .07, -.07, .148], mouth: [1.05, -.075, .085, .14], jaw: loft([[.78, -.03, -.11, .07], [.87, -.065, -.122, .09], [.97, -.076, -.112, .072], [1.04, -.078, -.10, .035]], 2),
    pec: [[0, .085, .10, .035], [.3, .075, .085, .026], [.6, .055, .06, .017], [.88, .025, .03, .008], [1, .004, .01, .003]], pel: [[0, .05, .055, .02], [.5, .035, .04, .01], [1, .006, .015, .004]],
    fins: [[[[.24, .155], [-.04, .125], .035], [[.13, .25], [-.03, .185], .022], [[.03, .325], [-.05, .29], .01]], [[[-.56, .085], [-.74, .06], .014], [[-.64, .13], [-.76, .105], .007]], [[[-.58, -.07], [-.74, -.055], .014], [[-.66, -.11], [-.77, -.09], .007]],
      [[[-.94, .03], [-1.10, .035], .034], [[-1.08, .16], [-1.22, .11], .026], [[-1.25, .32], [-1.37, .25], .016], [[-1.43, .44], [-1.50, .40], .006]], [[[-.94, .0], [-1.10, .03], .03], [[-1.03, -.10], [-1.15, -.04], .02], [[-1.14, -.20], [-1.20, -.165], .007]]],
    paint: { back: '#5d5a4a', side: '#857f68', belly: '#ded9c6', line: -.02, soft: .2, blotch: .22, scale: 7, spots: (c, p, n, q) => c.map((x) => x * (1 - .16 * smooth(.3, .7, Math.sin(p[0] * 30 + q * 3)) * smooth(0, .4, n[1]))) },
  },
};

// -------------------------------------------------------------- plesiosaurs
function plesiosaur(kind, o) {
  const B = BODIES[kind], S = new Clay(B); S.aoScale = o.ao; const paint = shaded(o.paint), L = B.bones[0].b[0] - B.spine[0][0], [hx, hy] = B.spine[0];
  const ch = [...B.names].reverse(); ch.push('head'); S.add(loft(o.trunk, 2.0), S.chain(ch), { k: o.k });
  S.add(loft(o.head.map(([a, t, b, w]) => [hx + a * L, hy + t * L, hy + b * L, w * L]), 2.1), 'head', { k: o.k * .4 });
  S.cut(both(cone([hx + o.eye[0] * L, hy + o.eye[1] * L, o.eye[2] * L], [hx + o.eye[0] * L, hy + o.eye[1] * L, o.eye[2] * 1.5 * L], o.eye[3] * L * .9, o.eye[3] * L * 1.3)), .02 * L);
  const J = new Clay(B); J.aoScale = .1 * L; J.add(loft(o.jaw.map(([a, t, b, w]) => [hx + a * L, hy + t * L, hy + b * L, w * L]), 2), (x) => { const t = smooth(hx + .05 * L, hx + .3 * L, x); return [[B.index.head, 1 - t], [B.index.jaw, t]]; }, { k: .03 * L });
  const top = Math.max(...o.trunk.map((r) => r[1])), bot = Math.min(...o.trunk.map((r) => r[2])), wd = Math.max(...o.trunk.map((r) => r[3])), nk = B.spine[o.neckAt][0];
  const m = bake(S, [{ box: [o.trunk[0][0] - .1, bot - .1, -wd - .1, nk + .2, top + .1, wd + .1], h: o.h, keep: (p) => p[0] < nk + o.h }, { box: [nk - .2, hy - o.neckR, -o.neckR, hx + .1 * L, hy + o.neckR, o.neckR], h: o.hn, keep: (p) => p[0] >= nk && p[0] < hx - .05 * L + o.hn }, { box: [hx - .2 * L, hy - .4 * L, -.4 * L, hx + 1.06 * L, hy + .4 * L, .4 * L], h: o.hh, keep: (p) => p[0] >= hx - .05 * L }], paint);
  join2(m, bake(J, [{ box: [hx - .1 * L, hy - .4 * L, -.4 * L, hx + 1.06 * L, hy + .1 * L, .4 * L], h: o.hh }], paint));
  eyes(m, 'head', [hx + o.eye[0] * L, hy + o.eye[1] * L, o.eye[2] * L * .86], o.eye[3] * L, { iris: [.38, .30, .10], look: [.35, .25, 1], pupil: .5 });
  const jawW = table(o.jaw.map((r) => [hx + r[0] * L, r[3] * L * .9])), [t0, t1, tn, tl] = o.teeth, tz = (x) => jawW(x);
  teeth(m, 'head', range(hx + t0 * L, hx + t1 * L, tn), () => hy - .035 * L, tz, tl * L, tl * L * .17, true, -.25); teeth(m, 'jaw', range(hx + (t0 + .02) * L, hx + (t1 - .01) * L, tn), () => hy - .075 * L, tz, tl * L * .9, tl * L * .16, false, -.25);
  flipper(m, B, 'f', o.flip.map(([t, a, b, c]) => [t, a * o.fl, b * o.fl, c * o.fl]), paint); flipper(m, B, 'h', o.flip.map(([t, a, b, c]) => [t, a * o.fl * .9, b * o.fl * .9, c * o.fl * .9]), paint);
  return m;
}
const FLIP = [[0, .17, .19, .12], [.2, .16, .18, .10], [.42, .17, .21, .075], [.64, .13, .19, .05], [.85, .07, .13, .03], [1, .0, .05, .012]];
const PLES = {
  dolichorhynchops: { h: .038, hn: .022, hh: .0115, ao: .07, k: .05, neckAt: 2, neckR: .2, fl: 1, flip: FLIP,
    trunk: [[-1.28, .035, .005, .01], [-1.05, .065, -.04, .035], [-.85, .11, -.09, .075], [-.6, .19, -.17, .16], [-.25, .26, -.245, .27], [.1, .285, -.265, .315], [.4, .25, -.235, .275], [.62, .18, -.18, .19], [.82, .125, -.14, .125], [1.02, .10, -.115, .098], [1.2, .09, -.095, .085], [1.3, .06, -.06, .05]],
    head: [[-.06, .13, -.10, .14], [.10, .165, -.07, .165], [.26, .15, -.05, .140], [.40, .095, -.045, .085], [.55, .060, -.045, .050], [.78, .042, -.045, .034], [.95, .028, -.045, .028], [1.0, .0, -.035, .012]], jaw: [[-.03, -.05, -.20, .12], [.12, -.055, -.205, .145], [.28, -.06, -.17, .115], [.45, -.06, -.115, .060], [.75, -.06, -.095, .036], [.94, -.06, -.088, .026], [.985, -.065, -.08, .012]],
    eye: [.20, .065, .140, .048], teeth: [.34, .96, 13, .055], paint: { back: '#22383f', side: '#48666a', belly: '#d9dbcd', line: .0, soft: .22, blotch: .2, scale: 6 } },
  styxosaurus: { h: .10, hn: .050, hh: .0185, ao: .2, k: .12, neckAt: 8, neckR: .5, fl: 1.9, flip: FLIP,
    trunk: [[-4.44, .10, .0, .01], [-3.9, .15, -.05, .06], [-3.2, .21, -.14, .14], [-2.5, .32, -.26, .25], [-1.7, .50, -.46, .48], [-.7, .68, -.64, .78], [.2, .72, -.70, .90], [.9, .62, -.60, .76], [1.45, .42, -.42, .46], [2.0, .29, -.30, .29], [2.8, .225, -.245, .215], [3.8, .185, -.18, .165], [4.8, .165, -.13, .135], [5.6, .145, -.11, .115], [6.1, .12, -.10, .10], [6.2, .08, -.08, .07]],
    head: [[-.08, .22, -.16, .23], [.14, .27, -.12, .30], [.36, .25, -.09, .27], [.58, .19, -.08, .205], [.80, .125, -.08, .15], [.95, .07, -.075, .095], [1.0, .01, -.06, .03]], jaw: [[-.05, -.10, -.32, .21], [.15, -.10, -.33, .27], [.38, -.10, -.27, .235], [.62, -.10, -.22, .175], [.84, -.10, -.19, .125], [.96, -.10, -.165, .06]],
    eye: [.42, .09, .245, .062], teeth: [.38, .95, 10, .13], paint: { back: '#2f3f3c', side: '#5d6d5f', belly: '#d6d3bd', line: .05, soft: .3, blotch: .34, scale: 2.0 } },
};

// ------------------------------------------------------------------- turtle
function protostega() {
  const B = BODIES.protostega, S = new Clay(B); S.aoScale = .07; const paint = shaded({ back: '#3b3f35', side: '#5f5f4c', belly: '#d8cfae', line: .05, soft: .2, blotch: .32, scale: 5, spots: (c, p, n) => { if (n[1] < .1 || p[0] > .8 || p[0] < -1.05) return c; const r = Math.min(...[-.34, 0, .34].map((z) => Math.abs(Math.abs(p[2]) - Math.abs(z)))); return c.map((x) => x * (1 + .28 * smooth(.05, .0, r))); } });
  S.add((x, y, z) => { const u = (x + .12) / .98, w = .70 * Math.sqrt(Math.max(.0004, 1 - Math.pow(Math.abs(u), 2.2))) * (1 - .22 * smooth(.1, -1, u)), hh = y > -.02 ? .30 * Math.sqrt(Math.max(.01, 1 - u * u * .92)) : .20 * Math.sqrt(Math.max(.01, 1 - u * u * .9)); const q = Math.hypot(z / w, (y + .02) / hh); return Math.max((q - 1) * Math.min(w, hh) * .8, (Math.abs(u) - 1) * .9); }, S.chain(['t1', 'rump', 'shell']), { k: .05 });
  S.add((x, y, z) => { const t = Math.hypot((x + .12) / 1.02, z / .74); return Math.hypot((t - 1) * .6, y + .03) - .035; }, S.chain(['t1', 'rump', 'shell']), { k: .03 });
  S.add(cone([.70, -.01, 0], [1.08, 0, 0], .20, .165), S.chain(['shell', 'n1', 'head']), { k: .10 }); S.add(loft([[.98, .14, -.12, .15], [1.12, .185, -.11, .175], [1.26, .16, -.09, .145], [1.38, .10, -.085, .09], [1.45, .03, -.13, .04], [1.475, -.03, -.12, .015]], 2.2), 'head', { k: .05 });
  S.add(cone([-1.0, -.03, 0], [-1.34, -.05, 0], .07, .018), 't1', { k: .06 }); S.cut(both(cone([1.28, .055, .118], [1.28, .055, .2], .020, .028)), .01);
  const J = new Clay(B); J.add(loft([[1.10, -.09, -.19, .12], [1.24, -.10, -.19, .10], [1.38, -.115, -.17, .055], [1.42, -.12, -.15, .02]], 2), (x) => { const t = smooth(1.12, 1.26, x); return [[B.index.head, 1 - t], [B.index.jaw, t]]; }, { k: .02 });
  const m = bake(S, [{ box: [-1.45, -.32, -.82, 1.0, .36, .82], h: .044, keep: (p) => p[0] < .974 }, { box: [.85, -.3, -.3, 1.55, .3, .3], h: .024, keep: (p) => p[0] >= .93 }], paint); join2(m, bake(J, [{ box: [1.0, -.25, -.2, 1.5, .0, .2], h: .018 }], paint));
  eyes(m, 'head', [1.275, .057, .108], .024, { iris: [.10, .08, .05], look: [.4, .1, 1], pupil: .55 });
  flipper(m, B, 'f', [[0, .20, .20, .12], [.25, .15, .20, .09], [.5, .15, .24, .065], [.75, .10, .20, .042], [.92, .05, .13, .024], [1, .0, .05, .01]], paint); flipper(m, B, 'h', [[0, .14, .14, .08], [.5, .15, .16, .045], [.85, .11, .14, .025], [1, .03, .06, .01]], paint);
  return m;
}

// -------------------------------------------------------------------- birds
// Hesperornis: no wings to speak of, feet far back, teeth in the jaws (Marsh 1880).
function hesperornis() {
  const B = BODIES.hesperornis, S = new Clay(B); S.aoScale = .04; const back = hex('#20262b'), bel = hex('#e4e0d4'), bill = hex('#6d5a3a');
  const paint = (p, n, mat) => { if (mat === 3) return bill; const q = fbm(p[0] * 9, p[1] * 11 + p[2] * 9, 3) - .5, d = p[0] > .5 ? -p[1] + .085 + (p[0] - .6) * .1 : -n[1] * .12 - p[1] * .6 - .02; return mid(back, bel, smooth(-.01, .03, d + q * .02)).map((x) => x * (1 + q * .25)); };
  const ch = S.chain(['t1', 'back', 'chest', 'n3', 'n2', 'n1', 'head']);
  S.add(loft([[-.58, .03, -.01, .05], [-.48, .06, -.05, .085], [-.3, .105, -.105, .115], [-.05, .125, -.14, .135], [.15, .115, -.13, .125], [.28, .085, -.09, .085], [.38, .085, -.03, .055], [.5, .112, .03, .045], [.62, .135, .055, .042], [.70, .14, .06, .042], [.78, .125, .06, .03]], 2), ch, { k: .03, mat: 5 });
  S.add(loft([[.66, .142, .055, .044], [.72, .148, .055, .046], [.78, .132, .068, .034], [.86, .112, .078, .018], [.95, .102, .085, .009], [.985, .09, .083, .004]], 2), 'head', { k: .012, mat: 3 });
  const J = new Clay(B); J.add(loft([[.71, .068, .045, .03], [.78, .070, .050, .024], [.87, .076, .060, .014], [.965, .083, .072, .006]], 2), (x) => { const t = smooth(.73, .79, x); return [[B.index.head, 1 - t], [B.index.jaw, t]]; }, { mat: 3, k: .01 });
  const head = (p, n, mat) => (p[0] < .775 ? paint(p, n, 5) : bill), m = bake(S, [{ box: [-.65, -.2, -.2, .7, .2, .2], h: .017, keep: (p) => p[0] < .637 }, { box: [.55, .0, -.08, 1.02, .2, .08], h: .0062, keep: (p) => p[0] >= .62 }], head); join2(m, bake(J, [{ box: [.68, .0, -.06, 1, .12, .06], h: .0055 }], () => bill));
  for (const v of m.v) if (v.p[0] < .775 && v.mat === 3) v.mat = 5;
  eyes(m, 'head', [.752, .116, .034], .0095, { iris: [.55, .10, .04], look: [.3, .1, 1], pupil: .45 });
  for (const [s, S2] of [[1, 'R'], [-1, 'L']]) { const q = (p) => [p[0], p[1], p[2] * s]; tube(m, B, [q([-.16, -.05, .07]), q([-.28, -.10, .145]), q([-.34, -.13, .20])], [.055, .032, .016], { w: 'h' + S2, mat: 5, paint }); foil(m, B, [[q([-.33, -.125, .185]), q([-.365, -.125, .19]), .02], [q([-.36, -.135, .235]), q([-.44, -.135, .20]), .014], [q([-.43, -.145, .275]), q([-.54, -.145, .21]), .010], [q([-.50, -.15, .29]), q([-.58, -.15, .24]), .006]], { w: 'h' + S2 + '2', mat: 3, paint: () => hex('#4b4a3c'), steps: 2 }); }
  return m;
}

// -------------------------------------------------------------- Pteranodon
// Wing bones at Eaton's (1910) lengths. The crest marks the sexes (Bennett 1992):
// big animals carry the long one. Fuzz and membrane are known from other pterosaurs.
function pteranodon(sex) {
  const B = BODIES.pteranodon, S = new Clay(B), m0 = sex === 'm'; S.aoScale = .035;
  const fuzz = hex(m0 ? '#3c3a38' : '#5b5148'), pale = hex('#e6dfcf'), beak = hex(m0 ? '#c8a25a' : '#b7a684'), crest = hex(m0 ? '#b5482a' : '#8d6a4e'), dark = hex('#2b2422'), wingC = hex(m0 ? '#4a3f3b' : '#6a5a4c'), wingU = hex('#b8a88f');
  const paint = (p, n, mat) => { const q = fbm(p[0] * 14, p[1] * 16 + p[2] * 15, 3) - .5;
    if (mat === 1) { const t = smooth(.62, .05, p[0]), b = smooth(.35, .7, Math.sin(p[0] * 26 + p[1] * 9)); return mid(crest, dark, clamp(t * .55 + b * .22 + q * .3)); }
    if (mat === 3) { const t = smooth(.82, .98, p[0]); return mid(mid(fuzz, beak, t), dark, smooth(1.18, 1.30, p[0]) * .7).map((x) => x * (1 + q * .2)); }
    if (mat === 4) return hex('#8a4a40');
    return mid(pale, fuzz, smooth(-.35, .35, n[1] + q * .35 + (p[0] > .3 ? .25 : 0))).map((x) => x * (1 + q * .18)); };
  const ch = S.chain(['tail', 'body', 'neck1', 'neck2', 'neck3', 'head']);
  S.add(loft([[-.36, .008, -.008, .008], [-.28, .03, -.03, .03], [-.18, .066, -.066, .060], [-.04, .090, -.100, .086], [.08, .100, -.122, .104], [.16, .098, -.105, .092], [.23, .095, -.055, .060], [.31, .105, -.015, .047], [.46, .136, .030, .040], [.58, .158, .052, .038], [.66, .158, .050, .038], [.72, .13, .06, .03]], 2), ch, { k: .03, mat: 5 });
  for (const s of [1, -1]) S.add(cone([.06, .02, .05 * s], [.02, .03, .22 * s], .062, .026), (x, y, z) => { const t = smooth(.07, .16, Math.abs(z)); return [[B.index.body, 1 - t], [B.index['hum' + (s > 0 ? 'R' : 'L')], t]]; }, { k: .05, mat: 5 });
  // the head: a long toothless beak, a deep back end, and the crest
  S.add(loft([[.57, .175, .055, .036], [.64, .186, .046, .042], [.72, .172, .044, .040], [.82, .145, .044, .031], [.95, .118, .044, .023], [1.10, .092, .044, .015], [1.24, .068, .047, .0085], [1.315, .056, .050, .004]], 2.1), 'head', { k: .018, mat: 3 });
  const cr = poly(chaikin(m0 ? [[.86, .135], [.74, .185], [.60, .235], [.42, .318], [.20, .405], [.02, .452], [-.02, .440], [.14, .375], [.34, .285], [.50, .205], [.60, .150]] : [[.84, .135], [.72, .185], [.62, .222], [.52, .242], [.47, .236], [.53, .195], [.60, .150]], 2));
  S.add((x, y, z) => smax(cr(x, y), Math.abs(z) - lerp(.012, .0055, smooth(.6, .1, x)), .008), 'head', { k: .02, mat: 1 });
  S.cut(both(cone([.715, .125, .036], [.715, .125, .06], .014, .020)), .008); S.cut(both(cone([.80, .105, .034], [.93, .092, .027], .010, .007)), .012);
  const J = new Clay(B); J.aoScale = .02; J.add(loft([[.62, .046, .012, .034], [.70, .043, .000, .032], [.80, .042, .004, .024], [.95, .042, .018, .015], [1.10, .043, .030, .009], [1.205, .045, .039, .004]], 2), (x) => { const t = smooth(.64, .74, x); return [[B.index.head, 1 - t], [B.index.jaw, t]]; }, { k: .01, mat: 3 });
  J.add(cone([.70, .008, 0], [.50, .03, 0], .018, .022), (x) => { const t = smooth(.5, .72, x); return [[B.index.neck3, 1 - t], [B.index.jaw, t]]; }, { k: .03, mat: 5 });
  const m = bake(S, [{ box: [-.4, -.16, -.26, .56, .22, .26], h: .0125, keep: (p) => p[0] < .4925 && p[1] < .18 }, { box: [-.08, .0, -.07, 1.36, .5, .07], h: .0072, keep: (p) => p[0] >= .48 || p[1] > .17 }], paint);
  join2(m, bake(J, [{ box: [.44, -.05, -.06, 1.26, .08, .06], h: .0068 }], paint));
  eyes(m, 'head', [.716, .126, .030], .0135, { iris: m0 ? [.75, .42, .06] : [.5, .34, .12], look: [.35, .1, 1], pupil: .4 });
  const W = B.wing, skin = (p, n) => { const q = fbm(p[0] * 20, p[2] * 9, 3) - .5; return mid(wingU, wingC, smooth(-.2, .3, n[1])).map((x) => x * (1 + q * .22)); };
  const N = ['hum', 'fore', 'meta', 'p1', 'p2', 'p3', 'p4'];
  for (const [s, S2] of [[1, 'R'], [-1, 'L']]) {
    const q = (p) => [p[0], p[1], p[2] * s], id = N.map((n) => B.index[n + S2]), leg = ['thigh', 'shin', 'foot'].map((n) => B.index[n + S2]);
    // along the wing: which bones own a point, by its distance out
    const zs = W.map((p) => p[2]), own = (z) => { z = Math.abs(z); let i = 0; while (i < 6 && z > zs[i + 1]) i++; const w = .5 * Math.min(.10, zs[i + 1] - zs[i]), out = [[id[i], 1]]; if (i < 6 && zs[i + 1] - z < w) { const t = .5 - .5 * (zs[i + 1] - z) / w; out[0][1] = 1 - t; out.push([id[i + 1], t]); } else if (i && z - zs[i] < w) { const t = .5 - .5 * (z - zs[i]) / w; out[0][1] = 1 - t; out.push([id[i - 1], t]); } return out; };
    const bw = (p) => own(p[2]);
    tube(m, B, [q(W[0]), q(mix3(W[0], W[1], .5)), q(W[1])], [.030, .024, .026], { w: bw, mat: 5, paint }); tube(m, B, [q(W[1]), q(mix3(W[1], W[2], .35)), q(W[2])], [.025, .024, .021], { w: bw, mat: 0, paint: skin }); tube(m, B, [q(W[2]), q(mix3(W[2], W[3], .5)), q(W[3])], [.021, .0165, .019], { w: bw, mat: 0, paint: skin });
    tube(m, B, [3, 4, 5, 6, 7].map((i) => q(W[i])), [.017, .0125, .010, .0075, .003], { w: bw, mat: 0, paint: skin });
    for (const [dx, dz, L] of [[.05, .0, .075], [.055, .022, .06], [.05, -.02, .055]]) { const k0 = q([W[3][0] + .006, W[3][1], W[3][2] - .012]), e = q([W[3][0] + dx, W[3][1] - .012, W[3][2] + dz]), c = q([W[3][0] + dx + .028, W[3][1] - .034, W[3][2] + dz * 1.3]); tube(m, B, [k0, e], [.0075, .0055], { w: 'meta' + S2, mat: 0, paint: skin, sides: 5 }); spike(m, 'meta' + S2, e, c, .0055, [.06, .05, .045], 3, 4); }
    // legs
    tube(m, B, B.leg.map(q), [.032, .019, .0115, .006], { w: (p, t) => { const a = t * 3, i = Math.min(2, Math.floor(a)), f = a - i; return f > .7 && i < 2 ? [[leg[i], .5 + (1 - f) / .6], [leg[i + 1], .5 - (1 - f) / .6]].map(([b, x]) => [b, clamp(x)]) : [[leg[i], 1]]; }, mat: 5, paint });
    foil(m, B, [[q([-.60, -.03, .188]), q([-.625, -.03, .19]), .012], [q([-.615, -.034, .22]), q([-.75, -.036, .215]), .006], [q([-.625, -.034, .245]), q([-.735, -.036, .25]), .004]], { w: 'foot' + S2, mat: 3, paint: () => hex('#54483c'), flat: true });
    // the membrane, from in front of the elbow back to the ankle
    const lead = [], zz = [.07, .16, .27, .40, .545, .70, .85, 1.0, 1.16, 1.34, 1.53, 1.70, 1.84, 1.97, 2.08, 2.17, 2.245, 2.31, 2.36, W[7][2] - .004];
    const on = table(W.map((p) => [p[2], p[0]])), pro = table([[.07, .165], [.16, .165], [.28, .150], [.40, .150], [.545, .170], [.62, .160]]), back = table([[.07, -.50], [.16, -.585], [.205, -.60], [.30, -.475], [.42, -.385], [.60, -.315], [.85, -.285], [1.1, -.285], [1.4, -.300], [1.7, -.345], [2.0, -.405], [2.2, -.435], [2.33, -.440], [W[7][2], -.418]]);
    for (const z of zz) { const a = z < .6 ? Math.max(pro(z), on(z)) : on(z) + .002, b = Math.min(back(z), on(z) - .004), y = .035 - .012 * smooth(.2, 1, z); lead.push([q([a, y, z]), q([b, y - .045 * smooth(.6, .1, z), z]), .004]); }
    const thigh = leg[0], shin = leg[1], body = B.index.body;
    sheet(m, B, lead, { cols: [0, .07, .16, .27, .4, .54, .68, .8, .9, 1], paint: (p, n, mat, t, c) => skin(p, n).map((x) => x * lerp(1, .82, smooth(.75, 1, c))), w: (p, t, c) => {
      const z = Math.abs(p[2]), arm = own(p[2]), inner = smooth(.95, .12, z), k = clamp(smooth(.28, 1, c) * smooth(.80, .22, z) + smooth(.14, .07, z) * .9), acc = new Map();
      for (const [b, w] of arm) acc.set(b, w * (1 - k)); const near = smooth(.12, .30, z), lg = p[0] < -.34 ? shin : thigh; acc.set(lg, (acc.get(lg) || 0) + k * smooth(-.06, -.30, p[0])); acc.set(body, (acc.get(body) || 0) + k * (1 - smooth(-.06, -.30, p[0])));
      const e = [...acc].sort((a, b) => b[1] - a[1]).slice(0, 4), sum = e.reduce((a, b) => a + b[1], 0); return e.map(([b, w]) => [b, w / sum]); } });
  }
  return m;
}

// --------------------------------------------------- things without a skeleton
const ROCK = { bones: [{ name: 'body', a: [-.5, 0, 0], b: [.5, 0, 0] }], index: { body: 0 } };
function fry(o) { // one fish, unit length, nose at +.5
  const S = new Clay(ROCK); S.aoScale = .03; const paint = shaded(o.paint); S.add(loft(o.trunk, 2), 'body', { k: .01 }); const m = bake(S, [{ box: [-.45, -.2, -.1, .52, .2, .1], h: o.h }], paint), W = () => 'body';
  for (const f of o.fins) foil(m, ROCK, f.map(([L, T, th]) => [[...L, 0], [...T, 0], th]), { up: [0, 0, 1], w: W, mat: 7, paint: (p) => paint(p, [0, .1, 1], 0).map((x) => x * .8) });
  for (const s of [1, -1]) foil(m, ROCK, [[[.18, -.045, .03 * s], [.13, -.05, .03 * s], .006], [[.12, -.085, .075 * s], [.07, -.075, .065 * s], .003]], { w: W, mat: 7, paint: (p) => paint(p, [0, .1, 1], 0) });
  eyes(m, 'body', o.eye[0], o.eye[1], { iris: [.75, .72, .5], look: [.15, .05, 1], pupil: .55 }); for (const t of o.fangs || []) for (const s of [1, -1]) spike(m, 'body', [t[0], t[1], t[2] * s], [t[0] + t[4], t[1] + t[3], t[2] * s], .006, [.82, .8, .7], 3, 4);
  for (const v of m.v) if (v.mat === 0) v.mat = 7; return m;
}
const tailfin = (x, h) => [1, -1].map((s) => [[[x + .05, 0], [x - .03, 0], .016], [[x - .03, h * .5 * s], [x - .07, h * .28 * s], .010], [[x - .11, h * s], [x - .125, h * .9 * s], .003]]);
const FRY = {
  // small silver fish of the herring grade, like those inside NJSM 15435
  silver: { h: .016, trunk: [[-.40, .012, -.012, .008], [-.3, .028, -.028, .018], [-.1, .066, -.072, .035], [.1, .082, -.094, .045], [.28, .070, -.080, .043], [.42, .040, -.044, .030], [.5, .006, -.010, .008]], fins: [...tailfin(-.38, .15), [[[.06, .078], [-.06, .066], .01], [[-.01, .135], [-.07, .10], .003]], [[[-.14, -.06], [-.26, -.034], .01], [[-.2, -.095], [-.26, -.06], .003]]], eye: [[.385, .018, .027], .018], paint: { back: '#2f5a66', side: '#c3d0d0', belly: '#f0f0e8', line: -.1, soft: .12, blotch: .1, scale: 14 } },
  // Enchodus: the fangs on the palate are the point
  enchodus: { h: .014, trunk: [[-.40, .012, -.012, .008], [-.3, .026, -.026, .018], [-.1, .060, -.066, .036], [.1, .080, -.088, .050], [.26, .082, -.088, .054], [.38, .062, -.070, .044], [.47, .030, -.046, .024], [.5, .006, -.030, .010]], fins: [...tailfin(-.38, .16), [[[.14, .078], [-.04, .064], .01], [[.05, .15], [-.05, .10], .003]], [[[-.14, -.056], [-.28, -.03], .01], [[-.2, -.09], [-.28, -.055], .003]]], eye: [[.345, .030, .040], .018], fangs: [[.455, -.02, .014, -.075, .012], [.425, -.03, .020, -.045, .008], [.47, -.045, .012, .055, -.006], [.43, -.055, .018, .04, -.004]], paint: { back: '#274b46', side: '#9fb0a6', belly: '#ecebdf', line: 0, soft: .15, blotch: .2, scale: 12 } },
  // Gillicus: small mouth, long body; the fish inside the fish
  gillicus: { h: .015, trunk: [[-.40, .012, -.012, .008], [-.3, .026, -.026, .016], [-.1, .068, -.070, .030], [.08, .088, -.096, .040], [.26, .082, -.090, .040], [.40, .056, -.054, .030], [.48, .026, -.014, .014], [.5, .012, .0, .006]], fins: [...tailfin(-.38, .19), [[[-.06, .066], [-.16, .05], .01], [[-.11, .12], [-.17, .085], .003]], [[[-.10, -.07], [-.28, -.03], .01], [[-.16, -.11], [-.27, -.05], .003]]], eye: [[.39, .018, .027], .017], paint: { back: '#22485a', side: '#a9babd', belly: '#eeeee4', line: 0, soft: .14, blotch: .12, scale: 12 } },
};
function tern() { // Ichthyornis: the size of a tern, toothed (Field et al. 2018). Unit = half the wingspan
  const S = new Clay(ROCK); S.aoScale = .03; const top = hex('#8f9498'), und = hex('#efece4'), blk = hex('#2c2c2e'), bill = hex('#8e5a34');
  const paint = (p, n, mat) => (p[0] > .36 ? bill : mid(und, p[0] > .2 && p[1] > .04 ? blk : top, smooth(-.1, .3, n[1]))); S.add(loft([[-.36, .01, -.005, .05], [-.2, .03, -.03, .04], [0, .06, -.07, .07], [.14, .065, -.05, .06], [.24, .075, -.005, .04], [.32, .07, .0, .036], [.38, .045, .012, .016], [.5, .022, .012, .005]], 2), 'body', { k: .01, mat: 5 });
  const m = bake(S, [{ box: [-.4, -.1, -.1, .54, .1, .1], h: .018 }], paint), W = () => 'body';
  for (const s of [1, -1]) foil(m, ROCK, [[[.12, .04, .03 * s], [-.08, .03, .03 * s], .03], [[.17, .045, .35 * s], [-.07, .04, .33 * s], .016], [[.06, .045, .7 * s], [-.09, .04, .64 * s], .010], [[-.10, .045, 1.0 * s], [-.14, .045, .96 * s], .004]], { w: W, mat: 5, steps: 2, paint: (p, n) => mid(und, mid(top, blk, smooth(.7, .95, Math.abs(p[2]))), smooth(-.1, .2, n[1])) }); return m;
}
function clam() { // Platyceramus: a flat lid a metre and more across, crusted with oysters (Hattin 1982; Kauffman et al. 2007)
  const S = new Clay(ROCK); S.aoScale = .05; const a = hex('#8d8671'), b = hex('#b9b196'), o = hex('#6e6a5c'); const r = (x, z) => { const t = Math.atan2(z, x); return .48 * (1 + .08 * Math.cos(2 * t) - .12 * Math.cos(t) + .03 * Math.sin(3 * t)); };
  S.add((x, y, z) => { const R = r(x, z), q = Math.hypot(x, z) / R, top = .045 * (1 - q * q) + .012 + .0045 * Math.sin(q * 46), oy = Math.max(0, noise2(x * 17 + 4, z * 17) - .58) * .07 * smooth(1, .8, q); return Math.max((q - 1) * R * .8, Math.abs(y) - top - (y > 0 ? oy : 0)) * .7; }, 'body', { k: .01 });
  return bake(S, [{ box: [-.62, -.1, -.58, .62, .1, .58], h: .026 }], (p) => { const q = Math.hypot(p[0], p[2]) / r(p[0], p[2]), n = noise2(p[0] * 17 + 4, p[2] * 17); return mid(mid(a, b, .5 + .5 * Math.sin(q * 46)), o, smooth(.5, .7, n)); });
}
function ammonite() { // after Clioscaphites and its kin; unit across
  const S = new Clay(ROCK); S.aoScale = .04; const c1 = hex('#b9a27a'), c2 = hex('#7d5538'), A = (t) => .40 * Math.exp(-.155 * t); const pts = []; for (let t = 0; t < 15; t += .22) { const r = A(t), a = -t; pts.push([Math.cos(a) * r, Math.sin(a) * r, r]); }
  S.add((x, y, z) => { let v = 1; for (const [a, b, r] of pts) { const w = r * .40, d = Math.hypot(x - a, y - b, z * 1.15) - w * (1 + .04 * Math.sin(Math.atan2(y, x) * 26)); v = Math.min(v, d); } return v * .85; }, 'body', { k: .01 });
  const m = bake(S, [{ box: [-.6, -.6, -.2, .62, .6, .2], h: .032 }], (p) => mid(c1, c2, smooth(.1, .8, Math.sin(Math.atan2(p[1], p[0]) * 9 + Math.hypot(p[0], p[1]) * 30) * .5 + .5) * .7)), W = () => 'body';
  for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28, u = Math.cos(a) * .05, v = Math.sin(a) * .05; tube(m, ROCK, [[.40 + u, .05 + v * .4, v], [.43 + u * 1.5, .22 + v, v * 1.4], [.47 + u * 2.4, .38 + v * 1.6, v * 2.3]], [.022, .014, .004], { w: W, mat: 4, paint: () => hex('#a8674e'), sides: 5 }); } eyes(m, 'body', [.42, .07, .085], .026, { iris: [.7, .6, .3], pupil: .5 }); return m;
}
function squid() { // Tusoteuthis and its kin: we have the pen, the rest is a guess
  const S = new Clay(ROCK); S.aoScale = .04; const a = hex('#a5533f'), b = hex('#e2bfa6'); S.add(loft([[-.5, .006, -.006, .006], [-.36, .05, -.05, .05], [-.12, .085, -.085, .085], [.06, .08, -.08, .08], [.12, .055, -.055, .06], [.2, .07, -.07, .075], [.26, .04, -.04, .045]], 2), 'body', { k: .01, mat: 4 });
  const p0 = (p) => mid(a, b, smooth(.4, .7, noise2(p[0] * 40, p[1] * 40 + p[2] * 40)) * .6), m = bake(S, [{ box: [-.54, -.12, -.12, .32, .12, .12], h: .018 }], p0), W = () => 'body';
  for (const s of [1, -1]) foil(m, ROCK, [[[-.18, .0, .07 * s], [-.44, .0, .03 * s], .015], [[-.26, .0, .17 * s], [-.42, .0, .13 * s], .006], [[-.35, .0, .22 * s], [-.38, .0, .21 * s], .002]], { w: W, mat: 4, paint: p0, steps: 2 });
  for (let i = 0; i < 8; i++) { const q = i / 8 * 6.28, u = Math.cos(q), v = Math.sin(q); tube(m, ROCK, [[.24, u * .035, v * .035], [.34, u * .055, v * .055], [.5, u * .03, v * .03]], [.016, .012, .003], { w: W, mat: 4, paint: p0, sides: 5 }); } eyes(m, 'body', [.19, .01, .064], .026, { iris: [.8, .74, .5], pupil: .5 }); return m;
}
function drift() { const S = new Clay(ROCK), c = hex('#6b5643'), d = hex('#3a2d23'); S.aoScale = .05; S.add(cone([-.5, 0, 0], [.5, .01, .02], .055, .035), 'body', { k: .02 }); S.add(cone([-.1, .0, .0], [.1, .10, .16], .022, .010), 'body', { k: .03 }); S.add(cone([.15, 0, 0], [.32, .04, -.14], .018, .006), 'body', { k: .02 }); S.add(cone([-.48, 0, 0], [-.58, .08, .06], .03, .01), 'body', { k: .03 }); return bake(S, [{ box: [-.64, -.1, -.2, .58, .16, .22], h: .02 }], (p) => mid(d, c, fbm(p[0] * 5, p[1] * 40 + p[2] * 40, 3))); }

// ---------------------------------------------------------------------- main
export const MAKE = {
  tylosaurus: () => mosasaur('tylosaurus', MOSA.tylosaurus), platecarpus: () => mosasaur('platecarpus', MOSA.platecarpus), xiphactinus, cretoxyrhina: () => shark('cretoxyrhina', SHARK.cretoxyrhina), squalicorax: () => shark('squalicorax', SHARK.squalicorax),
  dolichorhynchops: () => plesiosaur('dolichorhynchops', PLES.dolichorhynchops), styxosaurus: () => plesiosaur('styxosaurus', PLES.styxosaurus), protostega, hesperornis, pteranodon: () => pteranodon('m'), pteranodonF: () => pteranodon('f'),
  silver: () => fry(FRY.silver), enchodus: () => fry(FRY.enchodus), gillicus: () => fry(FRY.gillicus), tern, clam, ammonite, squid, drift,
};
export const sourceHash = () => { const h = createHash('sha256'); for (const f of [fileURLToPath(import.meta.url), join(here, 'clay.mjs'), join(here, '../engine/bodies.js')]) h.update(readFileSync(f)); return h.digest('hex').slice(0, 16); };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) { const ok = existsSync(STAMP) && existsSync(OUT) && readFileSync(STAMP, 'utf8').trim() === sourceHash(); console.log(ok ? 'animals.bin.gz matches its recipe' : 'animals.bin.gz is stale: run node tools/sculpt.mjs'); process.exit(ok ? 0 : 1); }
  const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1].split(',') : null, out = process.argv.includes('--out') ? process.argv[process.argv.indexOf('--out') + 1] : OUT, M = {};
  for (const [n, f] of Object.entries(MAKE)) { if (only && !only.includes(n)) continue; const t = Date.now(); M[n] = f(); console.log(n.padEnd(18), String(M[n].t.length / 3).padStart(6), 'tris', String(M[n].v.length).padStart(6), 'verts', `${Date.now() - t} ms`); }
  const buf = gzipSync(pack(M), { level: 9 }); writeFileSync(out, buf); if (!only) writeFileSync(STAMP, sourceHash() + '\n'); console.log(out, (buf.length / 1024).toFixed(0) + ' kB');
}
