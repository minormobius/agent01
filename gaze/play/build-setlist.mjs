#!/usr/bin/env node
// node gaze/play/build-setlist.mjs [--cache <dir>]
//
// Bakes setlist.json: the gene for the ribosome's small RNA (16S) from each of the ten genomes
// the drills and the pattern cards use, written in the gene's own direction, one per distinct
// ending. The playing game cuts its ribosomal pieces from these, and play.selftest.mjs holds
// what the page says about them (the tail, the landmarks, how far each sits from the end) to
// these letters. Deterministic; pinned accessions. Network: NCBI E-utilities, two requests a
// genome, unless --cache already holds them (the deck's cache does).
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseFasta, parseFeatureRows, revcomp } from '../gaze.js';

const GENOMES = ['NC_008532.1', 'NC_002754.1', 'NC_000909.1', 'NC_003888.3', 'NC_000911.1', 'NC_006461.1', 'NC_013967.1', 'NC_004663.1', 'NC_003030.1', 'CP016816.2'];
const E = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils/';
const here = path.dirname(fileURLToPath(import.meta.url));
const ci = process.argv.indexOf('--cache');
const cache = ci > 0 ? process.argv[ci + 1] : path.join(os.tmpdir(), 'gaze-drill-cache');
fs.mkdirSync(cache, { recursive: true });
async function cached(name, url) {
  const f = path.join(cache, name);
  if (!fs.existsSync(f)) { const r = await fetch(url); if (!r.ok) throw new Error(`${url} answered ${r.status}`); fs.writeFileSync(f, await r.text()); await new Promise(res => setTimeout(res, 500)); }
  return fs.readFileSync(f, 'utf8');
}

const s16 = [];
for (const acc of GENOMES) {
  const q = `db=nuccore&id=${acc}&retmode=text`;
  const fa = parseFasta(await cached(`${acc}.fa`, `${E}efetch.fcgi?${q}&rettype=fasta`));
  const rows = parseFeatureRows(await cached(`${acc}.ft`, `${E}efetch.fcgi?${q}&rettype=ft`));
  const org = fa.header.replace(/^\S+\s*/, '').replace(/,.*$/, '').replace(/ (chromosome( \w+)?|DNA)$/, '');
  const seen = new Set();
  for (const f of rows.filter(f => f.type === 'rRNA' && /^16S/.test(f.q.product || '') && f.parts === 1 && !f.partial)) {
    const seq = f.strand === 1 ? fa.seq.slice(f.start, f.end) : revcomp(fa.seq.slice(f.start, f.end));
    if (!/^[ACGT]+$/.test(seq) || seen.has(seq.slice(-40))) continue;
    seen.add(seq.slice(-40));
    s16.push({ id: `s16-${String(s16.length + 1).padStart(2, '0')}`, acc, org, start: f.start + 1, len: seq.length, rc: f.strand === -1, seq });
  }
}
const out = { made: '2026-12-19', source: 'NCBI RefSeq via E-utilities; annotation by NCBI\'s prokaryotic pipeline. Each gene is written 5′ to 3′ as the RNA reads.', s16 };
fs.writeFileSync(path.join(here, 'setlist.json'), JSON.stringify(out));
console.log(`setlist.json: ${s16.length} 16S genes from ${new Set(s16.map(g => g.acc)).size} genomes, ${fs.statSync(path.join(here, 'setlist.json')).size} bytes`);
