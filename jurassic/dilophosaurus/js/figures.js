// The page's drawings, as SVG strings, so tools/bake.mjs can print them into the
// HTML and js/page.js can redraw them when a slider moves. No DOM in here.

import { BONES, BODY, CREST, JOINTS, shaft } from './skeleton.js';
import { OUTLINES } from './outlines.js';

const f = (x) => (+x).toFixed(1), svg = (v, body, label, cls = '') => `<svg class="fig ${cls}" viewBox="${v.map(f).join(' ')}" data-w="${v[2]}" role="img" aria-label="${label}">${body}</svg>`;
const text = (x, y, t, a = 'start', c = '') => `<text x="${f(x)}" y="${f(y)}" dy="1.15em" text-anchor="${a}"${c ? ` class="${c}"` : ''}>${t}</text>`;
const smoothPath = (p) => { let d = `M${f(p[0][0])} ${f(p[0][1])}`; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; d += `C${f(b[0] + (c[0] - a[0]) / 6)} ${f(b[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (e[0] - b[0]) / 6)} ${f(c[1] - (e[1] - b[1]) / 6)} ${f(c[0])} ${f(c[1])}`; } return d; };

// ------------------------------------------------------------------ keratin
/** The skull with k% of the soft-tissue crest we allow the reader to add. */
export function crestSVG(k = 35) {
  const a = CREST[0], b = CREST[CREST.length - 3], q = k / 100, up = CREST.slice(0, -2).map(([x, y]) => { const t = (x - a[0]) / (b[0] - a[0]), base = a[1] + (b[1] - a[1]) * t, h = base - y; return [x + (t - 0.45) * 9 * q, base - h * (1 + 1.15 * q) - 1.2 * q * Math.sin(Math.PI * Math.max(0, Math.min(1, t)))]; });
  const edge = q < 0.02 ? '' : `<path class="ker" d="${smoothPath([[a[0] - 3 * q, a[1] + 1], ...up.filter((_, i) => i !== 4), [b[0] + 4 * q, b[1] + 1.5]])}Z"/>`;
  const x = a[0] - 24; return svg([x, a[1] - 34, 72, 60], edge + `<g class="bones">${BONES.filter((n) => ['braincase', 'quadrate', 'temporal', 'jugal', 'maxilla', 'premaxilla', 'lacrimal', 'nasal', 'crest', 'dentary', 'postdentary', 'neck'].includes(n.id)).map((n) => `<path class="bone${n.id === 'crest' ? ' hot' : ''}" d="${n.d}"/>`).join('')}</g>`, `The skull, with a crest ${k} percent of the way to the tallest we draw`, 'skull');
}
export const crestWords = (k) => (k < 3 ? 'Bare bone' : k < 25 ? 'A thin sheath' : k < 50 ? 'What we gave the model in the game' : k < 80 ? 'A guineafowl’s share' : 'Why not?');

// -------------------------------------------------------------------- reach
const S0 = JOINTS.armR[0], len = (k) => Math.hypot(JOINTS[k][1][0] - JOINTS[k][0][0], JOINTS[k][1][1] - JOINTS[k][0][1]), L1 = len('armR'), L2 = len('foreR'), L3 = len('handR') + len('fingR');
/** Shoulder 0 (nearly straight down) … 85 (trailing back); elbow 0 (as straight as it goes) … 48. */
export function armPose(sho, elb) {
  const r = Math.PI / 180, th = (3 + sho) * r, ps = th - (40 + elb) * r, at = (p, a, l) => [p[0] - Math.sin(a) * l, p[1] + Math.cos(a) * l]; const e = at(S0, th, L1), w = at(e, ps, L2), t = at(w, ps, L3); return { s: S0, e, w, t };
}
export function reachSVG(sho = 28, elb = 30) {
  const z = []; for (let i = 0; i <= 12; i++) z.push(armPose(0, i * 4).t); for (let i = 0; i <= 17; i++) z.push(armPose(i * 5, 48).t); for (let i = 0; i <= 12; i++) z.push(armPose(85, 48 - i * 4).t); for (let i = 0; i <= 17; i++) z.push(armPose(85 - i * 5, 0).t);
  const { s, e, w, t } = armPose(sho, elb), d = [t[0] - w[0], t[1] - w[1]], l = Math.hypot(...d), u = [d[0] / l, d[1] / l], n = [-u[1], u[0]]; let hand = '';
  for (const [o, q, th] of [[-2.2, .80, 1.1], [0, 1, 1], [2.1, .86, .85]]) { const a = [w[0] + n[0] * o * .6 + u[0] * 2, w[1] + n[1] * o * .6 + u[1] * 2], b = [w[0] + n[0] * o * 1.2 + u[0] * l * .42, w[1] + n[1] * o * 1.2 + u[1] * l * .42], c = [w[0] + n[0] * o * 1.7 + u[0] * l * .86 * q, w[1] + n[1] * o * 1.7 + u[1] * l * .86 * q]; hand += shaft(a, b, 1.4 * th, .9 * th, 1.2 * th) + shaft(b, c, 1.2 * th, .7 * th, 1 * th) + `M${f(c[0] - n[0])} ${f(c[1] - n[1])}L${f(c[0] + u[0] * 5 + n[0] * 1.6)} ${f(c[1] + u[1] * 5 + n[1] * 1.6)}L${f(c[0] + n[0])} ${f(c[1] + n[1])}Z`; }
  const scap = BONES.find((b) => b.id === 'scapulaR').d;
  return svg([-10, -240, 270, 206], `<path class="body" d="${BODY}"/><g class="bones dim">${BONES.filter((b) => !b.far && !/^(scapula|humerus|ulna|radius|hand)/.test(b.id)).map((b) => `<path class="bone" d="${b.d}"/>`).join('')}</g><path class="zone" d="M${z.map((p) => f(p[0]) + ' ' + f(p[1])).join('L')}Z"/><g class="bones"><path class="bone" d="${scap}"/><path class="bone hot" d="${shaft(s, e, 3.6, 1.7, 3)}"/><path class="bone hot" d="${shaft(e, w, 3, 1.7, 2.3)}"/><path class="bone hot" d="${hand}"/></g>`, `Arm with the shoulder ${sho} degrees back from straight down and the elbow ${elb} degrees into its bend`, 'reach');
}

