// Skeletons of the two animals you can be, drawn from the same bones that move
// them in the game, so an ending can show which parts a real fossil keeps.
// No DOM: it returns an SVG string. Diagrams, not anatomical plates.
import { OUTLINES } from './outlines.js';
import { BODIES } from '../engine/bodies.js';

const r2 = (n) => +n.toFixed(3), lerp = (a, b, t) => a + (b - a) * t;
/** A long bone: waisted, with a knuckle at each end. a, b in drawing space. */
function bone(a, b, w) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, u = [dx / l, dy / l], n = [-u[1], u[0]], e = Math.min(l * .22, w * 1.5), at = (s, k) => `${r2(a[0] + u[0] * s + n[0] * k)} ${r2(a[1] + u[1] * s + n[1] * k)}`;
  return `M${at(0, w * .72)}Q${at(e * .8, w * .8)} ${at(e, w * .42)}L${at(l - e, w * .40)}Q${at(l - e * .6, w * .78)} ${at(l, w * .66)}Q${at(l + w * .4, 0)} ${at(l, -w * .66)}Q${at(l - e * .6, -w * .78)} ${at(l - e, -w * .40)}L${at(e, -w * .42)}Q${at(e * .8, -w * .8)} ${at(0, -w * .72)}Q${at(-w * .4, 0)} ${at(0, w * .72)}Z`;
}

