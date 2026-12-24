import { terrain } from '../../public/surface/world.mjs';
import { select, scenario } from '../../public/ice/scene.mjs';
import { patch, settings, context, elevations, sensitivity, center } from '../../public/frost/patch.mjs';
import { decode } from '../../public/frost/globe.mjs';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const path = (name) => new URL('../../' + name, import.meta.url),
  file = (name) => readFileSync(path(name));
const w = decode(new Uint8Array(file('public/frost/orbit.bin')).buffer);
const sites = JSON.parse(file('public/data/sites.json')),
  s = sites.find((s) => s.id === 'inset');
s.data = new Float32Array(new Uint8Array(file('public/data/inset.bin')).buffer);
const base = select(JSON.parse(file('public/ice/forcing.json')), new URLSearchParams());
const loc = [8.981645, 85.720824];
const m = terrain([9, 85.5], s, 1, 'shear', scenario(base).plates);
const grid = elevations(m, ...m.frame.local(...loc), 2);
const p = context(w, ...loc, settings(new URLSearchParams()));
const r = patch(grid, p);
const variables = [
  'height',
  'shade',
  'view',
  'sunlight',
  'crystal',
  'high',
  'low',
  'net',
  'loss',
  'err',
  'arrival',
  'salt',
  'fresh',
];
const quantiles = [0, 0.05, 0.5, 0.95, 1];
const fields = Object.fromEntries(
  variables.map((k) => {
    const arr = r[k].slice().sort();
    return [
      k,
      { center: r[k][center], percentiles: quantiles.map((x) => arr[Math.round(x * (arr.length - 1))]) },
    ];
  }),
);
const bounds = sensitivity(grid, p, center).bounds.map(({ albedo, gamma, high, net, loss }) => ({
  albedo,
  gamma,
  high,
  net,
  loss,
}));
const gain = r.net.filter((v) => v > 0).length,
  cells = r.net.length;
const report = { loc, p, quantiles, fields, bounds, gain, cells };
const json = JSON.stringify(report, null, 2) + '\n';
const name = 'public/frost/conamara.json';
if (process.argv.includes('--check')) assert(file(name).toString() === json);
else writeFileSync(path(name), json);
console.log({
  high: fields.high,
  arrival: fields.arrival,
  net: fields.net,
  fresh: fields.fresh,
  gain,
  cells,
  bounds: [bounds[0], bounds[8]],
});
