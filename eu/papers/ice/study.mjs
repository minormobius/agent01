import fs from 'node:fs';
import assert from 'node:assert/strict';
import {
  population,
  response,
  simulate,
  turn,
  spinWeights,
  metrics,
  directions,
  fractions,
  logEtas,
  count,
} from '../../public/ice/mechanics.mjs';
const path = (name) => new URL('../../public/ice/' + name, import.meta.url);
const worlds = JSON.parse(fs.readFileSync(path('forcing.json')));
assert.equal(worlds.length, 1080);
assert(
  worlds.every(
    (w, i) => w.ecc === 0.0094 && w.onset === (i % 2 ? 3.5 : 0.5) && w.id === worlds[i - (i % 2)].id,
  ),
);
const header =
  'id,onset_Gyr,pressure_fraction,log10_eta,moved,within1to5,rotated,ccw,mean_rotators_deg,mean_all_deg,outside_linear_range,contacts_rotated,matrix_rotated,translation_pass,range_pass,joint_pass';
const csv = [header],
  candidates = [],
  extension = [],
  scatter = [];
function counters() {
  return {
    tested: 0,
    moved: 0,
    distance: 0,
    joint: 0,
    early: 0,
    late: 0,
    noExtreme: 0,
    peak: 0,
    ids: new Set(),
    keys: new Set(),
  };
}
function tally(d, s, w, p, e) {
  d.tested++;
  d.moved += +s.translation;
  d.distance += +s.range;
  if (s.range) d.peak = Math.max(d.peak, s.rotated);
  if (!s.pass) return;
  d.joint++;
  d[w.onset === 0.5 ? 'early' : 'late']++;
  if (!s.extreme) d.noExtreme++;
  d.ids.add(w.id);
  d.keys.add([w.id, w.onset, p, e].join('/'));
}
function finish({ ids, keys, ...rest }, base) {
  return { ...rest, distinct: ids.size, sameAsFull: [...keys].filter((k) => base.has(k)).length };
}
const all = {};
function add(name, s, w, p, e) {
  tally((all[name] ??= counters()), s, w, p, e);
}
function scenario(mode, seed = 1610, steps = 0, label = mode, source = worlds, etas = logEtas) {
  const blocks = population(seed, steps),
    stencil = spinWeights(blocks),
    main = label === 'full' || label === 'weaker';
  for (const w of source) {
    const inputs = response(w, blocks, mode);
    for (let p = 0; p < fractions.length; p++)
      for (const e of etas) {
        const a = simulate(blocks, inputs, p, e, mode);
        const contact = main ? metrics(a) : null;
        if (main) add(label === 'full' ? 'contacts' : 'softContacts', contact, w, p, e);
        const s = metrics(turn(stencil, a, 'combined'));
        add(label, s, w, p, e);
        if (main) {
          if (s.range)
            scatter.push([w.id, w.onset, p, e, s.moved, s.rotated, s.moderate, contact.rotated, s.extreme]);
          if (s.pass)
            (label === 'full' ? candidates : extension).push({
              id: w.id,
              onset: w.onset,
              p,
              e,
              ...s,
              ...directions(blocks, a),
            });
          for (const [key, km, deg, tol] of [
            ['lowFloor', 0.25, 1.5, 0.1],
            ['highFloor', 1, 6, 0.1],
            ['strict', 0.5, 3, 0.05],
            ['loose', 0.5, 3, 0.15],
          ]) {
            add(label === 'full' ? key : 'soft_' + key, metrics(a, km, deg, tol), w, p, e);
          }
          const matrix = metrics(turn(stencil, a, 'matrix'));
          add(label === 'full' ? 'matrix' : 'softMatrix', matrix, w, p, e);
          csv.push(
            [
              w.id,
              w.onset,
              fractions[p],
              e,
              s.moved,
              s.moderate,
              s.rotated,
              s.positive,
              s.mean.toFixed(6),
              s.all.toFixed(6),
              s.extreme,
              contact.rotated,
              matrix.rotated,
              +s.translation,
              +s.range,
              +s.pass,
            ].join(','),
          );
        }
      }
  }
  console.log(label, all[label].distance, all[label].joint, all[label].noExtreme);
}
scenario('full');
for (const mode of ['noDrag', 'still', 'uniform', 'noTide']) scenario(mode);
scenario('full', 1610, 64, 'pilot');
scenario('full', 1610, 512, 'refine');
for (let seed = 1611; seed <= 1620; seed++) scenario('full', seed, 0, 'layout' + seed);
// Both original matches lie at the lowest viscosity. Explicitly extend that boundary.
const softer = [14, 14.25, 14.5, 14.75, 15, 15.25];
scenario('full', 1610, 0, 'weaker', worlds, softer);
for (const mode of ['noDrag', 'still', 'uniform', 'noTide'])
  scenario(mode, 1610, 0, 'soft_' + mode, worlds, softer);
for (let seed = 1611; seed <= 1620; seed++) scenario('full', seed, 0, 'soft_layout' + seed, worlds, softer);
const neutral = JSON.parse(fs.readFileSync('neutral-forcing.json'));
assert(
  neutral.length === worlds.length &&
    neutral.every((w, i) => w.id === worlds[i].id && w.onset === worlds[i].onset),
);
scenario('full', 1610, 0, 'neutral', neutral);
scenario('full', 1610, 0, 'soft_neutral', neutral, softer);
const summary = Object.fromEntries(
  Object.entries(all).map(([k, v]) => [
    k,
    finish(v, k.startsWith('soft') || k === 'weaker' ? all.weaker.keys : all.full.keys),
  ]),
);
const report = { count, summary, candidates, extension, scatter };
const text = JSON.stringify(report) + '\n';
if (process.argv.includes('--check')) assert(text === fs.readFileSync(path('results.json'), 'utf8'));
else fs.writeFileSync(path('results.json'), text);
if (process.argv.includes('--csv')) fs.writeFileSync('scenarios.csv', csv.join('\n') + '\n');
console.table(candidates);
