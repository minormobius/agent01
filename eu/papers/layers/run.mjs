// Worked example for the Atlas synthesis. Keep the paper and the ice and
// frost input files fixed. Run with --check to compare to the released trace.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { interior } from '../../public/interior/model.mjs';
import { evolve } from '../../public/evolution/history.mjs';
import { basin, flow, W, lat, lon } from '../../public/ocean/model.mjs';
import { select, scenario, parameters } from '../../public/ice/scene.mjs';
import { terrain } from '../../public/surface/world.mjs';
import {
  context,
  settings,
  elevations,
  setup,
  sample,
  horizon,
  directions,
  forcing as illuminate,
  center,
  span,
} from '../../public/frost/patch.mjs';
import { steps } from '../../public/frost/thermal.mjs';
import { decode } from '../../public/frost/globe.mjs';
const root = new URL('../../public/', import.meta.url);
const read = (name) => readFileSync(new URL(name, root));
const load = (name) => JSON.parse(read(name));
function publish(name, data) {
  const path = new URL('paper/layers/' + name, root);
  if (process.argv.includes('--check')) assert(readFileSync(path).equals(Buffer.from(data)), name);
  else writeFileSync(path, data);
}
const near = (a, b, eps = 1e-6) => assert(Math.abs(a - b) < eps, a + ' vs ' + b);
const [a, l] = [8.981645, 85.720824];
const site = load('data/sites.json').find((s) => s.id === 'inset');
site.data = new Float32Array(new Uint8Array(read('data/inset.bin')).buffer);
const {
  instance: { exports: math },
} = await WebAssembly.instantiate(read('terrain.wasm'));
const [[south, west], [north, east]] = site.box;
const x = Math.floor(math.column(l, west, (east - west) / site.w)),
  y = Math.floor(math.row(a, north, (north - south) / site.h));
const elevation = site.data[y * site.w + x];
assert(elevation !== -32768);
const ramp = math.ramp(elevation, site.low, site.high);
const rad = Math.PI / 180;
const h = math.haversine(0, Math.sin((0.01 * rad) / 2), Math.cos(a * rad), Math.cos(a * rad));
const km = math.kilometers(2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h)));
const map = { lat: a, lon: l, x, y, elevation, ramp, km };
const cut = interior();
const reference = { depths: cut.depths, base: cut.at(cut.depths[1]) };
const pick = select(load('ice/forcing.json'), new URLSearchParams());
const { world } = pick;
assert.equal(world.id, 110);
assert.equal(world.onset, 0.5);
const [header, ...rows] = read('paper/thermal.csv').toString().trim().split('\n');
const values = rows.find((s) => s.startsWith(world.id + ',')).split(',');
const input = Object.fromEntries(header.split(',').map((k, i) => [k, +values[i]]));
for (const [k, v] of Object.entries(world.input)) near(input[k], v);
const f = evolve({ ...input, onset: world.onset }).at(-1);
near(f.ice, input.early_ice_km);
near(f.ocean, input.early_ocean_km);
const thermal = { ice: f.ice, ocean: f.ocean, core: f.core, moment: f.moment, time: f.time };
const ocean = flow(f, basin(input.seed), input);
near(ocean.qRock + ocean.qTide, world.flux, 1e-9);
let cell = 0;
for (let j = 38; j <= 42; j++)
  for (let i = 131; i <= 135; i++) {
    const k = j * W + i;
    const actual = [
      f.ice * 1000 - ocean.roof[k],
      ocean.heating[k],
      ocean.melt[k] * 1000 * 334000,
      -ocean.east[k],
      -ocean.north[k],
    ];
    for (let c = 0; c < 5; c++)
      near(actual[c], world.cells[cell][c], Math.max(1e-11, Math.abs(actual[c]) * 1e-8));
    cell++;
  }
const [lid, , , u, v] = world.cells[12];
const forcing = { flux: world.flux, lat: lat(40), lon: lon(133), lid, speed: Math.hypot(u, v) };
const { metrics, plates } = scenario(pick);
assert(metrics.pass && !metrics.extreme);
const ice = { ...parameters(pick), n: plates.length, metrics };
console.log({ map, reference, thermal, forcing, ice });
const globe = decode(new Uint8Array(read('frost/orbit.bin')).buffer);
const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
const baseline = load('frost/conamara.json');
const cases = [];
const fields = ['height', 'shade', 'high', 'loss', 'net', 'ny'];
const planes = [];
const count = span * span;
const flux = new Float64Array(steps),
  angles = new Float64Array(directions + 1);
for (const [style, seed] of [
  ['smooth', 1],
  ['shear', 1],
  ['shear', 2],
  ['shear', 3],
]) {
  const m = terrain([9, 85.5], site, seed, style, plates);
  const grid = elevations(m, ...m.frame.local(a, l), 2);
  for (const infrared of [1, 0.75, 0.5, 0])
    for (const heat of [0.05, world.flux]) {
      const opts = { ...settings(new URLSearchParams()), heat };
      const ctx = setup(context(globe, a, l, opts));
      // This control scales only infrared radiation from surrounding slopes.
      // The sky view factor still affects deposition. No change to the public solver.
      for (let i = 0; i < steps; i++) ctx.thermal[i] *= infrared;
      const r = Object.fromEntries(fields.map((k) => [k, new Float32Array(count)]));
      for (let k = 0; k < count; k++) {
        const normal = horizon(grid, k, angles);
        const light = illuminate(ctx, angles, normal, flux);
        const row = { ...normal, ...light, ...sample(ctx, flux, normal.view) };
        for (const f of fields) r[f][k] = row[f];
      }
      const weight = Float64Array.from(r.ny, (y) => 1 / y);
      const slopeLoss = mean(weight.map((w, k) => w * r.loss[k])) / mean(weight);
      const top = r.loss
        .slice()
        .sort()
        .slice(-Math.round(count / 10));
      const stats = {
        style,
        seed,
        heat,
        infrared,
        centerK: r.high[center],
        meanPeak: mean(r.high),
        meanShade: mean(r.shade),
        meanLoss: mean(r.loss),
        meanNet: mean(r.net),
        gain: r.net.filter((x) => x > 0).length,
        slopeLoss,
        topShare: (mean(top) * top.length) / (mean(r.loss) * count),
      };
      if (style === 'shear' && seed === 1 && heat === 0.05 && infrared === 1) {
        for (const k of fields.filter((k) => k !== 'ny')) near(r[k][center], baseline.fields[k].center, 1e-5);
        assert.equal(stats.gain, baseline.gain);
      }
      console.log(style, seed, heat, infrared, stats.meanLoss, stats.slopeLoss, stats.gain);
      for (const f of fields) planes.push(Buffer.from(r[f].buffer));
      cases.push(stats);
    }
}
const report = { map, reference, thermal, forcing, ice, span, fields, cases };
publish('trace.json', JSON.stringify(report, null, 2) + '\n');
const samples = new URL('samples.bin', import.meta.url);
const all = Buffer.concat(planes);
if (process.argv.includes('--check')) assert(readFileSync(samples).equals(all), 'samples.bin');
else writeFileSync(samples, all);
publish('loss.bin', Buffer.concat(planes.filter((_, i) => fields[i % fields.length] === 'loss')));