/** Tylosaurus from the side. Each piece: { d, at (0 tail tip – 1 snout), k (kind) }. */
function tylosaurus() {
  const B = BODIES.tylosaurus, S = B.spine, x0 = -7.9, W = 12.33, at = (x) => (x - x0) / W, out = [], line = [...S].map((p) => [p[0], -p[1]]), put = (d, x, k = 'v') => out.push({ d, at: at(x), k });
  let i = 0, x = line[0][0] - .02; const y = (q) => { for (let j = 0; j < line.length - 1; j++) if (q <= line[j][0] && q >= line[j + 1][0]) { const t = (q - line[j + 1][0]) / (line[j][0] - line[j + 1][0]); return [lerp(line[j + 1][1], line[j][1], t), Math.atan2(line[j][1] - line[j + 1][1], line[j][0] - line[j + 1][0])]; } return [line.at(-1)[1], -.5]; };
  while (x > -7.45 && i < 130) { // about 29 in front of the hips and some 90 behind, as in life
    const t = (2.75 - x) / 10.2, neck = x > 1.9, back = x > -1.05, L = back ? lerp(.15, .128, Math.min(1, t * 2.6)) : lerp(.128, .048, (-1.05 - x) / 6.4), h = L * (back ? .92 : 1.0), [yy, a] = y(x - L / 2), c = Math.cos(a), s = Math.sin(a), q = (u, v) => `${r2(x - L / 2 + u * c - v * s)} ${r2(yy + u * s + v * c)}`, sp = neck ? .20 : back ? .30 : lerp(.34, .05, (-1.05 - x) / 6.4) + .22 * Math.exp(-Math.pow((x + 6.1) / .7, 2)), ha = back ? 0 : lerp(.36, .05, (-1.2 - x) / 6.3) * Math.min(1, (-1.05 - x) * 1.6);
    put(`M${q(-L * .42, -h / 2)}L${q(-L * .5, -h / 2 - sp)}L${q(L * .02, -h / 2 - sp)}L${q(L * .40, -h / 2)}L${q(L * .44, h / 2)}L${q(-L * .44, h / 2)}Z`, x - L / 2); if (ha > .03) put(`M${q(0, h / 2)}L${q(-L * 1.1, h / 2 + ha)}L${q(-L * .72, h / 2 + ha)}L${q(L * .36, h / 2)}Z`, x - L / 2);
    if (x < 2.15 && x > -.85 && i % 2 === 0) { const d = x > -.1 ? 1 : .55, m = (x - .9) / 1.6, D = lerp(.78, .58, Math.abs(m)) * d; put(`M${q(-.02, h * .2)}C${q(-.16, h + D * .4)} ${q(-.22, D * .9)} ${q(.02 - .1 * m, D * 1.12)}C${q(-.13, D * .86)} ${q(-.10, h + D * .4)} ${q(.04, h * .2)}Z`, x - L / 2, 'r'); }
    x -= L * 1.05; i++;
  }
  for (const [n, , a, m, b] of B.fins) { // a flipper: one stout bone, two short ones, then fingers of many joints
    const k = n === 'f' ? 1 : .82, P = (p) => [p[0], -p[1]], A = P(a), M = P(m), T = P(b), e = [lerp(A[0], M[0], .62), lerp(A[1], M[1], .62)]; put(bone(A, e, .15 * k), a[0], 'f'); const dx = T[0] - e[0], dy = T[1] - e[1], l = Math.hypot(dx, dy), u = [dx / l, dy / l], nn = [-u[1], u[0]], q = (s, v) => [e[0] + u[0] * s + nn[0] * v, e[1] + u[1] * s + nn[1] * v];
    for (const v of [-.07, .07]) put(bone(q(.03, v * k), q(.25 * k, v * 1.15 * k), .09 * k), a[0], 'f'); for (let f = 0; f < 5; f++) { const v = (f - 2) * .062 * k, N = [6, 8, 8, 7, 4][f]; let s0 = .30 * k; for (let j = 0; j < N; j++) { const s1 = s0 + l * (.125 - j * .007), sw = (s) => v * (1 + s * .55) - .10 * s * s; if (s1 > l * 1.22) break; put(bone(q(s0, sw(s0)), q(s1 - .012, sw(s1)), .034 * k * (1 - j * .05)), a[0], 'f'); s0 = s1; } }
  }
  const hx = 2.86, H = [[2.72, -.10], [2.80, -.30], [3.06, -.36], [3.5, -.30], [4.05, -.17], [4.43, -.055], [4.44, .02], [4.30, .07], [3.2, .11], [2.9, .13]], J = [[2.78, .16], [3.0, .17], [4.34, .115], [4.36, .17], [3.9, .24], [3.1, .34], [2.84, .30]], poly = (P) => 'M' + P.map((p) => p.map(r2).join(' ')).join('L') + 'Z'; let eye = `M3.10 -.16a.115 .10 0 1 0 .23 0a.115 .10 0 1 0 -.23 0ZM2.84 -.17l.16 -.06v.12l-.14 .04ZM3.56 -.10l.26 .005l-.02 -.07Z`;
  put(poly(H) + eye, hx + 1.0, 's'); put(poly(J), hx + 1.0, 's'); let teeth = ''; for (let j = 0; j < 12; j++) { const tx = 3.18 + j * .088; teeth += `M${r2(tx)} ${r2(.105 - j * .004)}l.022 .066l.024 -.066Z`; if (j < 11) teeth += `M${r2(tx + .05)} ${r2(.158 - j * .0045)}l.018 -.056l.022 .056Z`; } put(teeth, hx + 1.0, 's');
  return { box: [-8.0, -1.0, 12.55, 2.45], out, body: OUTLINES.tylosaurus.path };
}

