import {
  simulate,
  bodies,
  years,
} from '../../../public/vent/sea/neighborhoods/mouth/forest/migration/model.mjs';
import { writeFileSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const rows = [];
function batch(label, opts, n = 24) {
  const { body = 'rover', ...params } = opts;
  let paid = 0,
    alive = 0;
  for (let i = 0; i < n; i++) {
    const home = 1 + ((192 + i * 137) % 400);
    const r = simulate({ ...bodies[body], home, ...params }, false);
    const { o } = r;
    paid += +(r.paid === o.pack);
    alive += +(r.survivors === o.pack);
    rows.push({
      label,
      body,
      ...o,
      survivors: r.survivors,
      paid: r.paid,
      distinct: r.seen,
      km: r.km,
      swim_h: r.travel / 3600,
      ate_kg: r.kg,
      need_kg: r.burn,
      reserve_d: r.days,
      low_d: r.low,
      elapsed_y: r.loss ? r.loss / (4 * o.stops) : years,
      start_stock_kg: r.initialG * 0.001,
      end_stock_kg: r.endG * 0.001,
      catch_all_kg: r.removed * 0.001,
      recovery_kg: r.recovered * 0.001,
      late_net_kg: (r.finalRecovery - r.finalTaken) * 0.001,
    });
  }
  console.log(label, JSON.stringify(opts), paid, alive, n);
}
for (const range of [6, 7, 8, 9, 10, 12, 16, 24]) {
  for (const water of ['10', '13.75', 'rolling', 'together']) batch('timing', { range, water });
  for (const rule of ['stay', 'loop']) batch('strategy', { rule, range });
}
for (const pack of [2, 3, 4, 5, 6, 7]) for (const range of [12, 24, 48]) batch('shared', { pack, range });
for (const range of [8, 12]) {
  for (const reserve of [10, 20, 80, 120]) batch('reserve', { range, reserve });
  for (const spacing of [5, 20, 50]) batch('spacing', { range, spacing });
  for (const stops of [6, 24, 48]) batch('cadence', { range, stops });
  for (const values of [
    { oxygen: 0.25, access: 0.25 },
    { oxygen: 0.6 },
    { oxygen: 0.75 },
    { access: 0.5 },
    { current: 0 },
    { current: 0.1 },
    { mouth: 0.1 },
  ])
    batch('assumptions', { range, ...values });
}
for (const range of [24, 48])
  for (const stops of [12, 24, 48]) batch('larger', { body: 'large', range, stops });
for (const range of [96, 128]) {
  for (const water of ['3', '4', '5', '10', 'rolling', 'together'])
    batch('giant', { body: 'giant', range, water, stops: 96 }, 12);
  for (const stops of [48, 96, 144]) batch('wide', { body: 'wide', range, stops }, 12);
}
for (const water of ['3', '3.25', '3.5', '3.75', '4']) {
  for (const rule of ['loop', 'follow'])
    batch('depth', { body: 'giant', water, stops: 96, range: 96, rule }, 12);
}
for (const water of ['3', '4'])
  for (const opts of [
    { stops: 48 },
    { stops: 144 },
    { oxygen: 0.6 },
    { access: 0.5 },
    { spacing: 5 },
    { reserve: 80 },
  ])
    batch('stress', { body: 'giant', water, range: 96, stops: 96, ...opts }, 12);
for (const local of [0, 1])
  for (const stops of [90, 96, 102]) {
    if (!local && stops === 96) continue;
    for (const rule of ['loop', 'follow'])
      batch('clocks', { body: 'giant', range: 96, water: '3.75', rule, stops, local }, 12);
  }
const url = new URL(
  '../../../public/vent/sea/neighborhoods/mouth/forest/migration/trials.csv',
  import.meta.url,
);
const csv =
  [
    Object.keys(rows[0]),
    ...rows.map((r) => Object.values(r).map((v) => (typeof v === 'number' ? +v.toFixed(6) : v))),
  ]
    .map((a) => a.join(','))
    .join('\n') + '\n';
if (process.argv.includes('--write')) writeFileSync(url, csv);
else assert.equal(readFileSync(url, 'utf8'), csv);
console.log('Verified', rows.length, 'runs');
