// The arm chart: both arms of UCMP 37302, facing outward, with each of the eight
// injuries as a separate switch. The game's HUD turns them on as you earn them;
// the page shows all eight. Shapes are schematic, damage is drawn where Senter &
// Juengst (2016) report it, exaggerated enough to be seen.

import { shaft, offset } from './skeleton.js';
import { INJURY } from './notes.js';

const f = (x) => x.toFixed(1), poly = (p) => 'M' + p.map((q) => f(q[0]) + ' ' + f(q[1])).join('L') + 'Z';
const blob = (x, y, r, ry = r, a = 0) => `<ellipse class="hurt" cx="${f(x)}" cy="${f(y)}" rx="${f(r)}" ry="${f(ry)}"${a ? ` transform="rotate(${a} ${f(x)} ${f(y)})"` : ''}/>`;
const crack = (a, b) => `<path class="crack" d="M${f(a[0])} ${f(a[1])}L${f(a[0] + (b[0] - a[0]) * .35 + 1.6)} ${f(a[1] + (b[1] - a[1]) * .35 - 2)}L${f(a[0] + (b[0] - a[0]) * .62 - 1.6)} ${f(a[1] + (b[1] - a[1]) * .62 + 2)}L${f(b[0])} ${f(b[1])}"/>`;

/** One arm facing right. `on` is a predicate over injury ids; `S` is 'L' or 'R'. */
function arm(S, on) {
  const o = [], bone = (id, d, extra = '') => { const hit = id && on(id); o.push(`<g class="ab${hit ? ' bad' : ''}"${id ? ` data-injury="${id}"` : ''}><path d="${d}"/>${hit ? extra : ''}</g>`); };
  const G = [0, 0], E = [-30, 74], W = [22, 116];
  // shoulder blade
  bone(S === 'L' ? 'Lscap' : null, poly([[-3, 8], [-12, -2], [-32, -28], [-64, -72], [-80, -96], [-78, -106], [-62, -112], [-54, -102], [-40, -76], [-20, -40], [-4, -22], [14, -18], [25, 0], [19, 20], [2, 25]]), crack([-54, -58], [-32, -66]) + blob(-43, -62, 13, 6, 54));
  // upper arm
  if (S === 'R') bone('Rhum', shaft(G, E, 12, 5.6, 10), `<path class="twist" d="M-4 20C6 28 -30 32 -20 40C-10 46 -34 50 -26 58"/>`);
  else bone(null, shaft(G, E, 12, 5.6, 10));
  // forearm: ulna behind, radius in front
  bone(S === 'L' ? 'Lulna' : null, shaft(offset(E, W, -.12, 5.5), offset(E, W, .97, 5), 7.2, 3.8, 5), blob(...offset(E, W, .34, 5.4), 8.5, 4.4, 39) + `<circle class="hole" cx="${f(offset(E, W, .34, 5.4)[0])}" cy="${f(offset(E, W, .34, 5.4)[1])}" r="2.4"/>`);
  if (S === 'L' && on('Lrad')) { const m = offset(E, W, .52, -11.5); o.push(`<g class="ab bad" data-injury="Lrad"><path d="${shaft(offset(E, W, .03, -5), m, 5, 3.4, 4)}"/><path d="${shaft(m, offset(E, W, .97, -4.6), 4, 3.2, 4.6)}"/>${blob(m[0], m[1], 5.6, 5)}</g>`); }
  else bone(S === 'L' ? 'Lrad' : 'Rrad', shaft(offset(E, W, .03, -5), offset(E, W, .97, -4.6), 5, 3, 4.6), [.24, .45, .7].map((t, i) => { const p = offset(E, W, t, -8.6 - (i === 1)); return blob(p[0], p[1], [5.4, 4.4, 3.8][i], [4.4, 3.8, 3.2][i]); }).join(''));
  // hand
  const dir = (a) => [Math.cos(a), Math.sin(a)], go = (p, a, l) => [p[0] + dir(a)[0] * l, p[1] + dir(a)[1] * l];
  o.push(`<g class="ab"><path d="${shaft(offset(E, W, 1.03, -5.5), offset(E, W, 1.03, 6.5), 4, 3.6, 4)}"/></g>`);
  const ray = (id, at, a, L, w, bend, pid) => {
    const p0 = offset(E, W, 1.12, at), p1 = go(p0, a, L[0]); const parts = [[p0, p1]]; let p = p1, ang = a;
    for (let i = 1; i < L.length; i++) { ang += bend[i - 1] || 0; const q = go(p, ang, 1.4), r = go(q, ang, L[i]); parts.push([q, r]); p = r; }
    const c = go(p, ang + .5, 13 * w), n = dir(ang + Math.PI / 2), claw = poly([[p[0] - n[0] * 3.4 * w, p[1] - n[1] * 3.4 * w], go([p[0] + dir(ang)[0] * 6, p[1] + dir(ang)[1] * 6], ang - 1.2, 1.4), c, [p[0] + n[0] * 3.2 * w, p[1] + n[1] * 3.2 * w]]);
    parts.forEach(([a0, b0], i) => { const pid2 = pid && pid[i]; const mid = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2]; bone(pid2 || null, shaft(a0, b0, 3.7 * w, 2.3 * w, 3.3 * w), pid2 === 'Lthumb' ? blob(mid[0], mid[1], 6, 4.6, 40) : pid2 === 'Rmc3' ? `<path class="crack" d="M${f(b0[0] - 5)} ${f(b0[1] + 2)}L${f(b0[0] + 4)} ${f(b0[1] - 5)}"/>` : ''); });
    o.push(`<g class="ab${pid && pid.claw && on(pid.claw) ? ' bad' : ''}"><path d="${claw}"/></g>`);
  };
  const A = Math.atan2(W[1] - E[1], W[0] - E[0]), stiff = S === 'R' && on('Rdig3');
  ray('III', 6.5, A + .16, [27, 13, 11, 13], .82, stiff ? [-.34, -.14, -.08] : [.42, .3, .3], S === 'R' ? { 0: 'Rmc3', 1: 'Rdig3', 2: 'Rdig3', 3: 'Rdig3', claw: 'Rdig3' } : null);
  ray('II', 0, A - .02, [30, 17, 17], 1, [.4, .3], null);
  ray('I', -6.5, A - .3, [15, 21], 1.12, [.34], S === 'L' ? { 1: 'Lthumb' } : null);
  return o.join('');
}
/** `hurt` is an array or Set of injury ids. */
export function armsSVG(hurt = [], { labels = true, title = 'Arm chart' } = {}) {
  const h = new Set(hurt), on = (id) => h.has(id);
  return `<svg class="arms" viewBox="-118 -122 340 ${labels ? 338 : 318}" role="img" aria-label="${title}: ${h.size ? [...h].map((i) => INJURY[i].bone + ', ' + INJURY[i].what.toLowerCase()).join('; ') : 'no injuries'}">`
    + `<g transform="translate(-22 0) scale(-1 1)">${arm('L', on)}</g><g transform="translate(126 0)">${arm('R', on)}</g>`
    + (labels ? '<text x="-70" y="210" text-anchor="middle">Left</text><text x="174" y="210" text-anchor="middle">Right</text>' : '') + '</svg>';
}
