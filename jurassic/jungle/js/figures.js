// The page's drawings, as SVG strings. No DOM, so the bake can print them.
import { OUTLINES } from './outlines.js';
import { CAST9, name, fresh, LOST, pressure, MARKS } from './words.js';
import { girth, headOf, stout } from '../engine/snake.js';

const N = (v) => +v.toFixed(2), N3 = (v) => +v.toFixed(3);
/** Somebody 1.7 m tall, feet at (x, y). */
const person = (x, y, s) => `<g class="person" transform="translate(${N(x)} ${N(y)}) scale(${N(s)})"><circle cx="0" cy="-1.58" r=".115"/><path d="M0-1.34V-.86" stroke-width=".27"/><path d="M-.07-.84L-.09-.05M.07-.84L.09-.05" stroke-width=".14"/><path d="M-.17-1.32L-.25-.80M.17-1.32L.25-.80" stroke-width=".085"/></g>`;

/** A snake L metres long seen from above, lying in `waves` bends. Metres, head to the right, `fat` for small pictures; { box, path }. */
export function ribbon(L, waves = 2.1, deep = .105, fat = 1) {
  const n = 260, P = []; let S = 0; for (let i = 0; i <= n; i++) { const t = i / n, a = deep * Math.min(1, .25 + t * 2.6) * Math.min(1, (1 - t) * 3 + .3), x = t, y = a * Math.sin(t * Math.PI * 2 * waves + .4); if (i) S += Math.hypot(x - P[i - 1][0], y - P[i - 1][1]); P.push([x, y, S]); }
  const k = L / S, hl = headOf(L), A = [], B = []; let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i <= n; i++) { const p = P[i], q = P[Math.min(n, i + 1)], o = P[Math.max(0, i - 1)], a = Math.atan2(q[1] - o[1], q[0] - o[0]), from = L - p[2] * k, r = from < hl ? hl * .42 * Math.pow(Math.max(0, 1 - Math.pow(1 - from / hl, 2.4)), .5) * (.8 + .2 * (1 - from / hl)) : Math.max(.006 * L * .3, girth(from / L) * stout(L) * 1.05), x = p[0] * k, y = p[1] * k; A.push([x - Math.sin(a) * r * fat, y + Math.cos(a) * r * fat]); B.push([x + Math.sin(a) * r * fat, y - Math.cos(a) * r * fat]); }
  for (const [x, y] of [...A, ...B]) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return { box: [x0, y0, x1 - x0, y1 - y0].map(N3), path: 'M' + [...A, ...B.reverse()].map((p) => p.map(N3).join(' ')).join('L') + 'Z' };
}
const SNAKES = { titanoboa: ribbon(12.8, 2.1, .15), palaeophiid: ribbon(8, 1.6, .12) }, shapeOf = (k) => SNAKES[k] || OUTLINES[k];

