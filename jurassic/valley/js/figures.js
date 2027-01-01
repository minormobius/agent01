// The page's drawings, as SVG strings. No DOM, so the bake can print them.
import { OUTLINES } from './outlines.js';
import { CAST10, BORN, GROWN } from './words.js';
import { table, LOW, HIGH } from '../engine/land.js';
import { clamp, smooth } from '../engine/maths.js';

const N = (v) => +v.toFixed(2);
const shape = (k, x, y, s, cls = '') => `<path${cls ? ` class="${cls}"` : ''} transform="translate(${N(x)} ${N(y)}) scale(${N(s)})" d="${OUTLINES[k].path}"/>`;
/** Somebody 1.7 m tall, feet at (x, y). */
const person = (x, y, s) => `<g class="person" transform="translate(${N(x)} ${N(y)}) scale(${N(s)})"><circle cx="0" cy="-1.58" r=".115"/><path d="M0-1.34V-.86" stroke-width=".27"/><path d="M-.07-.84L-.09-.05M.07-.84L.09-.05" stroke-width=".14"/><path d="M-.17-1.32L-.25-.80M.17-1.32L.25-.80" stroke-width=".085"/></g>`;

/** The real rift, and the part of it you can walk. */
export function placeSVG(w = 640) {
  const f = w < 480 ? 15 : 16, s = (w - 4) / 120, W = 120 * s, H = 50 * s, x = 2, y = 2, a = 12 * s, b = 5 * s, ix = x + W * .46, iy = y + H * .44, c = (t) => `${N(x + W * t)} ${N(y + H * (.46 + .13 * Math.sin(t * 11) + .05 * Math.sin(t * 29)))}`; let river = 'M' + c(0); for (let t = .02; t <= 1.001; t += .02) river += 'L' + c(t);
  return `<svg viewBox="0 0 ${w} ${N(H + 4 + f * 2.2)}" role="img" aria-label="The real valley was about 120 by 50 kilometres. The one in the game is 12 by 5."><rect class="rift" x="${x}" y="${y}" width="${N(W)}" height="${N(H)}" rx="5"/><path class="river" d="${river}"/><rect class="ours" x="${N(ix)}" y="${N(iy)}" width="${N(a)}" height="${N(b)}"/><path class="lead" d="M${N(ix + a)} ${N(iy)}L${N(ix + a + 16)} ${N(y + H * .22)}"/><text class="b" x="${N(ix + a + 20)}" y="${N(y + H * .22 + 4)}" font-size="${f}">the game, 12 × 5 km</text><text class="b" x="${x + 12}" y="${N(y + H - 12)}" font-size="${f}">the real valley, about 120 × 50 km</text><text x="${x}" y="${N(H + 4 + f * 1.5)}" font-size="${f}">north-west</text><text x="${N(x + W)}" y="${N(H + 4 + f * 1.5)}" text-anchor="end" font-size="${f}">south-east</text></svg>`;
}

/** Rain and river through the game's year, with a mark at y. */
export function yearSVG(y = .2, w = 640) {
  const f = w < 480 ? 14 : 15, H = 104, top = 6, foot = H - 6, X = (t) => t * w, Y = (v) => top + 30 + (1 - (v - LOW) / (HIGH - LOW)) * (foot - top - 36); let p = ''; for (let i = 0; i <= 120; i++) p += `${i ? 'L' : 'M'}${N(X(i / 120))} ${N(Y(table(Math.min(.9999, i / 120))))}`;
  let rain = ''; for (let i = 0; i < 24; i++) { const t = (i + .5) / 48, n = t < .11 ? 26 : t < .34 ? 26 * smooth(.38, .10, t) * (i % 2 ? .45 : .9) : 0; if (n > 1) rain += `<rect x="${N(X(t) - w / 130)}" y="${top}" width="${N(w / 65)}" height="${N(n)}" rx="1"/>`; }
  return `<svg viewBox="0 0 ${w} ${H}" aria-hidden="true"><path class="full" d="${p}L${w} ${foot}L0 ${foot}Z"/><path class="level" d="${p}"/><g class="rain">${rain}</g><text x="${N(X(.345))}" y="${top + 13}" font-size="${f}">rain</text><text x="${N(X(.66))}" y="${N(Y(table(.66)) - 9)}" font-size="${f}">height of the river</text><path class="now" d="M${N(X(clamp(y, .004, .996)))} 2V${H - 2}"/></svg>`;
}

