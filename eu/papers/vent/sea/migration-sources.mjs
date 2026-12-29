import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { simulate } from '../../../public/vent/field/field.mjs';
import { district, opts } from '../../../public/vent/sea/case.mjs';
import library from '../../../public/vent/sea/responses.mjs';
import { spring } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
import { forest, designs } from '../../../public/vent/sea/neighborhoods/mouth/forest/model.mjs';
// Regenerate the 64 terrains in the original illustrative district, with the newer paired forest on each.
const sources = [];
const seeds = [...new Set(district().map((d) => d.seed))].sort((a, b) => a - b);
for (const seed of seeds) {
  const sim = simulate(
    { ...opts, seed, twin: true, distance: 180, longTail: true, rotate: null },
    true,
    library,
  );
  const outlets = sim.frames[250].map((_, i) => {
    const { code, j, x, y, z, count: n, q, W, t } = spring(sim, i, 250);
    assert(q > 0 && Math.abs(q * 4 * (t - 4) - W) < 1e-7);
    return { i, code, j, x, y, z, n, q, W };
  });
  const f = forest(designs.paired, 10000, 50, outlets).at(-1);
  if (seed === 976) assert(Math.abs(f.food - 377.255506615) < 0.00001);
  const input = outlets.reduce((s, d) => s + d.W, 0);
  sources.push({
    seed,
    input,
    live: f.live,
    tall: f.tall,
    nodes: f.nodes.map((n) => [n.C * 12.011e-6, n.O * 31.998e-6]),
  });
  if (sources.length % 8 === 0) console.log(sources.length, 'terraces');
}
const out = new URL(
  '../../../public/vent/sea/neighborhoods/mouth/forest/migration/sources.mjs',
  import.meta.url,
);
if (process.argv.includes('--write'))
  writeFileSync(
    out,
    '// Six local accounts per terrace, grams of carbon and oxygen per year.\nexport default [\n' +
      sources.map((s) => JSON.stringify(s)).join(',\n') +
      '\n];\n',
  );
else assert.deepEqual((await import(out)).default, sources);
