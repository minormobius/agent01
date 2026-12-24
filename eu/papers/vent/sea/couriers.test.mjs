import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from '../../../public/vent/sea/neighborhoods/mouth/insulation/profile.mjs';
import { freeze } from '../../../public/vent/sea/neighborhoods/mouth/couriers/model.mjs';
import added from '../../../public/vent/sea/neighborhoods/mouth/couriers/added.mjs';
import salts from '../../../public/vent/carbonate.mjs';

const close = (a, b) => assert.ok(Math.abs(a - b) < 1e-7, a + ' vs ' + b);
assert.equal(added.length, salts.temps.length);
added.forEach((row, i) => {
  assert.deepEqual(row[0], salts.calcium[5].rows[i][0]);
  assert.equal(row.length, 11);
});
const url = new URL('../../../public/vent/sea/neighborhoods/mouth/couriers/budget.csv', import.meta.url);
const trials = parse(readFileSync(url, 'utf8')).map(freeze);
assert.equal(trials.length, 24);
for (const t of trials) {
  const r = t.r;
  close(t.base.net, r.mineral_g_day);
  close(t.days, r.days);
  close(t.days * t.base.net + r.bank_g, r.price_g);
  close(t.water, r.water_kg);
  close(((t.local + t.roots) * 0.48) / (86400 * 12.011e-6), r.work_W);
  close(t.match, r.match_ug);
  close(t.scenario(5, 0).rate, r.co2_5_g_day);
  close(t.scenario(0, 200).rate, r.grain_200_g_day);
  close(t.scenario(5, 200).rate, r.both_g_day);
  close(t.scenario(0, 0, 0.46).rate, r.capture_46_g_day);
  close(t.scenario(0, t.match).rate, 2 * t.base.net);
  assert(t.roots > t.local && r.price_g_C < r.spare_kg_C * 1000);
  for (const pct of [0, 0.1, 1, 2, 5, 7, 10]) {
    const v = t.scenario(pct, 200);
    close(v.wall.net + v.cargo, v.rate);
    close(v.dose * t.water * 12.011e-6, v.respired);
    close(v.left + v.reward, r.rate_g_day);
    close(t.scenario(pct, v.match).rate, t.base.net);
    assert(v.left > 0 && v.respired <= v.reward);
    if (pct > 0) assert(v.wall.net < t.base.net);
    if (v.rate <= 0) assert.equal(v.days, Infinity);
    else close(v.rate * v.days, r.gap_g);
  }
  for (const fraction of [0.01, 0.1, 1]) {
    for (const m of t.targets(fraction)) {
      close((m.supply * fraction * m.mass * t.water) / 1e6, m.grams);
      close(m.grams / m.density, t.base.net / 2.71);
    }
  }
  assert.throws(() => t.scenario(11), RangeError);
  assert.throws(() => t.targets(0), RangeError);
}
for (const [key, n] of [
  ['late', 6],
  ['standard', 9],
]) {
  const group = trials.filter((t) => t.r.test === key);
  assert.equal(new Set(group.map((t) => t.r.seed)).size, 12);
  assert.equal(group.filter((t) => t.scenario(5).rate < 0).length, n);
  assert(group.every((t) => t.scenario(5, 200).days < t.days));
}
console.log('Checked B04 carbon, cargo, calcite, volume and next-lift budgets for all 24 snapshots.');
