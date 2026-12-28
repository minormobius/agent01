import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { grow, spring } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
const at = (file) => new URL('../../../public/vent/sea/neighborhoods/mouth/' + file, import.meta.url);
const sim = history({ layout: '180', balanced: false });
const sites = sim.frames[250].map((_, i) => {
  const { code, j, x, y, z, count: n, q, W, t } = spring(sim, i, 250);
  assert(Math.abs(q * 4 * (t - 4) - W) < 1e-7);
  return { i, code, j, x, y, z, n, q, W };
});
const genes = readFileSync(at('radial.csv'), 'utf8').split('\n')[1].split(',')[1];
const life = grow(spring(sim, 19, 250), { weather: 'swift', form: 'evolve', genes });
const { tree, n } = life.find((f) => f.tree?.path === 150);
assert(!tree.fork && n === 13);
const fan = { delivery: tree.delivery / n, area: tree.area / n, mg: tree.mg / n, cost: tree.cost };
const data = { fan, sites };
const file = at('forest/sources.mjs');
if (process.argv.includes('--write'))
  writeFileSync(
    file,
    '// Year 250, realized outlets and a 150 mm B04 collector per duct.\nexport default ' +
      JSON.stringify(data, null, 2) +
      ';\n',
  );
else assert.deepEqual((await import(file)).default, data);
