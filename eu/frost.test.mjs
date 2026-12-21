import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  steps,
  day,
  sunlight,
  sigma,
  sky,
  track,
  pressure,
  lift,
  column,
  flat,
  summarize,
  eclipseRadius,
} from './public/frost/thermal.mjs';
import {
  size,
  R,
  index,
  lat,
  lon,
  area,
  distribute,
  decode,
  survival,
  intact,
  attrition,
} from './public/frost/globe.mjs';
import {
  settings,
  encode,
  skin,
  elevations,
  horizon,
  directions,
  center,
  lighting,
  setup,
  sample,
  forcing,
  sensitivity,
} from './public/frost/patch.mjs';
import { direct, tempAt } from './public/frost/map.mjs';
const file = (name) => readFileSync(new URL('public/frost/' + name, import.meta.url));
const json = (name) => JSON.parse(file(name + '.json'));
const near = (x, y, tol = 1e-7) => assert(Math.abs(x - y) < tol, `${x} != ${y} ± ${tol}`);
const sum = (a) => a.reduce((x, y) => x + y, 0);
const cells = Array.from({ length: size }, (_, k) => k);
const integral = (fn) => sum(cells.map((k) => area(k) * fn(k)));
const surface = 4 * Math.PI * R ** 2;
near(integral(() => 1) / surface, 1);
near(pressure(273.16), 611.657);
near(pressure(150), 6.0957245e-6, 1e-12);
assert(lift(130) / lift(125) > 6 && lift(135) / lift(130) > 5);
near(sky(0, 0, 0).up, 1);
assert.equal(sky(0, 0, 0).sun, 0);
assert.equal(sky(0, 0, 0, false).sun, 1);
near(sky(0, 0, 270).east, 1);
near(sky(0, 0, 90).east, -1);
near(sum(track(15, 12).map((x) => 1 - x.sun)) / steps, eclipseRadius / 180);
near((day * (eclipseRadius / 180)) / 3600, 2.9, 0.01);
const steady = column(56)(new Float64Array(steps).fill(sigma * 100 ** 4));
near(Math.max(...steady.series), 100, 0.001);
near(steady.err, 0, 1e-6);
const eclipse = flat(track(0, 0), 0.64, 56);
assert(eclipse.loss < flat(track(0, 0, false), 0.64, 56).loss);
const refined = flat(track(0, 0, true, steps * 4), 0.64, 56, 0.05, 1, 20, 2);
near(eclipse.high, refined.high, 0.1);
near(eclipse.low, refined.low, 0.1);
near(eclipse.loss / refined.loss, 1, 0.02);
const anneal = Math.exp(-5370 / 120) / 9.54e-14;
near(summarize({ series: [120, 120, 120] }).crystal, anneal / (anneal + 1 / (15 * 86400)));
assert(summarize(eclipse, 2).crystal < summarize(eclipse, 1).crystal);
const level = elevations({ ground: () => 0 }, 0, 0, 2);
const angles = new Float64Array(directions + 1);
const normal = horizon(level, center, angles);
near(normal.view, 1);
near(normal.ny, 1);
near(sum(angles), 0);
const p = {
  lat: 0,
  lon: 0,
  dose: 1,
  arrival: 0.02,
  albedo: 0.64,
  gamma: 56,
  opts: settings(new URLSearchParams()),
};
const flux = new Float64Array(steps);
const ctx = setup(p);
assert.equal(p.opts.ir, 1);
for (const ir of [0, 0.75, 1]) {
  const opts = settings(new URLSearchParams(encode({ ...p.opts, ir })));
  assert.equal(opts.ir, ir);
  const adjusted = setup({ ...p, opts });
  assert.deepEqual(adjusted.suns, ctx.suns);
  adjusted.thermal.forEach((v, i) => near(v, ctx.thermal[i] * ir));
}
near(forcing(ctx, angles, normal, flux).shade, 0);
near(sample(ctx, flux, 1).loss, eclipse.loss);
near(sensitivity(level, p, center).bounds[4].high, eclipse.high);
const ridge = elevations({ ground: (x) => (x === 10 ? 10 : 0) }, 0, 0, 2);
const behind = horizon(ridge, center, angles);
near(angles[directions / 4], 45);
assert(behind.view < 1 && behind.view > 0.5);
near(lighting(behind, angles, sky(0, 0, 300)), 0);
near(lighting(behind, angles, sky(0, 0, 60)), 0.5);
assert(forcing(ctx, angles, behind, flux).shade > 0.2);
near(flux[0], 0);
near(flux[steps / 6], sunlight * 0.5);
assert(skin(1, 0.01, 1).fresh < skin(0.01, 0.01, 1).fresh);
assert(skin(0, 0.2, 1).salt < 0.02 && skin(1, 0, 1).salt > 0.02);
const alt = setup({ ...p, opts: { ...p.opts, feedback: true } });
assert.notEqual(sample(alt, flux, behind.view).albedo, p.albedo);
const src = new Float64Array(size);
src[index(0, 0)] = 1;
src[index(89, 355)] = 3;
const dest = distribute(src);
near(integral((k) => dest[k]) / integral((k) => src[k]), 1);
near(dest[index(0, 359)], dest[index(0, 3)]);
assert(dest[index(0, 359)] > 0 && dest[index(89, 175)] > 0);
const data = json('galileo'),
  budget = json('budget'),
  checks = json('sensitivity');
