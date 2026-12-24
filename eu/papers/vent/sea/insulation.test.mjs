import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  parse,
  profile,
  cases,
  bath,
} from '../../../public/vent/sea/neighborhoods/mouth/insulation/profile.mjs';
import { createWall, wallBand } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';

const data = new URL(
  '../../../public/vent/sea/neighborhoods/mouth/insulation/wall-runs.csv',
  import.meta.url,
);
const rows = parse(readFileSync(data, 'utf8'));
const close = (x, y) => assert(Math.abs(x - y) < 1e-7, x + ' vs ' + y);
assert.equal(rows.length, 1080);
const seen = new Set();
for (const r of rows) {
  assert(Object.hasOwn(cases, r.test) && Number.isInteger(r.year) && r.year >= 1 && r.year <= 6);
  assert(Number.isInteger(r.seed) && r.seed >= 976 && r.seed <= 987);
  seen.add([r.seed, r.test, r.year].join('/'));
  const t = profile(r);
  close(t.exit, r.exit_C);
  close(t.heat, r.wall_heat_W);
  close(t.work, r.work_W);
  close(t.oldWork, r.old_work_W);
  close(t.oldHeat, r.old_heat_W);
  const bypass = r.throughput_g_s - r.each * r.n;
  close(t.heat + r.exhaust_W + 4 * bypass * (r.inlet_C - bath), r.heat_W);
  assert(
    t.bands.every((b) => b.work >= 0 && b.work <= b.heat && b.skin <= b.pickup && b.pickup <= b.fluid),
  );
}
assert.equal(seen.size, rows.length);
const year6 = (test, seed = 978) => rows.find((r) => r.test === test && r.seed === seed && r.year === 6);
const thick = year6('late');
const old = (r) => profile(r).bands.filter((b) => b.old);
const bands = old(thick);
assert.equal(bands.length, 122);
assert(
  bands.every(
    (b) =>
      b.profit > 0 &&
      b.minimum.skin > 9.8 &&
      b.minimum.skin < 10.2 &&
      b.minimum.pickup > 16.5 &&
      b.minimum.pickup < 18.6,
  ),
);
const first = bands[0],
  thin = old(year6('standard'))[0];
assert.equal(first.start, 9);
assert.equal(first.thickness, 2.5);
assert(thin.heat > first.heat && thin.work === 0 && first.work > first.upkeep);
assert(thin.skin + bath > 71 && first.skin + bath < 71);

// Hold the same supply fixed on both sides of the break-even point.
// A bare duct still transfers heat but cannot produce chemical work.
const wall = createWall(thick.strain, cases.late);
const supply = { ...thick, count: thick.path / 3, to: thick.path - 150 };
for (const d of [-0.001, 0.001]) {
  const { fixed, cost } = wallBand(wall, supply, 3, bath + first.minimum.fluid + d);
  assert.equal(fixed > cost, d > 0);
}
const { b } = wallBand(wall, { ...supply, dead: true }, 3, bath + first.fluid);
assert(b.power > 0 && b.work === 0);

function wins(a, b, metric) {
  return rows.filter((r) => r.year === 6 && r.test === a && r[metric] > year6(b, r.seed)[metric]).length;
}
assert.equal(wins('late', 'standard', 'spare_kg_C'), 12);
assert.equal(wins('standard', 'late', 'mm'), 12);
assert.equal(wins('lateFresh', 'freshDraft', 'mm'), 12);
assert.equal(wins('lateFresh', 'freshDraft', 'spare_kg_C'), 1);
console.log('Verified 1080 duct profiles, living and bare walls, and paired insulation trials.');
