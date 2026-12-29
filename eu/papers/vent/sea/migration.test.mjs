import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  settings,
  sites,
  bodies,
  examples,
  ground,
  renew,
  leg,
  day,
  Jkg,
  simulate,
} from '../../../public/vent/sea/neighborhoods/mouth/forest/migration/model.mjs';
import source from '../../../public/vent/sea/neighborhoods/mouth/forest/migration/sources.mjs';
import { annual } from '../../../public/vent/field/grazing.mjs';
const close = (x, y, d = 0.00001) => assert(Math.abs(x - y) < d, x + ' versus ' + y);
assert.equal(source.length, 64);
assert.equal(new Set(sites.map((s) => s.seed)).size, 64);
assert.equal(sites[192].seed, 976);
close(source[0].nodes.reduce((s, n) => s + n[0], 0) * 0.001, 377.2555066);
for (const oxygen of [0.25, 1]) {
  const t = ground(sites[192], { ...settings, oxygen });
  const old = t.krill.slice(),
    nodes = source[0].nodes;
  const units = nodes.map((n, i) => ({ i, j: i, paths: 1 }));
  const profiles = nodes.map(([c, o]) => [0, c / 12.011e-6, 0, 0, 0, 0, 0, o / 31.998e-6, 0, 0]);
  const opt = {
    krill: 2000,
    release: 0,
    activity: 2,
    mix: 0.35,
    access: settings.access,
    pressure: 0.5,
    oxygen,
  };
  let grams = 0;
  for (let i = 0; i < 4; i++) {
    renew(t);
    for (let k = 0; k < 6; k++) {
      grams += t.left[k];
      t.krill[k] -= t.left[k];
    }
  }
  const prev = annual(
    opt,
    101,
    old,
    units,
    units.map(() => ({ cover: 1 })),
    profiles,
    units,
  ).stats;
  close(prev.catchC * 10, grams);
  old.forEach((v, k) => close(t.krill[k], v));
}
const a = { x: 0, y: 0 },
  b = { x: 1, y: 0 };
close(leg(a, b, { ...settings, current: 0 }).seconds, 1000 / 0.34);
assert(leg(a, b, settings).seconds < leg(b, a, settings).seconds);
const replay = (key) => simulate({ ...bodies[examples[key].body], ...examples[key] }, false);
const loop = replay('circuit');
assert.equal(loop.paid, 1);
assert.equal(loop.seen, 96);
close(loop.km, 4978.878471);
assert.equal(replay('chase').loss, 4320);
assert.equal(replay('open').survivors, 0);
assert.equal(replay('seven').survivors, 0);
assert.equal(replay('shoal').paid, 6);
assert.equal(simulate({ oxygen: 0 }, false).removed, 0);
assert.equal(simulate({ access: 0 }, false).removed, 0);
assert.equal(simulate({ rule: 'stay' }, false).km, 0);
assert.throws(() => simulate({ home: 0 }));
const migration = simulate({ range: 9 });
close(
  migration.kg,
  migration.log.reduce((s, z) => s + z.kg, 0),
);
close(
  migration.kg - migration.burn,
  ((migration.days - settings.reserve / 2) * day * settings.power) / Jkg,
);
assert(migration.log.every((t) => t.stocks.every((k) => k >= 0) && t.allowed.every((k) => k >= 0)));
const file = new URL(
  '../../../public/vent/sea/neighborhoods/mouth/forest/migration/trials.csv',
  import.meta.url,
);
const [head, ...data] = readFileSync(file, 'utf8')
  .trim()
  .split('\n')
  .map((s) => s.split(','));
assert.equal(data.length, 3144);
const rows = data.map((r) => Object.fromEntries(head.map((k, i) => [k, r[i]])));
for (const x of rows) {
  assert(+x.paid <= +x.survivors && +x.survivors <= +x.pack);
  close(+x.start_stock_kg + +x.recovery_kg - +x.catch_all_kg, +x.end_stock_kg);
  if (+x.pack === 1 && +x.paid === 1) assert(+x.ate_kg >= +x.need_kg);
}
for (const [layer, loop, follow] of [
  [3, 12, 12],
  [3.5, 12, 12],
  [3.75, 12, 5],
  [4, 0, 0],
]) {
  for (const rule of ['loop', 'follow']) {
    const picks = rows.filter((r) => r.label === 'depth' && +r.water === layer && r.rule === rule);
    assert.equal(picks.length, 12);
    assert.equal(picks.filter((r) => +r.paid).length, rule === 'loop' ? loop : follow);
  }
}
console.log('Migration passed. Shared krill and oxygen, energy stores, 64 terrains, 3,144 trials.');

for (const [stops, passes] of [
  [90, 12],
  [96, 12],
  [102, 0],
]) {
  const a = rows.filter(
    (r) => r.label === 'clocks' && +r.local === 1 && r.rule === 'loop' && +r.stops === stops,
  );
  assert.equal(a.length, 12);
  assert.equal(a.filter((r) => r.paid === '1').length, passes);
}
