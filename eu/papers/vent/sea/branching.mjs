// Reproduce the four interventions plotted in the public branching comparison.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { simulate, code } from '../../../public/vent/field/field.mjs';
import { run } from '../../../public/vent/sea/case.mjs';
import { life } from '../../../public/vent/descent/builders/crowns/life.mjs';
import library from '../../../public/vent/sea/responses.mjs';
import stored from '../../../public/vent/sea/tubes/stations.mjs';
const ref = simulate({ seed: 976, krill: 2000, pressure: 0.25 }).frames[250];
const rich = run().frames[250];
const stations = {};
let higher = 0,
  tied = 0,
  total = 0,
  full = 0,
  divided = 0;
for (const [i, r] of rich.entries()) {
  const b = ref[i];
  if (r.strain < 0 || b.strain < 0) continue;
  const strain = library.strains[r.strain];
  const check = {};
  for (const seed of [976, 8895, 16814]) {
    const forks = (check[seed] = [0, 4, 5, 7].map(
      (k) =>
        life({
          ...strain,
          seed,
          hot: k & 4 ? r.t : b.t,
          feed: k & 2 ? r.feed : b.feed,
          engineGain: k & 1 ? 10 : 1,
          surge: 0,
          days: 1095,
          stride: 365,
        }).forks,
    ));
    total++;
    higher += Number(forks[2] > forks[3]);
    tied += Number(forks[2] === forks[3]);
    full += forks[2];
    divided += forks[3];
  }
  stations[code(i)] = { Q0: b.feed, Q1: r.feed, T0: b.t, T1: r.t, check, name: strain.name };
}
console.log({ total, higher, tied, full: full / total, divided: divided / total });
assert.deepEqual([total, higher, tied], [129, 87, 42]);
if (process.argv.includes('--write')) {
  writeFileSync(
    new URL('../../../public/vent/sea/tubes/stations.mjs', import.meta.url),
    '// Paired year-250 inlets on terrace 976, and expected forks by growth seed.\nexport default ' +
      JSON.stringify(stations, null, 1) +
      ';\n',
  );
} else assert.deepEqual(stations, stored);