// ---- a hundred fossils
/** Martinez et al. 2012, text and table 1. Percent of all identified fossils; the names are the page's. */
export const CENSUS = [
  { id: 'low', b: 'Older rocks', h: 'The rocks this page is about', t: 'Nine in every ten of the fossils come from here. Six in ten are one animal, the beaked Hyperodapedon. Hunters of all kinds together make up 13.5 in a hundred.', rows: [['hyperodapedon', 'Hyperodapedon', 59.5, 60, 'r'], ['exaeretodon', 'Exaeretodon', 17, 17, 'm'], ['herrerasaurus', 'Herrerasaurus', 8, 8, 'd'], ['ischigualastia', 'Ischigualastia', 3.1, 3, 'm'], ['aetosauroides', 'Aetosauroides', 2.5, 3, 'c'], ['saurosuchus', 'Saurosuchus', 2.4, 2, 'c'], ['eoraptor', 'Eoraptor', 1.4, 1, 'd'], ['proterochampsa', 'Proterochampsa', 1, 1, 'c'], ['chiniquodon', 'Ecteninion', 1, 1, 'm', 1], ['trialestes', 'Sillosuchus', .8, 1, 'c', 1], ['trialestes', 'Trialestes', .8, 1, 'c'], ['eoraptor', 'Eodromaeus', .8, 1, 'd', 1], ['chiniquodon', 'Chiniquodon', .7, 1, 'm']] },
  { id: 'mid', b: 'Younger rocks', h: 'Higher up in the rocks', t: 'Hyperodapedon is gone. So is every dinosaur. Exaeretodon has the place almost to itself.', rows: [['exaeretodon', 'Exaeretodon', 90.3, 90, 'm'], ['saurosuchus', 'Saurosuchus', 2.4, 2, 'c'], ['aetosauroides', 'Aetosauroides', 2.4, 2, 'c'], ['proterochampsa', 'Proterochampsa', 2.4, 2, 'c'], ['amphibian', 'Promastodonsaurus', 2.4, 2, 'a', 1]] },
  { id: 'top', b: 'The top', h: 'The last of these rocks', t: 'They have been searched as hard as the rest. They have given one bone of a big dicynodont, Jachaleria, and two more that may belong to some relative of the crocodiles and dinosaurs.', rows: [] },
];
export const CLANS = { r: 'beaked reptiles', m: 'our side of the family', c: 'the crocodile side and its kin', d: 'dinosaurs', a: 'amphibians' };
export function censusSVG(i = 0, w = 640) {
  const S = CENSUS[i], cols = 10, rows = 100 / cols, cw = w / cols, ch = cw * (w < 520 ? .74 : .62), all = S.rows.flatMap(([k, n, , c, g]) => Array.from({ length: c }, () => [k, g, n])); let o = '';
  for (let j = 0; j < 100; j++) { const x = (j % cols) * cw, y = Math.floor(j / cols) * ch, q = all[j]; if (!q) { o += `<circle class="no" cx="${N(x + cw / 2)}" cy="${N(y + ch * .62)}" r="2.2"/>`; continue; } const [bx, by, bw, bh] = OUTLINES[q[0]].box, s = Math.min(cw * .86 / bw, ch * .76 / bh); o += `<g class="${q[1]}"><title>${q[2]}</title><use href="#o-${q[0]}" transform="translate(${N(x + cw / 2 - (bx + bw / 2) * s)} ${N(y + ch * .88 - (by + bh) * s)}) scale(${N(s)})"/></g>`; }
  return `<svg viewBox="0 0 ${w} ${N(rows * ch + 4)}" role="img" aria-label="${S.rows.map((r) => `${r[1]} ${r[2]}%`).join(', ') || 'Almost nothing'}"><defs>${[...new Set(S.rows.map((r) => r[0]))].map((k) => `<path id="o-${k}" d="${OUTLINES[k].path}"/>`).join('')}</defs>${o}</svg>`;
}
/** The same numbers in words: the key and the table at once. */
export const censusKey = (i) => { const S = CENSUS[i], of = (g) => S.rows.filter((r) => r[4] === g); return `<h4>${S.h}</h4><p>${S.t}</p>` + (S.rows.length ? `<ul>${Object.keys(CLANS).filter((g) => of(g).length).map((g) => `<li><i class="${g}"></i><b>${CLANS[g][0].toUpperCase() + CLANS[g].slice(1)}</b> ${of(g).map((r) => `${r[1]}&nbsp;${r[2]}${r[5] ? '*' : ''}`).join(', ')}</li>`).join('')}</ul>` : ''); };

/** Everybody at one scale, as buttons: m is how wide a metre is, in CSS. */
export const castButtons = (on) => `<span class="you"><svg viewBox="-.33 -1.7 .66 1.7" style="--l:.66" aria-hidden="true">${person(0, 0, 1)}</svg><span>You, 1.7 m</span></span>` + CAST10.map((k) => { const [x, y, w, h] = OUTLINES[k].box; return `<button type="button" data-k="${k}" aria-pressed="${k === on}"><svg viewBox="${x} ${y} ${w} ${h}" style="--l:${N(w)}" aria-hidden="true"><path d="${OUTLINES[k].path}"/></svg><span>${k[0].toUpperCase() + k.slice(1)}</span></button>`; }).join('');

/** The day it was born, and now. */
export function birthSVG(kg = BORN, w = 640) {
  const L = 1.06, m = Math.min(300, (w - 40) / (L * 2.05)), y = .40 * m + 10, H = y + 34, f = 15, at = (k, x) => { const s = Math.cbrt(k / GROWN) * m; return shape('chiniquodon', x + .42 * s, y, s); };
  return `<svg viewBox="0 0 ${w} ${N(H)}" role="img" aria-label="A young Chiniquodon at ${kg.toFixed(1)} kilograms beside the same animal grown, to scale"><path class="floor" d="M0 ${N(y)}H${w}"/><g class="kid">${at(kg, 6)}</g><g class="old">${at(GROWN, w - L * m - 12)}</g><text x="6" y="${N(y + 22)}" font-size="${f}">${kg.toFixed(1)} kg</text><text x="${w - 6}" y="${N(y + 22)}" text-anchor="end" font-size="${f}">12 kg, as it died</text></svg>`;
}
