// Numerical checks, source concentration and counterfactuals. Run after build.mjs.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {
  area,
  size,
  decode,
  lat,
  lon,
  material,
  index,
  distribute,
  destroyed,
  intact,
} from '../../public/frost/globe.mjs';
import { steps, track, flat } from '../../public/frost/thermal.mjs';
const path = (file) => new URL('../../public/frost/' + file, import.meta.url);
const grid = (name) => decode(new Uint8Array(readFileSync(path(name + '.bin'))).buffer);
const world = grid('orbit'),
  clear = grid('clear');
const data = JSON.parse(readFileSync(path('galileo.json')));
const ids = Array.from({ length: size }, (_, k) => k),
  sum = (a, fn) => a.reduce((s, k) => s + area(k) * fn(k), 0);
const surface = sum(ids, () => 1),
  gross = sum(ids, (k) => world.loss[k]);
const sorted = ids.slice().sort((a, b) => world.loss[b] - world.loss[a]);
let fraction = 0,
  top = 0;
for (const k of sorted) {
  const coverage = Math.min(0.01 - fraction, area(k) / surface);
  if (coverage <= 0) break;
  fraction += coverage;
  top += (coverage * world.loss[k] * surface) / gross;
}
const mapped = ids.filter((k) => world.mapped[k]);
const stats = {
  areaCovered: sum(mapped, () => 1) / surface,
  mappedLoss: sum(mapped, (k) => world.loss[k]) / gross,
  top,
  reduction: 1 - gross / sum(ids, (k) => clear.loss[k]),
};
// Same selected site as Lange Fig. 2, fit two points and compare the other two.
const trials = [];
for (const au of [4.95, 5.2, 5.45])
  for (let b = -4; b <= 4; b++)
    for (let d = -4; d <= 4; d++) {
      const albedo = 0.715 + b * 0.01,
        gamma = 47 + 5 * d;
      const suns = track(0.1, 330).map((s) => ({ ...s, sun: s.sun * (5.2 / au) ** 2 }));
      const m = flat(suns, albedo, gamma);
      const residual = data.check.map(([h, k]) => {
        const phase = (((h - 12) / 24 - 330 / 360 + 2) % 1) * steps,
          u = phase % 1;
        return (1 - u) * m.series[Math.floor(phase)] + u * m.series[Math.ceil(phase)] - k;
      });
      const ok = residual.map((x) => Math.abs(x) <= 2);
      trials.push({
        au,
        albedo,
        gamma,
        residual,
        day: ok[0],
        pair: ok[0] && ok[3],
        all: ok.every(Boolean),
        loss: m.loss,
      });
    }
const passed = trials.filter((t) => t.all);
const screen = {
  tested: trials.length,
  day: trials.filter((t) => t.day).length,
  pair: trials.filter((t) => t.pair).length,
  all: passed.length,
  min: Math.min(...passed.map((t) => t.loss)),
  max: Math.max(...passed.map((t) => t.loss)),
};
const convergence = [];
for (const [a, l, A, G] of [
  [0.1, 330, 0.715, 47],
  [9, 85, 0.59, 63],
  [1, 179, 0.64, 39],
  [0, 0, 0.64, 56],
  [79, 30, 0.64, 56],
  [0, 20, 0.4, 22],
]) {
  const r = flat(track(a, l), A, G),
    fine = flat(track(a, l, true, steps * 4), A, G, 0.05, 1, 20, 2);
  convergence.push({
    a,
    l,
    A,
    G,
    maxDelta: r.high - fine.high,
    lowDelta: r.low - fine.low,
    loss: r.loss,
    fineLoss: fine.loss,
  });
}
console.log({ stats, screen, convergence });
const alternatives = [];
// Every other longitude and latitude, once with mapped cells retained,
// again with the hemispheric prior everywhere. Report matched-grid ratios.
for (const [mode, delta] of [
  ['reference', 0],
  ['dark gaps', -0.03],
  ['bright gaps', 0.03],
  ['no retrievals', 0],
]) {
  let mass = 0,
    eclipsed = 0,
    unshaded = 0;
  for (let j = 0; j < 90; j += 2)
    for (let i = 0; i < 180; i += 2) {
      const k = j * 180 + i,
        la = lat(k),
        lo = lon(k);
      const [a, g] =
        mode === 'no retrievals'
          ? material(la, lo)
          : [world.albedo[k] + (world.mapped[k] ? 0 : delta), world.gamma[k]];
      const aq = area(k);
      mass += aq;
      const r = flat(track(la, lo), a, g);
      eclipsed += r.loss * aq;
      unshaded += (Math.min(lo, 360 - lo) < 97 ? flat(track(la, lo, false), a, g).loss : r.loss) * aq;
    }
  const result = { mode, mean: eclipsed / mass, reduction: 1 - eclipsed / unshaded };
  alternatives.push(result);
  console.log(result);
}
// Explicitly pair mirrored latitudes. Keep both-figure coverage separate
// so that uneven retrieval support cannot silently mimic a hemispheric difference.
const regions = [];
for (const [name, east] of [
  ['Tara', 285],
  ['Powys', 215],
]) {
  const south = ids.filter((k) => lat(k) < 0 && lat(k) > -23 && Math.abs(lon(k) - east) < 20);
  const mirror = (k) => index(-lat(k), lon(k));
  for (const matched of [false, true]) {
    const cells = matched ? south.filter((k) => world.mapped[k] && world.mapped[mirror(k)]) : south;
    const mean = (fn) => (cells.length ? sum(cells, fn) / sum(cells, () => 1) : null);
    regions.push({
      name,
      matched,
      n: cells.length,
      south: mean((k) => world.crystal[k]),
      north: mean((k) => world.crystal[mirror(k)]),
    });
  }
}
console.log(regions);
const transport = [];
for (const km of [45, 95, 190]) {
  const back = distribute(world.loss, km * 1000);
  assert(Math.abs(sum(ids, (k) => back[k]) / gross - 1) < 1e-9);
  for (const kg of [6, 12, 18])
    for (const fraction of [0.5, 0.95, 1]) {
      const gain = (k) =>
        fraction * back[k] + 0.5 * intact - world.loss[k] - ((destroyed * kg) / 12 + intact) * world.dose[k] >
        0;
      const gainArea = sum(ids, (k) => +gain(k)) / surface;
      const agree = sum(ids, (k) => +(gain(k) === world.net[k] > 0)) / surface;
      transport.push({ km, kg, fraction, gainArea, agree });
    }
}
console.log(transport.filter((o) => o.kg === 12 && o.fraction === 0.95));
const report = { stats, screen, regions, transport, alternatives, convergence, trials };
const json = JSON.stringify(report, null, 2) + '\n';
if (process.argv.includes('--check')) assert(json === readFileSync(path('sensitivity.json'), 'utf8'));
else writeFileSync(path('sensitivity.json'), json);
