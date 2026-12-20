import { reference } from './public/map/numeric.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
process.chdir(fileURLToPath(new URL('.', import.meta.url)));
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
