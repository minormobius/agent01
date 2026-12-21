// node gaze/cards/deck.selftest.mjs — every baked example still shows what its pattern says,
// and every sentence the page can put on the back of a card can be formed. Offline.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { CHECK } from './criteria.js';
import { FAMILIES, PATTERNS, choices, isRight, loomHref, windowHref } from './patterns.js';

const deck = JSON.parse(fs.readFileSync(new URL('./deck.json', import.meta.url), 'utf8'));
const by = {}; for (const c of deck.cards) (by[c.p] ??= []).push(c);

assert.deepEqual(Object.keys(by).sort(), Object.keys(PATTERNS).sort(), 'the deck and patterns.js name the same patterns');
assert.deepEqual(Object.keys(CHECK).sort(), Object.keys(PATTERNS).sort(), 'every pattern has a check');
assert.equal(new Set(deck.cards.map(c => c.id)).size, deck.cards.length, 'ids are unique');
for (const [p, def] of Object.entries(PATTERNS)) {
  assert.ok(FAMILIES.some(f => f.id === def.family), `${p}: family`);
  assert.ok(by[p].length >= 6, `${p}: only ${by[p].length} examples`);
  assert.ok(new Set(by[p].map(c => c.seq ? c.seq.slice(0, 80) : c.acc + c.start)).size === by[p].length, `${p}: the same letters twice`);
  for (const k of ['name', 'what', 'why', 'matters']) assert.ok(def[k] && def[k].length > (k === 'name' ? 3 : 10), `${p}.${k}`);
}

for (const c of deck.cards) {
  if (c.seq) { assert.equal(c.seq.length, c.len, `${c.id}: length`); assert.match(c.seq, /^[ACGT]+$/, `${c.id}: letters`); }
  else { const words = c.counts.reduce((s, n) => s + n, 0); assert.ok(c.counts.length === 1024 && words <= c.len / 5 && words >= c.len / 5 - 10, `${c.id}: ${words} words`); } // a word holding a letter other than A, C, G, T is not counted
  assert.ok(c.start >= 1 && /^[A-Z]{2}_?\d+\.\d+$/.test(c.acc) && c.org, `${c.id}: where it is from`);
  let facts; assert.doesNotThrow(() => { facts = CHECK[c.p](c); }, `${c.id}: no longer shows ${c.p}`);
  const said = PATTERNS[c.p].fact(c, facts);
  assert.ok(!/undefined|NaN|null|\[object/.test(said), `${c.id}: ${said}`);
  // exactly one of the choices offered is right, and no other pattern in the family also passes
  const ch = choices(PATTERNS[c.p].family);
  assert.equal(ch.filter(x => isRight(x, c)).length, 1, `${c.id}: one right answer`);
  const fam = PATTERNS[c.p].family;
  if (fam !== 'frames' && fam !== 'letters') assert.match(loomHref(c), new RegExp(`^\\.\\./loom/#acc=${c.acc.replace('.', '\\.')}&start=${c.start}&len=${c.len}&k=\\d`), `${c.id}: loom link`);
  else assert.equal(loomHref(c), null);
  assert.match(windowHref(c), /^\.\.\/window\/#acc=[\w.]+&start=\d+&len=\d+$/);
}

// Within a family the patterns exclude one another: no example passes a sibling's check.
// (A sibling that needs an answer the card does not carry is skipped; cut cards are told
// apart by which cut, already covered above.)
for (const c of deck.cards) for (const [q, def] of Object.entries(PATTERNS)) {
  if (q === c.p || def.family !== PATTERNS[c.p].family) continue;
  if (['slant', 'stripe-jump', 'strand-switch', 'broken-row', 'one-strand', 'clean-cut', 'trna', 'gene-start', 'gene-inside'].includes(q)) continue;
  let also = true; try { CHECK[q](c); } catch { also = false; }
  assert.ok(!also, `${c.id} also passes ${q}`);
}

// The three cuts are right equally often, so "cut 1" is not a strategy.
const cuts = [0, 1, 2].map(k => by['clean-cut'].filter(c => c.ans.cut === k).length);
assert.ok(cuts.every(n => n === cuts[0]), `clean cuts ${cuts}`);
// Slants lean both ways.
assert.ok(by.slant.some(c => c.view.w < c.ans.unit) && by.slant.some(c => c.view.w > c.ans.unit), 'slants lean both ways');
// The sentence about transfer RNAs: letters from the end of GTTCRA to the end of the gene.
const tail = by.trna.map(c => c.ans.f[1] - (CHECK.trna(c).arm + 6));
assert.ok(Math.min(...tail) >= 15 && Math.max(...tail) <= 18, `GTTCRA to the end: ${Math.min(...tail)} to ${Math.max(...tail)}`);
// Strand switches come in both kinds.
assert.ok(by['strand-switch'].some(c => c.ans.strands[0] < 0) && by['strand-switch'].some(c => c.ans.strands[0] > 0), 'both kinds of switch');
// Small enough to ship.
const bytes = fs.statSync(new URL('./deck.json', import.meta.url)).size;
assert.ok(bytes < 400_000, `deck.json is ${bytes} bytes`);

console.log(`deck selftest: ${deck.cards.length} examples of ${Object.keys(by).length} patterns from ${deck.genomes.length} genomes, all passed · GTTCRA to the end of a tRNA: ${Math.min(...tail)}–${Math.max(...tail)} letters`);