// --------------------------------------------------------------------- size
const PERSON = 'M0-172c7 0 11 5 11 12s-3 12-5 14c9 3 15 7 17 17l6 41c1 5-6 7-8 2l-7-33-2 31 4 88h-11l-5-80-5 80h-11l4-88-2-31-7 33c-2 5-9 3-8-2l6-41c2-10 8-14 17-17-2-2-5-7-5-14s4-12 11-12z';
const put = (k, x, y, s = 1, c = '') => `<path class="beast ${c}" transform="translate(${f(x)} ${f(y)}) scale(${s.toFixed(3)})" d="${OUTLINES[k].path}"/>`;
export const bodyOf = (kg) => { const s = Math.cbrt(kg / 372); return { s, length: 6.03 * s, hip: 1.13 * s }; };
export function sizeSVG(kg = 372) {
  const { s } = bodyOf(kg), g = (y) => `<path class="ground" d="M0 ${y}H760"/>`;
  return svg([0, 0, 760, 652], g(262) + put('dilophosaurus', 412, 260, s, 'me') + `<path class="beast man" transform="translate(716 260)" d="${PERSON}"/>` + text(4, 266, 'Dilophosaurus') + text(756, 266, '1.7 m', 'end')
    + g(470) + put('sarahsaurus', 238, 468) + put('syntarsus', 600, 468) + text(4, 474, 'Sarahsaurus') + text(756, 474, '“Syntarsus”', 'end')
    + g(604) + put('calsoyasuchus', 158, 602) + put('kayentatherium', 392, 602) + put('scutellosaurus', 588, 602) + put('kayentachelys', 714, 602) + text(4, 608, 'Calsoyasuchus') + text(756, 608, 'and three small ones', 'end'), `Dilophosaurus at ${kg} kilograms beside a person and six neighbours, to scale`, 'sizes');
}

// ------------------------------------------------------------------- tracks
export const speedOf = (foot, stride) => 0.25 * Math.sqrt(9.81) * Math.pow(stride / 100, 1.67) * Math.pow(4 * foot / 100, -1.17);
const FOOT = 'M-48-2C-50-10-38-13-26-9C-14-7-8-9-2-14C10-24 24-34 40-37C46-38 50-36 46-32C36-26 22-18 12-7C24-9 40-8 54-3C60 0 60 2 54 4C40 9 24 9 12 7C22 17 36 26 46 33C50 37 46 39 40 37C24 33 10 24-2 14C-8 9-14 8-26 9C-38 12-50 9-48-2Z';
export function tracksSVG(foot = 33, stride = 260) {
  const s = 4 * foot / 113, W = 1000, half = stride / 2, x0 = W - 330 * s, out = []; for (let i = -12; i <= 12; i++) { const x = x0 + i * half + 14; if (x < 20 || x > W - 20) continue; out.push(`<path class="foot" transform="translate(${f(x)} ${f(386 + (i % 2 ? -1 : 1) * foot * .42)}) scale(${(foot / 104).toFixed(3)})" d="${FOOT}"/>`); }
  const y = 486; return svg([0, 0, W, 540], `<path class="mudband" d="M0 330H${W}V444H0Z"/><path class="ground" d="M0 330H${W}"/>` + put('dilophosaurus', x0, 328, s * 1.13 / 1.2, 'me') + out.join('') + `<path class="rule" d="M${f(x0 - stride + 14)} ${y - 12}v14m0-7H${f(x0 + 14)}m0-7v14"/>` + text(x0 - stride / 2 + 14, y + 4, `stride ${(stride / 100).toFixed(1)} m`, 'middle'), `A trackway with ${foot} centimetre footprints and a ${stride} centimetre stride, and the animal that would have made it`, 'tracks');
}
export function speedWords(foot, stride) {
  const v = speedOf(foot, stride), h = 4 * foot / 100, r = stride / 100 / h, gait = r < 2 ? 'a walk' : r < 2.9 ? 'a trot, by the usual rule' : 'a run';
  return `<b>${v.toFixed(1)} m/s</b> (${Math.round(v * 3.6)} km/h, ${Math.round(v * 2.237)} mph), ${gait}. Hips about ${h.toFixed(2)} m up.${foot >= 28 && foot <= 40 ? ' This is the size usually blamed on <i>Dilophosaurus</i>.' : ''}${v > 29 ? ' That is cheetah speed. Check your tape measure.' : ''}`;
}

