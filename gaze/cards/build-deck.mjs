// node gaze/cards/build-deck.mjs [--cache <dir>]
//
// Bakes deck.json: real examples of each pattern in patterns.js, cut from the nine reference
// genomes the drills use plus the minimal cell JCVI-syn3A (for the reassigned stop codon).
// A candidate is proposed from NCBI's annotation and kept only if the pattern's arithmetic
// check in criteria.js passes on its letters, so every card shows what its name says.
// Deterministic: fixed seed, pinned accessions. Network: NCBI E-utilities, two requests a genome.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFasta, parseFeatureRows, revcomp } from '../gaze.js';
import { tally, packets } from '../loom/loom.js';
import { CHECK, copies, spacings, cutStops, SD } from './criteria.js';

const GENOMES = ['NC_008532.1', 'NC_002754.1', 'NC_000909.1', 'NC_003888.3', 'NC_000911.1', 'NC_006461.1', 'NC_013967.1', 'NC_004663.1', 'NC_003030.1', 'CP016816.2'];
// CRISPR arrays whose copies are evenly spaced are the minority, so four more are pinned here:
// each is fetched as a slice with 1,500 letters either side, and must carry NCBI's CRISPR annotation.
const ARRAYS = [['NC_008463.1', 2926520, 2927267], ['NC_008463.1', 2935917, 2937205], ['NC_004547.2', 4124152, 4125860], ['NC_002939.5', 1521847, 1530540]];
const HIGH = new Set(['NC_003888.3', 'NC_006461.1', 'NC_013967.1']), CODE4 = 'CP016816.2'; // G+C above 60%; reads TGA as tryptophan
const PER = { stripes: 8, slant: 8, staggered: 8, static: 8, 'codon-stripes': 8, 'stripe-jump': 8, 'no-stripes': 8, 'clean-cut': 12, 'no-clean-cut': 8,
  'one-strand': 6, 'strand-switch': 6, 'no-long-bars': 6, 'broken-row': 6, 'bars-everywhere': 6, 'at-rich': 6, 'gc-rich': 6, balanced: 6, trna: 10, 'gene-start': 10, 'gene-inside': 8 };
const E = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
const here = path.dirname(fileURLToPath(import.meta.url));
const ci = process.argv.indexOf('--cache');
const cache = ci > 0 ? process.argv[ci + 1] : path.join(os.tmpdir(), 'gaze-drill-cache');
fs.mkdirSync(cache, { recursive: true });

let seed = 20261220;
const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

async function cached(name, url) {
  const f = path.join(cache, name);
  if (!fs.existsSync(f)) {
    const r = await fetch(url);
    if (!r.ok) throw new Error(`${url} answered ${r.status}`);
    fs.writeFileSync(f, await r.text());
    await new Promise(res => setTimeout(res, 500));
  }
  return fs.readFileSync(f, 'utf8');
}

const pools = Object.fromEntries(Object.keys(PER).map(k => [k, []]));
const tryCard = (p, card) => { try { card.facts = CHECK[p](card); card.p = p; pools[p].push(card); return true; } catch { return false; } };

// A CRISPR array written in rows: at its own spacing (stripes), one letter off (slanted: two off no longer reads as a lean), or,
// when its spacers are of unequal length, at the middle spacing (stripes that stagger).
function rowsCards(seq, arrays, card) {
  for (const f of arrays) {
    if (f.end - f.start < 600) continue;
    const arr = seq.slice(f.start, f.end), cp = copies(arr);
    if (!cp || cp.pos.length < 6) continue;
    const sp = spacings(cp.pos), even = sp.share >= 0.75 && sp.hi - sp.lo <= 2;
    const unit = even ? sp.mode : sp.median, rows = Math.max(16, Math.min(24, Math.ceil(arr.length / unit) + 5)), len = rows * unit;
    for (let n = 0; n < (even ? Math.max(6, Math.min(12, Math.round(arr.length / len * 2))) : 24); n++) { // few uneven arrays wander visibly: try more windows of each
      const lo = Math.max(0, f.start - (rows - Math.min(rows - 4, Math.floor(arr.length / unit))) * unit), hi = Math.max(lo, f.end - Math.floor(rows * 0.7) * unit);
      const ss = Math.max(0, Math.min(seq.length - len, int(lo, hi)));
      if ((Math.min(f.end, ss + len) - Math.max(f.start, ss)) / len < 0.6) continue;
      if (!even) tryCard('staggered', card(ss, len, 0, { view: { w: unit }, ans: {} }));
      else if (n % 2 === 0) tryCard('stripes', card(ss, len, 0, { view: { w: unit }, ans: { unit } }));
      else tryCard('slant', card(ss, len, 0, { view: { w: unit + [-1, 1][int(0, 1)] }, ans: { unit } }));
    }
  }
}

