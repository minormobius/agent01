// The skeleton, drawn. Bones hang on the joints of the walking Dilophosaurus in
// js/outlines.js, so they always fit inside its silhouette. The skull is traced
// from Marsh & Rowe (2020) fig. 36; the limb proportions are the published ones;
// everything between is schematic, and meant to be read as a diagram.
// Pure strings: works in node, in the page and in the game's ending screen.

import { OUTLINES } from './outlines.js';

const D = OUTLINES.dilophosaurus, J = D.joints;
const f = (x) => x.toFixed(1), P = (pts) => 'M' + pts.map((p) => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
const Y = (q) => [q[0], -q[1]];
const A = (n) => [J[n][0], -J[n][1]], B = (n) => [J[n][2], -J[n][3]];
const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const offset = (a, b, t, d) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, m = mix(a, b, t); return [m[0] - (b[1] - a[1]) / L * d, m[1] + (b[0] - a[0]) / L * d]; };
const off = offset;
/** A long bone: flared at both ends, waisted in the middle. */
export function shaft(a, b, w0, wm, w1) {
  const q = (t, d) => off(a, b, t, d).map(f).join(' ');
  return `M${q(0, w0)}C${q(.14, w0 * 1.02)} ${q(.22, wm)} ${q(.5, wm)}S${q(.86, w1)} ${q(1, w1 * .92)}C${q(1.035, w1 * .5)} ${q(1.035, -w1 * .5)} ${q(1, -w1 * .92)}C${q(.86, -w1)} ${q(.78, -wm)} ${q(.5, -wm)}S${q(.14, -w0 * 1.02)} ${q(0, -w0)}C${q(-.035, -w0 * .5)} ${q(-.035, w0 * .5)} ${q(0, w0)}Z`;
}

// ---- skull, in the pixels of the figure, carried by the head bone
const SC = 0.034, tilt = -D.headTilt, H = A('head'), HO = [60, 520];
const hp = ([x, y], jaw = 0) => { let u = (x - HO[0]) * SC, v = (y - HO[1]) * SC; if (jaw) { const hx = (140 - HO[0]) * SC, hy = (872 - HO[1]) * SC, c = Math.cos(jaw), s = Math.sin(jaw), a = u - hx, b = v - hy; u = hx + a * c - b * s; v = hy + a * s + b * c; } const c = Math.cos(tilt), s = Math.sin(tilt); return [H[0] + u * c - v * s, H[1] + u * s + v * c]; };
const sk = (pts, jaw) => P(pts.map((p) => hp(p, jaw)));
const GAPE = 0.05;
const SKULL = {
  crest: [[405, 338], [410, 215], [440, 165], [488, 160], [480, 70], [560, 50], [750, 20], [900, 5], [1010, 30], [1040, 110], [1120, 190], [1155, 290], [1080, 340], [1060, 388], [900, 372], [700, 352], [540, 345]],
  nasal: [[1060, 388], [1180, 374], [1240, 400], [1335, 400], [1392, 512], [1290, 522], [1180, 482], [1060, 442], [900, 402], [700, 377], [540, 372], [405, 340], [540, 347], [700, 354], [900, 374]],
  lacrimal: [[540, 374], [612, 398], [606, 440], [630, 500], [612, 600], [602, 700], [584, 700], [580, 600], [574, 500], [545, 432], [500, 402], [330, 332], [275, 245], [330, 270], [402, 342]],
  premaxilla: [[1392, 515], [1500, 540], [1585, 590], [1642, 690], [1642, 762], [1590, 772], [1540, 737], [1440, 707], [1386, 655], [1400, 650], [1490, 662], [1506, 625], [1470, 580], [1388, 536]],
  maxilla: [[1060, 446], [1180, 490], [1290, 560], [1400, 667], [1416, 690], [1330, 750], [1230, 800], [1100, 818], [900, 818], [700, 832], [560, 852], [598, 715], [760, 682], [1050, 642], [1090, 620], [1080, 552], [1000, 492], [900, 442], [760, 406], [900, 408]],
  jugal: [[596, 712], [556, 850], [450, 877], [300, 882], [200, 892], [184, 852], [330, 820], [382, 760], [402, 652], [450, 642], [490, 702], [576, 706]],
  temporal: [[500, 406], [470, 442], [442, 560], [402, 646], [372, 640], [382, 540], [330, 470], [206, 452], [152, 472], [140, 442], [250, 392], [330, 372]],
  quadrate: [[150, 474], [202, 482], [216, 600], [202, 720], [232, 850], [182, 892], [130, 862], [140, 720], [112, 560]],
  braincase: [[15, 410], [120, 410], [142, 350], [204, 330], [328, 370], [250, 392], [146, 440], [112, 556], [60, 540], [40, 470]],
  dentary: [[760, 878], [1000, 862], [1250, 842], [1420, 812], [1545, 806], [1602, 838], [1572, 892], [1470, 922], [1250, 936], [980, 958], [820, 975], [720, 930]],
  postdentary: [[60, 852], [170, 866], [420, 850], [560, 838], [660, 872], [756, 880], [716, 932], [816, 976], [640, 1005], [330, 1024], [150, 998], [60, 930]],
};
const bones = [];
const add = (id, name, group, d, far = false) => bones.push({ id, name, group, d, far });

