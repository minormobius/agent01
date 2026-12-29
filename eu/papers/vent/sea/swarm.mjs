import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {
  defaults,
  recovery,
  catalog,
  onset,
} from '../../../public/vent/sea/neighborhoods/mouth/forest/swarm/web.mjs';
import { traverse } from '../../../public/vent/sea/neighborhoods/mouth/forest/swarm/swim.mjs';
function table(name, rows) {
  const url = new URL(
    '../../../public/vent/sea/neighborhoods/mouth/forest/swarm/' + name + '.csv',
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
  console.log(name, rows.length);
}
const selected = ['routes', 'web', 'cuts'].filter((k) => process.argv.includes('--' + k));
const wanted = (k) => !selected.length || selected.includes(k);
if (wanted('web')) {
  const rows = [];
  for (const source of catalog)
    for (const web of ['chain', 'detritus', 'linked'])
      for (const shock of ['food', 'vent']) {
        for (const test of [
          {},
          { priority: 0.25 },
          { oxygen: 0.75 },
          { pressure: 0.1 },
          { pressure: 0.08 },
          { drop: 0.25 },
          { drop: 0.75 },
          { length: 4 },
          { refuge: 0 },
          { refuge: 0.45 },
        ]) {
          const o = { ...defaults, web, shock, ...test },
            f = recovery(source, o),
            b = f.rows[onset - 1];
          rows.push({
            seed: source.seed,
            ...o,
            stock_g: b.live,
            film_gC: b.film,
            litter_gC: b.litter,
            oxygen_g: b.oxygen,
            scavenger_gO2: b.filmGas,
            grazer_gO2: (b.respired * 1.428) / 0.48,
            min_ratio: f.baseline >= 1 ? f.worst : '',
            recovery_q: f.baseline >= 1 ? f.recovery : null,
            via_gC: f.via,
            deficit_kg_year: f.debt,
          });
        }
      }
  table('recovery', rows);
}
function trials(name, experiments) {
  const rows = [];
  for (const [label, opt] of Object.entries(experiments)) {
    for (let i = 0; i < (label === 'refine' ? 1 : 12); i++) {
      const home = 1 + ((192 + i * 137) % 400),
        r = traverse({ ...opt, home }, -1),
        o = r.o;
      rows.push({
        label,
        home,
        web: o.web,
        event: o.event,
        drop: o.drop,
        priority: o.priority,
        refuge: o.refuge,
        mixing: o.mixing,
        swim: o.swim,
        scent: o.scent,
        school: o.school,
        crowd: o.crowd,
        fear: o.fear,
        thermal: o.thermal,
        lift: o.lift,
        current: o.current,
        step: o.step,
        oxygen: o.oxygen,
        aim: o.aim,
        paid: +r.paid,
        survived: +(r.loss === null),
        years: r.elapsed,
        wet_kg: r.eaten,
        burn_kg: r.required,
        depth_m: r.depth,
        peak_g_m3: r.peak,
        reserve_days: r.days,
        km: r.distance,
      });
    }
    console.log(label, rows.filter((r) => r.label === label && r.paid).length);
  }
  table(name, rows);
}
if (wanted('routes'))
  trials('routes', {
    reference: {},
    passive: { swim: 0 },
    blind: { scent: 0 },
    solitary: { school: 0 },
    no_alarm: { fear: 0 },
    scatter: { fear: 5 },
    mixing: { mixing: 0.01 },
    turbulent: { mixing: 0.03 },
    quiet: { mixing: 0.001 },
    slow: { swim: 0.006 },
    lift: { lift: 0.001 },
    no_heat: { thermal: 0 },
    no_crowd: { crowd: 0 },
    fixed: { aim: 'fixed' },
    chain: { web: 'chain' },
    oxygen: { oxygen: 0.75 },
    fast_current: { current: 0.025 },
    no_refuge: { refuge: 0 },
    limited: { priority: 0.25 },
    food: { event: 'food' },
    loss: { event: 'vent' },
    mild_food: { event: 'food', drop: 0.25 },
    mild_loss: { event: 'vent', drop: 0.25 },
    refine: { step: 90 },
  });
if (wanted('cuts')) {
  const cuts = {};
  for (const event of ['food', 'vent'])
    for (const drop of [0.25, 0.3, 0.35, 0.4, 0.45, 0.5])
      for (const [web, priority] of [
        ['chain', 1],
        ['detritus', 1],
        ['linked', 1],
        ['linked', 0.25],
      ]) {
        cuts[[event, 100 * drop, web, 100 * priority].join('_')] = { event, drop, web, priority };
      }
  trials('cuts', cuts);
}
