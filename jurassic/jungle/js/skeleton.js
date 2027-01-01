// Skeletons of the two animals you can be, so an ending can show which parts a real
// fossil keeps. The snake is seen from above, as it would lie; the crocodile's cousin
// from the side, on the same joints that move it in the game.
// No DOM: it returns an SVG string. Diagrams, not anatomical plates.
import { OUTLINES } from './outlines.js';
import { ANIMALS } from '../engine/anatomy.js';
import { girth, headOf } from '../engine/snake.js';

const r3 = (n) => +n.toFixed(3), lerp = (a, b, t) => a + (b - a) * t, flip = (p) => [p[0], -p[1]];
/** A long bone: waisted, with a knuckle at each end. a, b in drawing space. */
function bone(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [-u[1], u[0]], e = Math.min(l * .22, w * 1.5), at = (s, k) => `${r3(a[0] + u[0] * s + n[0] * k)} ${r3(a[1] + u[1] * s + n[1] * k)}`;
  return `M${at(0, w * .72)}Q${at(e * .8, w * .8)} ${at(e, w * .42)}L${at(l - e, w * .40)}Q${at(l - e * .6, w * .78)} ${at(l, w * .66)}Q${at(l + w * .4, 0)} ${at(l, -w * .66)}Q${at(l - e * .6, -w * .78)} ${at(l - e, -w * .40)}L${at(e, -w * .42)}Q${at(e * .8, -w * .8)} ${at(0, -w * .72)}Q${at(-w * .4, 0)} ${at(0, w * .72)}Z`;
}
/** A digit: n bones from a to b, bending a little, each shorter than the last; c: a claw this long. */
function digit(a, b, n, w, c, sag = 0) { let d = '', s = 0; const T = []; for (let i = 0; i < n; i++) T.push(Math.pow(.82, i)); const sum = T.reduce((p, q) => p + q, 0), L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + sag * L * 4 * t * (1 - t)]; for (let i = 0; i < n; i++) { const e = s + T[i] / sum; d += bone(at(s), at(e - .03), w * (1 - .1 * i)); s = e; } if (c) { const p = at(1), u = Math.atan2(b[1] - a[1], b[0] - a[0]) + .25, x = Math.cos(u), y = Math.sin(u); d += `M${r3(p[0] + y * w * .5)} ${r3(p[1] - x * w * .5)}Q${r3(p[0] + x * c * .7 + y * w * .35)} ${r3(p[1] + y * c * .7 - x * w * .35)} ${r3(p[0] + x * c - y * c * .32)} ${r3(p[1] + y * c + x * c * .32)}Q${r3(p[0] + x * c * .4 - y * w * .5)} ${r3(p[1] + y * c * .4 + x * w * .5)} ${r3(p[0] - y * w * .5)} ${r3(p[1] + x * w * .5)}Z`; } return d; }
const poly = (P) => 'M' + P.map((p) => p.map(r3).join(' ')).join('L') + 'Z', hole = (x, y, a, b) => `M${r3(x - a)} ${r3(y)}a${a} ${b} 0 1 0 ${r3(2 * a)} 0a${a} ${b} 0 1 0 ${r3(-2 * a)} 0Z`;


