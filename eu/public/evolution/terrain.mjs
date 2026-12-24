// Synthetic relief on a cell-centred geographic grid. No measured elevations.
// Separate textures and scalars let playback use the very same grid as export.
import { clamp } from './history.mjs';
export const width = 540,
  height = 270;
export const latitude = (y) => 90 - ((y + 0.5) * 180) / height;
export const longitude = (x) => ((x + 0.5) * 360) / width - 180;
const n = width * height;
const rad = Math.PI / 180;
const blend = (a, b, t) => a + t * (b - a);
const smooth = (t) => t * t * (3 - 2 * t);
function random(x, y, z, seed) {
  let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ seed;
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
}
function noise(x, y, z, s) {
  const i = Math.floor(x),
    j = Math.floor(y),
    k = Math.floor(z);
  const u = smooth(x - i),
    v = smooth(y - j),
    w = smooth(z - k);
  const row = (b, c) => blend(random(i, b, c, s), random(i + 1, b, c, s), u);
  return blend(blend(row(j, k), row(j + 1, k), v), blend(row(j, k + 1), row(j + 1, k + 1), v), w);
}
// Evaluate in Cartesian body coordinates for a continuous dateline.
export function basis(x, y, z, s) {
  const a = noise(x * 3, y * 3, z * 3, s + 19);
  const b = noise(x * 4, y * 4, z * 4, s + 91);
  x += 0.21 * b;
  y += 0.18 * a;
  z += 0.09 * (b - a);
  let rock = 0,
    ice = 0,
    ridge = 0;
  for (let i = 0, f = 3, weight = 1; i < 6; i++, f *= 2.03, weight *= 0.57) {
    const h = noise(x * f, y * f, z * f, s + i * 739);
    const q = noise(y * f, z * f, x * f, s + i * 661 + 32);
    rock += weight * h;
    ice += weight * q;
    ridge += weight * (1 - Math.abs(h)) ** 6;
  }
  return [rock + 0.65 * ridge, ridge + 0.4 * b, ice + 0.55 * rock];
}
function normalize(values) {
  let sum = 0,
    weight = 0;
  for (let y = 0, i = 0; y < height; y++) {
    const w = Math.cos(latitude(y) * rad);
    for (let x = 0; x < width; x++, i++) {
      sum += w * values[i];
      weight += w;
    }
  }
  const mean = sum / weight;
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(values[i] - mean));
  for (let i = 0; i < n; i++) values[i] = (values[i] - mean) / peak;
}
export function templates(seed) {
  const fields = Array.from({ length: 4 }, () => new Float32Array(n));
  for (let y = 0, i = 0; y < height; y++) {
    const lat = latitude(y) * rad;
    for (let x = 0; x < width; x++, i++) {
      const lon = longitude(x) * rad;
      const u = Math.cos(lon) * Math.cos(lat),
        v = Math.sin(lon) * Math.cos(lat),
        w = Math.sin(lat);
      const [floor, ridge, ice] = basis(u, v, w, seed);
      fields[0][i] = floor;
      fields[1][i] = ridge;
      fields[2][i] = ice;
      fields[3][i] = w * w + 0.35 * (u * u - v * v);
    }
  }
  for (const f of fields) normalize(f);
  return fields;
}
export function amplitudes(frame) {
  const { ice, ocean, stirDose, heatDose, rockFlux } = frame;
  const stir = 1 - Math.exp(-stirDose);
  const heat = 1 - Math.exp(-heatDose / 2);
  const floor = Math.min(0.35 * ocean, 1.6 + 1.9 * stir);
  const roof = Math.min(0.35 * ocean, 0.4 * ice, 1.5 + 4 * heat + 1.5 * clamp(rockFlux / 25));
  return { floor, roof, stir: 0.55 * stir, heat: 0.55 * heat };
}
// Positive values on BOTH boundaries point outward. Each linear
// combination has zero area-weighted mean and magnitude at most one.
export function relief(fields, frame, out = {}) {
  const [rock, ridge, ice, tide] = fields;
  const a = amplitudes(frame);
  const floor = (out.floor ??= new Float32Array(n));
  const roof = (out.roof ??= new Float32Array(n));
  for (let i = 0; i < n; i++) {
    floor[i] = a.floor * blend(rock[i], ridge[i], a.stir);
    roof[i] = a.roof * blend(ice[i], tide[i], a.heat);
  }
  out.amplitudes = a;
  return out;
}
export function column(frame, grid, i) {
  const { ice, ocean } = frame;
  return {
    ice: ice - grid.roof[i],
    gap: ocean + grid.roof[i] - grid.floor[i],
    depth: ice + ocean - grid.floor[i],
  };
}
