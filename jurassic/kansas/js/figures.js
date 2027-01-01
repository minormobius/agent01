// The page's drawings, as SVG strings, so the bake can print them and the browser
// can redraw them. No DOM in here.
import { OUTLINES } from './outlines.js';
import { MEALS } from './fossils.js';
import { esc } from './words.js';

const N = (x) => +x.toFixed(2);
/** An outline at (x, y) with its box centred there and `w` units long. flip: face left. */
const turned = (k) => k === 'pteranodon', dims = (k) => { const b = OUTLINES[k].box; return turned(k) ? [b[3], b[2]] : [b[2], b[3]]; };
const shape = (k, x, y, w, { flip = false, cls = '', len = null } = {}) => { const [bx, by, bw, bh] = OUTLINES[k].box, s = w / (len || dims(k)[0]); return `<path class="${cls}" d="${OUTLINES[k].path}" transform="translate(${N(x)} ${N(y)}) ${turned(k) ? 'rotate(-90) ' : ''}scale(${(flip ? -s : s).toFixed(3)} ${s.toFixed(3)}) translate(${N(-bx - bw / 2)} ${N(-by - bh / 2)})" vector-effect="non-scaling-stroke"/>`; };
const SCALED = (k, x, y, s, flip, cls = '') => { const [bx, by, bw, bh] = OUTLINES[k].box; return `<path class="${cls}" d="${OUTLINES[k].path}" transform="translate(${N(x)} ${N(y)}) ${turned(k) ? 'rotate(-90) ' : ''}scale(${flip ? -s.toFixed(4) : s.toFixed(4)} ${s.toFixed(4)}) translate(${N(-bx - bw / 2)} ${N(-by - bh / 2)})"/>`; };

// ------------------------------------------------------------------ sizes
// A diver, 1.75 m, lying in the water: strokes with round ends.
const diver = (x, y, s) => `<g class="diver" transform="translate(${N(x)} ${N(y)}) scale(${N(s)})"><circle cx=".78" cy="-.03" r=".115"/><path d="M.60 0L.06 .03" stroke-width=".25"/><path d="M.04 .02L-.36 -.02L-.74 .07" stroke-width=".13"/><path d="M.04 .06L-.34 .10L-.70 .21" stroke-width=".12"/><path d="M.52 .05L.36 .30L.62 .40" stroke-width=".08"/><path d="M-.74 .06L-1.02 .02M-.70 .21L-.98 .25" stroke-width=".09"/><path d="M.44 -.17L.10 -.16" stroke-width=".13"/></g>`;
const ROWS = [
  [['styxosaurus', 'Styxosaurus', 11]], [['cretoxyrhina', 'Cretoxyrhina', 6], ['platecarpus', 'Platecarpus', 5.4]],
  [['xiphactinus', 'Xiphactinus', 5], ['dolichorhynchops', 'Dolichorhynchops', 3.1], ['protostega', 'Protostega', 3]],
  [['pteranodon', 'Pteranodon, big kind', 5.8, 1], ['squalicorax', 'Squalicorax', 2.6], ['hesperornis', 'Hesperornis', 1.5]],
];
/** Everything to one scale, with a Tylosaurus you can grow. w: pixels wide. */
export function sizeSVG(L, w = 720) {
  const small = w < 520, s = (w - 24) / 12.9, f = small ? 11.5 : 13, out = []; let y = 1.62 * s + 20;
  const gy = y; for (let m = 0; m <= 12; m += 2) out.push(`<line class="grid" x1="${N(12 + m * s)}" x2="${N(12 + m * s)}" y1="16" y2="@H"/><text class="tick" x="${N(12 + m * s)}" y="11" text-anchor="${m ? 'middle' : 'start'}" font-size="${f - 2}">${m}${m === 0 ? ' m' : ''}</text>`);
  out.push(SCALED('tylosaurus', 12 + L * s / 2, gy, L / OUTLINES.tylosaurus.box[2] * s, true, 'me')); if (L < 9.6) out.push(diver(w - 12 - 1.15 * s, gy, s), `<text x="${N(w - 12)}" y="${N(gy + .5 * s + f + 2)}" text-anchor="end" font-size="${f}">You, 1.75 m</text>`); y += 1.3 * s;
  for (const row of ROWS) { const tall = Math.max(...row.map(([k, , l]) => dims(k)[1] / dims(k)[0] * l)) * s, sum = row.reduce((a, r) => a + r[2], 0), gap = Math.min(1.4 * s, (w - 24 - sum * s) / Math.max(1, row.length - 1)); y += tall / 2 + 10; let x = 12; const low = [];
    row.forEach(([k, n, l], i) => { const hh = dims(k)[1] / dims(k)[0] * l * s; out.push(SCALED(k, x + l * s / 2, y, l / dims(k)[0] * s, k !== 'pteranodon' && k !== 'protostega', 'them')); const lab = `${n}, ${l} m${k === 'pteranodon' ? ' across' : ''}`, wide = lab.length * f * .52; let tx = x; if (i && tx + wide > w - 6) tx = w - 6 - wide; const hit = low.some((q) => q[1] > tx - 8 && q[0] < tx + wide); low.push([tx, tx + wide]); out.push(`<text x="${N(tx)}" y="${N(y + (row.length > 1 ? tall / 2 : hh / 2) + f + 2 + (hit ? (f + 3) * (low.length - 1) : 0))}" font-size="${f}">${lab}</text>`); x += l * s + gap; });
    y += tall / 2 + f + (small && row.length > 2 ? (f + 3) * (row.length - 1) : small && row.length > 1 ? f + 3 : 0) + 8; }
  return `<svg viewBox="0 0 ${w} ${Math.round(y + 6)}" width="${w}" role="img" aria-label="A Tylosaurus ${L.toFixed(1)} metres long beside the other animals of this sea and a diver, all to one scale">${out.join('').replace(/@H/g, Math.round(y))}</svg>`;
}