// ------------------------------------------------------------------ the snake
/** A point on the snake as it lies here: s metres from the tail tip. 12.8 m in all. */
export const LONG = 12.8;
const LIE = (() => { const P = [], n = 900, W = 7.3; let S = 0; for (let i = 0; i <= n; i++) { const t = i / n, a = 1.16 * Math.min(1, .30 + t * 2.4) * Math.min(1, (1 - t) * 3.2 + .28), x = t * W, y = -a * Math.sin(t * Math.PI * 4.25 + .2); if (i) S += Math.hypot(x - P[i - 1][0], y - P[i - 1][1]); P.push([x, y, S]); } const k = LONG / S; for (const p of P) { p[0] *= k; p[1] *= k; p[2] *= k; } return P; })();
function on(s) { const e = LONG - headOf(LONG); if (s > e + 1e-6) { const [x, y, t] = on(e); return [x + Math.cos(t) * (s - e), y + Math.sin(t) * (s - e), t]; } let a = 0, b = LIE.length - 1; while (b - a > 1) { const m = (a + b) >> 1; if (LIE[m][2] <= s) a = m; else b = m; } const p = LIE[a], q = LIE[b], k = (s - p[2]) / (q[2] - p[2] || 1); return [lerp(p[0], q[0], k), lerp(p[1], q[1], k), Math.atan2(q[1] - p[1], q[0] - p[0])]; }
const GIRTH = .0204 * LONG;
function snake() {
  const out = [], put = (d, at, k, stroke) => out.push({ d, at, k, stroke }), hl = headOf(LONG), n = 132, e = (x, y, a) => (u, v) => `${r3(x + u * Math.cos(a) - v * Math.sin(a))} ${r3(y + u * Math.sin(a) + v * Math.cos(a))}`;
  for (let i = 0; i < n; i++) { // one drawn for every two or so
    const t = (i + .5) / n, s = t * (LONG - hl * 1.02), at = s / LONG, r = girth(1 - at) * GIRTH, [x, y, a] = on(s), q = e(x, y, a), L = (LONG - hl) / n * .5, w = Math.max(.012, r * .30);
    if (at > .07) { const b = r * .84; put(`M${q(0, w * .6)}Q${q(-L * .2, b * .8)} ${q(-L * 2.3, b)}M${q(0, -w * .6)}Q${q(-L * .2, -b * .8)} ${q(-L * 2.3, -b)}`, at, 'r', r3(Math.max(.010, r * .075))); }
    put(`M${q(L * .86, w * .34)}L${q(L * .5, w * .95)}L${q(-L * .2, w * .52)}L${q(-L * .9, w * .62)}L${q(-L * .55, 0)}L${q(-L * .9, -w * .62)}L${q(-L * .2, -w * .52)}L${q(L * .5, -w * .95)}L${q(L * .86, -w * .34)}Z`, at, 'v');
  }
  const [x, y, a] = on(LONG - hl), q = e(x, y, a), h = hl, S = (P) => 'M' + P.map(([u, v]) => q(u * h, v * h)).join('L') + 'Z', both = (P) => S(P) + S(P.map(([u, v]) => [u, -v]));
  put(both([[.02, .30], [.10, .36], [.34, .31], [.62, .245], [.86, .17], [.97, .07], [.93, .055], [.80, .125], [.58, .20], [.36, .255], [.14, .29]]) + both([[.10, .15], [.24, .20], [.50, .165], [.74, .10], [.72, .065], [.48, .115], [.24, .145]]) + S([[.0, .05], [.16, .085], [.34, .125], [.46, .11], [.60, .07], [.80, .055], [.95, .05], [.985, 0], [.95, -.05], [.80, -.055], [.60, -.07], [.46, -.11], [.34, -.125], [.16, -.085], [.0, -.05]]), .99, 's');
  const edge = (k) => { const P = []; for (let i = 0; i <= 190; i++) { const at = i < 145 ? i / 145 * .95 : .95 + (i - 145) / 45 * .05, [px, py, pa] = on(at * LONG), h = (at - 1) * LONG / headOf(LONG) + 1, r = h > 0 ? headOf(LONG) * .44 * Math.min(1, .8 + h) * Math.pow(Math.max(0, 1 - Math.pow(h, 2.6)), .5) : Math.max(.01, girth(1 - at) * GIRTH * 1.06); P.push(`${r3(px - Math.sin(pa) * r * k)} ${r3(py + Math.cos(pa) * r * k)}`); } return P; };
  const xs = LIE.map((p) => p[0]), ys = LIE.map((p) => p[1]), m = .34; return { box: [Math.min(...xs) - m, Math.min(...ys) - m, Math.max(...xs) - Math.min(...xs) + m * 2, Math.max(...ys) - Math.min(...ys) + m * 2].map(r3), out, body: 'M' + edge(1).join('L') + 'L' + edge(-1).reverse().join('L') + 'Z' };
}

