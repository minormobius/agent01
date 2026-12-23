// Run from eu with node papers/vent/sea/mouth.mjs --write.
import { writeFileSync } from 'node:fs';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { spring, grow, at } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
const sim = history({ layout: '180', balanced: false }),
  year = 250;
const sites = sim.R.sites.map((s) => spring(sim, s.i, year)).filter((s) => s.strain >= 0);
const lines = [
  'site,current,head_Pa,target_closed_fraction,day,ducts,rim_capacity,closed_fraction,height_mm,intake_g_s,diverted_fraction,inlet_C,heat_W,wall_W,work_W,bank_g_C,phase',
];
for (const weather of ['quiet', 'swift'])
  for (const head of [30, 1, 100]) {
    const byDay = [[], []];
    for (const s of sites) {
      const pair = [0, 0.9, 1].map((goal) => grow(s, { weather, head, goal }));
      for (const [j, day] of [1095, 2190].entries()) {
        const values = pair.map((events, i) => {
          const f = at(events, day);
          lines.push(
            [
              s.code,
              weather,
              head,
              [0, 0.9, 1][i],
              day,
              f.n,
              s.count,
              f.closure,
              f.h,
              f.q,
              f.captured,
              f.t,
              f.input,
              f.transfer,
              f.work,
              f.balance * 0.000012011,
              f.phase,
            ]
              .map((a) => (Number.isFinite(a) ? +a.toPrecision(9) : a))
              .join(','),
          );
          return f;
        });
        byDay[j].push(values);
      }
    }
    for (const [j, rows] of byDay.entries()) {
      const diff = (a, b) => rows.filter((v) => v[a].balance > v[b].balance + 1e-6).length;
      console.log(
        weather,
        head,
        (j + 1) * 3,
        'years',
        sites.length,
        'occupied, sealed',
        rows.filter((v) => v[2].closure === 1).length,
        'sealed beats open',
        diff(2, 0),
        'open beats sealed',
        diff(0, 2),
        'partial beats sealed',
        diff(1, 2),
        'sealed beats partial',
        diff(2, 1),
      );
    }
  }
if (process.argv.includes('--write'))
  writeFileSync('public/vent/sea/neighborhoods/mouth/trials.csv', lines.join('\n') + '\n');
