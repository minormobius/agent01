// Deliberately large structural changes to check which conclusions depend
// on the heat-transfer law or the assumed onset of rock melting.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { evolve } from '../../public/evolution/history.mjs';

const lines = readFileSync(new URL('thermal.csv', import.meta.url), 'utf8')
  .trim()
  .split('\n');
const keys = lines.shift().split(',');
const stress = [
  'id,lower_solidus_first_Myr,lower_solidus_peak,lower_solidus_today,lower_solidus_wet_Myr,strong_loss_ocean_km,strong_loss_ice_km,strong_loss_fraction,refined_cut_ocean_km,refined_cut_ice_km',
];
const stopMyr = 4000;
const volume = (s) => (s.rockRadius + s.ocean) ** 3 - s.rockRadius ** 3;
for (const line of lines) {
  const r = Object.fromEntries(line.split(',').map((v, i) => [keys[i], v === '' ? null : +v]));
  const c = { ...r, onset: 0.5 };
  const low = evolve(c, 1, { solidus: 1550 });
  const wet = low.filter((s) => s.ocean >= 1 && s.melt > 0);
  const peak = Math.max(...low.map((s) => s.melt));
  let strong, retained, refined;
  if (r.early_pass && r.late_pass) {
    const cut = evolve(c, 1, { stopMyr, lossAfterStop: 2 });
    assert(Math.abs(cut[stopMyr].ocean - r.at_cut_ocean_km) < 1e-7);
    strong = cut.at(-1);
    retained = volume(strong) / volume(cut[stopMyr]);
  }
  if (Math.abs(r.rock_support - 1) < 0.05 || r.early_peak_melt > 0 || r.id % 64 === 0)
    refined = evolve(c, 0.5, { stopMyr }).at(-1);
  const row = [
    c.id,
    low.find((s) => s.melt > 0)?.time,
    peak,
    low.at(-1).melt,
    wet.length,
    strong?.ocean,
    strong?.ice,
    retained,
    refined?.ocean,
    refined?.ice,
  ];
  stress.push(row.map((x) => (x == null ? '' : +x.toPrecision(11))).join(','));
  if (c.id % 512 === 0) console.log(c.id);
}
const data = stress.join('\n') + '\n',
  path = new URL('stress.csv', import.meta.url);
if (process.argv.includes('--check')) assert.ok(readFileSync(path, 'utf8') === data);
else writeFileSync(path, data);
