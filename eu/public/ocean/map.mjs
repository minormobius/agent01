import { W, H, N, radius, scale } from './model.mjs';
import { clamp } from '../evolution/history.mjs';
export const $ = (id) => document.getElementById(id);
export const signed = (v, places = 2) =>
  Math.abs(v) < 0.5 * 10 ** -places ? (0).toFixed(places) : (v > 0 ? '+' : '−') + Math.abs(v).toFixed(places);
const palettes = {
  current: [
    '#071328',
    '#082447',
    '#0c416b',
    '#075f84',
    '#087e97',
    '#109fa1',
    '#58beab',
    '#b3d8a0',
    '#fbd488',
  ],
  bed: ['#ffb664', '#e87346', '#9b4130', '#112332', '#0a5067', '#23a9ac', '#9fefd3'],
  lid: ['#d3f5fc', '#63b9f5', '#28609e', '#102138', '#705074', '#d27466', '#ffcc86'],
  heat: ['#73cdfa', '#3575b2', '#184576', '#101d32', '#812e39', '#e66841', '#ffce70'],
};
const labels = {
  current: 'Speed · cm/s',
  bed: 'Scour / deposition · m',
  lid: 'Freezing / melting · m',
  heat: 'Heat anomaly · mW/m²',
};
function ramp(colors) {
  const table = new Uint8ClampedArray(3 * 256);
  for (let i = 0; i < 256; i++) {
    const a = ((colors.length - 1) * i) / 255,
      k = Math.min(colors.length - 2, Math.floor(a));
    for (let j = 0; j < 3; j++) {
      const c = (m) => parseInt(colors[m].slice(1 + 2 * j, 3 + 2 * j), 16);
      table[i * 3 + j] = c(k) + (a - k) * (c(k + 1) - c(k));
    }
  }
  return table;
}
const rgb = Object.fromEntries(Object.entries(palettes).map(([k, v]) => [k, ramp(v)]));
const context = $('back').getContext('2d', { alpha: false }),
  width = $('back').width,
  height = $('back').height;
const pixels = context.createImageData(width, height);
const relief = new Float32Array(N);
const point = (x) => ((x % W) + W) % W;
function sample(a, x, y) {
  const fx = Math.floor(x - 0.5),
    fy = Math.floor(y - 0.5);
  const rx = x - 0.5 - fx,
    ry = y - 0.5 - fy;
  const j = clamp(fy, 0, H - 1) * W,
    k = clamp(fy + 1, 0, H - 1) * W;
  const i = fx < 0 ? W - 1 : fx,
    r = (i + 1) % W;
  return (1 - ry) * (a[j + i] * (1 - rx) + a[j + r] * rx) + ry * (a[k + i] * (1 - rx) + a[k + r] * rx);
}
export function paint(flow, s, layer) {
  const a = layer === 'current' ? flow.speed : layer === 'heat' ? flow.heating : s?.[layer];
  if (!a) return;
  const current = layer === 'current',
    bed = layer === 'bed';
  let max = 0,
    min = 0;
  for (const v of a) {
    max = Math.max(max, v);
    min = Math.min(min, v);
  }
  const extent = Math.max(max, -min) || 1;
  // Soft logarithmic stretch preserves small changes beside concentrated deposits.
  const stretch = (v) => Math.asinh(v / 0.1);
  const normalization = bed ? stretch(extent) : extent;
  const lut = rgb[layer];
  const shape = layer === 'lid' ? flow.roof : flow.floor;
  for (let i = 0; i < N; i++) {
    const r = (i + 1) % W ? i + 1 : i - W + 1,
      l = i % W ? i - 1 : i + W - 1;
    const u = i >= W ? i - W : i,
      d = i < N - W ? i + W : i;
    relief[i] =
      1 + clamp((shape[r] - shape[l] + shape[d] - shape[u]) / (layer === 'lid' ? 13500 : 5500), -0.24, 0.24);
  }
  for (let y = 0, i = 0; y < height; y++) {
    const v = ((y + 0.5) * H) / height;
    for (let x = 0; x < width; x++, i += 4) {
      const u = ((x + 0.5) * W) / width;
      const val = sample(a, u, v);
      const fraction = (bed ? stretch(val) : val) / normalization;
      const color = Math.round(255 * clamp(current ? fraction : 0.5 + 0.5 * fraction)) * 3;
      const shade = sample(relief, u, v);
      for (let c = 0; c < 3; c++) pixels.data[i + c] = lut[color + c] * shade;
      pixels.data[i + 3] = 255;
    }
  }
  context.putImageData(pixels, 0, 0);
  const format = (v) => (v * (current ? 100 : layer === 'heat' ? 1000 : 1)).toFixed(layer === 'lid' ? 0 : 2);
  $('low').textContent = current || !(min || max) ? '0' : '−' + format(extent);
  $('high').textContent = (current ? '' : '+') + format(max || min ? extent : 0);
  $('legend').textContent = labels[layer];
  $('scale').style.background =
    max || min ? 'linear-gradient(to right,' + palettes[layer].join(',') + ')' : '#263949';
}

// Render pathlines in a steady snapshot at one simulated year per wall
// second. Ocean geometry/erosion use a separate million-year clock.
const canvas = $('trails'),
  ctx = canvas.getContext('2d');
const count = 7200,
  px = new Float32Array(count),
  py = new Float32Array(count),
  age = new Float32Array(count);
let state = 42;
function random() {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
}
function spawn(i) {
  px[i] = random() * W;
  py[i] = 0.4 + random() * (H - 0.8);
  age[i] = 0.6 + random() * 2.9;
}
const deg = (radius * Math.PI) / H;
const trailsX = canvas.width / W,
  trailsY = canvas.height / H;
