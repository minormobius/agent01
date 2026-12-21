// What every experiment tool shares: its raw results written as JSON with where they came from, and the one switch for
// crossing kinematics.
//
// OUT=path.json   write { tool, argv, env, commit, dirty, node, started, finished, results } to path (results: the
//                 tool's own records, one per run, the numbers its printed table is made from).
// ACCEL=1         every network pulls away from a standstill at a junction and checks room ahead (net.accelerate), as
//                 roundabout networks always do. Without it, lit networks use the grid engine's crossing (a steady speed
//                 from the line, the last car a length clear now), so a comparison of lights against rings mixes two
//                 kinematics. ACCEL=1 makes it like for like. (dice.js's own grid, fourway.mjs, has no such switch.)
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ACCEL = process.env.ACCEL === '1';
/** The network, with ACCEL applied. */
export const accel = (net) => { if (ACCEL) net.accelerate = true; return net; };
// The code's state is taken when the tool loads, not when it saves: that is the code that ran. git runs from DICE's own
// directory, so this holds in the monorepo and in the mirror alike.
const DICE = join(dirname(fileURLToPath(import.meta.url)), '..');
const git = (...a) => { try { return execFileSync('git', ['-C', DICE, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };
const started = new Date().toISOString(), commit = git('rev-parse', 'HEAD'), status = git('status', '--porcelain', '--', 'js', 'tools');
const dirty = status === null ? null : status.length > 0;
/** Write the results to OUT, if set. `extra` adds fields (the tool's parameters). */
export function save(results, extra = {}) {
  const out = process.env.OUT; if (!out) return;
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => /^(ACCEL|LOADS|PER_BLOCK|BUDGET|SPACINGS|ONLY|DESIGNS|FRACTIONS|EVEN|JUNCTION|STEPS|KINDS|COUNTS|RANDOM|MATCH|LO|HI|SEEDS)$/.test(k)));
  writeFileSync(out, JSON.stringify({ tool: basename(process.argv[1]), argv: process.argv.slice(2), env, ...extra, commit, dirty,
    node: process.version, started, finished: new Date().toISOString(), results }, null, 1));
  console.error(`wrote ${out} (${results.length} records)`);
}