// ------------------------------------------------------- mosasaurs through time
export const TAILS = [
  { y: '1890s', h: 'A sea serpent with a frill', t: 'Early restorations ran a fringe down the back of the neck. It came from rings of gristle lying along the spine, and they were from the windpipe.', src: ['williston1897', 'lindgren2010'] },
  { y: 'Most of the 1900s', h: 'A swimming lizard', t: 'The frill went. What was left was a long lizard with a tail that tapered away to nothing, swimming like an eel.', src: ['russell1967', 'lindgren2010'] },
  { y: '2010', h: 'The bones bend', t: 'In one Kansas Platecarpus the last stretch of tail turns downward on wedge-shaped bones. That only makes sense if it held up a fluke.', src: ['lindgren2007', 'lindgren2010'] },
  { y: '2013', h: 'The outline', t: 'A mosasaur from Jordan still had the shape of its tail fin printed around the bones. Nobody has found that for Tylosaurus yet, so the fluke on ours is borrowed.', src: ['lindgren2013'] },
];
export function tailSVG(i) {
  const n = 64, top = [], low = [], X = (u) => 660 - u * 620, wig = i === 0 ? 22 : i === 1 ? 13 : 5, mid = (u) => 104 + Math.sin(u * (i === 0 ? 12 : 9) + .6) * wig * (.25 + u) + (i >= 2 ? 66 * Math.max(0, (u - .84) / .16) ** 1.5 : 0);
  const pw = (v, e) => Math.max(0, v) ** e, body = (u) => u < .17 ? 3 + 86 * u ** .9 : u < .24 ? 20.5 - (u - .17) * 20 : u < .5 ? 19 + 10 * Math.sin((u - .24) / .26 * Math.PI) : Math.max(1.5, 19 * pw(1 - (u - .5) / (i >= 2 ? .53 : .5), i >= 2 ? 1 : .72));
  for (let k = 0; k <= n; k++) { const u = k / n, b = body(u), y = mid(u), fin = i < 2 && u > .58 ? 9 * pw(Math.sin((u - .58) / .42 * Math.PI), .7) : 0; top.push([X(u), y - b - fin]); low.push([X(u), y + b * (u < .5 ? 1.12 : 1) + fin * .8]); }
  const line = (p) => p.map(([x, y]) => `${N(x)} ${N(y)}`).join('L'), d = `M${line(top)}L${line(low.reverse())}Z`; let extra = '';
  if (i === 0) { let f = ''; for (let k = 0; k <= 26; k++) { const u = .17 + k / 26 * .42, h = 13 + 5 * Math.sin(k * 1.7), x = X(u), y = mid(u) - body(u) + 2; f += `${k ? 'L' : 'M'}${N(x + 7)} ${N(y)}L${N(x - 3)} ${N(y - h)}`; } extra = `<path class="odd" d="${f}L${N(X(.59))} ${N(mid(.59) - body(.59) + 3)}Z"/>`; }
  if (i >= 2) { const a = X(.90), y = mid(.90); extra = `<path class="odd${i === 2 ? ' guess' : ''}" d="M${a + 26} ${N(mid(.86) - body(.86) + 1)}C${a + 10} ${N(y - 22)} ${a - 18} ${N(y - 58)} ${a - 46} ${N(y - 74)}C${a - 40} ${N(y - 44)} ${a - 30} ${N(y - 10)} ${a - 30} ${N(y + 12)}Z"/>`; }
  const fin = (u, s, l) => { const x = X(u), y = mid(u) + body(u) * .8; return `<path class="fin" d="M${N(x + 15 * s)} ${N(y)}C${N(x + 2)} ${N(y + 20 * s)} ${N(x - 22 * s)} ${N(y + l * s)} ${N(x - 44 * s)} ${N(y + l * s * 1.06)}C${N(x - 40 * s)} ${N(y + 24 * s)} ${N(x - 24 * s)} ${N(y + 6)} ${N(x - 13 * s)} ${N(y - 2)}Z"/>`; };
  return `<svg viewBox="0 20 700 190" role="img" aria-label="${esc(TAILS[i].h)}: how a mosasaur was drawn, ${TAILS[i].y}"><g>${extra}<path class="bod" d="${d}"/>${fin(.30, 1, 46)}${fin(.55, .8, 38)}<circle class="eye" cx="${N(X(.088))}" cy="${N(mid(.088) - 6)}" r="2.6"/><path class="jaw" d="M${N(X(.004))} ${N(mid(0) + 2.5)}Q${N(X(.06))} ${N(mid(.06) + 5)} ${N(X(.125))} ${N(mid(.125) + 6)}"/></g></svg>`;
}

