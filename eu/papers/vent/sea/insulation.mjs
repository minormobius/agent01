// From eu/ run node papers/vent/sea/insulation.mjs --write
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { grow, at, spring } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
import { cases, profile } from '../../../public/vent/sea/neighborhoods/mouth/insulation/profile.mjs';
const base = new URL('../../../public/vent/sea/neighborhoods/mouth/', import.meta.url);
const s = spring(history({ layout: '180', balanced: false }), 19, 250);
const winners = readFileSync(new URL('radial.csv', base), 'utf8')
  .trim()
  .split('\n')
  .slice(1)
  .map((line) => line.split(','));
const rows = [];
for (const [id, genes, , , score] of winners) {
  const seed = +id;
  for (const [test, material] of Object.entries(cases)) {
    const ev = grow(s, { weather: 'swift', form: 'evolve', genes, material });
    if (test === 'standard') assert.ok(Math.abs(at(ev, 1095).balance * 12.011e-6 - Number(score)) < 1e-6);
    let prev = ev[0];
    for (const f of ev) {
      assert(Math.abs(f.input - f.transfer - f.exhaust - f.direct) < 1e-6 && f.used <= f.imported + 1e-7);
      if (!f.dead) {
        assert(
          Math.abs(
            prev.stoneBank + prev.built + (f.time - prev.time) * prev.mineral - f.built - f.stoneBank,
          ) < 1e-5,
        );
        assert(
          Math.abs(
            prev.carbonBank + prev.spent + (f.time - prev.time) * prev.carbon - f.spent - f.carbonBank,
          ) < 1e-4,
        );
      }
      prev = f;
    }
    for (let day = 365; day <= 2190; day += 365) {
      const f = at(ev, day),
        C = 12.011e-9;
      const r = {
        seed,
        test,
        year: day / 365,
        mm: f.h,
        path: f.tree?.path ?? f.h,
        throughput_g_s: f.q,
        inlet_C: f.t,
        exit_C: f.exit,
        baseSkin_C: f.bands[0].skin,
        tipSkin_C: f.bands.at(-1).skin,
        heat_W: f.input,
        exhaust_W: f.exhaust,
        work_W: f.work,
        spare_kg_C: f.balance * C,
        rate_g_day: f.carbon * C * 1e3,
        stone_g: f.built / 1e3,
        mineral_g_day: f.mineral / 1e3,
        bank_g: f.stock / 1e3,
        tip: f.tip,
        draft_Pa: f.draft,
        p_Pa: f.p,
        days_to_build: f.next?.wait ?? '',
        wait_mineral: f.next?.stoneWait ?? '',
        wait_carbon: f.next?.carbonWait ?? '',
        phase: f.phase,
      };

      assert.ok(!f.dead);
      const { split, areaBands, coldKg, each, imported, n } = f.supply;
      Object.assign(r, { strain: s.strain, split, areaBands, coldKg, each, imported, n });
      const tr = profile(r);
      for (const [v, ref] of [
        [tr.heat, f.transfer],
        [tr.work, f.work],
        [tr.exit, f.exit],
      ])
        assert(Math.abs(v - ref) < 1e-7);
      Object.assign(r, { wall_heat_W: tr.heat, old_heat_W: tr.oldHeat, old_work_W: tr.oldWork });
      rows.push(r);
    }
  }
  console.log('Checked seed', seed);
}
const csv =
  [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((row) => row.join(',')).join('\n') +
  '\n';
const dest = new URL('insulation/wall-runs.csv', base);
if (process.argv.includes('--write')) writeFileSync(dest, csv);
else assert.equal(csv, readFileSync(dest, 'utf8'));
