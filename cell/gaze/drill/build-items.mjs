// node cell/gaze/drill/build-items.mjs [--cache <dir>]
//
// Bakes items.json: 240-letter stretches of nine reference genomes, each labelled by what
// NCBI's annotation says is there. The recipe follows the prokaryotic annotation benchmark
// in "Scaling agentic discovery reveals anomalous biological phenomena" (bioRxiv,
// doi:10.64898/2026.12.17.774882), whose own windows are not published: coding sequence,
// CRISPR, tRNA, rRNA, other structured RNA, and here also stretches with nothing annotated.
//
// The genomes are RefSeq records annotated by NCBI's pipeline, which names riboswitches and
// CRISPR arrays; E. coli K-12 and B. subtilis 168 carry curated annotation that does not, so
// "nothing annotated" would be wrong more often there. Deterministic: fixed seed, pinned
// accessions. Network: NCBI E-utilities only (two requests per genome).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFasta, parseFeatureRows, sixFrames, frameIndex } from '../gaze.js';

const GENOMES = ['NC_008532.1', 'NC_002754.1', 'NC_000909.1', 'NC_003888.3', 'NC_000911.1', 'NC_006461.1', 'NC_013967.1', 'NC_004663.1', 'NC_003030.1'];
const LEN = 240, PER = { cds: 120, trna: 40, rrna: 40, crispr: 40, rna: 40, none: 40 };
const E = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
const here = path.dirname(fileURLToPath(import.meta.url));
const ci = process.argv.indexOf('--cache');
const cache = ci > 0 ? process.argv[ci + 1] : path.join(os.tmpdir(), 'gaze-drill-cache');
fs.mkdirSync(cache, { recursive: true });

let seed = 20261219;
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

// The repeated unit of a CRISPR stretch: the longest word that comes back at least three times.
function repeatUnit(seq) {
  for (let L = 40; L >= 18; L--) {
    const seen = new Map();
    for (let i = 0; i + L <= seq.length; i++) { const w = seq.substr(i, L); if (!seen.has(w)) seen.set(w, []); seen.get(w).push(i); }
    for (const [w, pos] of seen) { let n = 0, last = -1e9; for (const p of pos) if (p - last >= L) { n++; last = p; } if (n >= 3) return w; }
  }
  return null;
}

