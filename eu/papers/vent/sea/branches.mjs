// Reproduce the static paired table shown alongside the interactive experiment.
import { writeFileSync } from 'node:fs';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { spring, at, grow } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
import { forms } from '../../../public/vent/sea/neighborhoods/mouth/branch.mjs';
const sim = history({ layout: '180', balanced: false }),
  sites = sim.R.sites.map((s) => spring(sim, s.i, 250)).filter((s) => s.strain >= 0);
const lines = [
  'site,weather,form,asymmetry,retention,day,height_mm,wall_mm2,collector_mm2,forks,bridges,potential_umol_s,used_umol_s,shadow_fraction,hot_g_s,work_W,transport_W,spare_gC',
];
const median = (a) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
for (const weather of ['swift', 'quiet']) {
  const trials = Object.keys(forms).map((form) => [form, 0.8, 0.18]);
  if (weather === 'swift')
    trials.push(
      ['web', 0, 0.18],
      ['roots', 0, 0.18],
      ['web', 0.8, 0.03],
      ['web', 0.8, 0],
      ['roots', 0.8, 0.03],
      ['fork', 0.8, 0.03],
    );
  const results = sites.map((s) =>
    trials.map(([form, spread, efficiency]) => {
      const events = grow(s, { form, spread, efficiency, weather, head: 30, goal: 1 });
      return [1095, 2190].map((day) => {
        const f = at(events, day),
          t = f.tree;
        lines.push(
          [
            s.code,
            weather,
            form,
            spread,
            efficiency,
            day,
            f.h,
            f.area,
            t?.area || 0,
            t?.fork ? f.n : 0,
            t?.bridges || 0,
            f.imported,
            f.used,
            t?.shadow || 0,
            f.q,
            f.work,
            f.pumping,
            f.balance * 0.000012011,
          ]
            .map((x) => (Number.isFinite(x) ? +x.toPrecision(8) : x))
            .join(','),
        );
        return f.balance * 0.000012011;
      });
    }),
  );
  for (const j of [0, 1]) {
    const wins = (k, i) => results.filter((row) => row[k][j] > row[i][j] + 1e-6).length;
    const perc = (k, i) =>
      median(
        results.filter((row) => row[i][j] > 0).map((row) => 100 * (row[k][j] / row[i][j] - 1)),
      ).toFixed(2);
    for (const [k, i] of [
      [1, 0],
      [2, 1],
      [3, 2],
      [4, 3],
      [4, 1],
      [4, 0],
      [4, 5],
      [1, 6],
      [7, 0],
      [8, 0],
      [7, 9],
      [7, 10],
    ]) {
      if (Math.max(k, i) >= trials.length) continue;
      console.log(
        weather,
        3 + 3 * j,
        trials[k].join('/'),
        'vs',
        trials[i].join('/'),
        wins(k, i),
        wins(i, k),
        perc(k, i) + '%',
      );
    }
  }
}
if (process.argv.includes('--write'))
  writeFileSync('public/vent/sea/neighborhoods/mouth/branches.csv', lines.join('\n') + '\n');