function tooth(x, y, l, jaw, up) { return sk([[x + 9, y], [x - 9, y], [x - 15, y + (up ? -l : l)]], jaw); }

// ---- axial column: a smooth path of vertebrae
const path = (names, last) => { const pts = names.map(A); pts.push(last); return pts; };
function vertebrae(pts, n, size, spine, below = 0) { // pts run head to tail, so the outward normal is flipped to point up
  const off = (a, b, t, d) => offset(a, b, t, -d);
  const seg = [0]; for (let i = 1; i < pts.length; i++) seg.push(seg[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const L = seg[seg.length - 1];
  const at = (s) => { let i = 1; while (i < pts.length - 1 && seg[i] < s) i++; return mix(pts[i - 1], pts[i], (s - seg[i - 1]) / (seg[i] - seg[i - 1])); };
  let d = '', che = '', prev = 0; const w = []; let tot = 0; for (let i = 0; i < n; i++) { const q = size(i / (n - 1)); w.push(q); tot += q; }
  const out = []; for (let i = 0; i < n; i++) { const len = w[i] / tot * L, a = at(prev + len * 0.06), b = at(prev + len * 0.94), h = w[i] * 0.42; prev += len; out.push([a, b]);
    const s = spine(i / (n - 1), i), lean = 0.5;
    d += P([off(a, b, 0, h), off(a, b, .5, h * .74), off(a, b, 1, h), off(a, b, 1.0, -h * .7), off(a, b, .92, -h * 1.25), off(a, b, .78 + (lean - .5), -h - s), off(a, b, .22, -h - s * .96), off(a, b, .12, -h * 1.25), off(a, b, 0, -h * .7)]);
    if (below && i > 1 && i < n * 0.72) che += P([off(a, b, .0, h * 1.12), off(a, b, .35, h * 1.12), off(a, b, -.45, h + below * (1 - i / n))]);
  } return { d, che, out };
}
const S0 = A('pelvis'), up = (p, y) => [p[0], p[1] - y];
const neckPts = [[A('head')[0] + 1, A('head')[1] - .5], A('neck4'), A('neck3'), A('neck2'), up(A('neck1'), 3)];
const neck = vertebrae(neckPts, 10, (t) => 8.6 + 3.2 * Math.sin(t * 2.6), (t) => 2.6 + 4.2 * t);
const trunkPts = [up(A('neck1'), 3), up(A('chest'), 6.5), up(A('spine'), 7), [S0[0] + 13, S0[1] - 7]];
const trunk = vertebrae(trunkPts, 14, (t) => 8.4 + 1.4 * t, (t) => 7.2 + 2.6 * Math.sin(t * 3));
const sacPts = [[S0[0] + 13, S0[1] - 7], [S0[0] - 15, S0[1] - 5.5]], sac = vertebrae(sacPts, 4, () => 8, () => 9);
const tailPts = [[S0[0] - 15, S0[1] - 5.5], ...['tail2', 'tail3', 'tail4', 'tail5', 'tail6', 'tail7'].map((n, i) => up(A(n), 3.6 * (1 - i / 6))), B('tail7')];
const tail = vertebrae(tailPts, 44, (t) => 9.4 * (1 - t * 0.62), (t) => 8.6 * Math.pow(1 - t, 1.7) + .4, 13);
const ribs = trunk.out.slice(1, 13).map(([a, b], i) => { const t = i / 11, m = mix(a, b, .4), L = (i < 2 ? 20 + i * 7 : 33) * (1 - .55 * Math.max(0, t - .45) / .55), dx = -9 - 9 * t; const w = 1.0; return `M${f(m[0] - w)} ${f(m[1])}Q${f(m[0] + 5)} ${f(m[1] + L * .5)} ${f(m[0] + dx)} ${f(m[1] + L)}L${f(m[0] + dx + 1.6)} ${f(m[1] + L + .6)}Q${f(m[0] + 8)} ${f(m[1] + L * .5)} ${f(m[0] + w + .6)} ${f(m[1])}Z`; }).join('');
const g0 = [A('armR')[0] - 9, A('armR')[1] + 12], g1 = [S0[0] + 22, S0[1] + 33];
const gast = Array.from({ length: 13 }, (_, i) => { const t = i / 12, p = [g0[0] + (g1[0] - g0[0]) * t, g0[1] + (g1[1] - g0[1]) * t + 4.5 * Math.sin(t * 3.1)]; return P([[p[0], p[1]], [p[0] - 7.5, p[1] - 4.2], [p[0] - 7.9, p[1] - 3.4], [p[0] - .3, p[1] + 1.1]]); }).join('');

// ---- limbs, far side first
function limbs(side, far) {
  const nm = side === 'R' ? 'Right' : 'Left', k = 1, h = A('thigh' + side), kn = A('shin' + side), an = A('meta' + side), to = A('toes' + side), tip = B('toes' + side);
  add('femur' + side, nm + ' thigh bone (femur)', 'leg', shaft(h, kn, 4.6, 2.7, 5.0), far);
  add('fibula' + side, nm + ' fibula', 'leg', shaft(off(kn, an, .04, -3.4), off(kn, an, .96, -2.4), 2.2, 1.0, 1.5), far);
  add('tibia' + side, nm + ' shin bone (tibia)', 'leg', shaft(kn, an, 5.0, 2.3, 3.6), far);
  add('meta' + side, nm + ' ankle and metatarsus', 'leg', shaft(an, to, 3.6, 2.5, 3.2) + shaft(off(an, to, -.06, -1), off(an, to, .02, 2.6), 2.6, 2.4, 2.6), far);
  let toe = ''; const L = Math.hypot(tip[0] - to[0], tip[1] - to[1]); const dir = [(tip[0] - to[0]) / L, (tip[1] - to[1]) / L], pt = (u, v) => [to[0] + dir[0] * u - dir[1] * v, to[1] + dir[1] * u + dir[0] * v];
  for (let i = 0; i < 3; i++) toe += shaft(pt(L * (i * .30 + .02), .2 + i * .5), pt(L * ((i + 1) * .30 - .01), .5 + i * .5), 2.5 - i * .5, 1.7 - i * .35, 2.2 - i * .5); toe += P([pt(L * .91, .2), pt(L * .93, 2.9), pt(L * 1.16, 3.3)]);
  toe += shaft(pt(2, 2), pt(L * .36, 3.4), 1.6, 1.1, 1.4) + shaft(pt(L * .38, 3.4), pt(L * .62, 3.8), 1.3, .9, 1.1) + P([pt(L * .63, 2.8), pt(L * .64, 4.4), pt(L * .80, 4.6)]);
  add('foot' + side, nm + ' toes', 'leg', toe, far);
}
function arms(side, far) {
  const nm = side === 'R' ? 'Right' : 'Left', s = A('arm' + side), e = A('fore' + side), w = A('hand' + side), k = A('fing' + side), t = B('fing' + side);
  const top = [s[0] - 27, s[1] - 27];
  add('scapula' + side, nm + ' shoulder blade and coracoid', 'arm', P([[s[0] - 1, s[1] + 2.5], [s[0] - 5, s[1] - 1], [s[0] - 13, s[1] - 11], [top[0] - 1.5, top[1] + 2], [top[0] + 1.5, top[1] - 3.5], [s[0] - 9, s[1] - 13.5], [s[0] - 1, s[1] - 7.5], [s[0] + 5.5, s[1] - 5.5], [s[0] + 8.5, s[1] + 1], [s[0] + 6, s[1] + 7], [s[0] + .5, s[1] + 7.5]]), far);
  add('humerus' + side, nm + ' upper arm (humerus)', 'arm', shaft(s, e, 3.6, 1.7, 3.0), far);
  add('ulna' + side, nm + ' ulna', 'arm', shaft(off(e, w, -.10, 1.3), off(e, w, .97, 1.2), 1.9, 1.0, 1.4), far);
  add('radius' + side, nm + ' radius', 'arm', shaft(off(e, w, .03, -1.4), off(e, w, .97, -1.2), 1.4, .8, 1.3), far);
  let h = ''; const dx = [k[0] - w[0], k[1] - w[1]], L = Math.hypot(...dx), n = [-dx[1] / L, dx[0] / L]; const pl = (p, u, v) => [p[0] + dx[0] / L * u + n[0] * v, p[1] + dx[1] / L * u + n[1] * v];
  h += shaft(pl(w, .5, -2.1), pl(w, 1.8, 2.0), 1.1, 1.1, 1.1); const T = [t[0] - k[0], t[1] - k[1]], tl = Math.hypot(...T), u = [T[0] / tl, T[1] / tl], m = [-u[1], u[0]];
  [[-2.3, .62, 1.25], [0, 1, 1], [2.2, .82, .85]].forEach(([v, len, th]) => { const a = pl(w, 2.4, v * .8), b = pl(w, L * (len > .7 ? 1.02 : .62), v * 1.1); h += shaft(a, b, 1.25 * th, .8 * th, 1.1 * th); const c = [b[0] + u[0] * tl * .5 * len, b[1] + u[1] * tl * .5 * len], d = [c[0] + u[0] * tl * .34 * len, c[1] + u[1] * tl * .34 * len]; h += shaft([b[0] + u[0] * .6, b[1] + u[1] * .6], c, 1.05 * th, .7 * th, .95 * th) + shaft([c[0] + u[0] * .5, c[1] + u[1] * .5], d, .95 * th, .65 * th, .8 * th) + P([[d[0] + m[0] * .9 * th + u[0] * .5, d[1] + m[1] * .9 * th + u[1] * .5], [d[0] - m[0] * .9 * th + u[0] * .5, d[1] - m[1] * .9 * th + u[1] * .5], [d[0] + u[0] * 5.2 * th - 1.6, d[1] + u[1] * 5.2 * th + .8]]); });
  add('hand' + side, nm + ' hand', 'arm', h, far);
}
limbs('L', true); arms('L', true);
add('tail', 'Tail vertebrae', 'spine', tail.d); add('chevrons', 'Chevrons, under the tail', 'spine', tail.che);
add('sacrum', 'Hip vertebrae (sacrum)', 'spine', sac.d); add('trunk', 'Back vertebrae', 'spine', trunk.d); add('neck', 'Neck vertebrae', 'spine', neck.d);
add('ribs', 'Ribs', 'spine', ribs); add('gastralia', 'Belly ribs (gastralia)', 'spine', gast);
{ // pelvis
  const h = A('thighR'), x = h[0], y = h[1];
  add('pubis', 'Pubis', 'hip', P([[x + 3, y + 2], [x + 8, y + 1], [x + 12, y + 12], [x + 20, y + 27], [x + 26, y + 35], [x + 25, y + 39.5], [x + 19, y + 38], [x + 14, y + 29], [x + 6, y + 14]]));
  add('ischium', 'Ischium', 'hip', P([[x - 3, y + 2], [x - 8, y], [x - 13, y + 10], [x - 22, y + 24], [x - 27, y + 30], [x - 24, y + 33], [x - 18, y + 28], [x - 8, y + 15]]));
  add('ilium', 'Ilium', 'hip', P([[x + 21, y - 10], [x + 23, y - 17], [x + 13, y - 22], [x - 6, y - 22.5], [x - 22, y - 18], [x - 27, y - 11], [x - 24, y - 7], [x - 13, y - 6.5], [x - 9, y + 1], [x - 4, y + 2.5], [x - 3, y - 2], [x + 2, y - 3.5], [x + 5, y - 1], [x + 8, y + 2.5], [x + 11, y - 1], [x + 12, y - 7]]));
}
limbs('R', false); arms('R', false);
const jaws = { dentary: GAPE, postdentary: GAPE };
const NAMES = { braincase: 'Braincase and skull roof', quadrate: 'Quadrate', temporal: 'Postorbital and squamosal', jugal: 'Cheek: jugal and quadratojugal', maxilla: 'Maxilla', premaxilla: 'Premaxilla', lacrimal: 'Lacrimal', nasal: 'Nasal', crest: 'Crest (nasal and lacrimal)', dentary: 'Dentary', postdentary: 'Rear of the lower jaw' };
for (const id of ['postdentary', 'dentary', 'braincase', 'quadrate', 'temporal', 'jugal', 'maxilla', 'premaxilla', 'lacrimal', 'nasal', 'crest']) {
  let d = sk(SKULL[id], jaws[id] || 0);
  if (id === 'maxilla') for (let i = 0; i < 12; i++) d += tooth(1330 - i * 66, 752 + Math.min(1, i / 4) * 66 + (i > 6 ? (i - 6) * 5 : 0), [46, 60, 74, 78, 70, 62, 56, 50, 44, 38, 32, 26][i], 0, false);
  if (id === 'premaxilla') [[1612, 764, 56], [1576, 762, 62], [1538, 736, 56], [1500, 726, 44]].forEach(([x, y, l]) => { d += tooth(x, y, l, 0, false); });
  if (id === 'dentary') for (let i = 0; i < 17; i++) { const x = 1540 - i * 46; d += tooth(x, 806 + (1540 - x) / 780 * 70, i < 5 ? 40 : 30, GAPE, true); }
  add(id, NAMES[id], 'skull', d);
}
/** The crest's outline and head frame, for the keratin slider. */
export const CREST = SKULL.crest.map((q) => hp(q));
export const JOINTS = Object.fromEntries(Object.keys(J).map((k) => [k, [A(k), B(k)]]));
export const BONES = bones;
export const BONE = Object.fromEntries(bones.map((b) => [b.id, b]));
export const VIEW = [-386, -238, 642, 252];
export const BODY = D.path;

/** The skeleton as SVG markup. `has` maps bone id → 1 | 0.5; without it, every bone is plain. */
export function skeletonSVG({ has = null, title = 'Skeleton of Dilophosaurus wetherilli', interactive = false, view = VIEW, body = true } = {}) {
  const cls = (b) => 'bone' + (b.far ? ' far' : '') + (has ? (has[b.id] === 1 ? ' full' : has[b.id] ? ' part' : ' none') : '');
  return `<svg class="skeleton" viewBox="${view.join(' ')}" role="img" aria-label="${title}">${body ? `<path class="body" d="${BODY}"/>` : ''}<g class="bones">${BONES.map((b) => `<path class="${cls(b)}" data-bone="${b.id}" d="${b.d}"${interactive ? ` tabindex="0" role="button" aria-label="${b.name}"` : ''}/>`).join('')}</g></svg>`;
}