let field,
  sign = 1,
  enabled = true,
  ink = 0.6,
  active = true,
  visible = true,
  last = 0,
  raf;
function draw(dt) {
  if (!field?.peak) return;
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = 'rgba(0,0,0,' + (1 - Math.exp(-dt * 1.5)) + ')';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'source-over';
  ctx.strokeStyle = 'rgba(220,255,255,' + ink + ')';
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.36;
  ctx.beginPath();
  const t = ((dt * 31557600) / deg) * sign;
  for (let k = 0; k < count; k++) {
    const x = px[k],
      y = py[k];
    const dy = -sample(field.north, x, y) * t;
    const dx = (sample(field.east, x, y) * t) / scale[Math.floor(y)];
    // Midpoint advection cuts down drift along tight bends. Skip strokes
    // crossing the dateline, respawn tracers near the coordinate singularity.
    const mx = point(x + 0.5 * dx),
      my = clamp(y + 0.5 * dy, 0.01, H - 0.01);
    const X = x + (sample(field.east, mx, my) * t) / scale[Math.floor(my)];
    const Y = y - sample(field.north, mx, my) * t;
    age[k] -= dt;
    if (Y <= 0.25 || Y >= H - 0.25 || age[k] < 0) {
      spawn(k);
      continue;
    }
    if (Math.abs(X - x) < 4) {
      ctx.moveTo(x * trailsX, y * trailsY);
      ctx.lineTo(X * trailsX, Y * trailsY);
    }
    px[k] = point(X);
    py[k] = Y;
  }
  ctx.stroke();
}
function tick(t) {
  if (!visible || !active || !enabled || !field?.peak) {
    raf = 0;
    return;
  }
  if (t - last > 30) {
    draw(Math.min(0.05, (t - last) / 1000));
    last = t;
  }
  raf = requestAnimationFrame(tick);
}
function start() {
  if (!raf) raf = requestAnimationFrame(tick);
}
export function particles(f, upper, animate, layer, reset = false) {
  sign = upper ? -1 : 1;
  active = animate;
  field = f;
  enabled = f.wet;
  ink = layer === 'current' ? 0.64 : 0.18;
  if (reset || !f.peak) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    state = 42;
    for (let k = 0; k < count; k++) {
      spawn(k);
      age[k] *= random();
    }
    if (f.peak && animate) for (let n = 0; n < 10; n++) draw(0.045);
  }
  if (!animate || !f.peak) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (f.peak) arrows(f);
  }
  start();
}
function arrows(f) {
  ctx.strokeStyle = '#e9ffffce';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  for (let j = 3; j < H; j += 6)
    for (let i = 3; i < W; i += 6) {
      const k = j * W + i;
      const a = Math.atan2(-sign * f.north[k], (sign * f.east[k]) / scale[j]);
      const size = 7 + (18 * f.speed[k]) / f.peak;
      const x = (i + 0.5) * trailsX,
        y = (j + 0.5) * trailsY;
      const dx = (Math.cos(a) * size) / 2,
        dy = (Math.sin(a) * size) / 2;
      ctx.moveTo(x - dx, y - dy);
      ctx.lineTo(x + dx, y + dy);
      for (const b of [-0.65, 0.65]) {
        ctx.moveTo(x + dx, y + dy);
        ctx.lineTo(x + dx - 5 * Math.cos(a + b), y + dy - 5 * Math.sin(a + b));
      }
    }
  ctx.stroke();
}
new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible) start();
}).observe(canvas);

export function plot(history, k, when) {
  const canvas = $('chart'),
    box = canvas.getBoundingClientRect();
  const w = box.width,
    h = box.height,
    dpr = Math.min(3, devicePixelRatio || 1);
  if (!history || !w || !h) return;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const g = canvas.getContext('2d');
  g.scale(dpr, dpr);
  const values = history.map((f) => f.bed[k]);
  const max = Math.max(0.05, ...values),
    min = Math.min(-0.05, ...values);
  const X = (j) => 40 + ((w - 47) * j) / (values.length - 1);
  const Y = (v) => h - 10 - ((h - 20) * (v - min)) / (max - min);
  g.font = '10px Plex,monospace';
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  for (const value of [min, 0, max]) {
    if (value !== 0 && Math.abs(Y(value) - Y(0)) < 14) continue;
    g.fillStyle = '#b2becb';
    g.fillText(value === 0 ? '0' : signed(value, Math.abs(value) >= 1 ? 1 : 2), 35, Y(value));
    g.fillStyle = value === 0 ? '#596878' : '#ffffff20';
    g.fillRect(X(0), Y(value), w - 47, 1);
  }
  const gradient = g.createLinearGradient(0, 0, 0, h);
  const mid = Y(0) / h;
  gradient.addColorStop(0, '#64dfd9');
  gradient.addColorStop(mid, '#64dfd9');
  gradient.addColorStop(mid, '#ff9c6a');
  gradient.addColorStop(1, '#ff9c6a');
  g.beginPath();
  for (let j = 0; j < values.length; j++) g.lineTo(X(j), Y(values[j]));
  g.strokeStyle = gradient;
  g.lineWidth = 2;
  g.stroke();
  g.lineTo(X(values.length - 1), Y(0));
  g.lineTo(X(0), Y(0));
  g.closePath();
  g.globalAlpha = 0.16;
  g.fillStyle = gradient;
  g.fill();
  g.globalAlpha = 1;
  g.fillStyle = '#dfe8f5ae';
  g.fillRect(X(when), 2, 1, h - 4);
  g.beginPath();
  g.arc(X(when), Y(values[when]), 4, 0, 2 * Math.PI);
  g.fillStyle = '#fff';
  g.fill();
}
