// node cell/gaze/gaze.selftest.mjs — known answers for the gazing window's arithmetic.
import assert from 'node:assert/strict';
import { clean, parseFasta, revcomp, sixFrames, gcTracks, period3, lagIdentity, chooseK, dotMatches, translate, parseFeatureTable, parseFeatureRows, frameIndex, unannotatedOrfs } from './gaze.js';

let seed = 7;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // mulberry32
const random = (n, w = [0.25, 0.25, 0.25, 0.25]) => { let s = ''; for (let i = 0; i < n; i++) { let r = rnd(), k = 0; while (r > w[k] && k < 3) r -= w[k++]; s += 'ACGT'[k]; } return s; };

assert.equal(clean('acgu-n x\n'), 'ACGTNN');
assert.deepEqual(parseFasta('>id desc\nACG\nTTn\n'), { header: 'id desc', seq: 'ACGTTN' });
assert.equal(revcomp('AACGTN'), 'NACGTT');
assert.equal(translate('ATGGCCTAAGG'), 'MA*');
assert.equal(translate('NATGTGA', 1), 'M*');

// Six frames: a stop-free 600-nt stretch in frame +1 between two TAAs.
{
  const open = 'GCT'.repeat(200);
  const seq = 'TAA' + open + 'TAA' + 'GC';
  const fr = sixFrames(seq, ['TAA', 'TAG', 'TGA'], 300);
  assert.deepEqual(fr.map(f => f.label), ['+1', '+2', '+3', '−1', '−2', '−3']);
  assert.deepEqual(fr[0].stops, [0, 603]);
  assert.deepEqual(fr[0].orfs, [{ start: 3, end: 603 }]);
  // dropping a stop from the code fuses what it had split: the recoding test
  const split = 'GCT'.repeat(100) + 'TGA' + 'GCT'.repeat(100);
  assert.equal(sixFrames(split, ['TAA', 'TAG', 'TGA'], 400)[0].orfs.length, 0);
  assert.deepEqual(sixFrames(split, ['TAA', 'TAG'], 400)[0].orfs, [{ start: 0, end: 603 }]);
  // reverse strand: TTA on the forward string is TAA read backwards
  assert.deepEqual(sixFrames('GCTTTAGCT', ['TAA'], 300)[3].stops, [3]);
}

// GC: half of ACGT is G or C; skew is +1 on all-G, −1 on all-C.
{
  const t = gcTracks('ACGT'.repeat(500), 400, 100);
  assert.ok(t.gc.every(v => Math.abs(v - 0.5) < 1e-9));
  assert.equal(gcTracks('G'.repeat(600), 500, 50).skew[0], 1);
  assert.equal(gcTracks('C'.repeat(600), 500, 50).skew[0], -1);
}

// Period 3: a codon-biased string scores far above shuffled letters.
{
  let coding = '';
  for (let i = 0; i < 600; i++) coding += 'ACGT'[rnd() < 0.7 ? 2 : Math.floor(rnd() * 4)] + random(1) + 'ACGT'[rnd() < 0.7 ? 3 : Math.floor(rnd() * 4)];
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  const hi = mean(period3(coding).p), lo = mean(period3(random(1800)).p);
  assert.ok(hi > 20 && lo < 3, `period3 coding ${hi.toFixed(1)} vs random ${lo.toFixed(1)}`);
}

// Lag identity: a 36-nt unit repeated in tandem peaks at 36 and 72, not at 35.
{
  const unit = random(36), L = lagIdentity(unit.repeat(20), 80);
  assert.ok(L.excess[35] > 0.6 && L.excess[71] > 0.6 && L.excess[34] < 0.2);
  const flat = lagIdentity(random(20000), 30);
  assert.ok(Math.abs(flat.expected - 0.25) < 0.01 && flat.excess.every(v => Math.abs(v) < 0.02));
}

