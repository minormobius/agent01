// Regression and conservation tests for the rich scenario and two paired flows.
import assert from 'node:assert/strict';
import stations from '../../../public/vent/sea/tubes/stations.mjs';
import {
  run,
  replay,
  district,
  code,
  names,
  selection,
  reference,
  context,
} from '../../../public/vent/sea/case.mjs';
import scenarios from '../../../public/vent/sea/range/scenarios.mjs';
import { readFileSync } from 'node:fs';
import { evolve } from '../../../public/evolution/history.mjs';
import { basin, flow, settings } from '../../../public/ocean/model.mjs';
import {
  backgrounds,
  defaults,
  outlets,
  geometry,
  water,
  transport,
  experiment,
} from '../../../public/vent/sea/flow/model.mjs';

const near = (v, ref, tol = 1e-7) => assert(Math.abs(v - ref) < tol, `${v} expected within ${tol} of ${ref}`);
const seed = district()[192].seed;
assert.equal(seed, 976);
// Check both imposed speeds independently against the published Atlas ocean runs.
const thermal = readFileSync(new URL('../../evolution/thermal.csv', import.meta.url), 'utf8').split('\n');
const row = thermal.find((line) => line.startsWith('976,')).split(',');
const fields = Object.fromEntries(thermal[0].split(',').map((key, i) => [key, Number(row[i])]));
const end = evolve({ ...fields, onset: 0.5 }, 1, { solidus: 1550 }).at(-1);
const ocean = basin(fields.seed);
near(flow(end, ocean, { ...settings, ...fields }).rms, backgrounds[0], 1e-10);
near(flow(end, ocean, { ...settings, seed: fields.seed }).rms, backgrounds[1], 1e-10);
const scenario = scenarios.find((o) => o.tag === 'network' && o.gain === 10 && o.rate === 0.25);
near((100000 * scenario.catch) / 1000, 1480.4471693);
const sim = run(seed),
  year = 250,
  r = sim.sample[year];
assert.equal(r.occupied, 82);
near(r.meanKrill, 54955.65033, 0.0001);
near(r.catchC, 1468.31944, 0.0001);
assert(sim.sample.every((s) => s.spentO2 + s.oxygenForCatch <= s.netO2 + 1e-6 && s.consumerError < 1e-6));
const specimen = replay(sim.frames[year][19]);
near(specimen.mm, 35.06984, 0.0001);
assert.equal(specimen.forks, 1);
const sites = outlets(sim, year);
assert.equal(sites.length, 96);
near(
  sites.reduce((s, o) => s + o.W, 0),
  r.output,
);
near(
  sites.reduce((s, o) => s + o.food, 0),
  r.surplusC,
);

const flat = geometry(seed, sites, { ...defaults, flat: true, source: 19 }, 40);
const uniform = water(flat, defaults, false);
for (const u of uniform.U) near(u, defaults.speed, 1e-9);
for (const v of uniform.V) near(v, 0, 1e-9);
const still = water(flat, { ...defaults, speed: 0 }, false);
const pulse = transport(flat, still, 0, false);
assert.deepEqual(pulse.budget.at(-1), { ...pulse.budget[0], h: 24 });

const results = experiment(seed, sites);
for (const f of results) {
  near(f.incoming, f.up + f.outgoing, 1e-6);
  assert(f.residual < 1e-7 && f.error < 1e-8);
  assert.equal(f.budget.length, 97);
  assert(f.history.every((c) => c >= 0 && Number.isFinite(c)));
  let prior = 1;
  for (const b of f.budget) {
    near(b.left + b.lifted + b.exited, 1, 1e-8);
    assert(b.left <= prior + 1e-9);
    prior = b.left;
  }
}
near(results[0].budget.at(-1).left, 0.333710686);
near(results[0].budget.at(-1).lifted, 0.628135401);
near(results[1].budget.at(-1).left, 0.863703029);
assert.equal(results[1].budget.at(-1).lifted, 0);
console.log(
  'Europa 976 terrace, tube replay, uniform flow, still water and 24-hour water and tracer budgets passed.',
);

// The same inlet, lineage and growth seed must produce the same topology on every surface.
assert.deepEqual(selection(new URLSearchParams('site=X99&year=0&seed=7&field=999')), reference);
const chosen = { ...reference, site: 'E02', seed: 8895 };
assert.deepEqual(selection(context(chosen)), chosen);
for (const [i, v] of sim.frames[year].entries()) {
  const station = stations[code(i)];
  if (!station) continue;
  assert.equal(station.name, names[v.strain]);
  near(v.t, station.T1);
  near(v.feed, station.Q1);
}
for (const [i, growthSeed] of [
  [19, 976],
  [65, 976],
  [36, 8895],
  [64, 16814],
]) {
  const v = sim.frames[year][i],
    station = stations[code(i)],
    record = [];
  const timeSeries = replay(v, growthSeed, { record });
  const portrait = replay(v, growthSeed);
  assert.deepEqual(timeSeries, portrait);
  assert.equal(record[0].mm, 9);
  assert.equal(record.length, timeSeries.day + 1);
  assert.equal(record[0].deposited, 0);
  assert.equal(record[0].oxygen, 0);
  assert(record.every((r, d) => d === r.day && r.tips <= r.living && r.living <= r.bands.length));
  if (station) {
    const paired = replay({ strain: names.indexOf(station.name), t: station.T1, feed: station.Q1 }, growthSeed);
    assert.deepEqual(paired, portrait);
    assert.equal(paired.forks, station.check[growthSeed][3]);
  }
}
assert.equal(replay(sim.frames[year].find((v) => v.strain === -1)), null);
console.log('Tube histories match the portrait and paired trials. All 43 shared inlets verified.');
