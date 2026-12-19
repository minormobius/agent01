// node cell/gaze/drill/drill.selftest.mjs — the baked problem set is what it claims, offline.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { sixFrames, revcomp } from '../gaze.js';

const set = JSON.parse(fs.readFileSync(new URL('./items.json', import.meta.url), 'utf8'));
const items = set.items, by = cls => items.filter(i => i.cls === cls);

assert.equal(items.length, 320);
assert.deepEqual(['cds', 'trna', 'rrna', 'crispr', 'rna', 'none'].map(c => by(c).length), [120, 40, 40, 40, 40, 40]);
assert.equal(new Set(items.map(i => i.id)).size, items.length, 'ids are unique');
assert.equal(new Set(items.map(i => i.seq)).size, items.length, 'no stretch appears twice');
for (const i of items) {
  assert.match(i.seq, /^[ACGTN]{240}$/, i.id);
  assert.ok(set.genomes.includes(i.acc) && i.start >= 1 && i.org && i.name, i.id);
  if (i.cls !== 'none') assert.ok(i.f[0] >= 0 && i.f[1] <= 240 && i.f[1] - i.f[0] >= 60, `${i.id} feature span`);
}

// Every coding answer is checkable: its reading frame has no stop, and it is the only such
// frame often enough that the drill is learnable but not always trivial.
let unique = 0;
for (const i of by('cds')) {
  const fr = sixFrames(i.seq, ['TAA', 'TAG', 'TGA'], 1e9);
  assert.equal(fr[i.fi].stops.length, 0, `${i.id} answer frame is open`);
  assert.equal((i.strand === 1) === (i.fi < 3), true, `${i.id} strand matches frame`);
  if (fr.filter(f => f.stops.length === 0).length === 1) unique++;
}
assert.ok(unique >= 60 && unique < 120, `${unique} of 120 coding stretches have exactly one open frame`);

// tRNA genes sit whole near the middle; CRISPR stretches really repeat their unit.
for (const i of by('trna')) assert.ok(i.f[1] - i.f[0] <= 130 && i.f[0] >= 40 && i.f[1] <= 200, `${i.id} placement`);
for (const i of by('crispr')) {
  assert.ok(i.unit.length >= 18, i.id);
  assert.ok(i.seq.split(i.unit).length - 1 >= 3, `${i.id} unit recurs`);
}
// The other-RNA class holds all four kinds, and stretches with nothing annotated carry no span.
assert.deepEqual([...new Set(by('rna').map(i => i.kind))].sort(), ['RNase P RNA', 'riboswitch', 'signal recognition particle RNA', 'tmRNA']);
assert.deepEqual([...new Set(by('rrna').map(i => i.kind))].sort(), ['16S', '23S', '5S']);
assert.ok(by('none').every(i => i.f === null));
// The 16S landmarks the page teaches do occur in the set, on one strand or the other.
const marks = [/GTGCCAGC[AC]GCCGCGGTAA/, /ATTAGATACCC/, /ACACACCGCCCGT/, /AAGTCGTAACAAGG/]; // present in the 16S of 8, 9, 9 and 9 of the nine genomes
const has = i => marks.some(m => m.test(i.seq) || m.test(revcomp(i.seq)));
assert.ok(by('rrna').filter(has).length >= 2, 'a 16S landmark appears');
assert.equal(items.filter(i => i.cls !== 'rrna' && has(i)).length, 0, 'and only in rRNA');

console.log(`drill.selftest: ok (${unique} of 120 coding stretches have a single open frame)`);