// ------------------------------------------------------------ who ate whom
export const DINERS = {
  pteranodon: ['Pteranodon', [.50, .075], [.50, .055], 118], hesperornis: ['Hesperornis', [.84, .20], [.82, .165], 62], dinosaur: ['a dinosaur, washed out', [.14, .19], [.19, .165], 74],
  tylosaurus: ['Tylosaurus', [.33, .40], [.30, .375], 176], cretoxyrhina: ['Cretoxyrhina', [.70, .42], [.74, .44], 128], platecarpus: ['other mosasaurs', [.14, .64], [.21, .60], 112],
  squalicorax: ['Squalicorax', [.87, .66], [.80, .685], 84], plesiosaur: ['plesiosaurs', [.50, .68], [.50, .80], 132], xiphactinus: ['Xiphactinus', [.25, .88], [.20, .81], 100], fish: ['fish', [.56, .90], [.50, .93], 64], protostega: ['Protostega', [.85, .875], [.83, .88], 66],
};
const PIC = { plesiosaur: 'styxosaurus', fish: 'enchodus' };
const DINO = 'M0 0C10 -3 20 -12 30 -14C44 -17 54 -12 60 -14C66 -17 70 -26 76 -27C82 -28 92 -24 92 -21C92 -18 82 -18 79 -16C76 -9 70 -2 64 0L66 12L62 12L57 2L54 12L50 12L48 0C38 2 34 4 30 1C20 2 10 3 0 0Z';
export const HOW = { in: 'found inside', tooth: 'a tooth left in the bone', bite: 'bite marks' };
/** sel: an animal whose meals and enemies to pick out. */
export function webSVG(sel = null, w = 760) {
  const tall = w < 560, h = tall ? Math.round(w * 1.62) : Math.round(w * .84), k = tall ? w / 520 : w / 760, f = tall ? 12 : 13.5, at = (n) => { const p = DINERS[n][tall ? 2 : 1]; return [p[0] * w, p[1] * h]; }, R = (n) => DINERS[n][3] * k * .46 + (tall ? 5 : 9);
  const arrows = MEALS.map((m, i) => { const A = at(m.eater), B = at(m.eaten), on = sel && (m.eater === sel || m.eaten === sel), cls = `meal ${m.how}${sel ? (on ? ' on' : ' off') : ''}`;
    if (m.eater === m.eaten) { const [x, y] = A, r = R(m.eater); return `<path class="${cls}" data-m="${i}" d="M${N(x - r * .5)} ${N(y - 16 * k - 4)}C${N(x - r * .9)} ${N(y - 74 * k)} ${N(x + r * .1)} ${N(y - 74 * k)} ${N(x - r * .1)} ${N(y - 18 * k - 5)}" marker-end="url(#a-${m.how})"/>`; }
    const dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, squash = (r) => r * Math.hypot(ux, uy * .52) * (Math.abs(uy) > .7 ? .74 : 1), a = squash(R(m.eater)), b = squash(R(m.eaten)) + 7, x0 = A[0] + ux * a, y0 = A[1] + uy * a, x1 = B[0] - ux * b, y1 = B[1] - uy * b + (uy < -.5 ? f * 1.2 : 0), c = .13 * d * (i % 2 ? 1 : -1);
    return `<path class="${cls}" data-m="${i}" d="M${N(x0)} ${N(y0)}Q${N((x0 + x1) / 2 - uy * c)} ${N((y0 + y1) / 2 + ux * c)} ${N(x1)} ${N(y1)}" marker-end="url(#a-${m.how})"/>`; });
  const nodes = Object.entries(DINERS).map(([n, [name, , , len]]) => { const [x, y] = at(n), near = sel && (n === sel || MEALS.some((m) => (m.eater === sel && m.eaten === n) || (m.eaten === sel && m.eater === n))), p = PIC[n] || n, L = len * k, hh = n === 'dinosaur' ? 36 * L / 92 : dims(p)[1] / dims(p)[0] * L;
    const art = n === 'dinosaur' ? `<path d="${DINO}" transform="translate(${N(x - L / 2)} ${N(y + 4)}) scale(${N(L / 92)})"/>` : p === 'enchodus' ? [[-.42, -.2], [.1, .25], [.5, -.3]].map(([a, b]) => shape(p, x + a * L * .8, y + b * 22 * k, L * .55, { flip: true })).join('') : shape(p, x, y, L, { flip: p !== 'pteranodon' && p !== 'protostega' && x > w * .6 });
    return `<g class="diner${n === sel ? ' sel' : ''}${sel && !near ? ' off' : ''}" data-n="${n}" tabindex="0" role="button" aria-label="${esc(name)}"><rect x="${N(x - Math.max(L / 2, 40) - 4)}" y="${N(y - Math.max(hh / 2, 16) - 6)}" width="${N(Math.max(L, 80) + 8)}" height="${N(Math.max(hh, 32) + f + 16)}" rx="10"/>${art}<text x="${N(x)}" y="${N(y + Math.max(hh / 2, 10 * k) + f + 3)}" text-anchor="middle" font-size="${f}">${esc(name)}</text></g>`; });
  const head = Object.keys(HOW).map((q) => `<marker id="a-${q}" class="${q}" viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="8" markerHeight="8" markerUnits="userSpaceOnUse" orient="auto"><path d="M0 .8L9 5L0 9.2Z"/></marker>`).join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" role="group" aria-label="Who ate whom. Every arrow is a fossil and points at the eaten."><defs>${head}</defs>${arrows.join('')}${nodes.join('')}</svg>`;
}
export const webWords = (n, cite) => { const ate = MEALS.filter((m) => m.eater === n), by = MEALS.filter((m) => m.eaten === n && m.eater !== n), li = (m) => `<li><i class="swatch ${m.how}"></i>${esc(m.t)} ${cite(m.src)}</li>`, name = DINERS[n][0], cap = name[0].toUpperCase() + name.slice(1);
  return `<h3>${cap}</h3>${ate.length ? `<h4>What it bit or ate</h4><ul>${ate.map(li).join('')}</ul>` : ''}${by.length ? `<h4>What bit or ate it</h4><ul>${by.map(li).join('')}</ul>` : ''}`; };

