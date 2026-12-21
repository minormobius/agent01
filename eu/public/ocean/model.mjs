// Two-layer diagnostic circulation and conservative sediment transport.
// See methods.md for the assumptions. All quantities are SI except time (Myr)
// and the inherited Atlas history, relief and control fields.
import { sphereProjector } from './projection.mjs';
import { R } from '../interior/model.mjs';
import { defaults, parseConfig, presets, clamp, span } from '../evolution/history.mjs';
import { templates, amplitudes, width, height } from '../evolution/terrain.mjs';

export const W = 180,
  H = 90,
  N = W * H,
  step = 25;
export const version = 'eu-ocean-1';
export const radius = 1500000,
  cover = 10;
const pi = Math.PI,
  angle = pi / H,
  dy = angle * radius;
const yr = 365.25 * 86400,
  myr = 1e6 * yr,
  omega = (2 * pi) / (3.551 * 86400);
const g = 1.3,
  alpha = 1e-4,
  rho = 1000,
  Cp = 4000,
  Cd = 0.0025;
const drag = 1.2e-5,
  relax = myr;
export const lat = (j) => 90 - ((j + 0.5) * 180) / H;
export const lon = (i) => ((i + 0.5) * 360) / W - 180;
const project = sphereProjector(W, H);
const field = () => new Float64Array(N);
export const area = new Float64Array(H);
export const scale = new Float64Array(H);
const faceLength = new Float64Array(H + 1),
  turn = new Float64Array(H + 1);
