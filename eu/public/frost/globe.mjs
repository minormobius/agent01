import { clip, wrap, rad, steps, flat, track, year, density } from './thermal.mjs';
export const W = 180,
  H = 90,
  size = W * H,
  R = 1560800;
export const lon = (k) => 2 * (k % W) + 1,
  lat = (k) => 89 - 2 * Math.floor(k / W);
export const index = (la, lo) => W * clip(Math.floor((90 - la) / 2), 0, H - 1) + Math.floor(wrap(lo) / 2);
export const area = (k) => ((4 * Math.PI * R * R) / W) * Math.sin(rad) * Math.cos(lat(k) * rad);
export const fields = [
  'albedo',
  'gamma',
  'mapped',
  'dose',
  'high',
  'low',
  'mean',
  'loss',
  'crystal',
  'sinter',
  'arrival',
  'net',
  'err',
];
export const doseAt = (la, lo) => 1 + 0.5 * Math.sin(lo * rad) * Math.cos(la * rad);
// A shape hypothesis with unit area mean, anchored to Juno's global O2 production.
// Separately assume a yield for sputtered *intact* H2O. All in um/yr of dense ice.
export const destroyed = (12 * (36 / 32) * year * 1e6) / (4 * Math.PI * R * R * density);
export const intact = 0.01,
  survival = 0.95;
export const attrition = (dose) => (destroyed + intact) * dose;
export function material(la, lo) {
  // Smoothly blend hemisphere-scale priors wherever we lack a retrieval.
  const trailing = 0.5 + 0.5 * Math.sin(rad * lo);
  const leading = 39 + 17 * clip((Math.abs(la) - 10) / 25);
  return [0.67 - 0.08 * trailing, leading + (63 - leading) * trailing];
}
// Approximate a ballistic hop by a circular Gaussian in angular distance,
// renormalizing every source stencil using spherical receiver areas.
export function distribute(src, width = 95000) {
  const out = new Float64Array(size),
    s = width / R,
    delta = 2 * rad;
  const range = Math.ceil((4 * s) / delta);
  for (let j = 0; j < H; j++) {
    const a = lat(W * j) * rad;
    const stencil = [];
    let sum = 0;
    for (let y = Math.max(j - range, 0); y <= Math.min(j + range, H - 1); y++) {
      const b = lat(W * y) * rad;
      for (let off = -W / 2; off < W / 2; off++) {
        const d = 1 - Math.sin(a) * Math.sin(b) - Math.cos(a) * Math.cos(b) * Math.cos(off * delta);
        if (d > 8 * s * s) continue;
        const w = Math.exp(-d / (s * s));
        sum += w * area(W * y);
        stencil.push([W * y, off + W, w]);
      }
    }
    for (let x = 0; x < W; x++) {
      const k = W * j + x,
        q = (src[k] * area(k)) / sum;
      if (q) for (const [row, i, w] of stencil) out[row + ((i + x) % W)] += q * w;
    }
  }
  return out;
}
export function blank() {
  const data = new Float32Array(size * fields.length);
  return decode(data.buffer);
}
export function decode(buffer) {
  if (buffer.byteLength !== 4 * size * fields.length) throw Error('Truncated frost grid');
  return {
    buffer,
    ...Object.fromEntries(fields.map((key, i) => [key, new Float32Array(buffer, i * size * 4, size)])),
  };
}
export function build(data, eclipse) {
  const w = blank(),
    series = new Uint8Array(size * steps);
  for (const [k, a, g] of data.cells) {
    w.mapped[k] = 1;
    w.albedo[k] = a;
    w.gamma[k] = g;
  }
  for (let k = 0; k < size; k++) {
    const a = lat(k),
      l = lon(k);
    if (!w.mapped[k]) [w.albedo[k], w.gamma[k]] = material(a, l);
    w.dose[k] = doseAt(a, l);
    const m = flat(track(a, l, eclipse), w.albedo[k], w.gamma[k], 0.05, w.dose[k]);
    for (const key of ['high', 'low', 'mean', 'loss', 'sinter', 'crystal', 'err']) w[key][k] = m[key];
    for (let i = 0; i < steps; i++) series[k * steps + i] = clip(Math.round((m.series[i] - 40) * 2), 0, 255);
  }
  const back = distribute(w.loss);
  for (let k = 0; k < size; k++) {
    w.arrival[k] = survival * back[k] + 0.5 * intact;
    w.net[k] = w.arrival[k] - w.loss[k] - attrition(w.dose[k]);
  }
  return { w, series };
}
export async function globe(eclipse = true, withSeries = false) {
  const key = eclipse ? 'orbit' : 'clear';
  async function get(ext) {
    const res = await fetch(new URL(key + ext, import.meta.url));
    if (!res.ok) throw Error('Missing water cycle data');
    return res.arrayBuffer();
  }
  const [data, seq] = await Promise.all([get('.bin'), withSeries ? get('.u8') : null]);
  if (withSeries && seq.byteLength !== steps * size) throw Error('Truncated temperature data');
  return { ...decode(data), series: seq ? new Uint8Array(seq) : null };
}
