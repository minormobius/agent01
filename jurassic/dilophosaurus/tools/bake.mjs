#!/usr/bin/env node
// tools/page.html + the data modules → index.html, so the page is complete
// without JavaScript and every citation is a real link.
//   node tools/bake.mjs           write
//   node tools/bake.mjs --check   fail if index.html is stale
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { SOURCES, BY_KEY, shortCite } from '../js/sources.js';
import { SPECIMENS } from '../js/specimens.js';
import { BONES, skeletonSVG } from '../js/skeleton.js';
import { BONES_INFO } from '../js/bones.js';
import { INJURY } from '../js/notes.js';
import { armsSVG } from '../js/arms.js';
import { crestSVG, reachSVG, sizeSVG, tracksSVG, treeSVG, TREES, portrait } from '../js/figures.js';
import { READ, TOPICS, specimenText, boneText, coverage, esc } from '../js/words.js';

const here = dirname(fileURLToPath(import.meta.url)), OUT = join(here, '../index.html');
const cited = new Set();
export const cite = (keys) => keys.map((k) => { if (!BY_KEY[k]) throw new Error('unknown source ' + k); cited.add(k); return `<a class="c" href="#s-${k}">${esc(shortCite(k))}</a>`; }).join(', ');

export function bake() {
  let h = readFileSync(join(here, 'page.html'), 'utf8'); const V = {};
  V.count = SOURCES.length; const secs = [...h.matchAll(/<section id="(\w+)" data-rail="([^"]+)" data-w="(\d+)">/g)];
  V.rail = secs.map(([, id, t, w], i) => `<li style="--w:${w};--b:${i}"><a href="#${id}">${t}</a></li>`).join('\n');
  const real = SPECIMENS.filter((s) => !['MNA', 'none'].includes(s.id));
  V.picker = `<button data-s="all" aria-pressed="false">All five together</button>` + real.map((s, i) => `<button data-s="${s.id}" aria-pressed="${i === 0}">${s.no}</button>`).join('');
  V.specimen = skeletonSVG({ has: real[0].has, title: 'What survives of ' + real[0].no }) + `<div class="key"><span><i class="k1"></i>preserved</span><span><i class="k2"></i>partly</span><span><i class="k0"></i>lost</span></div><div id="specsay" aria-live="polite">${specimenText(real[0], cite)}</div>`;
  V.skeleton = skeletonSVG({ interactive: true, title: 'Skeleton of Dilophosaurus. Every bone is a button.' });
  V.bone0 = boneText('crest', cite); V.nbones = Object.keys(BONES_INFO).length;
  V.bonelist = Object.values(BONES_INFO).map((b) => `<dt>${b.n}</dt><dd>${b.t} ${cite(b.src)}</dd>`).join('\n');
  V.crest = crestSVG(35); V.arms = armsSVG(Object.keys(INJURY), { title: 'The arms of UCMP 37302' });
  V.armlist = '<ol>' + Object.entries(INJURY).map(([k, j]) => `<li data-injury="${k}"><b>${j.bone}.</b> ${j.what}. <span>${j.why}</span></li>`).join('') + '</ol>';
  V.reach = reachSVG(28, 30); V.size = sizeSVG(372); V.tracks = tracksSVG(33, 260); const L = TREES.length - 1;
  V.tree = treeSVG(L); V.treepick = TREES.map((t, i) => `<button data-t="${i}" aria-pressed="${i === L}">${t.y}</button>`).join(''); V.treesay = TREES[L].s + ' ' + cite(TREES[L].src); TREES.forEach((t) => cite(t.src));
  V.fauna = [
    ['sarahsaurus', 'Sarahsaurus', 'A long-necked plant-eater, about 4.3 m long and light for it at some 113 kg, with small, powerful, big-clawed hands.', ['rowe2011', 'marshrowe2018', 'ut2010']],
    ['syntarsus', '“Syntarsus” <span>kayentakatae</span>', 'A slim theropod with a pair of low crests of its own. The name has been taken by a beetle, and nobody has agreed on a replacement.', ['rowe1989', 'tykoski1998', 'marshrowe2020']],
    ['scutellosaurus', 'Scutellosaurus', 'A plant-eater a little over a metre long, in hundreds of small armour plates. About 80 specimens are known, more than of any other backboned land animal in the formation.', ['colbert1981', 'breeden2020', 'breeden2021']],
    ['kayentatherium', 'Kayentatherium', 'Furry, gnawing, the size of a beagle, and nearly a mammal. One was found with at least 38 tiny young.', ['kermack1982', 'hoffman2018']],
    ['calsoyasuchus', 'Calsoyasuchus', 'A crocodile relative with a long narrow snout, known from one skull. The body here is borrowed.', ['tykoski2002']],
    ['kayentachelys', 'Kayentachelys', 'One of the earliest turtles that would not look odd in a pond today.', ['gaffney1987', 'gaffneyjenkins2010']],
  ].map(([k, n, t, s]) => `<article><div>${portrait(k)}</div><h3>${n}</h3><p>${t} ${cite(s)}</p></article>`).join('\n');
  const c = {}; for (const s of SOURCES) c[s.read] = (c[s.read] || 0) + 1;
  V.readcounts = `We read ${c.full} from beginning to end and the relevant parts of ${c.part} more. For ${c.abstract} we have only the abstract or catalogue record, and ${c.via} we know through later papers that cite them. ${SOURCES.filter((s) => s.oa).length} are free to read.`;
  V.topics = Object.entries(TOPICS).map(([k, t]) => `<option value="${k}">${t}</option>`).join('');
  V.bib = SOURCES.map((s) => { const url = s.doi ? 'https://doi.org/' + s.doi.replace(/</g, '%3C').replace(/>/g, '%3E') : s.url; return `<li id="s-${s.k}" data-t="${s.topics.join(' ')}"${s.oa ? ' data-oa' : ''}><p>${esc(s.a)} (${s.y}). ${url ? `<a href="${esc(url)}">${esc(s.t)}</a>` : `<b>${esc(s.t)}</b>`}. ${esc(s.j)}.</p><p class="note">${esc(s.note)} <span>${READ[s.read]}${s.oa ? ' Free to read.' : ''}</span></p></li>`; }).join('\n');
  h = h.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in V)) throw new Error('no value for ' + m); return V[k]; });
  h = h.replace(/\[\[([\w;]+)\]\]/g, (_, k) => cite(k.split(';')));
  h = h.replace(' data-rail="', ' data-rail="').replace(/ data-w="\d+">\n<h2/g, '>\n<h2');
  coverage(real); return h.replace('<html lang="en">', '<html lang="en">\n<!-- Baked by tools/bake.mjs from tools/page.html. Edit that, not this. -->');
}
void BONES;
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const h = bake(); const idle = SOURCES.filter((s) => !cited.has(s.k)).map((s) => s.k);
  if (process.argv.includes('--check')) { const ok = readFileSync(OUT, 'utf8') === h; console.log(ok ? '✓ index.html is current' : '✗ index.html is stale: run node tools/bake.mjs'); process.exit(ok ? 0 : 1); }
  writeFileSync(OUT, h); console.log((h.length / 1024).toFixed(0) + ' KB,', cited.size, 'cited on the page; not cited in the text:', idle.join(' ') || 'none');
}
