// From eu/ run node papers/vent/sea/couriers.mjs [--write].
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { grow, spring, at } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
import { cases, parse } from '../../../public/vent/sea/neighborhoods/mouth/insulation/profile.mjs';
import { freeze } from '../../../public/vent/sea/neighborhoods/mouth/couriers/model.mjs';

const base = new URL('../../../public/vent/sea/neighborhoods/mouth/', import.meta.url);
const sim = history({ layout: '180', balanced: false });
const s = spring(sim, 19, 250);
const rows = [];
for (const { seed, genes } of parse(readFileSync(new URL('radial.csv', base), 'utf8'))) {
  for (const test of ['late', 'standard']) {
    const f = at(grow(s, { form: 'evolve', genes, weather: 'swift', material: cases[test] }), 2190);
    const { split, areaBands, coldKg, each, imported, n } = f.supply;
    const r = {
      seed,
      test,
      strain: s.strain,
      path: f.tree.path,
      inlet_C: f.t,
      split,
      areaBands,
      coldKg,
      each,
      imported,
      n,
      work_W: f.work,
      spare_kg_C: f.balance * 12.011e-9,
      rate_g_day: f.carbon * 12.011e-6,
      price_g_C: f.next.umol * 12.011e-6,
      price_g: f.next.mg / 1000,
      bank_g: f.stock / 1000,
      gap_g: (f.next.mg - f.stock) / 1000,
      mineral_g_day: f.mineral / 1000,
      adults: s.shoal,
      meal_g_C: s.eaten / 365,
    };
    const t = freeze(r);
    assert(Math.abs(t.days - (f.time + f.next.wait - 2190)) < 1e-7 && f.tip > 0);
    rows.push({
      ...r,
      local_g_C: t.local,
      roots_g_C: t.roots,
      water_kg: t.water,
      days: t.days,
      match_ug: t.match,
      co2_5_g_day: t.scenario(5).rate,
      grain_200_g_day: t.scenario(0, 200).rate,
      both_g_day: t.scenario(5, 200).rate,
      capture_46_g_day: t.scenario(0, 0, 0.46).rate,
    });
  }
  console.log('Checked', seed);
}
const csv =
  [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((x) => x.join(',')).join('\n') + '\n';
const target = new URL('couriers/budget.csv', base);
if (process.argv.includes('--write')) writeFileSync(target, csv);
else assert.equal(csv, readFileSync(target, 'utf8'));
