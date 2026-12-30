import './flexure.test.mjs';
import './map.test.mjs';
import './drive.test.mjs';
import './globe.test.mjs';
import './history.test.mjs';
import './layers.test.mjs';
import './frost.test.mjs';
import './ocean.test.mjs';
import './paper.test.mjs';
import './ice.test.mjs';
import { select, scenario } from './public/ice/scene.mjs';
import share from './share/metadata.cjs';
import './evolution.test.mjs';
import './interior.test.mjs';
import './vent.test.mjs';
import './papers/vent/descent/wall.test.mjs';
import './papers/vent/builders/check.mjs';
import './papers/vent/builders/crowns/check.mjs';
import './papers/vent/field/check.mjs';
import './papers/vent/sea/check.mjs';
import './papers/vent/sea/neighborhoods.test.mjs';
import './papers/vent/sea/swim.test.mjs';
import './papers/vent/sea/mouth.test.mjs';
import './papers/vent/sea/branches.test.mjs';
import './papers/vent/sea/radial.test.mjs';
import './papers/vent/sea/insulation.test.mjs';
import './papers/vent/sea/couriers.test.mjs';
import './papers/vent/sea/giants.test.mjs';
import './papers/vent/sea/forest.test.mjs';
import './papers/vent/sea/migration.test.mjs';
import './papers/vent/sea/swarm.test.mjs';
import { sample, terrain } from './public/surface/world.mjs';
import { reference } from './public/map/numeric.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
share.check();
for (const path of ['public/index.html', 'public/paper/index.html', 'public/frost/index.html'])
  assert(readFileSync(path).includes('href="/paper/layers/"'));

const data = (name) => JSON.parse(readFileSync('public/data/' + name + '.json'));
const sites = data('sites'),
  images = data('images'),
  places = data('places');
assert.equal(sites.length, 10);
assert.equal(places.length, 129);
assert.equal(images.length, 17);
const pwyll = places.find((p) => p.name === 'Pwyll');
assert.equal(pwyll.lon, 88.6);
assert.equal(pwyll.lat, -25.2);
assert.equal(new Set(places.map((p) => p.id)).size, places.length);
for (const p of places) assert(p.lat >= -90 && p.lat <= 90 && p.lon >= 0 && p.lon < 360);
for (const f of images) assert(statSync('public/data/' + f.id + '.webp').size > 100);
for (let z = 0; z <= 4; z++)
  for (let y = 0; y < 2 ** z; y++)
    for (let x = 0; x < 2 ** (z + 1); x++) {
      assert(statSync('public/tiles/' + [z, x, y].join('-') + '.webp').size > 50);
    }
execFileSync(process.execPath, ['rattle/wasm.cjs', '--check'], { stdio: 'inherit' });
const {
  instance: { exports: m },
} = await WebAssembly.instantiate(readFileSync('public/terrain.wasm'));
for (const s of sites) {
  const data = readFileSync('public/data/' + s.id + '.bin');
  assert.equal(data.length, 4 * s.w * s.h);
  const [[south, west], [north, east]] = s.box;
  assert(north > south && east > west);
  let count = 0;
  for (let i = 0; i < s.w * s.h; i++) {
    const v = data.readFloatLE(i * 4);
    if (v === -32768) continue;
    assert(v >= s.low && v <= s.high);
    assert(Math.abs(m.ramp(v, s.low, s.high) - reference.ramp(v, s.low, s.high)) < 1e-6);
    count++;
  }
  assert.equal(count, s.count);
  for (let x = 0; x < s.w; x++) {
    const step = (east - west) / s.w;
    assert.equal(Math.floor(m.column(west + (x + 0.5) * step, west, step)), x);
  }
  for (let y = 0; y < s.h; y++) {
    const step = (north - south) / s.h;
    assert.equal(Math.floor(m.row(north - (y + 0.5) * step, north, step)), y);
  }
}
// Reconstruct the position of every stored sample. The continuous
// procedural height function must hit the same post for each terrain style.
const worlds = JSON.parse(readFileSync('public/ice/forcing.json'));
const models = ['', 'draw=1513&onset=3.5&eta=15&pressure=0.06'].map(
  (q) => scenario(select(worlds, new URLSearchParams(q))).plates,
);
let checked = 0;
for (const s of sites) {
  const buf = readFileSync('public/data/' + s.id + '.bin');
  s.data = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4);
  const original = s.data.slice();
  const [[south, west], [north, east]] = s.box;
  const origin = [(south + north) / 2, (west + east) / 2];
  for (const [seed, style, ice] of [
    [1, 'broken'],
    [333, 'quiet'],
    [42, 'chaos'],
    [8, 'linear'],
    [7, 'smooth'],
    ...(['conamara', 'inset'].includes(s.id) ? models.map((model, i) => [i + 1, 'shear', model]) : []),
  ]) {
    const m = terrain(origin, s, seed, style, ice);
    for (let i = 0; i < original.length; i++) {
      const lat = north - ((Math.floor(i / s.w) + 0.5) * (north - south)) / s.h;
      const lon = west + (((i % s.w) + 0.5) * (east - west)) / s.w;
      const v = original[i];
      assert.equal(sample(s, lat, lon), v === -32768 ? null : v);
      if (v === -32768) continue;
      const [x, z] = m.frame.local(lat, lon);
      assert(Math.abs(m.height(x, z) - v) < 1e-5, s.id + ' ' + style + ' at ' + i);
      checked++;
    }
  }
  assert.deepEqual(s.data, original);
}
const h = (lat, lon, seed) => terrain([lat, lon], null, seed).height(0, 0);
assert.equal(h(25, 12, 4), h(25, 12, 4));
assert.notEqual(h(25, 12, 4), h(25, 12, 5));
for (const lat of [-90, -30, 0, 63, 90]) assert(Math.abs(h(lat, 0, 8) - h(lat, 360, 8)) < 1e-6);
for (const lat of [-90, 90]) assert(Math.abs(h(lat, 0, 8) - h(lat, 153, 8)) < 1e-6);
console.log(checked + ' surface anchor checks passed, including the smooth comparison.');
const radians = Math.PI / 180;
for (const [lat1, lat2, dlon, expected] of [
  [0, 0, 90, 90],
  [0, 0, 359, 1],
  [-90, 0, 16, 90],
  [0, 0, 180, 180],
  [90, 90, 0, 0],
]) {
  const a = m.haversine(
    Math.sin(((lat2 - lat1) * radians) / 2),
    Math.sin((dlon * radians) / 2),
    Math.cos(lat1 * radians),
    Math.cos(lat2 * radians),
  );
  assert(
    Math.abs(m.kilometers(2 * Math.asin(Math.sqrt(a))) - reference.kilometers(expected * radians)) < 0.002,
  );
}
console.log('Europa atlas data, grid lookup, height ramp and distances passed.');
