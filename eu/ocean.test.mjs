import assert from 'node:assert/strict';
import { evolve, span, presets } from './public/evolution/history.mjs';
import { sphereProjector } from './public/ocean/projection.mjs';
import {
  settings,
  thermal,
  options,
  basin,
  flow,
  initial,
  transport,
  integrate,
  critical,
  stress,
  mean,
  cover,
  N,
  W,
  H,
  step,
  lat,
  lon,
} from './public/ocean/model.mjs';

function close(x, y, tol = 1e-10) {
  assert.ok(Math.abs(x - y) < tol, `${x} differs from ${y} by at least ${tol}`);
}
// For constant K the target gradient is already exact, including the zonal
// mean, the shortest wave, and the collapsed polar vertices.
{
  const w = 18,
    h = 9;
  const t = new Float64Array(w * (h + 1)),
    out = t.slice(),
    k = t.slice().fill(2.75);
  for (let j = 0, i = 0; j <= h; j++)
    for (let x = 0; x < w; x++, i++) {
      const p = (j * Math.PI) / h,
        a = (x * 2 * Math.PI) / w;
      t[i] = Math.cos(p) + Math.sin(p) * (Math.cos(5 * a) + Math.sin(2 * a) + Math.cos(9 * a));
    }
  sphereProjector(w, h)(t, k, out);
  for (let i = 0; i < t.length; i++) close(out[i], 2.75 * (t[i] - t[0]));
}
assert.deepEqual(thermal({ case: 'late' }), presets.late);
assert.deepEqual(thermal({ case: 'quiet', water: '7' }), { ...presets.quiet, water: 7 });
assert.deepEqual(options({ seed: '', burst: '?' }), settings);
close(critical(50), 0.0065);
close(stress(0.02), 0.001);
close(lat(0), 89);
close(lon(W - 1), 179);
const frames = evolve(thermal()),
  now = frames.at(-1);
const fields = basin(settings.seed);
for (const a of fields) close(mean(a), 0, 1e-7);
const w = flow(now, fields, settings);
assert(w.wet);
close(mean(w.gap), now.ocean * 1000, 0.001);
close(mean(w.heating), 0);
close(mean(w.melt), 0, 1e-23);
close(w.rms, 0.007083611, 1e-8);
close(w.active, 0.017302824, 1e-8);
assert.equal(flow(now, fields, { ...settings, burst: 1 }).active, 0);
assert.equal(flow(now, fields, { ...settings, grain: 100 }).active, 0);
assert.equal(flow(now, fields, { ...settings, contrast: 0 }).peak, 0);
for (let i = 0; i < N; i++) {
  assert(w.gap[i] > 0 && Number.isFinite(w.speed[i]));
  const west = i % W ? i - 1 : i + W - 1;
  const south = i + W < N ? w.fluxN[i + W] : 0;
  if (i < W) assert.equal(w.fluxN[i], 0);
  close(w.fluxE[i] - w.fluxE[west] + w.fluxN[i] - south, 0, 1e-6);
}
// Oversized transport step exercises donor and receiver limits.
const extreme = { ...settings, grain: 10, burst: 8, mobility: 4 };
const state = initial();
for (let n = 0; n < 4; n++) {
  transport(state, w, extreme, 4500);
  close(mean(state.sediment), cover);
  assert(Math.min(...state.sediment) > -1e-10);
  assert(Math.max(...state.sediment) <= 100 + 1e-10);
}
assert(mean(state.gross) > 0);
const before = state.sediment.slice();
flow(evolve(presets.quiet).at(-1), fields, settings, w);
assert(!w.wet && w.peak === 0);
transport(state, w, settings, 25);
assert.deepEqual(state.sediment, before);
assert(!state.iceChange.some(Boolean));
assert.throws(() => integrate(frames, fields, settings, 0));
const history = integrate(frames, fields, settings);
assert.equal(history.length, span / step + 1);
let last = 0;
for (const s of history) {
  close(mean(s.bed), 0, 1e-6);
  close(mean(s.lid), 0, 1e-5);
  const total = mean(s.gross);
  assert(total >= last);
  last = total;
  assert(Math.min(...s.bed) >= -cover);
  assert(Math.max(...s.bed) <= 100 - cover);
}
assert(last > 0.4 && last < 0.42);
console.log(
  'Ocean checks passed. Exact streamfunction, closed cells, calm and frozen limits, conservative sediment and mean ice shift.',
);
