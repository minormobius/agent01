/* Stages the tangled mirror of DICE and paper 1 (tangled.org/morphyxmino.bsky.social/traffic-first, MIT): the traffic engine
   for cities on a three-dimensional ground, its experiment tools and selftest, the web page with the map tools it draws
   on, GROW (the grown plans, live), and paper 1's whole pipeline (text, data, runs, build, references, junction maps). Laid out as ana/ is, so every
   relative import works unchanged; built files (the paper's HTML and PDF) are left out and rebuilt from the copy.
     node ana/dice/mirror/build.mjs <outdir>     stage into outdir (missing or empty)
     node ana/dice/mirror/build.mjs --check      stage into a temp dir and prove it runs alone: every import lands inside
                                                 it, the paper's build and baked scenes are current (fast); add --full
                                                 to also run the engine's selftest (~2 min)
   .github/workflows/mirror-dice-tangled.yml runs this, runs the staged checks, and pushes. */
import { mkdirSync, readFileSync, writeFileSync, copyFileSync, mkdtempSync, existsSync, readdirSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const here = path.dirname(fileURLToPath(import.meta.url)), ANA = path.join(here, '../..');
/* what ships: directories (recursively, with the files they hold that pass `skip`) and single files, relative to ana/ */
export const DIRS = ['dice/js', 'dice/css', 'dice/test', 'dice/tools', 'maptools/js', 'grow/js', 'grow/css', 'grow/test', 'papers/p1/text', 'papers/p1/data', 'papers/p1/figures', 'papers/p1/live', 'papers/p1/test'];
export const FILES = ['dice/index.html', 'dice/README.md', 'dice/LAYERS.md', 'dice/SCALE.md', 'maptools/README.md', 'grow/index.html', 'grow/README.md',
  'papers/p1/build.mjs', 'papers/p1/runs.mjs', 'papers/p1/provenance.json', 'papers/p1/page.mjs', 'papers/p1/pdf.cjs', 'papers/p1/rerun.mjs', 'papers/p1/paper.css', 'papers/p1/references.json',
  'papers/p1/own-refs.json', 'papers/p1/REFERENCES.md', 'papers/p1/AUDIT.md', 'papers/p1/audit.src.md', 'papers/p1/draft/paper.md'];
const skip = (rel) => /(^|\/)\.|\.png$/.test(rel) || rel.endsWith('/log.txt');

function walk(dir) { return readdirSync(dir).flatMap((f) => { const p = path.join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; }); }
export function files() {
  const out = [...FILES];
  for (const d of DIRS) for (const p of walk(path.join(ANA, d))) { const rel = path.relative(ANA, p).split(path.sep).join('/'); if (!skip(rel)) out.push(rel); }
  return [...new Set(out)].sort();
}
export function stage(out) {
  mkdirSync(out, { recursive: true }); if (readdirSync(out).length) throw new Error(`${out} isn't empty`);
  const list = files();
  for (const f of list) { mkdirSync(path.join(out, path.dirname(f)), { recursive: true }); copyFileSync(path.join(ANA, f), path.join(out, f)); }
  // every relative import (JS modules and the page's scripts) must land inside the mirror
  const have = new Set(list);
  for (const f of list.filter((x) => /\.(m?js|html)$/.test(x))) {
    const src = readFileSync(path.join(ANA, f), 'utf8');
    for (const [, imp] of src.matchAll(/(?:from|import\()\s*['"](\.{1,2}\/[^'"]+)['"]|<script[^>]+src="(\.{0,2}\/?[^":]+\.m?js)"/g).map((m) => [m[0], m[1] || m[2]]).filter(([, x]) => x)) {
      const target = path.posix.normalize(path.posix.join(path.posix.dirname(f), imp));
      if (!have.has(target)) throw new Error(`${f} imports ${imp} (${target}), which the mirror doesn't carry`);
    }
  }
  for (const f of ['README.md', 'LICENSE']) copyFileSync(path.join(here, f), path.join(out, f));
  writeFileSync(path.join(out, 'package.json'), JSON.stringify({ name: 'traffic-first', private: true, type: 'module', license: 'MIT',
    description: 'Traffic in cities on the three-dimensional ground of a four-dimensional world: the DICE engine and the paper Streets as tubes',
    scripts: { test: 'node dice/test/dice.selftest.mjs && node grow/test/grow.selftest.mjs', check: 'node papers/p1/test/paper.selftest.mjs', rerun: 'node papers/p1/rerun.mjs' } }, null, 2) + '\n');
  return { out, n: list.length };
}
export function check(out, full) {
  const run = (args) => execFileSync('node', args, { cwd: out, stdio: 'inherit' });
  run(['papers/p1/test/paper.selftest.mjs']);
  if (full) run(['dice/test/dice.selftest.mjs']);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const arg = process.argv[2];
  if (arg === '--check') { const { out, n } = stage(path.join(mkdtempSync(path.join(tmpdir(), 'dice-mirror-')), 'traffic-first')); check(out, process.argv.includes('--full')); console.log(`staged ${n} files and checked them in ${out}`); }
  else if (arg) { const { n } = stage(path.resolve(arg)); console.log(`staged ${n} files into ${arg}`); }
  else { console.log('usage: build.mjs <outdir> | --check [--full]'); process.exit(1); }
}
