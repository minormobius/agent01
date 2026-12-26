import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { spring } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
const sim = history({ layout: '180', balanced: false });
const rows = sim.frames[250].slice(16, 32).map((s, i) => {
  const { code, count, strength } = spring(sim, i + 16, 250);
  assert(Math.abs(s.q * 4 * (s.t - 4) - s.W) < 1e-7);
  return { code, q: s.q, watts: s.W, n: count, strength };
});
const url = new URL('../../../public/vent/sea/neighborhoods/mouth/giants/sources.mjs', import.meta.url);
const text =
  '// Rook, field year 250. Original flows at the bed in g/s and watts.\nexport default ' +
  JSON.stringify(rows, null, 2) +
  ';\n';
if (process.argv.includes('--write')) writeFileSync(url, text);
else
  assert.deepEqual(JSON.parse(readFileSync(url, 'utf8').split('export default ')[1].split(';')[0]), rows);
