// Skeletons of the two animals you can be, drawn from the same joints that move
// them in the game, so an ending can show which parts a real fossil keeps.
// No DOM: it returns an SVG string. Diagrams, not anatomical plates.
import { OUTLINES } from './outlines.js';
import { ANIMALS } from '../engine/anatomy.js';

const r3 = (n) => +n.toFixed(3), lerp = (a, b, t) => a + (b - a) * t, flip = (p) => [p[0], -p[1]];
/** A long bone: waisted, with a knuckle at each end. a, b in drawing space. */
function bone(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [-u[1], u[0]], e = Math.min(l * .22, w * 1.5), at = (s, k) => `${r3(a[0] + u[0] * s + n[0] * k)} ${r3(a[1] + u[1] * s + n[1] * k)}`;
  return `M${at(0, w * .72)}Q${at(e * .8, w * .8)} ${at(e, w * .42)}L${at(l - e, w * .40)}Q${at(l - e * .6, w * .78)} ${at(l, w * .66)}Q${at(l + w * .4, 0)} ${at(l, -w * .66)}Q${at(l - e * .6, -w * .78)} ${at(l - e, -w * .40)}L${at(e, -w * .42)}Q${at(e * .8, -w * .8)} ${at(0, -w * .72)}Q${at(-w * .4, 0)} ${at(0, w * .72)}Z`;
}
/** A digit: n bones from a to b, bending a little, each shorter than the last; c: a claw this long. */
function digit(a, b, n, w, c, sag = 0) { let d = '', s = 0; const T = []; for (let i = 0; i < n; i++) T.push(Math.pow(.82, i)); const sum = T.reduce((p, q) => p + q, 0), L = Math.hypot(b[0] - a[0], b[1] - a[1]), at = (t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t) + sag * L * 4 * t * (1 - t)]; for (let i = 0; i < n; i++) { const e = s + T[i] / sum; d += bone(at(s), at(e - .03), w * (1 - .1 * i)); s = e; } if (c) { const p = at(1), u = Math.atan2(b[1] - a[1], b[0] - a[0]) + .25, x = Math.cos(u), y = Math.sin(u); d += `M${r3(p[0] + y * w * .5)} ${r3(p[1] - x * w * .5)}Q${r3(p[0] + x * c * .7 + y * w * .35)} ${r3(p[1] + y * c * .7 - x * w * .35)} ${r3(p[0] + x * c - y * c * .32)} ${r3(p[1] + y * c + x * c * .32)}Q${r3(p[0] + x * c * .4 - y * w * .5)} ${r3(p[1] + y * c * .4 + x * w * .5)} ${r3(p[0] - y * w * .5)} ${r3(p[1] + x * w * .5)}Z`; } return d; }
const poly = (P) => 'M' + P.map((p) => p.map(r3).join(' ')).join('L') + 'Z', hole = (x, y, a, b) => `M${r3(x - a)} ${r3(y)}a${a} ${b} 0 1 0 ${r3(2 * a)} 0a${a} ${b} 0 1 0 ${r3(-2 * a)} 0Z`;

