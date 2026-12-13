/* Paper 1's runs: every table's numbers, made again by DICE's own tools on the current commit, each written to
   data/runs/<name>.json (and the table it printed in <name>.txt) with its tool, arguments, environment and commit (ana/dice/tools/record.mjs). build.mjs fills
   the tables from these files and provenance.json records each one's hash.
     node ana/papers/p1/rerun.mjs                 every run whose file is missing, in order (hours: see each `about`)
     node ana/papers/p1/rerun.mjs name ...        only these (overwriting)
     node ana/papers/p1/rerun.mjs --list          the manifest
   Runs must come from a clean tree (record.mjs notes `dirty`); commit first. ACCEL=1 is the like-for-like set: every
   design crosses junctions with the same kinematics (record.mjs); the ACCEL=0 twins are the original runs' setting,
   kept to show how much the kinematics mattered. Each tool forks 4 workers. */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, appendFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), ANA = join(HERE, '../..'), RUNS = join(HERE, 'data/runs');
const T = (t) => `dice/tools/${t}.mjs`;   // relative to ana/ (the mirror's root has the same layout)
/* name, tool, argv, env, about */
const both = (name, tool, argv, env, about) => [0, 1].map((a) => ({ name: `${name}-a${a}`, tool, argv, env: { ...env, ACCEL: String(a) }, about }));
export const RUNS_LIST = [
  { name: 'fourway', tool: T('fourway'), argv: [3, 6, 9], env: {}, about: 'Table 1: six-way, woodpile, pass-through; 3 seeds of 20 min (dice.js engine; ~8 min)' },
  { name: 'robust', tool: T('robust'), argv: [5, 120, 4], env: {}, about: 'Table 2: the fast model over 120 sampled cities (no crossing kinematics; ~30 min)' },
  ...both('microland', T('microland'), [4, 12, 4], {}, 'Table 3: micro simulation, trips from land, 4 a side, 12 min'),
  ...both('blocks60', T('microland'), [3, 12, 4, 60], { PER_BLOCK: '1', LOADS: '1,1.5' }, 'Table 4: 3 a side, 60 m blocks, the same demand'),
  ...both('blocks120', T('microland'), [3, 12, 4, 120], { PER_BLOCK: '1', LOADS: '1,1.5' }, 'Table 4: 3 a side, 120 m blocks, the same demand'),
  ...both('patterns', T('patterns'), [4, 12, 4], {}, 'Table 5: patterns on one road budget, micro and fast model'),
  ...both('layers', T('layers'), [4, 12, 4], { BUDGET: '1', SPACINGS: '0,150,100', LOADS: '1' }, 'Table 6: a highway layer out of the same road'),
];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  if (args.includes('--list')) { for (const r of RUNS_LIST) console.log(`${r.name.padEnd(14)} ${r.about}`); process.exit(0); }
  mkdirSync(RUNS, { recursive: true });
  const pick = args.length ? RUNS_LIST.filter((r) => args.includes(r.name)) : RUNS_LIST.filter((r) => !existsSync(join(RUNS, `${r.name}.json`)));
  const log = (s) => { console.log(s); appendFileSync(join(RUNS, 'log.txt'), s + '\n'); };
  for (const r of pick) {
    const t0 = Date.now(); log(`${new Date().toISOString()} start ${r.name}: ${Object.entries(r.env).map(([k, v]) => `${k}=${v} `).join('')}node ${r.tool} ${r.argv.join(' ')}`);
    const p = spawnSync('node', [r.tool, ...r.argv.map(String)], { cwd: ANA, env: { ...process.env, ...r.env, OUT: join(RUNS, `${r.name}.json`) }, encoding: 'utf8', maxBuffer: 1 << 28 });
    log(`${new Date().toISOString()} ${p.status === 0 ? 'done' : `FAILED (${p.status})`} ${r.name} in ${((Date.now() - t0) / 60000).toFixed(1)} min`);
    writeFileSync(join(RUNS, `${r.name}.txt`), p.stdout);   // the table as the tool printed it
    if (p.status !== 0) log(p.stderr.split('\n').slice(-8).join('\n'));
  }
}
