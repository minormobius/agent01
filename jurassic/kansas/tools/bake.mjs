#!/usr/bin/env node
// tools/page.html + the data modules → index.html, so the page is complete
// without JavaScript and every citation is a real link.
//   node tools/bake.mjs           write
//   node tools/bake.mjs --check   fail if index.html is stale
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SOURCES, BY_KEY, shortCite, yearOf } from '../js/sources.js';
import { FOSSILS, FOSSIL } from '../js/fossils.js';
import { NEIGHBOURS } from '../js/neighbours.js';
import { OUTLINES } from '../js/outlines.js';
import { skeletonSVG } from '../js/skeleton.js';
import { sizeSVG, tailSVG, TAILS, webSVG, webWords, HOW, burySVG, mmOf } from '../js/figures.js';
import { READ, TOPICS, fossilText, sizeWords, buryWords, esc } from '../js/words.js';

const here = dirname(fileURLToPath(import.meta.url)), OUT = join(here, '../index.html');
const cited = new Set();
export const cite = (keys) => keys.map((k) => { if (!BY_KEY[k]) throw new Error('unknown source ' + k); cited.add(k); return `<a class="c" href="#s-${k}">${esc(shortCite(k))}</a>`; }).join(', ');
const urlOf = (s) => (s.doi ? 'https://doi.org/' + s.doi.replace(/</g, '%3C').replace(/>/g, '%3E') : s.url), stop = (t) => (/[.?!]$/.test(t) ? t : t + '.');

export function bake() {
  let h = readFileSync(join(here, 'page.html'), 'utf8'); const V = {};
  V.count = SOURCES.length; V.rail = [...h.matchAll(/<section id="(\w+)" data-rail="([^"]+)"/g)].map(([, id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('');
  V.size = sizeSVG(5.4); V.growout = sizeWords(5.4).top; V.tail = tailSVG(3); const L = TAILS.length - 1;
  V.tailpick = TAILS.map((t, i) => `<button type="button" data-i="${i}" aria-pressed="${i === L}">${t.y}</button>`).join(''); V.tailsay = `<h4>${TAILS[L].h}</h4><p>${TAILS[L].t} ${cite(TAILS[L].src)}</p>`; TAILS.forEach((t) => cite(t.src));
  V.web = webSVG('tylosaurus'); V.websay = webWords('tylosaurus', cite); V.webkey = Object.entries(HOW).map(([k, t]) => `<span><i class="swatch ${k}"></i>${t}</span>`).join('');
  const pic = (k) => { const [x, y, w, d] = OUTLINES[k].box; return `<svg viewBox="${x} ${y} ${w} ${d}" aria-hidden="true"><path d="${OUTLINES[k].path}"/></svg>`; }, say = (n) => `<h3>${n.n} <small>${n.what}</small></h3><p>${n.t} ${cite(n.src)}</p>`;
  V.chips = NEIGHBOURS.map((n, i) => `<button type="button" data-k="${n.k}" aria-pressed="${!i}">${pic(n.k)}<span>${n.n}</span></button>`).join(''); V.nsay = say(NEIGHBOURS[0]); V.nall = NEIGHBOURS.slice(1).map(say).join('\n');
  V.bury = burySVG(mmOf(38)); V.mmout = buryWords(mmOf(38)).text;
  const first = FOSSIL.plesiosaur, pick = (life) => FOSSILS.filter((f) => f.life === life).map((f) => `<button type="button" data-f="${f.id}" aria-pressed="${f === first}">${f.who}</button>`).join('');
  V.picktylo = pick('tylo'); V.pickptera = pick('ptera'); V.bones = skeletonSVG('tylo', { keep: first.keep, unsure: first.unsure, title: 'The bones that survive of ' + first.no }); V.bonesay = fossilText(first, cite); FOSSILS.forEach((f) => cite(f.src));
  const c = {}; for (const s of SOURCES) c[s.read] = (c[s.read] || 0) + 1;
  V.readcounts = `We read ${c.full === 1 ? 'one' : c.full} from beginning to end and the relevant parts of ${c.part} more. For ${c.abstract} we have only the abstract or the catalogue record, and ${c.via} we know through later papers that cite them. ${SOURCES.filter((s) => s.oa).length} are free to read.`;
  V.topics = Object.entries(TOPICS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('');
  V.bib = [...SOURCES].sort((a, b) => a.a.localeCompare(b.a, 'en') || a.y - b.y).map((s) => { const url = urlOf(s), t = esc(s.t); return `<li id="s-${s.k}" data-t="${s.topics.join(' ')}"${s.oa ? ' data-oa' : ''}><p>${esc(s.a)} (${yearOf(s)}). ${stop(t).replace(t, url ? `<a href="${esc(url)}">${t}</a>` : `<b>${t}</b>`)} ${stop(esc(s.j))}</p><p class="note">${esc(s.note)} <span>${READ[s.read]}${s.oa ? ' Free to read.' : ''}</span></p></li>`; }).join('\n');
  h = h.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in V)) throw new Error('no value for ' + m); return V[k]; });
  h = h.replace(/\[\[([\w;]+)\]\]/g, (_, k) => '(' + cite(k.split(';')) + ')');
  return h.replace('<html lang="en">', '<html lang="en">\n<!-- Baked by tools/bake.mjs from tools/page.html. Edit that, not this. -->');
}
export const uncited = () => SOURCES.filter((s) => !cited.has(s.k)).map((s) => s.k);
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const h = bake(), idle = uncited();
  if (process.argv.includes('--check')) { const ok = readFileSync(OUT, 'utf8') === h; console.log(ok ? '✓ index.html is current' : '✗ index.html is stale: run node tools/bake.mjs'); process.exit(ok ? 0 : 1); }
  writeFileSync(OUT, h); console.log((h.length / 1024).toFixed(0) + ' KB,', cited.size, 'cited on the page; not cited in the text:', idle.join(' ') || 'none');
}