/** Numbers that differ between the two: how many of each bone, and how thick. */
const PLAN = {
  herrerasaurus: { box: [-2.62, -1.56, 4.48, 1.60], trunk: [14, .062, .10], neck: [10, .050, .055], tail: [44, .058, .10], ribs: .42, w: { thigh: .068, shin: .055, meta: .036, arm: .046, fore: .034 }, hand: [[[1.17, -.34], 3, .018, .075], [[1.19, -.395], 4, .018, .07], [[1.12, -.27], 2, .018, .07]], foot: [[[.345, -.022], 3, .026, .06], [[.30, -.05], 3, .024, .05], [[.33, -.008], 4, .022, .05]] },
  chiniquodon: { box: [-.435, -.392, 1.15, .406], trunk: [20, .0165, .020], neck: [7, .0165, .014], tail: [24, .0145, .012], ribs: .115, w: { thigh: .021, shin: .016, meta: .0095, arm: .020, fore: .013 }, hand: [[[.425, -.006], 2, .0075, .014], [[.418, -.016], 2, .0075, .014]], foot: [[[.092, -.006], 2, .0075, .014], [[.084, -.016], 2, .0075, .014]] },
};
function build(kind) {
  const A = ANIMALS[kind], P = PLAN[kind], O = OUTLINES[kind], x0 = O.box[0], W = O.box[2], out = [], put = (d, x, k) => out.push({ d, at: (x - x0) / W, k }), cyn = kind === 'chiniquodon';
  const path = (pts) => { const Q = pts.map(flip), S = [0]; for (let i = 1; i < Q.length; i++) S.push(S[i - 1] + Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); return (t) => { const s = t * S.at(-1); let i = 1; while (i < Q.length - 1 && S[i] < s) i++; const u = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), a = Q[i - 1], b = Q[i]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), Math.atan2(b[1] - a[1], b[0] - a[0])]; }; };
  const vert = (f, n, h0, sp0, h1 = h0, sp1 = sp0, k = 'v') => { for (let i = 0; i < n; i++) { const t = (i + .5) / n, [x, y, a] = f(t), q = f((i + 1) / n), p = f(i / n), L = Math.hypot(q[0] - p[0], q[1] - p[1]), h = lerp(h0, h1, t), s = lerp(sp0, sp1, t), c = Math.cos(a), e = Math.sin(a), at = (u, v) => `${r3(x + u * c - v * e)} ${r3(y + u * e + v * c)}`; put(`M${at(-L * .44, -h / 2)}L${at(-L * .34, -h / 2 - s)}L${at(L * .26, -h / 2 - s)}L${at(L * .34, -h / 2)}L${at(L * .44, -h * .45)}L${at(L * .42, h * .45)}L${at(0, h * .34)}L${at(-L * .42, h * .45)}Z`, x, k); } };
  const back = path([A.pelvis, ...A.spine, A.neck[0]]), neck = path(A.neck), tail = path([A.pelvis, ...A.tail]);
  // ribs first, so the spine lies over them
  const nr = cyn ? 13 : 12; for (let i = 0; i < nr; i++) { const t = .22 + .78 * i / (nr - 1), [x, y] = back(t), D = P.ribs * (.62 + .38 * Math.sin(Math.PI * Math.min(1, .25 + t * .8))), w = P.trunk[1] * .24, b = D * .20; put(`M${r3(x - w)} ${r3(y)}C${r3(x - b - w)} ${r3(y + D * .35)} ${r3(x - b - w)} ${r3(y + D * .75)} ${r3(x + b * .25)} ${r3(y + D)}C${r3(x - b + w * 1.4)} ${r3(y + D * .75)} ${r3(x - b + w * 1.4)} ${r3(y + D * .35)} ${r3(x + w)} ${r3(y)}Z`, x, 'r'); }
  vert(tail, P.tail[0], P.tail[1], P.tail[2], P.tail[1] * .22, P.tail[2] * .08); for (let i = 1; i < P.tail[0] * .7; i++) { const [x, y] = tail((i + .5) / P.tail[0]), k = 1 - i / P.tail[0], h = P.tail[2] * 1.15 * k, w = P.tail[1] * .16; put(`M${r3(x + w)} ${r3(y + P.tail[1] * .45 * k)}L${r3(x - h * .35)} ${r3(y + P.tail[1] * .5 * k + h)}L${r3(x - h * .35 - w * 1.6)} ${r3(y + P.tail[1] * .5 * k + h * .96)}L${r3(x - w)} ${r3(y + P.tail[1] * .45 * k)}Z`, x, 'v'); }
  vert(back, P.trunk[0], P.trunk[1], P.trunk[2]); vert(neck, P.neck[0], P.neck[1], P.neck[2], P.neck[1] * .85, P.neck[2] * .6);
  const [hx, hy] = [A.leg[0][0], -A.leg[0][1]];
  if (!cyn) { // hips: a tall plate, and a pubis that ends in a boot
    put(poly([[-.25, -1.17], [-.10, -1.21], [.14, -1.20], [.24, -1.13], [.15, -1.07], [.07, -1.03], [.03, -.98], [-.04, -.98], [-.08, -1.04], [-.22, -1.09]]), 0, 'v'); put('M.04 -1.02L.10 -1.0L.12 -.66Q.20 -.60 .19 -.555L.06 -.56Q.055 -.62 .075 -.66Z', .08, 'v'); put('M-.03 -1.02L-.08 -1.01L-.235 -.83Q-.265 -.79 -.215 -.79L-.18 -.80Z', -.12, 'v');
    put('M.70 -1.03L.77 -1.06L.93 -.83L.97 -.74Q.90 -.70 .84 -.76L.83 -.84Z', .84, 'a');
  } else { put(poly([[-.045, -.262], [.02, -.282], [.055, -.285], [.05, -.262], [.018, -.24], [.006, -.215], [-.012, -.215], [-.016, -.236], [-.044, -.246]]), 0, 'v'); put(poly([[.004, -.226], [.022, -.19], [.014, -.178], [-.012, -.176], [-.045, -.182], [-.038, -.194], [-.012, -.212]]), -.01, 'v'); put(poly([[.275, -.268], [.297, -.285], [.322, -.27], [.347, -.206], [.362, -.186], [.345, -.172], [.32, -.186]]), .33, 'a'); }
  // limbs, far side left out
  const leg = A.leg.map(flip), arm = A.arm.map(flip), w = P.w; put(bone(leg[0], leg[1], w.thigh), hx, 'thigh'); const pair = (a, b, t, n, k) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), o = [-(b[1] - a[1]) / l * t * .55, (b[0] - a[0]) / l * t * .55]; put(bone([a[0] + o[0], a[1] + o[1]], [b[0] + o[0], b[1] + o[1]], t), a[0], k); put(bone([a[0] - o[0] * .9, a[1] - o[1] * .9], [b[0] - o[0] * .9, b[1] - o[1] * .9], t * n), a[0], k); };
  pair(leg[1], leg[2], w.shin, .55, 'leg'); for (const s of [-1, 0, 1]) put(bone([leg[2][0] + s * w.meta * .7, leg[2][1]], [leg[3][0] + s * w.meta * .9, leg[3][1]], w.meta), leg[2][0], 'leg'); for (const [b, n, t, c] of P.foot) put(digit(leg[3], b, n, t, c, -.03), leg[3][0], 'leg');
  put(bone(arm[0], arm[1], w.arm), arm[0][0], 'arm'); pair(arm[1], arm[2], w.fore, .8, 'arm'); for (const s of [-1, 0, 1]) put(bone([arm[2][0] + s * w.fore * .35, arm[2][1] + s * w.fore * .3], [arm[3][0] + s * w.fore * .4, arm[3][1] + s * w.fore * .5], w.fore * .55), arm[2][0], 'arm'); for (const [b, n, t, c] of P.hand) put(digit(arm[3], b, n, t, c, -.05), arm[3][0], 'arm');
  // the skull
  const h = .985 * 1; if (!cyn) {
    put(poly([[1.285, -1.405], [1.30, -1.475], [1.36, -1.51], [1.47, -1.515], [1.60, -1.50], [1.74, -1.465], [1.79, -1.43], [1.795, -1.385], [1.77, -1.375], [1.55, -1.375], [1.42, -1.365], [1.35, -1.335], [1.305, -1.33]]) + hole(1.425, -1.452, .036, .040) + 'M1.33 -1.48L1.375 -1.485L1.385 -1.40L1.345 -1.38Z' + 'M1.475 -1.40L1.59 -1.40L1.585 -1.455L1.53 -1.475L1.49 -1.455Z' + hole(1.735, -1.432, .018, .011), x0 + W * h, 's');
    put(poly([[1.31, -1.325], [1.36, -1.325], [1.48, -1.345], [1.77, -1.345], [1.785, -1.33], [1.74, -1.295], [1.50, -1.285], [1.37, -1.29], [1.32, -1.30]]) + 'M1.43 -1.325L1.49 -1.327L1.48 -1.307L1.43 -1.307Z', x0 + W * h, 's'); let t = ''; for (let i = 0; i < 11; i++) { const x = 1.50 + i * .0265, l = .026 + .018 * Math.sin(i * 1.9) * Math.sin(i * 1.9) + (i > 3 && i < 8 ? .012 : 0); t += `M${r3(x)} -1.378Q${r3(x + .008)} ${r3(-1.378 + l * .7)} ${r3(x - .004)} ${r3(-1.378 + l)}Q${r3(x + .016)} ${r3(-1.378 + l * .7)} ${r3(x + .017)} -1.378Z`; if (i < 10) t += `M${r3(x + .012)} -1.342L${r3(x + .012)} -1.365L${r3(x + .024)} -1.342Z`; } put(t, x0 + W * h, 's');
  } else {
    put(poly([[.468, -.288], [.470, -.328], [.50, -.345], [.545, -.338], [.585, -.318], [.645, -.300], [.682, -.282], [.690, -.262], [.680, -.250], [.60, -.247], [.555, -.243], [.520, -.252], [.485, -.262]]) + 'M.492 -.318L.540 -.322L.552 -.300L.532 -.281L.500 -.283Z' + hole(.583, -.292, .0145, .0135) + hole(.674, -.277, .006, .0045), x0 + W * h, 's');
    put(poly([[.505, -.247], [.512, -.283], [.530, -.286], [.542, -.262], [.560, -.236], [.60, -.229], [.668, -.233], [.676, -.226], [.665, -.208], [.620, -.203], [.560, -.208], [.520, -.222]]), x0 + W * h, 's'); let t = 'M.648 -.249Q.655 -.225 .646 -.212Q.663 -.226 .664 -.249ZM.655 -.232L.661 -.252L.668 -.232Z'; for (let i = 0; i < 7; i++) { const x = .572 + i * .0098; t += `M${r3(x)} -.247L${r3(x + .002)} -.238L${r3(x + .0045)} -.234L${r3(x + .006)} -.239L${r3(x + .0085)} -.247Z`; } for (let i = 0; i < 3; i++) t += `M${r3(.670 + i * .006)} -.250l.001 .010l.003 -.010Z`; put(t, x0 + W * h, 's');
  }
  return { box: P.box, out, body: O.path };
}
const MADE = {}, KIND = { herr: 'herrerasaurus', cyn: 'chiniquodon', herrerasaurus: 'herrerasaurus', chiniquodon: 'chiniquodon' };
/**
 * life: herr | cyn. keep: what survives: stretches of [from, to] along the body, tail
 * tip 0 to snout 1, and 'arm', 'leg', 'thigh'. unsure: draw the rest of every kept
 * region more faintly, because our source does not list each bone.
 */
export function skeletonSVG(life, { keep = [], unsure = false, title = '' } = {}) {
  const k = KIND[life], S = MADE[k] || (MADE[k] = build(k)), limb = { a: 'arm', arm: 'arm', leg: 'leg', thigh: 'leg' }, has = (q) => keep.some((w) => (typeof w === 'string' ? q.k === w || limb[q.k] === w : !limb[q.k] && q.at >= w[0] && q.at <= w[1]));
  let i = 0, g = ''; const bones = S.out.map((q) => ({ q, on: has(q) })).sort((a, b) => a.on - b.on); for (const { q, on } of bones) g += `<path class="bone ${on ? 'full' : unsure ? 'part' : 'none'}" ${on ? `style="--i:${i++}" ` : ''}fill-rule="evenodd" d="${q.d}"/>`;
  return `<svg class="skeleton ${life}" viewBox="${S.box.join(' ')}" role="img" aria-label="${title}"><path class="body" d="${S.body}"/>${g}</svg>`;
}