// ------------------------------------------------------- the crocodile's cousin
function croc(kind) {
  const A = ANIMALS[kind], O = OUTLINES[kind], K = A.L / 2, x0 = O.box[0], W = O.box[2], out = [], put = (d, x, k) => out.push({ d, at: (x - x0) / W, k });
  const path = (pts) => { const Q = pts.map(flip), S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); return (t) => { const s = t * S.at(-1); let i = 1; while (i < Q.length - 1 && S[i] < s) i++; const u = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), a = Q[i - 1], b = Q[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; }; };
  const vert = (f, n, h0, sp0, h1 = h0, sp1 = sp0, under = 0) => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, [x, y, a] = f(t), q = f((i + 1) / n), p = f(i / n), L = Math.hypot(q[0] - p[0], q[1] - p[1]), h = lerp(h0, h1, t), s = lerp(sp0, sp1, t), c = Math.cos(a), e = Math.sin(a), at = (u, v) => `${r3(x + u * c - v * e)} ${r3(y + u * e + v * c)}`; let d = `M${at(-L * .44, -h / 2)}L${at(-L * .32, -h / 2 - s)}L${at(L * .24, -h / 2 - s)}L${at(L * .34, -h / 2)}L${at(L * .44, -h * .45)}L${at(L * .42, h * .45)}L${at(0, h * .34)}L${at(-L * .42, h * .45)}Z`; if (under && t < .8) d += `M${at(-L * .12, h * .5)}L${at(L * .12, h * .5)}L${at(L * .02, h * .5 + s * under * (1 - t))}L${at(-L * .2, h * .5 + s * under * (1 - t))}Z`; put(d, x, 'v'); } };
  const back = path([A.pelvis, ...A.spine, A.neck[0]]), neck = path(A.neck), tail = path([A.pelvis, ...A.tail]), v = .026 * K;
  for (let i = 0; i < 13; i++) { const t = .20 + .80 * i / 12, [x, y] = back(t), D = .155 * K * (.66 + .34 * Math.sin(Math.PI * Math.min(1, .25 + t * .8))), w = .0055 * K, b = D * .22; put(`M${r3(x - w)} ${r3(y)}C${r3(x - b - w)} ${r3(y + D * .3)} ${r3(x - b - w)} ${r3(y + D * .78)} ${r3(x + b * .2)} ${r3(y + D)}C${r3(x - b + w * 1.5)} ${r3(y + D * .75)} ${r3(x - b + w * 1.5)} ${r3(y + D * .32)} ${r3(x + w)} ${r3(y)}Z`, x, 'r'); }
  vert(tail, 34, v, .048 * K, .006 * K, .012 * K, 1.1); vert(back, 17, v, .052 * K, v, .048 * K); vert(neck, 8, v * .95, .042 * K, v * .8, .020 * K);
  const P = (Q) => poly(Q.map(([x, y]) => [x * K, y * K])), [hx, hy] = flip(A.leg[0]), H = (Q) => P(Q.map(([x, y]) => [hx / K + x, hy / K + y]));
  put(H([[-.085, -.075], [-.03, -.092], [.055, -.085], [.06, -.06], [.022, -.03], [.008, .004], [-.02, .004], [-.032, -.03], [-.075, -.05]]), 0, 'leg'); put(H([[.012, -.006], [.034, -.002], [.098, .075], [.118, .098], [.085, .104], [.066, .084]]), .03, 'leg'); put(H([[-.018, -.004], [-.002, .004], [-.052, .085], [-.10, .094], [-.098, .078], [-.06, .06]]), -.03, 'leg');
  const [ax, ay] = flip(A.arm[0]), G = (Q) => P(Q.map(([x, y]) => [ax / K + x, ay / K + y])); put(G([[-.012, .01], [.014, .006], [.006, -.05], [.022, -.10], [-.014, -.104], [-.018, -.05]]), ax, 'arm'); put(G([[-.006, .004], [.014, .01], [.048, .062], [.040, .076], [.012, .070]]), ax, 'arm');
  const leg = A.leg.map(flip), arm = A.arm.map(flip), pair = (a, b, t, n, k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [-(b[1] - a[1]) / l * t * .6, (b[0] - a[0]) / l * t * .6]; put(bone([a[0] + o[0], a[1] + o[1]], [b[0] + o[0], b[1] + o[1]], t), a[0], k); put(bone([a[0] - o[0], a[1] - o[1]], [b[0] - o[0], b[1] - o[1]], t * n), a[0], k); };
  put(bone(leg[0], leg[1], .017 * K), leg[0][0], 'leg'); pair(leg[1], leg[2], .013 * K, .6, 'leg'); put(bone(arm[0], arm[1], .015 * K), arm[0][0], 'arm'); pair(arm[1], arm[2], .011 * K, .8, 'arm');
  for (const [J, k] of [[leg, 'leg'], [arm, 'arm']]) { for (const s of [-1, 0, 1]) put(bone([J[2][0] + s * .006 * K, J[2][1]], [J[3][0] + s * .008 * K, J[3][1] + s * .002 * K], .006 * K), J[2][0], k); for (const [dx, dy, n] of [[0, 0, 4], [-.012, .003, 3], [-.03, .006, 3]]) put(digit(J[3], [J[4][0] + dx * K, J[4][1] + dy * K], n, .005 * K, .014 * K, -.06), J[3][0], k); }
  // the skull: about half of it is snout, which for this family is short
  const [sx, sy] = flip(A.neck[4]), h = A.skull, Z = (Q) => 'M' + Q.map(([x, y]) => `${r3(sx + x * h)} ${r3(sy + y * h)}`).join('L') + 'Z', ring = (x, y, a, b) => hole(sx + x * h, sy + y * h, r3(a * h), r3(b * h)), T = [];
  put(Z([[-.02, -.02], [.0, -.155], [.10, -.175], [.26, -.170], [.40, -.160], [.47, -.105], [.475, .040], [.36, .045], [.20, .050], [.09, .085], [.03, .070]]) + ring(.355, -.098, .046, .040) + Z([[.07, -.135], [.25, -.138], [.24, -.108], [.08, -.100]]) + Z([[.14, -.066], [.27, -.050], [.28, .012], [.17, .020]]), x0 + W * .98, 's');
  put(Z([[.478, -.100], [.60, -.068], [.80, -.050], [.93, -.058], [.985, -.030], [.99, .012], [.90, .030], [.72, .024], [.55, .038], [.478, .041]]) + ring(.945, -.030, .016, .010), x0 + W * .98, 'n');
  put(Z([[-.06, .080], [.02, .100], [.12, .090], [.30, .078], [.60, .066], [.95, .046], [.975, .062], [.94, .088], [.60, .112], [.34, .140], [.14, .150], [.02, .138]]) + Z([[.20, .098], [.30, .092], [.29, .118], [.20, .122]]), x0 + W * .98, 'j');
  const B = []; for (let i = 0; i < 13; i++) { const x = .48 + i * .038, l = .020 + (i % 3 === 1 ? .012 : 0) + (i > 10 ? .008 : 0); T.push(Z([[x, .030], [x + .008, .030 + l], [x + .016, .030]])); if (i < 12) B.push(Z([[x + .018, .070], [x + .026, .070 - l * .9], [x + .034, .070]])); } put(T.join(''), x0 + W * .98, 'n'); put(B.join(''), x0 + W * .98, 'j');
  const m = .03 * K; return { box: [O.box[0] - m, O.box[1] - m, O.box[2] + 2 * m, O.box[3] + 2 * m].map(r3), out, body: O.path };
}
const MADE = {}, KIND = { boa: 'titanoboa', titanoboa: 'titanoboa', croc: 'cerrejonisuchus', cerrejonisuchus: 'cerrejonisuchus' }, LIMB = new Set(['arm', 'leg', 'j', 's', 'n']);
/**
 * life: boa | croc. keep: what survives: stretches of [from, to] along the body, tail
 * tip 0 to snout 1, and 'arm', 'leg', 'skull', 'jaw', 'snout'. unsure: draw the rest of
 * every kept region more faintly, because our source does not list each bone.
 */
