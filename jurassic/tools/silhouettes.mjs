#!/usr/bin/env node
// Draws the map's silhouettes into atlas/js/silhouettes.js: PhyloPic outlines (public
// domain or CC BY, credited in the file and on the page) reduced to plain polygons 200
// units long. Our own Dilophosaurus comes from dilophosaurus/js/outlines.js, and our own
// Titanoboa from jungle/js/figures.js.
//
//   node jurassic/tools/silhouettes.mjs        needs the network
import { writeFileSync } from 'node:fs';
import { OUTLINES } from '../dilophosaurus/js/outlines.js';
import { ribbon } from '../jungle/js/figures.js';
// key, PhyloPic image, who drew it, licence, mirror (so they all face left)
const PICK = [
  ['katydid', '3c4bb2', 'Tettigoniidae'], ['archaeopteryx', '5b18bb', 'Archaeopteryx'], ['stegosaurus', '173f44', 'Stegosaurus'], ['giraffatitan', 'e7911c', 'Giraffatitan'],
  ['ichthyosaurus', 'cf4136', 'Ichthyosaurus'], ['herrerasaurus', '3f609f', 'Herrerasaurus'], ['microraptor', '90bf7a', 'Microraptor'], ['protoceratops', '2b161c', 'Protoceratops'],
  ['tyrannosaurus', '832a47', 'Tyrannosaurus'], ['pteranodon', '0433aa', 'Pteranodon'], ['spinosaurus', '0dd7ea', 'Spinosaurus'], ['cryolophosaurus', '665583', 'Cryolophosaurus'], ['australovenator', '71dd81', 'Australovenator', 1],
];
const build = (await (await fetch('https://api.phylopic.org/')).json()).build;
const cut = (pts, e) => { const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1; const go = [[0, pts.length - 1]]; while (go.length) { const [a, z] = go.pop(), [x0, y0] = pts[a], dx = pts[z][0] - x0, dy = pts[z][1] - y0, l = Math.hypot(dx, dy); let m = 0, k = -1; for (let i = a + 1; i < z; i++) { const d = l > 1e-3 ? Math.abs((pts[i][0] - x0) * dy - (pts[i][1] - y0) * dx) / l : Math.hypot(pts[i][0] - x0, pts[i][1] - y0); if (d > m) { m = d; k = i; } } if (m > e) { keep[k] = 1; go.push([a, k], [k, z]); } } return pts.filter((_, i) => keep[i]); };
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const turn = (t) => { let m = [1, 0, 0, 1, 0, 0]; for (const [, f, a] of (t || '').matchAll(/(\w+)\(([^)]*)\)/g)) { const v = a.split(/[\s,]+/).filter(Boolean).map(Number), c = Math.cos(v[0] * Math.PI / 180), s = Math.sin(v[0] * Math.PI / 180); m = mul(m, f === 'translate' ? [1, 0, 0, 1, v[0], v[1] || 0] : f === 'scale' ? [v[0], 0, 0, v[1] ?? v[0], 0, 0] : f === 'matrix' ? v : f === 'rotate' ? (v.length > 1 ? mul(mul([1, 0, 0, 1, v[1], v[2]], [c, s, -s, c, 0, 0]), [1, 0, 0, 1, -v[1], -v[2]]) : [c, s, -s, c, 0, 0]) : [1, 0, 0, 1, 0, 0]); } return m; };
// M L H V C S Z, upper and lower case, curves cut into twelve
function flat(d) {
  const rings = [], tok = d.match(/[a-zA-Z]|[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/g); let i = 0, c = '', x = 0, y = 0, sx = 0, sy = 0, hx = 0, hy = 0, r = null; const n = () => +tok[i++], to = (a, b) => { x = a; y = b; r.push([a, b]); };
  while (i < tok.length) { if (/[a-zA-Z]/.test(tok[i])) c = tok[i++]; const rel = c === c.toLowerCase(), C = c.toUpperCase(), X = rel ? x : 0, Y = rel ? y : 0;
    if (C === 'Z') { x = sx; y = sy; } else if (C === 'M') { const a = X + n(), b = Y + n(); r = []; rings.push(r); sx = a; sy = b; to(a, b); c = rel ? 'l' : 'L'; } else if (!r || !['L', 'H', 'V', 'C', 'S'].includes(C)) throw new Error('path command ' + c);
    else if (C === 'L') to(X + n(), Y + n()); else if (C === 'H') to(X + n(), y); else if (C === 'V') to(x, Y + n());
    else { const x0 = x, y0 = y, a = C === 'C' ? [X + n(), Y + n()] : [2 * x - hx, 2 * y - hy], b = [X + n(), Y + n()], e = [X + n(), Y + n()]; for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; to(u * u * u * x0 + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * e[0], u * u * u * y0 + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * e[1]); } hx = b[0]; hy = b[1]; continue; }
    hx = x; hy = y; if (C === 'Z' && r) { const [a, b] = [sx, sy]; if (tok[i] && !/[mM]/.test(tok[i])) { r = [[a, b]]; rings.push(r); } } }
  return rings;
}
function shape(svg, flip) {
  const rings = [], stack = [[1, 0, 0, 1, 0, 0]]; svg = svg.replace(/<(defs|clipPath|metadata|title|desc)[\s\S]*?<\/\1>/g, '');
  for (const [tag, close, name] of svg.matchAll(/<(\/?)(g|path|polygon)\b[^>]*>/g)) { const at = (k) => (new RegExp(`\\s${k}="([^"]*)"`).exec(tag) || [])[1]; if (close) { if (name === 'g') stack.pop(); continue; } const m = mul(stack.at(-1), turn(at('transform'))); if (name === 'g') { if (!tag.endsWith('/>')) stack.push(m); continue; } for (const r of flat(name === 'path' ? at('d') : 'M' + at('points') + 'Z')) rings.push(r.map(([x, y]) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]])); }
  const all = rings.flat(), x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1])), k = 200 / (x1 - x0);
  const d = rings.map((r) => r.map(([x, y]) => [flip ? 200 - (x - x0) * k : (x - x0) * k, (y - y0) * k])).filter((r) => r.length > 6).map((r) => cut(r, 0.28)).filter((r) => r.length > 3).map((r) => 'M' + r.map(([x, y]) => x.toFixed(1) + ' ' + y.toFixed(1)).join('L') + 'Z').join('').replace(/\.0(?=\D)/g, '');
  return { h: Math.ceil((y1 - y0) * k), d };
}
const LIC = { '/publicdomain/zero/1.0/': 'public domain', '/publicdomain/mark/1.0/': 'public domain', '/licenses/by/3.0/': 'CC BY 3.0', '/licenses/by/4.0/': 'CC BY 4.0' };
const done = await Promise.all(PICK.map(async ([key, id, taxon, flip]) => {
  const j = await (await fetch(`https://api.phylopic.org/images?build=${build}&filter_name=${taxon.toLowerCase()}&page=0&embed_items=true`)).json(), im = j._embedded.items.find((i) => i.uuid.startsWith(id)); if (!im) throw new Error('not found: ' + taxon + ' ' + id);
  const lic = LIC[new URL(im._links.license.href).pathname]; if (!lic) throw new Error(taxon + ' licence: ' + im._links.license.href);
  return [key, { ...shape(await (await fetch(im._links.vectorFile.href)).text(), flip), taxon, by: im.attribution || '', lic, url: 'https://www.phylopic.org/images/' + im.uuid }];
})), out = Object.fromEntries(done);
const D = OUTLINES.dilophosaurus; out.dilophosaurus = { ...shape(`<path d="${D.path}"/>`, true), taxon: 'Dilophosaurus', by: 'this site', lic: '', url: '' }; out.titanoboa = { ...shape(`<path d="${ribbon(12.8, 1.55, .17, 2.1).path}"/>`, true), taxon: 'Titanoboa', by: 'this site', lic: '', url: '' };
writeFileSync(new URL('../atlas/js/silhouettes.js', import.meta.url), '// GENERATED by tools/silhouettes.mjs. Every outline is 200 units long and h high.\nexport const SIL = ' + JSON.stringify(out, null, 1) + ';\n');
for (const k in out) console.log(k, out[k].h, out[k].d.length, out[k].lic, '|', out[k].by);