// Dot plot: a planted direct repeat and a planted inverted repeat are both found, at the right offsets.
{
  assert.equal(chooseK(64000), 14);
  assert.equal(chooseK(2000), 9);
  const a = random(3000), rep = random(60), b = random(2000), c = random(1500);
  const seq = a + rep + b + rep + c + revcomp(rep) + random(1000);
  const d = dotMatches(seq, 12);
  const i0 = a.length, j0 = a.length + rep.length + b.length, r0 = j0 + rep.length + c.length;
  let f = 0, v = 0;
  for (let p = 0; p < d.fwd.length; p += 2) if (d.fwd[p] >= i0 && d.fwd[p] < i0 + 60 && d.fwd[p + 1] - d.fwd[p] === j0 - i0) f++;
  for (let p = 0; p < d.inv.length; p += 2) if (d.inv[p] >= i0 && d.inv[p] < i0 + 60 && d.inv[p + 1] >= r0 && d.inv[p + 1] < r0 + 60) v++;
  assert.equal(f, 60 - 12 + 1);
  assert.ok(v >= 60 - 12 + 1, `inverted matches ${v}`);
  assert.ok(d.fwd.length / 2 < 400, 'chance matches stay sparse');
  const quiet = dotMatches(random(48000));
  assert.ok(quiet.fwd.length / 2 < 80 && quiet.inv.length / 2 < 80, `noise at the chosen k: ${quiet.fwd.length / 2}, ${quiet.inv.length / 2}`);
}

// Feature table: strands, the gene/CDS merge, partial marks, and the unannotated-frame filter.
{
  const ft = ['>Feature ref|X|', '275\t>1\tgene', '\t\t\tgene\tumpG', '275\t>1\tCDS', '\t\t\tproduct\tnucleotidase',
    '<400\t900\tgene', '\t\t\tlocus_tag\tb0001', '1000\t1076\ttRNA', '\t\t\tproduct\ttRNA-Gly'].join('\n');
  const f = parseFeatureTable(ft);
  assert.equal(f.length, 3);
  assert.deepEqual([f[0].start, f[0].end, f[0].strand, f[0].name, f[0].type], [0, 275, -1, 'umpG', 'CDS']);
  assert.deepEqual([f[1].start, f[1].end, f[1].strand, f[1].name], [399, 900, 1, 'b0001']);
  assert.equal(f[2].name, 'tRNA-Gly');
  const rows = parseFeatureRows(ft + '\n2000\t2100\tCDS\n2200\t2500\n\t\t\tproduct\tjoined');
  assert.deepEqual(rows.map(r => r.parts), [1, 1, 1, 1, 2]);
  assert.deepEqual(rows.map(r => r.partial), [true, true, true, false, false]);
  const frames = [{ label: '+1', orfs: [{ start: 0, end: 270 }, { start: 2000, end: 2900 }] }];
  assert.deepEqual(unannotatedOrfs(frames, f), [{ start: 2000, end: 2900, label: '+1' }]);
}

// frameIndex agrees with sixFrames: plant a gene on each strand and find its row stop-free.
{
  const codons = ['GCT', 'GAA', 'AAA', 'CTG', 'GGT', 'ACC', 'TTC', 'CAG'];
  let gene = ''; for (let i = 0; i < 150; i++) gene += codons[Math.floor(rnd() * codons.length)];
  for (const strand of [1, -1]) for (const pad of [100, 101, 102]) {
    const seq = random(pad) + (strand === 1 ? gene : revcomp(gene)) + random(120);
    const g = { strand, start: pad, end: pad + gene.length };
    for (const ss of [pad + 30, pad + 31, pad + 32]) {
      const snip = seq.slice(ss, ss + 240), fr = sixFrames(snip, ['TAA', 'TAG', 'TGA'], 1e9);
      assert.equal(fr[frameIndex(g, ss)].stops.length, 0, `strand ${strand} pad ${pad} ss ${ss}`);
    }
  }
}

console.log('gaze.selftest: ok');