for (const [acc, a, b] of ARRAYS) {
  const from = a - 1500, q = `db=nuccore&id=${acc}&seq_start=${from}&seq_stop=${b + 1500}&retmode=text`;
  const fa = parseFasta(await cached(`${acc}_${from}.fa`, `${E}efetch.fcgi?${q}&rettype=fasta`));
  const arrays = parseFeatureRows(await cached(`${acc}_${from}.ft`, `${E}efetch.fcgi?${q}&rettype=ft`)).filter(f => f.type === 'repeat_region' && f.q.rpt_family === 'CRISPR');
  if (!arrays.length) throw new Error(`${acc}:${a}-${b} carries no CRISPR annotation`);
  const org = fa.header.replace(/^\S+\s*/, '').replace(/,.*$/, '').replace(/ (chromosome( \w+)?|DNA)$/, '');
  rowsCards(fa.seq, arrays, (ss, len, rc, extra) => ({ acc, org, start: from + ss, len, rc: 0, seq: fa.seq.slice(ss, ss + len), ...extra }));
  console.log(`${acc}:${a}`.padEnd(22), org);
}

for (const acc of GENOMES) {
  const q = `db=nuccore&id=${acc}&retmode=text`;
  const fa = parseFasta(await cached(`${acc}.fa`, `${E}efetch.fcgi?${q}&rettype=fasta`));
  const rows = parseFeatureRows(await cached(`${acc}.ft`, `${E}efetch.fcgi?${q}&rettype=ft`));
  const seq = fa.seq, N = seq.length, org = fa.header.replace(/^\S+\s*/, '').replace(/,.*$/, '').replace(/ (chromosome( \w+)?|DNA)$/, '');
  const clean = f => f.parts === 1 && !f.partial && !('pseudo' in f.q) && !('pseudogene' in f.q) && !('transl_except' in f.q) && !('ribosomal_slippage' in f.q);
  const cds = rows.filter(f => f.type === 'CDS' && clean(f) && (f.end - f.start) % 3 === 0).sort((a, b) => a.start - b.start);
  const allCds = rows.filter(f => f.type === 'CDS').sort((a, b) => a.start - b.start);
  const rrna = rows.filter(f => f.type === 'rRNA' && !f.partial), trna = rows.filter(f => f.type === 'tRNA' && !f.partial && f.end - f.start <= 95);
  const crispr = rows.filter(f => f.type === 'repeat_region' && f.q.rpt_family === 'CRISPR');
  const name = f => f.q.gene || f.q.product || f.q.locus_tag || f.type;
  // a card: letters [ss, ss+len) of the record, reverse-complemented if rc, so that seq[0] is record letter `start`
  const card = (ss, len, rc, extra) => ({ acc, org, start: ss + 1, len, rc: rc ? 1 : 0, seq: rc ? revcomp(seq.slice(ss, ss + len)) : seq.slice(ss, ss + len), ...extra });
  const genesIn = (ss, len) => allCds.filter(f => f.end > ss + 30 && f.start < ss + len - 30).map(f => ({ s: Math.max(0, f.start - ss), e: Math.min(len, f.end - ss), d: f.strand, n: name(f) }));
  const overlaps = (list, a, b) => list.some(f => f.end > a && f.start < b);

  // ---- rows of letters: a CRISPR array, and no repeat ----
  rowsCards(seq, crispr, card);
  for (let n = 0; n < 6; n++) {
    const ss = int(0, N - 1600);
    if (overlaps(crispr, ss - 200, ss + 1800)) continue;
    const w = int(58, 74); // the widths the repeat cards are drawn at, so the shape of the picture gives nothing away
    tryCard('static', card(ss, w * 22, 0, { view: { w }, ans: {} }));
  }

  // ---- rows of sixty coloured by G+C, in the three GC-rich genomes ----
  if (HIGH.has(acc)) {
    for (const f of shuffle(cds.filter(f => f.end - f.start >= 1400)).slice(0, 40)) tryCard('codon-stripes', card(int(f.start + 60, f.end - 60 - 1200), 1200, 0, { view: {}, ans: { gene: name(f), strand: f.strand } }));
    for (let i = 0; i + 1 < cds.length; i++) {
      const a = cds[i], b = cds[i + 1];
      if (Math.abs(b.start - a.end) > 30 || a.end - a.start < 700 || b.end - b.start < 700) continue;
      const mid = Math.round((a.end + b.start) / 2), at = int(450, 750);
      tryCard('stripe-jump', card(mid - at, 1200, 0, { view: {}, ans: { at, genes: [name(a), name(b)], strands: [a.strand, b.strand] } }));
    }
    for (const f of rrna.filter(f => f.end - f.start >= 1300)) tryCard('no-stripes', card(int(f.start, f.end - 1200), 1200, 0, { view: {}, ans: { what: name(f) } }));
  }

  // ---- one stretch cut three ways ----
  if (acc !== CODE4) {
    for (const f of shuffle(cds.filter(f => f.end - f.start >= 800)).slice(0, 60)) {
      const ss = int(f.start + 60, f.end - 60 - 600), c = card(ss, 600, f.strand < 0, { view: {}, ans: { gene: name(f) } });
      c.ans.cut = cutStops(c.seq).indexOf(0);
      if (c.ans.cut >= 0) tryCard('clean-cut', c);
    }
    for (const f of shuffle(rrna.filter(f => f.end - f.start >= 700)).slice(0, 6)) tryCard('no-clean-cut', card(int(f.start, f.end - 600), 600, f.strand < 0, { view: {}, ans: { what: name(f) } }));
    for (const f of shuffle(crispr.filter(f => f.end - f.start >= 700)).slice(0, 2)) tryCard('no-clean-cut', card(int(f.start, f.end - 600), 600, 0, { view: {}, ans: { what: 'a CRISPR array' } }));
  }

  // ---- six reading frames over 4,500 letters ----
  const LEN = 4500;
  for (let n = 0; n < 2500; n++) {
    const ss = int(0, N - LEN), g = genesIn(ss, LEN), cov = d => g.filter(x => x.d === d).reduce((s, x) => s + x.e - x.s, 0) / LEN;
    if (overlaps(crispr, ss, ss + LEN)) continue;
    if (acc === CODE4) {
      const big = g.filter(x => x.e - x.s >= 0.7 * LEN)[0];
      if (!big) continue;
      const f = allCds.find(f => name(f) === big.n && f.end > ss && f.start < ss + LEN), row = (big.d > 0 ? 0 : 3) + (((f.start - ss) % 3) + 3) % 3;
      tryCard('broken-row', card(ss, LEN, 0, { view: {}, ans: { row, gene: [big.s, big.e], genes: g } }));
    } else if (HIGH.has(acc)) {
      if (pools['bars-everywhere'].filter(c => c.acc === acc).length < 12) tryCard('bars-everywhere', card(ss, LEN, 0, { view: {}, ans: { genes: g } }));
    } else if (overlaps(rrna, ss, ss + LEN)) {
      const r = rrna.filter(f => f.end > ss && f.start < ss + LEN).reduce((s, f) => s + Math.min(f.end, ss + LEN) - Math.max(f.start, ss), 0) / LEN;
      if (r >= 0.8 && !g.length) tryCard('no-long-bars', card(ss, LEN, 0, { view: {}, ans: { what: 'ribosomal RNA genes', genes: g, rna: rrna.filter(f => f.end > ss && f.start < ss + LEN).map(f => ({ s: Math.max(0, f.start - ss), e: Math.min(LEN, f.end - ss), d: f.strand, n: (name(f).match(/\b(5S|16S|23S)\b/) || [name(f)])[0] })) } }));
    } else if (g.length >= 3 && cov(1) + cov(-1) >= 0.8) {
      if (cov(1) === 0 || cov(-1) === 0) { if (pools['one-strand'].filter(c => c.acc === acc).length < 8) tryCard('one-strand', card(ss, LEN, 0, { view: {}, ans: { strand: cov(1) ? 1 : -1, genes: g } })); continue; }
      // a single point with one strand's genes on its left and the other's on its right
      const first = g[0].d, k = g.findIndex(x => x.d !== first);
      if (k < 1 || g.slice(k).some(x => x.d === first)) continue;
      const at = Math.round((g[k - 1].e + g[k].s) / 2);
      if (at < 1500 || at > 3000) continue;
      tryCard('strand-switch', card(ss, LEN, 0, { view: {}, ans: { at, strands: [first, -first], genes: g } }));
    }
  }
  // rRNA operons are few and short: aim windows at them directly
  if (!HIGH.has(acc) && acc !== CODE4) for (const f of rrna.filter(f => f.end - f.start >= 2500)) for (const d of [-1400, -1000, -600]) {
    const ss = Math.max(0, Math.min(N - LEN, f.start + d)), g = genesIn(ss, LEN), rr = rrna.filter(x => x.end > ss && x.start < ss + LEN);
    if (g.length || rr.reduce((s, x) => s + Math.min(x.end, ss + LEN) - Math.max(x.start, ss), 0) / LEN < 0.8) continue;
    tryCard('no-long-bars', card(ss, LEN, 0, { view: {}, ans: { what: 'ribosomal RNA genes', genes: g, rna: rr.map(x => ({ s: Math.max(0, x.start - ss), e: Math.min(LEN, x.end - ss), d: x.strand, n: (name(x).match(/\b(5S|16S|23S)\b/) || [name(x)])[0] })) } }));
  }

  // ---- chaos game of 20,000 letters, five letters a word: only the counts are kept ----
  if (acc !== CODE4) for (let n = 0; n < 8; n++) {
    const ss = int(0, N - 20000), counts = [...tally(packets(seq.slice(ss, ss + 20000), 5), 5)], c = { acc, org, start: ss + 1, len: 20000, rc: 0, counts, view: { k: 5 }, ans: {} };
    for (const p of ['at-rich', 'gc-rich', 'balanced']) if (tryCard(p, c)) break;
  }

  // ---- letters: ninety at a time ----
  if (acc !== CODE4) {
    for (const f of shuffle([...trna]).slice(0, 12)) {
      const len = 96, pad = Math.floor((len - (f.end - f.start)) / 2), ss = Math.max(0, Math.min(N - len, f.start - pad)), rc = f.strand < 0;
      const a = rc ? ss + len - f.end : f.start - ss;
      tryCard('trna', card(ss, len, rc, { view: {}, ans: { f: [a, a + f.end - f.start], what: name(f) } }));
    }
    for (const f of shuffle(cds.filter(f => f.end - f.start >= 600)).slice(0, 400)) {
      const len = 90, at = int(40, 50), rc = f.strand < 0, ss = rc ? f.end + at - len : f.start - at;
      if (ss < 0 || ss + len > N) continue;
      const c = card(ss, len, rc, { view: {}, ans: { start: at, gene: name(f) } });
      SD.lastIndex = 0; let m, sd = null;
      while ((m = SD.exec(c.seq))) { if (at - (m.index + 5) >= 4 && at - (m.index + 5) <= 10) sd = [m.index, m.index + 5]; SD.lastIndex = m.index + 1; }
      if (sd) { c.ans.sd = sd; tryCard('gene-start', c); }
    }
    for (const f of shuffle(cds.filter(f => f.end - f.start >= 900)).slice(0, 20)) {
      const ss = int(f.start + 300, f.end - 300 - 90), c = card(ss, 90, f.strand < 0, { view: {}, ans: { gene: name(f) } });
      c.ans.cut = cutStops(c.seq).indexOf(0);
      if (c.ans.cut >= 0) tryCard('gene-inside', c);
    }
  }
  console.log(acc.padEnd(13), org);
}

