// node gaze/build-tour.mjs [--cache <dir>]
//
// Bakes tour.json: the five short stretches the landing page's introduction draws, so the
// introduction needs no network. Pinned accessions and coordinates; NCBI E-utilities only
// (seven small requests). The quiz item is taken from drill/items.json.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFasta, parseFeatureTable } from './gaze.js';

const E = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
const here = path.dirname(fileURLToPath(import.meta.url));
const ci = process.argv.indexOf('--cache');
const cache = ci > 0 ? process.argv[ci + 1] : path.join(os.tmpdir(), 'gaze-tour-cache');
fs.mkdirSync(cache, { recursive: true });

const STRETCHES = {
  // Phage lambda's immunity region: genes on both strands (N, rexB, rexA, cI; cro, cII, O, P).
  frames: { acc: 'NC_001416.1', start: 34001, len: 6600, genes: true },
  // Lambda gene A, start to stop: one reading frame runs clean, the other two do not.
  codons: { acc: 'NC_001416.1', start: 711, len: 1926 },
  // The CRISPR array beside the cas genes of E. coli K-12: 61 letters from copy to copy.
  repeat: { acc: 'NC_000913.3', start: 2877428, len: 1586 },
  // Two long genes of the minimal cell JCVI-syn3A, which reads TGA as tryptophan.
  recode: { acc: 'CP016816.2', start: 26001, len: 9100, genes: true },
};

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

const out = {};
for (const [key, s] of Object.entries(STRETCHES)) {
  const q = `db=nuccore&id=${s.acc}&seq_start=${s.start}&seq_stop=${s.start + s.len - 1}&retmode=text`;
  const fa = parseFasta(await cached(`${key}.fa`, `${E}efetch.fcgi?${q}&rettype=fasta`));
  if (fa.seq.length !== s.len) throw new Error(`${key}: asked for ${s.len} letters, got ${fa.seq.length}`);
  out[key] = { acc: s.acc, org: fa.header.replace(/^\S+\s*/, '').replace(/, complete genome$/, ''), start: s.start, seq: fa.seq };
  if (s.genes) out[key].genes = parseFeatureTable(await cached(`${key}.ft`, `${E}efetch.fcgi?${q}&rettype=ft`))
    .filter(f => f.type === 'CDS').map(f => ({ s: Math.max(0, f.start), e: Math.min(s.len, f.end), d: f.strand, n: f.name })); // [s, e) from the stretch's first letter
}

// One taste of the drills: the first forward-strand tRNA whose T arm is plain to see.
const { items } = JSON.parse(fs.readFileSync(path.join(here, 'drill/items.json'), 'utf8'));
const q = items.find(i => i.cls === 'trna' && i.strand === 1 && /GTTC[AG]A/.test(i.seq));
if (!q) throw new Error('no forward tRNA with a GTTCRA arm in drill/items.json');
out.quiz = { id: q.id, acc: q.acc, org: q.org, start: q.start, seq: q.seq, name: q.name, f: q.f };

fs.writeFileSync(path.join(here, 'tour.json'), JSON.stringify(out) + '\n');
console.log('tour.json:', Object.entries(out).map(([k, v]) => `${k} ${v.seq.length}`).join(', '), `· ${fs.statSync(path.join(here, 'tour.json')).size} bytes`);