const pools = { cds: [], trna: [], rrna: [], crispr: [], rna: [], none: [] };
for (const acc of GENOMES) {
  const q = `db=nuccore&id=${acc}&retmode=text`;
  const fa = parseFasta(await cached(`${acc}.fa`, `${E}efetch.fcgi?${q}&rettype=fasta`));
  const rows = parseFeatureRows(await cached(`${acc}.ft`, `${E}efetch.fcgi?${q}&rettype=ft`));
  const seq = fa.seq, org = fa.header.replace(/^\S+\s*/, '').replace(/,.*$/, '').replace(/ (chromosome( \w+)?|DNA)$/, '');
  const item = (cls, ss, f, extra = {}) => ({ cls, seq: seq.slice(ss, ss + LEN), acc, org, start: ss + 1, strand: f ? f.strand : 0,
    f: f ? [Math.max(0, f.start - ss), Math.min(LEN, f.end - ss)] : null, ...extra });
  const centred = f => Math.max(0, Math.min(seq.length - LEN, Math.round((f.start + f.end) / 2 - LEN / 2) + int(-20, 20)));
  const interior = f => int(f.start + 60, f.end - 60 - LEN);

  for (const f of rows) {
    const clean = f.parts === 1 && !f.partial && !('pseudo' in f.q) && !('pseudogene' in f.q);
    if (f.type === 'CDS' && clean && f.end - f.start >= 600 && !('transl_except' in f.q) && !('ribosomal_slippage' in f.q)) {
      const ss = interior(f), fi = frameIndex(f, ss);
      const it = item('cds', ss, f, { name: f.q.product || 'protein', fi });
      if (sixFrames(it.seq, ['TAA', 'TAG', 'TGA'], 1e9)[fi].stops.length === 0) pools.cds.push(it); // a stop here means recoding or a bad record
    } else if (f.type === 'tRNA' && !f.partial && f.end - f.start <= 130) {
      pools.trna.push(item('trna', centred(f), f, { name: f.q.product || 'tRNA' }));
    } else if (f.type === 'rRNA' && !f.partial) {
      const name = f.q.product || 'ribosomal RNA', long = f.end - f.start >= LEN + 130;
      pools.rrna.push(item('rrna', long ? interior(f) : centred(f), f, { name, kind: (name.match(/\b(5S|16S|23S)\b/) || ['rRNA'])[0] }));
    } else if (f.type === 'repeat_region' && f.q.rpt_family === 'CRISPR') {
      const n = f.end - f.start >= 900 ? 3 : f.end - f.start >= 500 ? 2 : 1; // long arrays give more than one stretch
      for (let k = 0; k < n; k++) {
        const ss = f.end - f.start > LEN ? int(f.start, f.end - LEN) : centred(f), it = item('crispr', ss, f, { name: 'CRISPR array' });
        it.unit = repeatUnit(it.seq);
        if (it.unit) pools.crispr.push(it);
      }
    } else if ((f.type === 'regulatory' && f.q.regulatory_class === 'riboswitch') || f.type === 'tmRNA' || (f.type === 'ncRNA' && /RNase_P_RNA|SRP_RNA/.test(f.q.ncRNA_class || ''))) {
      const kind = f.type === 'regulatory' ? 'riboswitch' : f.type === 'tmRNA' ? 'tmRNA' : f.q.ncRNA_class === 'SRP_RNA' ? 'signal recognition particle RNA' : 'RNase P RNA';
      const name = f.type === 'regulatory' ? ((f.q.note || '').match(/^(.*?riboswitch)(?:es)?\b/i) || [0, 'riboswitch'])[1] : f.q.product || kind;
      pools.rna.push(item('rna', f.end - f.start > LEN ? int(f.start, f.end - LEN) : centred(f), f, { name, kind }));
    }
  }
  // stretches at least 20 letters clear of every annotated feature of any type
  const spans = rows.filter(f => f.type !== 'source').map(f => [f.start, f.end]).sort((a, b) => a[0] - b[0]);
  let edge = 0;
  for (const [a, b] of spans) {
    if (a - edge >= LEN + 40) pools.none.push(item('none', int(edge + 20, a - 20 - LEN), null, { name: 'nothing annotated' }));
    edge = Math.max(edge, b);
  }
  console.log(acc.padEnd(13), org);
}

// Balance each class across genomes, and never keep two stretches with the same letters
// (rRNA operons and tRNA genes are often duplicated within a genome).
const items = [];
for (const cls of Object.keys(PER)) {
  const byGenome = new Map(GENOMES.map(g => [g, shuffle(pools[cls].filter(i => i.acc === g))]));
  if (cls === 'rna') for (const [g, list] of byGenome) byGenome.set(g, [...list.filter(i => i.kind !== 'riboswitch'), ...list.filter(i => i.kind === 'riboswitch')]); // the rare kinds first
  const seen = new Set(), picked = [];
  for (let round = 0; picked.length < PER[cls] && round < 200; round++) for (const g of GENOMES) {
    const it = byGenome.get(g)[round];
    if (!it || picked.length >= PER[cls]) continue;
    const key = it.seq.slice(60, 180);
    if (seen.has(key)) continue;
    seen.add(key); picked.push(it);
  }
  picked.forEach((it, n) => { it.id = cls + String(n + 1).padStart(3, '0'); items.push(it); });
  console.log(cls.padEnd(7), `${picked.length} of ${pools[cls].length} candidates`);
}
const out = { made: 'build-items.mjs', source: 'NCBI RefSeq sequence and annotation, via E-utilities', length: LEN, genomes: GENOMES, items };
fs.writeFileSync(path.join(here, 'items.json'), JSON.stringify(out) + '\n');
console.log(`wrote ${items.length} items, ${(fs.statSync(path.join(here, 'items.json')).size / 1024).toFixed(0)} KB`);