assert.equal(data.cells.length, 3621);
assert.equal(new Set(data.cells.map((row) => row[0])).size, 3621);
for (const name of ['orbit', 'clear']) {
  const w = decode(new Uint8Array(file(name + '.bin')).buffer);
  w.eclipse = name === 'orbit';
  w.series = file(name + '.u8');
  assert.equal(w.series.length, steps * size);
  assert.equal(sum(w.mapped), data.cells.length);
  for (const [k, a, g] of data.cells) {
    near(w.albedo[k], a);
    near(w.gamma[k], g);
  }
  for (const k of cells) {
    assert.equal(index(lat(k), lon(k)), k);
    assert(w.low[k] <= w.mean[k] && w.mean[k] <= w.high[k]);
    assert(w.crystal[k] >= 0 && w.crystal[k] <= 1 && Math.abs(w.err[k]) < 0.005);
    near(w.net[k], w.arrival[k] - w.loss[k] - attrition(w.dose[k]), 1e-6);
  }
  for (const k of [0, index(-7, 107), index(0, 0), size - 1]) {
    const seq = flat(track(lat(k), lon(k), w.eclipse), w.albedo[k], w.gamma[k]);
    for (let i = 0; i < steps; i++) near(tempAt(w, k, i), seq.series[i], 0.251);
  }
  if (w.eclipse) near(direct(w, index(0, 0), 0), 0);
  const avg = (fn) => integral(fn) / surface;
  near(
    avg((k) => w.loss[k]),
    budget[name].loss,
  );
  near(
    avg((k) => w.arrival[k]),
    survival * budget[name].loss + 0.5 * intact,
  );
  near(
    avg((k) => +(w.net[k] > 0)),
    budget[name].gainArea,
  );
  near(
    avg((k) => w.mapped[k]),
    checks.stats.areaCovered,
  );
}
near(checks.stats.reduction, 1 - budget.orbit.loss / budget.clear.loss);
near(checks.stats.top, 0.5653, 0.0001);
assert.equal(checks.trials.length, 243);
assert.equal(checks.trials.filter((t) => t.residual.every((x) => Math.abs(x) <= 2)).length, 13);
assert.equal(checks.transport.length, 27);
assert.equal(checks.regions.filter((t) => t.matched && t.south > t.north).length, 2);
const site = json('conamara');
assert.equal(site.bounds.length, 9);
near(site.bounds[4].loss, site.fields.loss.center);
assert(site.bounds[0].loss / site.bounds[8].loss > 40);
console.log(
  'Verified eclipse geometry, terrain shadows, heat balance, surface renewal and spherical water transport.',
);
