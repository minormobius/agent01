import { steps, clip, sky, wrap, sunlight } from './thermal.mjs';
import { W, H, lat, lon } from './globe.mjs';
const thermal = ['#0c1031', '#373883', '#436fbd', '#43b8cd', '#a7edd7', '#ffe399', '#fa804c', '#c72b48'];
const light = ['#081328', '#233964', '#346590', '#5698aa', '#87d5cc', '#eeeaba', '#ffca7b', '#fff7dc'];
const cold = ['#071326', '#214265', '#427fad', '#60babd', '#c6fff5'];
const diverge = ['#e37343', '#b15a40', '#542f33', '#111f31', '#1c606a', '#48bfc4', '#bef6ed'];
export const layers = {
  sun: [
    'Direct sunlight',
    light,
    '0',
    '50 W/m²',
    'Sunlight reaching each slope before reflection. Dark areas include night and eclipse.',
  ],
  fresh: [
    'Fresh frost',
    cold,
    '0%',
    '100%',
    'Fraction of a 10 µm mixed layer supplied by returning water over 100 years. Independent of crystal order.',
  ],
  shade: [
    'Terrain shade',
    cold,
    '0%',
    '100%',
    'Fraction of daylight blocked by terrain or facing away. Excludes Jupiter.',
  ],
  temp: ['Temperature now', thermal, '55', '150 K', 'Modeled surface temperature at the selected instant.'],
  high: ['Peak temperature', thermal, '55', '150 K', 'Warmest point of the simulated day at each location.'],
  net: [
    'Frost balance',
    diverge,
    'Loss · −1',
    '+1 µm/yr · Gain',
    'Returned water minus thermal loss, sputtering and radiation damage. Signed log scale, centered on zero.',
  ],
  loss: [
    'Sublimation',
    thermal,
    '≤0.0001',
    '≥10 µm/yr',
    'Thermal export in equivalent thickness of compact ice. Each fifth of the scale is a factor of ten.',
  ],
  crystal: [
    'Crystal order',
    cold,
    '0%',
    '100%',
    'Mean fraction of ordered ice in a simple competition between warming and radiation.',
  ],
  albedo: [
    'Bond albedo',
    cold,
    '0.4',
    '0.8',
    'Fraction of sunlight reflected. Local variations appear with feedback enabled.',
  ],
  mapped: [
    'Galileo coverage',
    ['#13273a', '#8ff1dc'],
    'Assumed',
    'Figure estimate',
    'Colored cells have estimates from both published maps. Elsewhere the model uses a hemispheric trend.',
  ],
};
export const tempAt = (r, k, t) => (r.span ? r.series[k * steps + t] : 40 + 0.5 * r.series[k * steps + t]);
export function direct(r, k, t) {
  if (r.span) return (r.light[k * steps + t] * sunlight) / 255;
  const s = sky(lat(k), lon(k), (t * 360) / steps, r.eclipse, 360 / steps);
  return sunlight * Math.max(0, s.up) * s.sun;
}
export const value = (r, k, t, key) =>
  key === 'sun' ? direct(r, k, t) : key === 'temp' ? tempAt(r, k, t) : r[key][k];