const totalArea = 4 * pi * radius * radius;
for (let j = 0; j <= H; j++) {
  const f = 2 * omega * Math.cos(j * angle);
  turn[j] = f / (f * f + drag * drag);
  faceLength[j] = j === 0 || j === H ? 0 : dy * Math.sin(j * angle);
  if (j < H) {
    area[j] = radius ** 2 * angle * (Math.cos(j * angle) - Math.cos((j + 1) * angle));
    scale[j] = Math.sin((j + 0.5) * angle);
  }
}
export const settings = { seed: 1610, grain: 50, contrast: 1, mobility: 1, memory: 100, burst: 4 };
export function options(inputs = {}) {
  const number = (name, a, b, res = 1) =>
    inputs[name] !== '' && inputs[name] != null && Number.isFinite(+inputs[name])
      ? +clamp(Math.round(+inputs[name] / res) * res, a, b).toFixed(4)
      : settings[name];
  return {
    burst: number('burst', 1, 8, 0.5),
    seed: number('seed', 0, 999999),
    grain: number('grain', 10, 500, 5),
    memory: number('memory', 5, 200, 5),
    contrast: number('contrast', 0, 1, 0.05),
    mobility: number('mobility', 0, 4, 0.1),
  };
}
export function thermal(params = {}) {
  return parseConfig({
    ...(Object.hasOwn(presets, params.case) ? presets[params.case] : defaults),
    ...params,
  });
}
export const critical = (grain) => 0.05 * (3000 - rho) * g * grain * 1e-6;
export const stress = (speed) => rho * Cd * speed * speed;
export function mean(a) {
  let sum = 0;
  for (let j = 0, k = 0; j < H; j++) {
    let part = 0;
    for (let i = 0; i < W; i++, k++) part += a[k];
    sum += part * area[j];
  }
  return sum / totalArea;
}
// Aggregate the actual nine candidate cells in each 2 degree tile, preserving
// their area mean. The time-dependent amplitudes stay linear after aggregation.
export function basin(seed) {
  const original = templates(seed);
  return original.map((f) => {
    const out = field();
    for (let y = 0; y < height; y++) {
      const j = Math.floor(y / 3);
      const weight =
        ((Math.cos((y * pi) / height) - Math.cos(((y + 1) * pi) / height)) * radius ** 2 * angle) /
        3 /
        area[j];
      for (let x = 0; x < width; x++) out[j * W + Math.floor(x / 3)] += f[y * width + x] * weight;
    }
    return out;
  });
}
function smooth(a, tmp) {
  // Two separable box passes with roughly constant physical zonal footprint.
  // Across each pole continue at the same latitude, 180 degrees away.
  for (let pass = 0; pass < 2; pass++) {
    for (let j = 0; j < H; j++) {
      const base = j * W,
        n = Math.min(W / 2 - 1, Math.max(1, Math.round(1.65 / scale[j])));
      let sum = 0;
      for (let i = -n; i <= n; i++) sum += a[base + ((W + i) % W)];
      for (let i = 0; i < W; i++) {
        tmp[base + i] = sum / (2 * n + 1);
        sum += a[base + ((i + n + 1) % W)] - a[base + ((i + W - n) % W)];
      }
    }
    for (let j = 0, k = 0; j < H; j++)
      for (let i = 0; i < W; i++, k++) {
        const over = (i + W / 2) % W;
        a[k] =
          (tmp[k] +
            (j > 0 ? tmp[k - W] : tmp[over]) +
            (j > 1 ? tmp[k - 2 * W] : tmp[(1 - j) * W + over]) +
            (j < H - 1 ? tmp[k + W] : tmp[(H - 1) * W + over]) +
            (j < H - 2 ? tmp[k + 2 * W] : tmp[(2 * H - 3 - j) * W + over])) /
          5;
      }
  }
}
export function workspace() {
  const w = { psi: new Float64Array(N + W), theta: new Float64Array(N + W), coeff: new Float64Array(N + W) };
  for (const key of [
    'floor',
    'roof',
    'gap',
    'heating',
    'east',
    'north',
    'speed',
    'fluxE',
    'fluxN',
    'melt',
    'tmp',
    'weight',
    'send',
    'receive',
    'volumeE',
    'volumeN',
    'delta',
  ])
    w[key] = field();
  return w;
}
// Lower-layer transport through each east and north face in m^3/s.
// One corner streamfunction makes the sum of four face fluxes telescope.
export function flow(frame, fields, config, work = workspace()) {
  const { floor, roof, gap, heating, east, north, speed, fluxE, fluxN, melt, tmp, psi } = work;
  const [rock, ridge, ice, tide] = fields,
    a = amplitudes(frame);
  const qRock = frame.rockFlux * 0.001 * ((frame.rockRadius * 1000) / R) ** 2;
  const qTide = (0.92 * frame.tides * 1e9) / totalSurface;
  const qIce = frame.surfaceFlux * 0.001;
  work.qRock = qRock;
  work.qTide = qTide;
  work.wet = frame.ocean >= 1;
  work.iceBound = 100 * Math.min(frame.ocean, frame.ice);
  for (let i = 0; i < N; i++) {
    const relief = rock[i] + a.stir * (ridge[i] - rock[i]);
    floor[i] = 1000 * a.floor * relief;
    roof[i] = 1000 * a.roof * (ice[i] + a.heat * (tide[i] - ice[i]));
    gap[i] = frame.ocean * 1000 + roof[i] - floor[i];
    // Anomalous flux around the inherited global budget. These angular
    // weights are prescribed, not recovered from the spacecraft record.
    heating[i] =
      config.contrast *
      (0.6 * qRock * relief + 0.65 * qTide * tide[i] - (qIce * roof[i]) / (frame.ice * 1000 - roof[i]));
  }
  const average = mean(heating);
  for (let i = 0; i < N; i++) heating[i] -= average;
  if (!work.wet || !config.contrast) {
    for (const f of [east, north, speed, fluxE, fluxN, melt, psi]) f.fill(0);
    work.rms = work.active = work.peak = work.maxIndex = 0;
    if (!work.wet) heating.fill(0);
    return work;
  }
  // Thermal anomaly limited to ±0.5 K. Relaxation represents unresolved
  // mixing. The 2-layer thermal wind gives a target gradient, not a
  // streamfunction product (which would differentiate f too).
  const { theta, coeff } = work;
  const tScale = (config.memory * 1000 * yr) / (rho * Cp);
  for (let i = 0; i < N; i++) melt[i] = 0.5 * Math.tanh((2 * tScale * heating[i]) / gap[i]);
  smooth(melt, tmp);
  for (let j = 1; j < H; j++)
    for (let i = 0, k = j * W; i < W; i++, k++) {
      const left = i ? k - 1 : k + W - 1;
      theta[k] = 0.25 * (melt[k] + melt[left] + melt[k - W] + melt[left - W]);
      const depth = 0.25 * (gap[k] + gap[left] + gap[k - W] + gap[left - W]);
      coeff[k] = (turn[j] * g * alpha * depth ** 2) / 8;
    }
  for (const j of [0, H]) {
    let avg = 0,
      depth = 0;
    for (let i = 0; i < W; i++) {
      avg += melt[(j ? N - W : 0) + i];
      depth += gap[(j ? N - W : 0) + i];
    }
    theta.fill(avg / W, j * W, j * W + W);
    coeff.fill((turn[j] * g * alpha * (depth / W) ** 2) / 8, j * W, j * W + W);
  }
  project(theta, coeff, psi);
  let rms = 0,
    active = 0,
    peak = 0,
    maxIndex = 0;
  const limit = critical(config.grain);
  for (let j = 0, k = 0; j < H; j++)
    for (let i = 0; i < W; i++, k++) {
      const right = i === W - 1 ? k - W + 1 : k + 1;
      const nw = psi[k],
        ne = psi[right],
        sw = psi[k + W],
        se = psi[right + W];
      fluxE[k] = ne - se;
      fluxN[k] = nw - ne;
      const half = 0.5 * gap[k];
      east[k] = (0.5 * (ne - se + nw - sw)) / (half * dy);
      north[k] = (nw - ne + sw - se) / (half * (faceLength[j] + faceLength[j + 1]));
      const squared = east[k] ** 2 + north[k] ** 2;
      speed[k] = Math.sqrt(squared);
      rms += squared * area[j];
      if (rho * Cd * squared * config.burst ** 2 > limit) active += area[j];
      if (speed[k] > peak) {
        peak = speed[k];
        maxIndex = k;
      }
      melt[k] = speed[k] / (0.03 + speed[k]);
    }
  work.rms = Math.sqrt(rms / totalArea);
  work.active = active / totalArea;
  work.peak = peak;
  work.maxIndex = maxIndex;
  const exchange = 0.65 * (qRock + qTide),
    avg = mean(melt);
  for (let i = 0; i < N; i++) melt[i] = (exchange * (melt[i] - avg)) / (rho * 334000); // excess melt m/s
  return work;
}
const totalSurface = 4 * pi * R ** 2;
export function initial() {
  const sediment = field();
  sediment.fill(cover);
  return { sediment, iceChange: field(), gross: field() };
}
// One conservative finite-volume upwind step. The effective sediment speed
// includes the unknown fraction of geological time grains spend moving.
// Two flux limits prevent overdrawing the donor or overfilling the receiver.
export function transport(state, w, c, durationMyr) {
  const { sediment, gross, iceChange } = state;
  const { fluxE, fluxN, weight, send, receive, volumeE, volumeN, delta, gap, speed, melt } = w;
  if (!w.wet) {
    iceChange.fill(0);
    return;
  }
  const dt = durationMyr * myr;
  const crit = critical(c.grain);
  const decay = Math.exp(-dt / relax);
  let maxChange = 0;
  for (let i = 0; i < N; i++) {
    const shear = stress(speed[i] * c.burst);
    weight[i] =
      shear > crit ? sediment[i] * c.burst * c.mobility * 4e-10 * dt * (1 - crit / shear) ** 1.5 : 0;
    iceChange[i] = iceChange[i] * decay + relax * (1 - decay) * melt[i];
    maxChange = Math.max(maxChange, Math.abs(iceChange[i]));
  }
  const factor = Math.min(1, w.iceBound / Math.max(maxChange, 1e-15));
  if (factor < 1) for (let i = 0; i < N; i++) iceChange[i] *= factor;
  send.fill(0);
  receive.fill(0);
  delta.fill(0);
  for (let k = 0; k < N; k++) {
    const e = (k + 1) % W ? k + 1 : k + 1 - W;
    const n = k >= W ? k - W : k;
    // Divide water transport by the shared face half-depth, then multiply
    // by the upstream mobile cover to obtain a signed sediment volume.
    const a = ((fluxE[k] * 4) / (gap[k] + gap[e])) * weight[fluxE[k] > 0 ? k : e];
    const b = ((fluxN[k] * 4) / (gap[k] + gap[n])) * weight[fluxN[k] > 0 ? k : n];
    volumeE[k] = a;
    volumeN[k] = b;
    if (a >= 0) {
      send[k] += a;
      receive[e] += a;
    } else {
      send[e] -= a;
      receive[k] -= a;
    }
    if (b >= 0) {
      send[k] += b;
      receive[n] += b;
    } else {
      send[n] -= b;
      receive[k] -= b;
    }
  }
  for (let j = 0, k = 0; j < H; j++)
    for (let i = 0; i < W; i++, k++) {
      send[k] = send[k] ? clamp((sediment[k] * area[j]) / send[k]) : 1;
      receive[k] = receive[k] ? clamp(((100 - sediment[k]) * area[j]) / receive[k]) : 1;
    }
  for (let k = 0; k < N; k++) {
    const e = (k + 1) % W ? k + 1 : k + 1 - W,
      n = k >= W ? k - W : k;
    const a = volumeE[k],
      b = volumeN[k];
    const ea = a * (a > 0 ? Math.min(send[k], receive[e]) : Math.min(send[e], receive[k]));
    const nb = b * (b > 0 ? Math.min(send[k], receive[n]) : Math.min(send[n], receive[k]));
    delta[k] -= ea + nb;
    delta[e] += ea;
    delta[n] += nb;
    gross[ea > 0 ? k : e] += Math.abs(ea) / area[Math.floor((ea > 0 ? k : e) / W)];
    gross[nb > 0 ? k : n] += Math.abs(nb) / area[Math.floor((nb > 0 ? k : n) / W)];
  }
  for (let j = 0, k = 0; j < H; j++) for (let i = 0; i < W; i++, k++) sediment[k] += delta[k] / area[j];
}
export function integrate(frames, fields, c, interval = step, onProgress = () => {}) {
  if (!Number.isInteger(interval) || interval <= 0 || span % interval) throw Error('Invalid increment');
  const w = workspace(),
    state = initial(),
    history = [];
  for (let t = 0; t <= span; t += interval) {
    if (t) {
      // Count wet samples in the underlying 1 Myr record. Treat a
      // continuous wet portion of the interval with a midpoint rate.
      let start = t - interval + 1;
      while (start <= t) {
        const wet = frames[start].ocean >= 1;
        let end = start;
        while (end < t && frames[end + 1].ocean >= 1 === wet) end++;
        if (wet) {
          const frame = frames[Math.floor((start + end) / 2)];
          flow(frame, fields, c, w);
          transport(state, w, c, end - start + 1);
        } else state.iceChange.fill(0);
        start = end + 1;
      }
    }
    const s = frames[t];
    if (s.ocean >= 1) {
      const max = 0.1 * Math.min(s.ocean, s.ice) * 1000;
      let peak = 0;
      for (const x of state.iceChange) peak = Math.max(peak, Math.abs(x));
      if (peak > max) for (let i = 0; i < N; i++) state.iceChange[i] *= max / peak;
    }
    const bed = new Float32Array(N);
    for (let i = 0; i < N; i++) bed[i] = state.sediment[i] - cover;
    history.push({
      time: t,
      bed,
      lid: new Float32Array(state.iceChange),
      gross: new Float32Array(state.gross),
    });
    if (t % (interval * 10) === 0) onProgress(t / span);
  }
  return history;
}
