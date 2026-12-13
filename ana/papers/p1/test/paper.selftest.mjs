// Paper 1's ledger: the draft is what the data gives, every run came from a clean committed tree, and every claim the
// text makes about a result holds in that result. A claim that stops holding fails here, not in a reader's hands.
//   node ana/papers/p1/test/paper.selftest.mjs        (~10 s)
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { claims8, provenance } from '../build.mjs';
import { fromRuns } from '../runs.mjs';

const HERE = join(dirname(fileURLToPath(import.meta.url)), '..');
let pass = 0, fail = 0;
const check = (name, ok, detail = '') => { if (ok) pass++; else fail++; console.log(`${ok ? '✓' : '✗'} ${name}${detail ? `: ${detail}` : ''}`); };
const node = (...a) => spawnSync('node', a, { cwd: HERE, encoding: 'utf8' });

// 1. the draft, figure 8 and provenance.json are what build.mjs makes from data/; the junction maps what the engine makes
for (const [name, f] of [['draft current with its data', 'build.mjs'], ['junction maps current with the engine', 'live/bake.mjs']]) {
  const p = node(f, '--check'); check(name, p.status === 0, (p.stderr || '').trim().split('\n').pop());
}

// 2. every run: from a committed, clean tree; provenance names it with its hash
const P = provenance();
for (const r of P.files.filter((f) => f.file.startsWith('data/runs/'))) {
  check(`${r.file}: clean tree at a commit`, r.dirty === false && /^[0-9a-f]{40}$/.test(r.commit || ''), `${r.commit?.slice(0, 8)} dirty=${r.dirty}`);
}
const recorded = JSON.parse(readFileSync(join(HERE, 'provenance.json'), 'utf8'));
check('provenance.json lists every data file with its hash', JSON.stringify(recorded.files) === JSON.stringify(P.files), `${P.files.length} files`);

// 3. the claims
const FR = fromRuns();
for (const c of [...FR.claims, ...claims8()]) check(`${c.id}: ${c.text}`, c.holds, c.value);

// 4. which tables still stand on the hand-transcribed record, not a run (a warning until every run is in)
const still = Object.keys(JSON.parse(readFileSync(join(HERE, 'data/recorded.json'), 'utf8')).tables).filter((k) => !FR.tables[k]);
if (still.length) console.log(`  (tables still from recorded.json, their runs not in: ${still.join(', ')})`);

console.log(`${fail ? '✗' : '✓'} papers/p1: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
