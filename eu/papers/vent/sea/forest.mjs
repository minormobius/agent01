import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {
  forest,
  feed,
  designs,
  hunger,
} from '../../../public/vent/sea/neighborhoods/mouth/forest/model.mjs';
const rows = [];
function study(label, config, tests) {
  const t = forest(config);
  for (const { depth = 10, watts = hunger, ...custom } of tests) {
    const o = { ...config, ...custom };
    const series = feed(t, o, watts, depth);
    for (const age of [5000, 10000]) {
      const f = series.find((r) => r.age === age);
      rows.push({
        label,
        age,
        ...o,
        depth,
        watts,
        tall: f.tall,
        live: f.live,
        mean_m: f.height,
        peak_m: f.peak,
        gap_m: f.gap,
        loss_W: f.lost,
        C_kg_y: f.food,
        O2_kg_y: f.oxygen,
        grazers_O2: f.spent,
        catch_O2: f.hunt,
        quota_stock_g: f.stock,
        catch_kg_y: f.catchKg,
        replaced_kg_y: f.kg,
        supported_W: f.watts,
        fed_stock_g: f.hunted,
        density_g_m3: f.density,
        need_kg_y: f.required,
        taken_kg_y: f.landed,
        consumer_O2: f.draw,
        full_years: f.full,
        streak: f.fedSince,
      });
    }
  }
}
for (const [key, o] of Object.entries(designs)) {
  study(key, o, [{}, { oxygen: 0.25, access: 0.25 }, { depth: 50 }, { watts: hunger * 2 }]);
}
study('feeding', designs.paired, [
  ...[0.25, 0.35, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9].map((oxygen) => ({ oxygen })),
  ...[0.25, 0.5, 1].map((access) => ({ access })),
  ...[0, 0.2, 0.3, 0.35, 0.4, 0.45, 0.55, 0.6].map((pressure) => ({ pressure })),
  ...[15, 20, 25, 30, 40].map((depth) => ({ depth })),
  { activity: 1 },
  { activity: 1, watts: hunger * 2 },
  { activity: 3 },
  { watts: 100 },
  { watts: 1000 },
]);
for (const test of [
  { line: 0.01 },
  { line: 0.03 },
  { leak: 0.2, wear: 5 },
  { k: 1.2, leak: 0.2, wear: 5, line: 0.01 },
  { match: false },
  { bore: 0.004 },
  { bore: 0.005 },
])
  study('losses', { ...designs.paired, ...test }, [{}]);
for (const base of [designs.singles, designs.paired, designs.clumps]) {
  for (const bore of [0.006, 0.009, 0.025])
    for (const stop of [0, 0.7, 0.8])
      for (const duct of [0, 0.2])
        for (const k of [0.65, 1.2]) {
          study('grid', { ...base, bore, stop, duct, k }, [
            {},
            { access: 0.25, oxygen: 0.25 },
            { pressure: 0.4 },
          ]);
        }
  console.log(base.group, 'per stem', rows.length);
}
const csv =
  [
    Object.keys(rows[0]),
    ...rows.map((r) => Object.values(r).map((v) => (typeof v === 'number' ? +v.toFixed(6) : v))),
  ]
    .map((row) => row.join(','))
    .join('\n') + '\n';
const url = new URL('../../../public/vent/sea/neighborhoods/mouth/forest/trials.csv', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(url, csv);
else assert.equal(readFileSync(url, 'utf8'), csv);