function normalize(key, v) {
  if (key === 'sun') return v / sunlight;
  if (key === 'temp' || key === 'high') return (v - 55) / 95;
  if (key === 'net') return 0.5 + (0.5 * Math.sign(v) * Math.log1p(100 * Math.abs(v))) / Math.log(101);
  if (key === 'loss') return (Math.log10(Math.max(v, 1e-4)) + 4) / 5;
  if (key === 'albedo') return (v - 0.4) / 0.4;
  return v;
}
function ramp(colors) {
  const stops = colors.map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  return Array.from({ length: 256 }, (_, j) => {
    const x = (j / 255) * (stops.length - 1),
      a = Math.floor(x),
      f = x - a;
    return [...stops[a].map((v, i) => Math.round(v + f * ((stops[a + 1]?.[i] ?? v) - v))), 255];
  });
}
const ramps = Object.fromEntries(Object.entries(layers).map(([k, v]) => [k, ramp(v[1])]));
// Draw lines on the same samples as the shading calculation. Split each
// quadrilateral into triangles to avoid joining across ambiguous saddles.
const relief = new WeakMap();
function contours(r) {
  if (relief.has(r)) return relief.get(r);
  const z = r.height,
    w = r.span,
    dz = r.ctx.opts.spacing === 2 ? 5 : 50;
  const path = new Path2D();
  function triangle(a, b, c) {
    if (z[a] > z[b]) [a, b] = [b, a];
    if (z[b] > z[c]) [b, c] = [c, b];
    if (z[a] > z[b]) [a, b] = [b, a];
    function edge(i, j, h, first) {
      const f = (h - z[i]) / (z[j] - z[i]);
      const x = 0.5 + (i % w) * (1 - f) + (j % w) * f;
      const y = 0.5 + Math.floor(i / w) * (1 - f) + Math.floor(j / w) * f;
      if (first) path.moveTo(x, y);
      else path.lineTo(x, y);
    }
    for (let h = dz * (Math.floor(z[a] / dz) + 1); h <= z[c]; h += dz) {
      edge(a, c, h, true);
      if (h <= z[b]) edge(a, b, h, false);
      else edge(b, c, h, false);
    }
  }
  for (let y = 0; y < w - 1; y++)
    for (let x = 0; x < w - 1; x++) {
      const i = y * w + x;
      triangle(i, i + 1, i + w);
      triangle(i + 1, i + w, i + w + 1);
    }
  relief.set(r, path);
  return path;
}
export function field(canvas, r, key, t, id, overlay = true) {
  const ctx = canvas.getContext('2d'),
    w = r.span || W,
    h = r.span || H;
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const pix = tmp.getContext('2d'),
    data = pix.createImageData(w, h),
    palette = ramps[key];
  for (let i = 0; i < w * h; i++) {
    const v = value(r, i, t, key);
    data.data.set(palette[Math.round(clip(normalize(key, v)) * 255)], 4 * i);
  }
  pix.putImageData(data, 0, 0);
  const sw = canvas.width / w,
    sh = canvas.height / h;
  ctx.imageSmoothingEnabled = key !== 'mapped';
  ctx.drawImage(tmp, 0, 0, canvas.width, canvas.height);
  if (r.span) {
    ctx.save();
    ctx.scale(sw, sh);
    ctx.lineWidth = 1.45 / sw;
    ctx.strokeStyle = '#0e284a55';
    ctx.stroke(contours(r));
    ctx.translate(0, 1.5 / sh);
    ctx.strokeStyle = '#d3fbff3a';
    ctx.stroke(contours(r));
    ctx.restore();
  }
  if (!overlay) return;
  if (!r.span) {
    ctx.save();
    ctx.strokeStyle = '#e4ffff49';
    ctx.lineWidth = 1.5;
    for (let i = 1; i < 12; i++) {
      ctx.beginPath();
      ctx.moveTo((canvas.width * i) / 12, 0);
      ctx.lineTo((canvas.width * i) / 12, canvas.height);
      ctx.stroke();
    }
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (canvas.height * i) / 6);
      ctx.lineTo(canvas.width, (canvas.height * i) / 6);
      ctx.stroke();
    }
    ctx.restore();
  }
  const x = ((id % w) + 0.5) * sw,
    y = (Math.floor(id / w) + 0.5) * sh;
  ctx.save();
  ctx.translate(x, y);
  for (const [width, color] of [
    [8, '#031522ba'],
    [4, '#fff'],
  ]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI * 0.5);
      ctx.beginPath();
      ctx.moveTo(0, 12);
      ctx.lineTo(0, 26);
      ctx.stroke();
    }
  }
  ctx.restore();
}
export function plot(canvas, r, k, t, bounds) {
  const c = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height;
  const X = (i) => 68 + (i * (w - 104)) / steps,
    Y = (v) => h - 47 - ((h - 70) * (v - 30)) / 145;
  c.clearRect(0, 0, w, h);
  const points = Array.from({ length: steps + 1 }, (_, i) => i);
  const lo = r.span ? r.ctx.lon : lon(k);
  // Rotate into the local clock. The underlying phase is shared with the map.
  const start = Math.round((wrap(180 - lo) / 360) * steps);
  const at = (i) => (i + start) % steps;
  const time = (i) => Y(tempAt(r, k, at(i)));
  c.lineWidth = 1.4;
  for (let i = 0; i < steps; i++) {
    const s = at(i),
      d = direct(r, k, s);
    c.fillStyle =
      (r.span ? r.ctx.opts.eclipse : r.eclipse) && Math.min(s, steps - s) <= 2
        ? '#a6b3ff4a'
        : d > 0
          ? '#eba25725'
          : '#0c1522';
    c.fillRect(X(i), 14, X(i + 1) - X(i) + 0.3, Y(30) - 14);
  }
  c.fillStyle = '#bdcddd';
  c.textAlign = 'right';
  c.font = '22px Plex, monospace';
  c.strokeStyle = '#bae4ff33';
  for (const v of [50, 80, 110, 140]) {
    c.fillText(v + '', X(0) - 10, Y(v) + 7);
    c.beginPath();
    c.moveTo(X(0), Y(v));
    c.lineTo(X(steps), Y(v));
    c.stroke();
  }
  c.textAlign = 'center';
  for (let hr = 0; hr <= 24; hr += 6) c.fillText(String(hr).padStart(2, '0'), X((hr * steps) / 24), h - 12);
  if (bounds) {
    c.fillStyle = '#69e1d740';
    c.beginPath();
    for (const i of points) c.lineTo(X(i), Y(Math.max(...bounds.map((b) => b.series[at(i)]))));
    for (let i = steps; i >= 0; i--) c.lineTo(X(i), Y(Math.min(...bounds.map((b) => b.series[at(i)]))));
    c.closePath();
    c.fill();
  }
  c.strokeStyle = '#9af6e5';
  c.lineWidth = 4;
  c.beginPath();
  for (const i of points) c.lineTo(X(i), time(i));
  c.stroke();
  const pos = wrap(t - start, steps);
  c.strokeStyle = '#fc996b';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(X(pos), 12);
  c.lineTo(X(pos), Y(30));
  c.stroke();
  c.fillStyle = '#ff9d70';
  c.beginPath();
  c.arc(X(pos), time(pos), 7, 0, Math.PI * 2);
  c.fill();
}
