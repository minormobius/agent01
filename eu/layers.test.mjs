import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const file = (name) => readFileSync(new URL(name, import.meta.url));
const asset = (name) => file('public/paper/layers/' + name);
const { map, ice, span, fields, cases } = JSON.parse(asset('trace.json'));
const wasm = new WebAssembly.Module(file('public/terrain.wasm'));
assert.deepEqual(
  WebAssembly.Module.exports(wasm)
    .map((x) => x.name)
    .sort(),
  ['clamp', 'column', 'haversine', 'kilometers', 'ramp', 'row'],
);
assert.equal(file('public/terrain.wasm').length, 978);
assert.deepEqual([map.x, map.y, map.elevation], [33, 86, -83]);
assert.equal(Math.round(map.km * 1000), 269);
assert(ice.metrics.pass && ice.draw === 110 && ice.n === 139 && ice.metrics.rotated === 99);
const n = span * span;
const samples = file('papers/layers/samples.bin');
const loss = asset('loss.bin');
assert.equal(cases.length, 32);
assert.equal(n, 9409);
assert.equal(loss.length, n * 4 * cases.length);
assert.equal(samples.length, loss.length * fields.length);
const seen = new Set();
for (const [i, c] of cases.entries()) {
  const id = [c.style, c.seed, c.heat, c.infrared].join('/');
  assert(!seen.has(id));
  seen.add(id);
  const at = (key) => n * 4 * (fields.length * i + fields.indexOf(key));
  assert(loss.subarray(i * n * 4, (i + 1) * n * 4).equals(samples.subarray(at('loss'), at('loss') + n * 4)));
  let sum = 0,
    shade = 0,
    gain = 0,
    weighted = 0,
    area = 0;
  for (let k = 0; k < n; k++) {
    const v = loss.readFloatLE((i * n + k) * 4);
    const a = 1 / samples.readFloatLE(at('ny') + 4 * k);
    sum += v;
    weighted += a * v;
    area += a;
    shade += samples.readFloatLE(at('shade') + 4 * k);
    gain += +(samples.readFloatLE(at('net') + 4 * k) > 0);
  }
  assert(Math.abs(sum / n - c.meanLoss) < 1e-10);
  assert(Math.abs(shade / n - c.meanShade) < 1e-9);
  assert(Math.abs(weighted / area - c.slopeLoss) < 1e-9);
  assert.equal(gain, c.gain);
  if (c.style === 'shear') {
    const smooth = cases.find((s) => s.style === 'smooth' && c.heat === s.heat && c.infrared === s.infrared);
    assert(c.meanShade > smooth.meanShade);
    for (const key of ['meanLoss', 'slopeLoss']) assert.equal(c[key] > smooth[key], c.infrared === 1);
  }
}
const page = asset('index.html').toString();
for (const id of ['models', 'experiment', 'rattle', 'interactive']) assert(page.includes('id="' + id + '"'));
assert(!/INTRO|CONTENT|FIGURE|RESULTS/.test(page));
assert(asset('layers.pdf').subarray(0, 5).equals(Buffer.from('%PDF-')));
console.log('Verified Rattle exports, 32 Conamara experiments, map means and slope-area weighting.');