// Spread each pattern across genomes, never keep the same letters twice, and keep the kinds
// within a pattern level: the three cuts, slants leaning each way, switches of each sort.
const LEVEL = { 'clean-cut': [3, c => c.ans.cut], slant: [2, c => c.view.w < c.ans.unit], 'strand-switch': [2, c => c.ans.strands[0]] };
const cards = [];
for (const p of Object.keys(PER)) {
  const from = [...new Set(pools[p].map(c => c.acc))], byGenome = new Map(from.map(g => [g, shuffle(pools[p].filter(c => c.acc === g))]));
  const seen = new Set(), picked = [], level = LEVEL[p], had = {};
  for (let round = 0; picked.length < PER[p] && round < 400; round++) for (const g of from) {
    const c = byGenome.get(g)[round];
    if (!c || picked.length >= PER[p]) continue;
    const key = c.seq ? c.seq.slice(0, 80) : c.acc + c.start;
    if (seen.has(key)) continue;
    if (level) { const k = level[1](c); if ((had[k] || 0) >= PER[p] / level[0]) continue; had[k] = (had[k] || 0) + 1; }
    seen.add(key); picked.push(c);
  }
  picked.forEach((c, n) => { c.id = `${p}-${String(n + 1).padStart(2, '0')}`; delete c.facts; cards.push(c); });
  console.log(p.padEnd(16), `${picked.length} of ${pools[p].length} candidates`, picked.length < PER[p] ? '  << SHORT' : '', [...new Set(picked.map(c => c.acc))].length, 'genomes');
}
const out = { made: 'build-deck.mjs', source: 'NCBI RefSeq and GenBank sequence and annotation, via E-utilities', genomes: [...new Set(cards.map(c => c.acc))], cards };
fs.writeFileSync(path.join(here, 'deck.json'), JSON.stringify(out) + '\n');
console.log(`wrote ${cards.length} cards, ${(fs.statSync(path.join(here, 'deck.json')).size / 1024).toFixed(0)} KB`);