export function skeletonSVG(life, { keep = [], unsure = false, title = '' } = {}) {
  const k = KIND[life], S = MADE[k] || (MADE[k] = k === 'titanoboa' ? snake() : croc(k)), has = (q) => keep.some((w) => typeof w === 'string' ? q.k === w || w === 'skull' && (q.k === 's' || q.k === 'n') || w === 'snout' && q.k === 'n' || w === 'jaw' && q.k === 'j' : !LIMB.has(q.k) && q.at >= w[0] && q.at <= w[1]);
  let i = 0, g = ''; const bones = S.out.map((q) => ({ q, on: has(q) })).sort((a, b) => a.on - b.on); for (const { q, on } of bones) g += `<path class="bone ${on ? 'full' : unsure ? 'part' : 'none'}${q.stroke ? ' line' : ''}" ${on ? `style="--i:${Math.min(60, i++)}" ` : ''}${q.stroke ? `stroke-width="${q.stroke}" ` : ''}fill-rule="evenodd" d="${q.d}"/>`;
  const one = keep.length === 1 && Array.isArray(keep[0]) && keep[0][1] - keep[0][0] < .02 ? S.out.find((q) => q.k === 'v' && q.at >= keep[0][0] && q.at <= keep[0][1]) : null, c = one && one.d.match(/M([-\d.]+) ([-\d.]+)/), ring = c ? `<circle class="find" cx="${c[1]}" cy="${c[2]}" r="${r3(S.box[2] * .035)}"/>` : '';
  return `<svg class="skeleton ${k}" viewBox="${S.box.join(' ')}" role="img" aria-label="${title}"><path class="body" d="${S.body}"/>${g}${ring}</svg>`;
}
