// Run from eu/ with --write to rebuild the paired design grid.
import { grow, groups } from '../../../public/vent/sea/neighborhoods/mouth/giants/model.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const rows = [];
for (const feed of Object.keys(groups)) {
  for (const design of ['core', 'split'])
    for (const radius of [0.5, 0.8, 1, 1.5, 2])
      for (const k of [0.65, 1.2, 2])
        for (const leak of [0, 0.2, 1])
          for (const alk of [1, 2])
            for (const wear of [0, 10]) {
              // The split reference has its own wall conductivity. Repeat as a matched control.
              const t = grow({ feed, design, radius, k, leak, alk, wear });
              const p = t.points[240];
              rows.push({
                feed,
                design,
                radius,
                k,
                leak,
                alk,
                wear,
                live_m: t.liveTop,
                stone_m: t.top.h,
                stop: t.stop,
                years_60: p ? +p.years.toFixed(2) : '',
                alive_60: +!!p?.live,
                reaches_30k: +!!(p?.live && p.years <= 30000),
                temp_60: p ? +p.topT.toFixed(4) : '',
                safety_60: p ? +p.safety.toFixed(4) : '',
                net_kg_yr_60: p ? +p.kgY.toFixed(4) : '',
              });
            }
  console.log(feed, rows.length, 'runs');
}
const table =
  [Object.keys(rows[0]), ...rows.map((r) => Object.values(r))].map((r) => r.join(',')).join('\n') + '\n';
const path = new URL('../../../public/vent/sea/neighborhoods/mouth/giants/trials.csv', import.meta.url);
if (process.argv.includes('--write')) writeFileSync(path, table);
else assert.equal(table, readFileSync(path, 'utf8'));