// --------------------------------------------------------------------- tree
const C = '<i>Coelophysis</i>', Sy = '“Syntarsus”', D = 'Dilophosaurus', Cr = 'Cryolophosaurus', Ce = 'Ceratosaurus', Al = 'Allosaurus', Bi = 'birds', Zu = 'Zupaysaurus', Dr = 'Dracovenator'; void C;
export const TREES = [
  { y: '1954', t: ['Coelophysis', [['Megalosaurus', D], [Al, Bi]]], g: { 1: 'Megalosauridae' }, src: ['welles1954'], s: 'A species of <i>Megalosaurus</i>, the genus where large, poorly understood meat-eaters were put. Nobody drew trees like this in 1954; this is roughly what the name implied.' },
  { y: '1988', t: [[['Coelophysis', Sy], D], [Ce, [Al, Bi]]], src: ['paul1988'], s: 'Greg Paul sees an overgrown <i>Coelophysis</i>, mostly because of the notch in the snout, and puts it in the same family.' },
  { y: '1990', t: [[[['Coelophysis', Sy], D], Ce], [Al, Bi]], src: ['rowegauthier1990', 'holtz1994', 'tykoski2005'], s: 'The first computer trees. <i>Dilophosaurus</i>, the small slim forms and <i>Ceratosaurus</i> all belong to one great side branch, Ceratosauria. Textbooks say this for the next fifteen years.' },
  { y: '2005', t: [['Coelophysis', Sy], [[D, [Dr, Cr]], [Ce, [Al, Bi]]]], src: ['rauhut2003', 'yates2005', 'smith2007', 'madsenwelles2000'], s: 'The side branch falls apart. For a while the crested ones form a family of their own, Dilophosauridae, closer to later theropods than to <i>Coelophysis</i>.' },
  { y: '2020', t: [['Coelophysis', Sy], [[Zu, Cr], [D, [Ce, [Al, Bi]]]]], src: ['marshrowe2020', 'carrano2012'], s: 'Marsh and Rowe: the nearest branch outside Averostra, the group that holds <i>Ceratosaurus</i>, <i>Allosaurus</i> and birds. No crested family. The order of <i>Zupaysaurus</i> and <i>Cryolophosaurus</i> is simplified here.' },
];
export function treeSVG(i) {
  const { t } = TREES[i], leaves = [], W = 640, rowH = 34, depth = (n) => (Array.isArray(n) ? 1 + Math.max(...n.map(depth)) : 0), X1 = 356; const total = depth(t), out = [], hot = [];
  const walk = (n, d) => { if (!Array.isArray(n)) { const y = 22 + leaves.length * rowH; leaves.push(n); return { y, x: X1, me: n === D, n }; } const k = n.map((c) => walk(c, d + 1)), x = 16 + (X1 - 60) * d / total, y = (k[0].y + k[k.length - 1].y) / 2, me = k.some((c) => c.me); for (const c of k) (c.me ? hot : out).push(`<path class="branch${c.me ? ' me' : ''}" d="M${f(x)} ${f(y)}V${f(c.y)}H${f(c.x)}"/>`); return { y, x, me }; };
  const r = walk(t, 0); hot.unshift(`<path class="branch me" d="M0 ${f(r.y)}H${f(r.x)}"/>`);
  return svg([0, 0, W, leaves.length * rowH + 8], out.join('') + hot.join('') + leaves.map((n, k) => `<text x="${X1 + 10}" y="${27 + k * rowH}" class="taxon${n === D ? ' me' : ''}${n === Bi || n === Sy ? ' up' : ''}">${n}</text>`).join(''), `Family tree as understood in ${TREES[i].y}: ${JSON.stringify(t).replace(/[[\]"]/g, ' ')}`, 'treeing');
}
export const portrait = (k, w) => { const n = OUTLINES[k].path.match(/-?[\d.]+/g).map(Number); let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < n.length; i += 2) { a = Math.min(a, n[i]); c = Math.max(c, n[i]); b = Math.min(b, n[i + 1]); d = Math.max(d, n[i + 1]); } void w; return `<svg viewBox="${f(a)} ${f(b)} ${f(c - a)} ${f(d - b)}" aria-hidden="true"><path d="${OUTLINES[k].path}"/></svg>`; };
