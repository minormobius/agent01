import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { peakShear, geometry, circulation, location, jupiter } from './public/map/fields.mjs';
import { plate, columns, elasticOptions } from './public/map/flexure.mjs';
import { layers, scale, format } from './public/map/catalog.mjs';
import { regional, skyGrid } from './public/map/raster.mjs';
import { stress, field } from './public/ice/mechanics.mjs';
import { frame } from './public/surface/world.mjs';
import { solarRadius } from './public/surface/render.mjs';
import { advect, sample, metersPerCell } from './public/ocean/advection.mjs';
import { basin, flow, mean, W, N } from './public/ocean/model.mjs';
import { evolve } from './public/evolution/history.mjs';
const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const w = json('public/ice/forcing.json').find((o) => o.id === 110 && o.onset === 0.5);
const near = (a, b, tol = 1e-5) => assert(Math.abs(a - b) < tol, a + ' vs ' + b);
near((solarRadius * 360) / Math.PI, 0.10248, 0.00002);
const frames = evolve({ ...w.input, onset: w.onset });
const f = frames.at(-1);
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
const fields = basin(w.input.seed);
const currents = circulation(f, fields, w.input);
for (const epoch of [0, 2000, 4500]) {
  const atlas = epoch === 4500 ? currents : circulation(frames[epoch], fields, w.input);
  const ocean = flow(frames[epoch], fields, w.input);
  near(mean(atlas.tidalHeat), ocean.qTide * 1000);
  near(mean(atlas.heat), 0);
  for (const i of [0, W - 1, location(9, 87, W), N - 1]) {
    near(atlas.waterDepth[i], ocean.gap[i] / 1000);
    near(atlas.east[i], -ocean.east[i] * 1000);
    near(atlas.north[i], -ocean.north[i] * 1000);
    near(atlas.heat[i], ocean.heating[i] * 1000);
  }
  if (!epoch) assert(atlas.current.every((v) => v === 0) && atlas.tide.every((v) => v === 0));
}
// The map uses upper-layer mm/s. The ocean viewer uses lower-layer m/s.
const ocean = flow(f, fields, w.input),
  a = [],
  b = [];
for (const sign of [-1, 1]) {
  const dt = (sign * 31557600) / 30 / metersPerCell;
  advect(currents, W + 133.5, 40.5, dt / 1000, a);
  advect(ocean, 133.5, 40.5, -dt, b);
  near(a[0] - W, b[0], 1e-7);
  near(a[1], b[1], 1e-7);
}
near(sample(currents.east, 0, 40.5), sample(currents.east, W, 40.5));
const uniform = { east: new Float32Array(N).fill(1), north: new Float32Array(N) };
advect(uniform, W - 0.01, 45, 0.1, a);
assert(a[0] > W && a[0] < W + 0.1);
near(a[1], 45);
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
