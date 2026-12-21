import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { peakShear, geometry, circulation, location, jupiter } from './public/map/fields.mjs';
import { plate, columns, elasticOptions } from './public/map/flexure.mjs';
import { layers, scale, format } from './public/map/catalog.mjs';
import { regional, skyGrid } from './public/map/raster.mjs';
import { stress, field } from './public/ice/mechanics.mjs';
import { frame } from './public/surface/world.mjs';
import { basin } from './public/ocean/model.mjs';
import { evolve } from './public/evolution/history.mjs';
const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const w = json('public/ice/forcing.json').find((o) => o.id === 110 && o.onset === 0.5);
const near = (a, b, tol = 1e-5) => assert(Math.abs(a - b) < tol, a + ' vs ' + b);
const f = evolve({ ...w.input, onset: w.onset }).at(-1);
const grid = geometry(f, w.input.seed);
for (let i = 0; i < grid.ice.length; i++) {
  near(grid.ice[i] + grid.ocean[i], grid.rock[i], 2e-5);
  near(grid.ice[i] - grid.draft[i], grid.ice[i] * 0.083);
  near(grid.freeboard[i], 83 * (grid.ice[i] - f.ice), 0.001);
  near(grid.pressure[i], grid.ice[i] * 0.917 * 1.315);
}
const profiles = plate()(grid.freeboard, elasticOptions);
for (const [index, z] of profiles.entries()) {
  const changed = columns(grid, z);
  for (const k in changed) assert(layers[k].plate && layers[k].structure);
  for (let i = 0; i < z.length; i++) {
    near(changed.flex[i] - changed.change[i], grid.freeboard[i], 5e-5);
    near(f.ice + (changed.flex[i] - changed.flexBase[i]) / 1000, grid.ice[i], 1e-5);
    near(changed.flexOcean[i], grid.ocean[i] + z[i] / 1000, 1e-5);
    assert(changed.flexOcean[i] > 0);
    if (index === 0) near(changed.flexBase[i], grid.roof[i] * 917, 0.001);
  }
}
const currents = circulation(f, basin(w.input.seed), w.input);
const cells = field(w, 'noDrag');
for (let j = 0; j < 3; j++)
  for (let i = 0; i < 3; i++) {
    const k = location(11 - j * 2, 85 + i * 2, 180);
    const local = cells[3 * j + i];
    near(currents.lid[k], local.h / 1000);
    near(currents.spread[k], Math.hypot(local.tx, local.ty) / 1000, 0.001);
    near(currents.current[k], local.speed * 1000);
    near(currents.east[k], w.cells[(j + 1) * 5 + i + 1][3] * 1000);
    near(currents.north[k], w.cells[(j + 1) * 5 + i + 1][4] * 1000);
  }
assert.equal(location(9, 87, 180), 40 * 180 + 133);
assert.equal(location(9, 87, 180, 0), 40 * 180 + 43);
assert.equal(location(90, -180, 540), 0);
assert.equal(location(-90, 179.99, 540), 540 * 270 - 1);
assert.equal(location(90, 720, 180), location(90, 0, 180));
assert(Number.isNaN(currents.spread[0]));
for (const [lat, lon] of [
  [0, 0],
  [0, 90],
  [9, 87],
  [-73, 194],
  [0, 180],
  [60, 359],
  [90, 12],
]) {
  let max = 0;
  for (let i = 0; i < 3600; i++) {
    const [x, y, s] = stress(lat, lon, (i * Math.PI) / 1800);
    max = Math.max(max, Math.hypot((x - y) / 2, s));
  }
  near(peakShear(lat, lon), max, 0.04);
  near(peakShear(lat, lon, 0), 0);
  const [e, u, s] = frame(lat, lon).jupiter,
    sky = jupiter(lat, lon);
  near(sky.altitude, (Math.asin(u) * 180) / Math.PI);
  if (sky.bearing !== null) near(sky.bearing, ((Math.atan2(e, -s) * 180) / Math.PI + 360) % 360);
}
near(jupiter(0, 0).altitude, 90);
near(jupiter(0, 90).bearing, 270);
near(jupiter(0, 180).altitude, -90);
near(jupiter(0, 270).bearing, 90);
near(jupiter(45, 0).bearing, 180);
near(jupiter(-45, 0).bearing, 0);
const patch = regional(w);
assert.equal(patch.points.length, 139);
const all = { ...grid, ...currents, ...patch, jupiter: skyGrid() };
for (const [key, values] of Object.entries(all)) {
  if (!layers[key]) continue;
  const { low, mid, high, unit } = scale(key, values);
  near(unit(mid), 0.5);
  if (high !== low) {
    near(unit(low), 0);
    near(unit(high), 1);
  }
  assert(!format(key, high).includes('undefined'));
}
const results = json('papers/flotation/results.json');
assert.deepEqual(results.full.example, [114, 75, 99]);
assert.equal(results.full.pass, 71);
assert.equal(results.noSpread.travel, 0);
assert.equal(results.noTide.pass, 0);
assert.deepEqual(results.noDrag.ids, results.full.ids);
console.log(
  'Global layers checked against the Conamara stencil, orbital stress, depth sums and walkthrough sky.',
);