// ------------------------------------------------------------- the burial
/** Heights in mm: the tooth is measured (Hone et al. 2018), the rest are round numbers of ours. */
export const THINGS = [[24, 'a shark’s tooth, lying down'], [70, 'one mosasaur backbone'], [350, 'a big mosasaur skull'], [1000, 'a whole big mosasaur']];
export const mmOf = (v) => { const m = Math.pow(v / 100, 2.4) * 1000; return m < 10 ? +m.toFixed(0) : m < 100 ? Math.round(m / 2) * 2 : Math.round(m / 10) * 10; };
export function burySVG(mm, w = 720) {
  const small = w < 520, f = small ? 12 : 13, head = small ? 66 : 42, H = (v) => 14 + Math.pow(v / 1000, .5) * 140, y0 = head + 166, h = y0 + 24, lay = mm ? H(mm) - 14 * (1 - Math.min(1, mm / 24)) : 0, bands = []; for (let y = 0, i = 0; y < lay; y += 7, i++) bands.push(`<rect x="0" y="${N(y0 - Math.min(lay, y + 7))}" width="${w}" height="${N(Math.min(7, lay - y))}" class="b${i % 3}"/>`);
  const post = THINGS.map(([v, n], i) => { const X = (i + .5) / THINGS.length * w, top = y0 - H(v), t = lines(n, small ? 12 : 18); return `<g class="thing${mm >= v ? ' gone' : ''}"><line class="lead" x1="${N(X)}" x2="${N(X)}" y1="${t.length * (f + 1) + 8}" y2="${N(top - 5)}"/><line x1="${N(X)}" x2="${N(X)}" y1="${y0}" y2="${N(top)}"/><circle cx="${N(X)}" cy="${N(top)}" r="5"/>${t.map((q, j) => `<text x="${N(X)}" y="${f + j * (f + 1)}" text-anchor="middle" font-size="${f}">${esc(q)}</text>`).join('')}</g>`; });
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${mm} millimetres of chalk, against the height of things that had to be covered">${bands.join('')}<line class="floor" x1="0" x2="${w}" y1="${y0}" y2="${y0}"/>${post.join('')}<text class="lay" x="2" y="${y0 + 17}" font-size="${f}">${mm < 10 ? mm + ' mm' : mm < 1000 ? +(mm / 10).toFixed(mm < 100 ? 1 : 0) + ' cm' : '1 m'} of chalk</text></svg>`;
}
function lines(t, n) { const out = ['']; for (const q of t.split(' ')) { if ((out.at(-1) + ' ' + q).trim().length > n && out.at(-1)) out.push(q); else out[out.length - 1] = (out.at(-1) + ' ' + q).trim(); } return out; }