/** Pteranodon from above, wings spread. Pieces carry the bone's name. */
function pteranodon() {
  const B = BODIES.pteranodon, out = [], P = (p) => [p[0], -p[2]], put = (d, n) => out.push({ d, n }), W = { hum: .050, fore: .038, meta: .030, p1: .034, p2: .026, p3: .020, p4: .014, thigh: .026, shin: .022, foot: .016 };
  for (const q of B.bones) { const n = q.name.replace(/[RL]$/, ''); if (W[n]) { if (n === 'fore') { const a = P(q.a), b = P(q.b), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), o = [-dy / l * .019, dx / l * .019]; for (const s of [-1, 1]) put(bone([a[0] + o[0] * s, a[1] + o[1] * s], [b[0] + o[0] * s, b[1] + o[1] * s], s > 0 ? .032 : .026), q.name); } else put(bone(P(q.a), P(q.b), W[n]), q.name); } }
  for (const n of ['neck1', 'neck2', 'neck3']) { const q = B.bones.find((b) => b.name === n), a = P(q.a), b = P(q.b); for (let i = 0; i < 2; i++) { const s = (t) => [lerp(a[0], b[0], t), 0]; put(bone(s(i / 2 + .02), s(i / 2 + .48), .052), n); } }
  for (const s of [1, -1]) { put(`M.15 ${.03 * s}L.10 ${.10 * s}L-.02 ${.13 * s}L.02 ${.03 * s}Z`, 'body'); for (let i = 0; i < 6; i++) put(`M${r2(.06 - i * .045)} ${.016 * s}q-.03 ${r2((.08 - i * .006) * s)} -.05 ${r2((.088 - i * .007) * s)}q.01 ${-.04 * s} .034 ${r2(-.086 * s)}Z`, 'body'); put(`M-.13 ${.012 * s}L-.20 ${.06 * s}L-.27 ${.045 * s}L-.24 ${.012 * s}Z`, 'body'); }
  for (let i = 0; i < 9; i++) put(`M${r2(.13 - i * .042)} -.019h-.034v.038h.034Z`, 'body'); for (let i = 0; i < 6; i++) put(`M${r2(-.26 - i * .018)} -.006h-.013v.012h.013Z`, 'tail');
  for (const s of [-1, 1]) { const a = [.655, .045 * s], b = [1.20, .004 * s]; put(`M${a.map(r2).join(' ')}L${b.map(r2).join(' ')}L1.20 0L.70 ${.024 * s}Z`, 'jaw'); }
  put('M1.305 0L1.0 -.020L.72 -.046L.63 -.040L.60 -.018L.32 -.010L-.02 0L.32 .010L.60 .018L.63 .040L.72 .046L1.0 .020ZM.74 -.030l.07 .004l-.005 .016l-.06 -.004ZM.74 .030l.07 -.004l-.005 -.016l-.06 .004Z', 'head');
  return { box: [-.82, -2.46, 2.2, 4.92], out, body: OUTLINES.pteranodon.path, turn: true };
}
const MADE = {};
const all = (life) => MADE[life] || (MADE[life] = life === 'tylo' ? tylosaurus() : pteranodon());

/**
 * life: tylo | ptera. keep: what survives: for tylo, stretches of [from, to] along
 * the body, with `f` for flippers; for ptera, bone names. unsure: draw every bone
 * faintly, because our source does not list them.
 */
export function skeletonSVG(life, { keep = [], unsure = false, title = '' } = {}) {
  const S = all(life), [x, y, w, h] = S.box, has = (q) => keep.some((k) => (typeof k === 'string' ? q.n === k || q.k === k || q.n?.replace(/[RL]$/, '') === k : Array.isArray(k) && q.k !== 'f' && q.at >= k[0] && q.at <= k[1]));
  const box = S.turn ? `${y} ${-(x + w)} ${h} ${w}` : S.box.join(' '); let i = 0, g = ''; const bones = S.out.map((q) => ({ q, on: has(q) })).sort((a, b) => a.on - b.on);
  for (const { q, on } of bones) g += `<path class="bone ${on ? 'full' : unsure ? 'part' : 'none'}" ${on ? `style="--i:${i++}" ` : ''}fill-rule="evenodd" d="${q.d}"/>`;
  return `<svg class="skeleton ${life}" viewBox="${box}" role="img" aria-label="${title}"><g${S.turn ? ' transform="rotate(-90)"' : ''} vector-effect="non-scaling-stroke"><path class="body" d="${S.body}"/>${g}</g></svg>`;
}
