// node proofs/exotic/build-context.mjs           rewrite context.txt
// node proofs/exotic/build-context.mjs --check   exit 1 if context.txt is stale
//
// The exotic deck's chatbot answers from a fixed text: every slide (via deck/slides-text.mjs), the
// release's own summary of family 381 and its six abstracts (from ../data.js and ../abstracts.json, which
// proofs/build.mjs generates). The worker loads this file itself; the browser never sends context.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { slidesText } from '../deck/slides-text.mjs';
import { REFS, GROUPS, plain } from './refs.js';

const here = dirname(fileURLToPath(import.meta.url));
const deck = readFileSync(join(here, 'index.html'), 'utf8');
const dataSrc = readFileSync(join(here, '..', 'data.js'), 'utf8');
const P = JSON.parse(dataSrc.slice(dataSrc.indexOf('{'), dataSrc.lastIndexOf('}') + 1));
const abstracts = JSON.parse(readFileSync(join(here, '..', 'abstracts.json'), 'utf8'));
const fam = P.families.find((f) => f.id === '381');

const out = [];
out.push('# Spheres in higher dimensions and exotic four-spheres: a deck at proofs.mino.mobi/exotic/');
out.push('');
out.push('## The deck, slide by slide');
const slides = slidesText(deck);
out.push(...slides.lines);
out.push('');
out.push(`## Family 381 of the openai/math release (as of ${P.meta.commit}): ${fam.t}`);
out.push(fam.d);
out.push(`Lean: ${fam.lean ? 'the release catalogues a formalized main result' : 'no catalogued Lean proof'}. This site did not run the Lean check.`);
for (const p of fam.papers) {
  out.push('');
  out.push(`### Paper: ${p.t}`);
  const a = abstracts[p.dir]; if (a) out.push(a);
}
out.push('');
out.push('## Bibliography (every link checked against Crossref or arXiv; the slide numbers say where each is used)');
const used = new Map();
for (const m of deck.matchAll(/\n  refs: \[([^\]]*)\]/g)) { const n = deck.slice(0, m.index).match(/\n  ch: '/g).length; for (const k of m[1].match(/'(\w+)'/g).map((x) => x.slice(1, -1))) { if (!used.has(k)) used.set(k, []); used.get(k).push(n); } }
for (const [g, title] of GROUPS) {
  out.push('', `### ${title}`);
  for (const k of Object.keys(REFS)) if (REFS[k].g === g) out.push(`- ${plain(k)} [slides ${(used.get(k) || []).join(', ')}]`);
}
const body = out.join('\n') + '\n';
const file = join(here, 'context.txt');
if (process.argv.includes('--check')) {
  let have = ''; try { have = readFileSync(file, 'utf8'); } catch {}
  if (have !== body) { console.error('context.txt is stale: run node proofs/exotic/build-context.mjs'); process.exit(1); }
  console.log(`context.txt is current (${body.length} chars)`);
} else {
  writeFileSync(file, body);
  console.log(`wrote context.txt: ${slides.count} slides, ${body.length} chars (~${Math.round(body.length / 3.6)} tokens)`);
}