// ---- a hundred kinds of plant
const ORDER = (() => { const a = Array.from({ length: 100 }, (_, i) => i); let s = 11; for (let i = 99; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = Math.floor(s / 2147483648 * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })(), RANK = ORDER.reduce((r, v, i) => { r[v] = i; return r; }, []);
const LEAF = { old: 'M0 9V-8M0-8L-3-4.5M0-8L3-4.5M0-4L-5 1M0-4L5 1M0 0L-6 5.5M0 0L6 5.5', new: 'M0 10V6C-7 5-7.5-3 0-10C7.5-3 7 5 0 6Z', gone: 'M-2.5 0H2.5' };
/** my: million years after the asteroid; below zero, the day before. */
export function kindsSVG(my = -1, w = 640) { const cols = w < 480 ? 10 : 20, c = w / cols, ch = Math.min(c, 34), s = Math.min(c, ch) / 27, nw = fresh(my); let o = ''; for (let i = 0; i < 100; i++) { const r = RANK[i], k = r >= LOST || my < 0 ? 'old' : r < nw ? 'new' : 'gone'; o += `<path class="${k}" transform="translate(${N((i % cols + .5) * c)} ${N((Math.floor(i / cols) + .5) * ch)}) scale(${N(s)})" d="${LEAF[k]}"/>`; } return `<svg viewBox="0 0 ${w} ${N(100 / cols * ch)}" role="img" aria-label="A hundred kinds of plant: ${my < 0 ? '100 old' : `${100 - LOST} old, ${nw} new, ${LOST - nw} missing`}">${o}</svg>`; }

// ---- how big
export function sizeSVG(L = 12.8, w = 640) { const m = w / (w < 480 ? 9.6 : 11.2), b = ribbon(L, 2.1, .15), H = 3.5 * m + 30, y = H - 56, f = w < 480 ? 14 : 15, x0 = 1.5 * m; return `<svg viewBox="0 0 ${w} ${N(H)}" role="img" aria-label="A snake ${L.toFixed(1)} metres long beside a person, to scale">${person(.6 * m, y, m)}<path class="floor" d="M0 ${N(y + 1)}H${N(1.2 * m)}"/><path class="snake" transform="translate(${N(x0 - b.box[0] * m)} ${N(y - 1.45 * m - (b.box[1] + b.box[3] / 2) * m)}) scale(${N(m)})" d="${b.path}"/><text x="2" y="${N(H - 6)}" font-size="${f}">1.7 m</text><path class="bar" d="M${N(x0)} ${N(H - 15)}v8M${N(x0)} ${N(H - 11)}H${N(x0 + 5 * m)}M${N(x0 + 5 * m)} ${N(H - 15)}v8"/><text x="${N(x0 + 5 * m + 8)}" y="${N(H - 6)}" font-size="${f}">5 m</text></svg>`; }
/** The marked lengths, for under the slider. */
export const sizeTicks = () => MARKS.map(([L, , t]) => `<button type="button" data-l="${L}">${L} m</button>`).join('');

// ---- the squeeze
export function squeezeSVG(t = 0, w = 640) { const p = pressure(t), f = w < 480 ? 14 : 15, H = 92, x = 2, W = w - 4, by = 30, bh = 30; return `<svg viewBox="0 0 ${w} ${H}" role="img" aria-label="Blood pressure at ${Math.round(p * 100)} per cent"><rect class="cup" x="${x}" y="${by}" width="${W}" height="${bh}" rx="4"/><rect class="blood" x="${x}" y="${by}" width="${N(W * p)}" height="${bh}" rx="4"/><path class="half" d="M${N(x + W / 2)} ${by - 7}V${by + bh + 7}"/><text x="${N(x + W / 2)}" y="${by - 12}" text-anchor="middle" font-size="${f}">half</text><text x="${x}" y="${by + bh + 22}" font-size="${f}">nothing</text><text x="${x + W}" y="${by + bh + 22}" text-anchor="end" font-size="${f}">as it was</text></svg>`; }

// ---- how hot
/** °C. Head et al. 2009; Denny et al. 2009 (four to six less); Wing et al. 2009 (at least). */
export const HEAT = [['From the snake', 'Head and others, 2009', 30, 34], ['From the snake, if it kept its own heat', 'Denny and others, 2009', 24, 30], ['From the leaves', 'Wing and others, 2009: at least this', 28, 35.5, 1]];
export function heatSVG(w = 640) { const f = w < 480 ? 14 : 15, lo = 22, hi = 36, X = (t) => 4 + (t - lo) / (hi - lo) * (w - 8), rh = 58, H = HEAT.length * rh + 26; let o = ''; for (let t = 24; t <= 36; t += 2) o += `<path class="grid" d="M${N(X(t))} 4V${H - 24}"/>${t % 4 === 0 && t < 36 ? `<text class="t" x="${N(X(t))}" y="${H - 6}" text-anchor="middle" font-size="${f}">${t} °C</text>` : ''}`; HEAT.forEach(([a, b, p, q, open], i) => { const y = 34 + i * rh; o += `<text class="b" x="4" y="${y - 10}" font-size="${f}">${a}${w > 560 ? ` <tspan class="t">${b}</tspan>` : ''}</text><rect class="span${open ? ' open' : ''}" x="${N(X(p))}" y="${y}" width="${N(X(q) - X(p))}" height="12" rx="3"/>${open ? `<path class="span" d="M${N(X(q) - 1)} ${y - 4}l9 10l-9 10z"/>` : ''}`; }); return `<svg viewBox="0 0 ${w} ${H}" role="img" aria-label="${HEAT.map(([a, , p, q, open]) => `${a}: ${open ? 'at least ' + p : p + ' to ' + q} °C`).join('. ')}">${o}</svg>`; }

/** Everybody at one scale, as buttons: m is how wide a metre is, in CSS. */
export const castButtons = (on) => `<span class="you"><svg viewBox="-.33 -1.7 .66 1.7" style="--l:.66" aria-hidden="true">${person(0, 0, 1)}</svg><span>You, 1.7 m</span></span>` + CAST9.map((k) => { const S = shapeOf(k), [x, y, w, h] = S.box, s = k === 'lungfish' ? 1.6 : 1; return `<button type="button" data-k="${k}" aria-pressed="${k === on}"><svg viewBox="${x} ${y} ${w} ${h}" style="--l:${N(w * s)}" aria-hidden="true"><path d="${S.path}"/></svg><span>${name(k)}</span></button>`; }).join('');
