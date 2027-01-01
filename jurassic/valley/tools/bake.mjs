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
import { skeletonSVG } from '../js/skeleton.js';
import { placeSVG, yearSVG, censusSVG, censusKey, CENSUS, castButtons, birthSVG } from '../js/figures.js';
import { READ, TOPICS, CAST10, castText, fossilText, yearWords, birthWords, BORN, esc } from '../js/words.js';
import { wetKm } from '../js/seasons.js';

const here = dirname(fileURLToPath(import.meta.url)), OUT = join(here, '../index.html');
const cited = new Set();
export const cite = (keys) => keys.map((k) => { if (!BY_KEY[k]) throw new Error('unknown source ' + k); cited.add(k); return `<a class="c" href="#s-${k}">${esc(shortCite(k))}</a>`; }).join(', ');
const urlOf = (s) => (s.doi ? 'https://doi.org/' + s.doi.replace(/</g, '%3C').replace(/>/g, '%3E') : s.url), stop = (t) => (/[.?!]$/.test(t) ? t : t + '.');

export function bake() {
  let h = readFileSync(join(here, 'page.html'), 'utf8'); const V = {};
  V.count = SOURCES.length; V.rail = [...h.matchAll(/<section id="(\w+)" data-rail="([^"]+)"/g)].map(([, id, t]) => `<li><a href="#${id}">${t}</a></li>`).join('');
  V.place = placeSVG(); V.yearsvg = yearSVG(.24); V.yearsay = yearWords(.24, ...wetKm(.24)); V.yearpick = ['hyperodapedon', 'exaeretodon', 'herrerasaurus', 'saurosuchus', 'chiniquodon'].map((k, i) => `<button type="button" data-k="${k}" aria-pressed="${!i}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('');
  const first = 'hyperodapedon'; V.cast = castButtons(first); V.nsay = castText(first, cite); V.nall = CAST10.filter((k) => k !== first).map((k) => castText(k, cite)).join('\n'); V.birth = birthSVG(BORN); V.birthsay = birthWords(BORN);
  V.census = censusSVG(0); V.countsay = censusKey(0); V.countpick = CENSUS.map((c, i) => `<button type="button" data-i="${i}" aria-pressed="${!i}">${c.b}</button>`).join('');
  const one = FOSSIL.holotype, pick = (life) => FOSSILS.filter((f) => f.life === life).map((f) => `<button type="button" data-f="${f.id}" aria-pressed="${f === one}">${f.who}</button>`).join('');
  V.pickherr = pick('herr'); V.pickcyn = pick('cyn'); V.bones = skeletonSVG('herr', { keep: one.keep, unsure: one.unsure, title: 'The bones that survive of ' + one.no }); V.bonesay = fossilText(one, cite); FOSSILS.forEach((f) => cite(f.src));
  const c = {}; for (const s of SOURCES) c[s.read] = (c[s.read] || 0) + 1;
  V.readcounts = `${c.full ? `We read ${c.full} from beginning to end, and` : 'We read'} the relevant parts of ${c.part}${c.full ? ' more' : ''}. For ${c.abstract} we have only the abstract or the catalogue record, and ${c.via} we know through later papers that cite them. ${SOURCES.filter((s) => s.oa).length} are free to read.`;
  V.topics = Object.entries(TOPICS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('');
  V.bib = [...SOURCES].sort((a, b) => a.a.localeCompare(b.a, 'en') || a.y - b.y).map((s) => { const url = urlOf(s), t = esc(s.t); return `<li id="s-${s.k}" data-t="${s.topics.join(' ')}"${s.oa ? ' data-oa' : ''}><p>${esc(s.a)} (${yearOf(s)}). ${stop(t).replace(t, () => (url ? `<a href="${esc(url)}">${t}</a>` : `<b>${t}</b>`))} ${stop(esc(s.j))}</p><p class="note">${esc(s.note)} <span>${READ[s.read]}${s.oa ? ' Free to read.' : ''}</span></p></li>`; }).join('\n');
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
