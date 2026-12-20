import { width, height, longitude, latitude, column } from './terrain.mjs';
import { span, clamp } from './history.mjs';
export const graphs = {
  water: [
    ['ocean', 'Ocean', '#54c5ff', 'km'],
    ['ice', 'Ice', '#dcecff', 'km'],
  ],
  temp: [
    ['temperature', 'Rock', '#ff895d', 'K'],
    ['base', 'Ice base', '#dcecff', 'K'],
  ],
  core: [['core', 'Core radius', '#ffcb77', 'km']],
  power: [
    ['radio', 'Decay', '#ffae74', 'GW'],
    ['tides', 'Tides', '#54c5ff', 'GW'],
  ],
};
export const $ = (id) => document.getElementById(id);
const tau = 2 * Math.PI;
function chart(id) {
  const node = $(id),
    dpr = Math.min(3, window.devicePixelRatio || 1);
  const { width: w, height: h } = node.getBoundingClientRect();
  node.width = w * dpr;
  node.height = h * dpr;
  const ctx = node.getContext('2d');
  ctx.scale(dpr, dpr);
  ctx.font = '11px Plex,monospace';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  return { ctx, w, h };
}
function line(ctx, x, y, a, b, color) {
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(a, b);
  ctx.stroke();
}
export const left = 45,
  right = 14;
export function historyPlot(series, mode, time) {
  const { ctx, w, h } = chart('history'),
    vars = graphs[mode],
    s = series[time];
  const x = (t) => left + ((w - left - right) * t) / span;
  let max = 1;
  for (const [k] of vars) for (const f of series) max = Math.max(max, f[k]);
  const base = max > 600 ? 400 : max > 160 ? 100 : max > 60 ? 40 : max > 12 ? 20 : 4;
  max = Math.ceil(max / base) * base;
  const y = (v) => h - 26 - ((h - 39) * v) / max;
  ctx.fillStyle = '#9aa7b6';
  for (let i = 0; i <= 4; i++) {
    const v = (max * i) / 4;
    ctx.fillText(v, left - 9, y(v));
    line(ctx, left, y(v), w - right, y(v), '#ffffff20');
  }
  ctx.textAlign = 'center';
  const skip = w > 385 ? 750 : 1500;
  for (let t = 0; t <= span; t += skip) ctx.fillText(+(t / 1000).toFixed(2), x(t), h - 9);
  ctx.fillText('Gyr', left / 2 - 6, h - 9);
  const legend = $('legend');
  legend.replaceChildren();
  for (const [k, label, color, unit] of vars) {
    const item = document.createElement('span');
    item.textContent = label + ' ' + s[k].toFixed(unit === 'km' ? 1 : 0) + ' ' + unit;
    item.style.color = color;
    legend.append(item);
    const grad = ctx.createLinearGradient(0, 0, 0, h - 25);
    grad.addColorStop(0, color + '28');
    grad.addColorStop(1, color + '01');
    ctx.beginPath();
    for (let j = 0; j <= span; j += 3) ctx.lineTo(x(j), y(series[j][k]));
    ctx.lineWidth = 2;
    ctx.strokeStyle = color;
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.lineTo(x(span), y(0));
    ctx.lineTo(left, y(0));
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }
  line(ctx, x(time), 6, x(time), h - 22, '#ff966c');
  for (const [k, , color] of vars) {
    ctx.beginPath();
    ctx.arc(x(time), y(s[k]), 4.3, 0, tau);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.strokeStyle = '#080b0f';
    ctx.stroke();
  }
}
const palettes = {
  floor: ['#0a1b36', '#1c5371', '#368b96', '#7eb1a8', '#d6c69b', '#c68153', '#a05438', '#ffdfac'],
  roof: ['#0c163a', '#233676', '#3264a4', '#489fca', '#76d3da', '#caebd1', '#f9f4d1', '#ffffff'],
};
function lookup(colors) {
  const table = new Uint8ClampedArray(256 * 3);
  for (let i = 0; i < 256; i++) {
    const t = (i * (colors.length - 1)) / 255,
      j = Math.min(colors.length - 2, Math.floor(t));
    for (let k = 0; k < 3; k++) {
      const value = (n) => parseInt(colors[n].slice(k * 2 + 1, k * 2 + 3), 16);
      table[3 * i + k] = value(j) + (value(j + 1) - value(j)) * (t - j);
    }
  }
  return table;
}
const palettesRGB = { floor: lookup(palettes.floor), roof: lookup(palettes.roof) };
export function paintMap(grid, layer, s) {
  const dry = s.ocean <= 0,
    values = grid[layer],
    rgb = palettesRGB[layer];
  $('empty').hidden = !dry;
  $('cross').hidden = dry;
  $('grid').disabled = dry;
  const ctx = $('field').getContext('2d');
  const pixels = ctx.createImageData(width, height);
  let max = 0;
  for (const v of values) max = Math.max(Math.abs(v), max);
  const range = max || 1;
  for (let i = 0; i < values.length; i++) {
    const x = i % width;
    const left = values[x === 0 ? i + width - 1 : i - 1],
      right = values[x === width - 1 ? i - width + 1 : i + 1];
    const dy = (values[i + width] ?? values[i]) - (values[i - width] ?? values[i]);
    const dx = right - left;
    const shade = clamp(1 + (0.8 * (dx + dy)) / range, 0.52, 1.35);
    const idx = 3 * Math.round(127.5 * (1 + values[i] / range));
    for (let k = 0; k < 3; k++) pixels.data[i * 4 + k] = shade * rgb[idx + k];
    pixels.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(pixels, 0, 0);
  $('ramp').style.background = 'linear-gradient(to right,' + palettes[layer].join(',') + ')';
  $('min').textContent = '−' + max.toFixed(2) + ' km';
  $('max').textContent = '+' + max.toFixed(2) + ' km';
}
export function section(grid, s, x, y) {
  const col = column(s, grid, y * width + x);
  const depth = (v) => v.toFixed(2) + ' km';
  $('thickness').textContent = depth(col.ice);
  $('gap').textContent = depth(col.gap);
  $('depth').textContent = depth(col.depth);
  const lat = latitude(y),
    lon = longitude(x);
  $('location').textContent =
    Math.abs(lat).toFixed(1) +
    '°' +
    (lat < 0 ? 'S' : 'N') +
    '  ' +
    Math.abs(lon).toFixed(1) +
    '°' +
    (lon < 0 ? 'W' : 'E');
  $('cross').style.left = ((x + 0.5) / width) * 100 + '%';
  $('cross').style.top = ((y + 0.5) / height) * 100 + '%';
  const { ctx, w, h } = chart('section');
  const max = Math.ceil((1.16 * (s.ice + s.ocean)) / 10) * 10;
  const X = (i) => 42 + ((w - 54) * (i + 0.5)) / width;
  const Y = (v) => 12 + ((h - 38) * v) / max;
  ctx.fillStyle = '#99a8bb';
  for (let j = 0; j <= 4; j++) {
    const v = (j * max) / 4;
    ctx.fillText(v, 35, Y(v));
  }
  ctx.fillText('km', 18, h - 8);
  ctx.textAlign = 'center';
  for (let j = 0; j < 5; j++) {
    const pp = X((width * j) / 4 - 0.5);
    ctx.fillText(['180°', '90°W', '0°', '90°E', '180°'][j], Math.min(w - 15, pp), h - 8);
  }
  const band = (key, a, b) => {
    ctx.beginPath();
    for (let j = 0; j < width; j++) {
      const i = y * width + j;
      ctx.lineTo(X(j), Y(key ? column(s, grid, i)[key] : 0));
    }
    ctx.lineTo(X(width - 1), Y(max));
    ctx.lineTo(X(0), Y(max));
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 12, 0, Y(max));
    grad.addColorStop(0, a);
    grad.addColorStop(1, b);
    ctx.fillStyle = grad;
    ctx.fill();
  };
  band(null, '#eef8ff', '#77b9d6');
  if (s.ocean > 0) band('ice', '#2ea8de', '#062443');
  band('depth', '#542d22', '#d37e51');
  for (let j = 1; j <= 4; j++) line(ctx, X(0), Y((j * max) / 4), X(width - 1), Y((j * max) / 4), '#fff3');
  line(ctx, X(x), 6, X(x), Y(max), 'white');
  for (const value of [col.ice, col.depth]) {
    ctx.beginPath();
    ctx.arc(X(x), Y(value), 3.8, 0, tau);
    ctx.fillStyle = '#ff875c';
    ctx.fill();
    ctx.strokeStyle = '#172336';
    ctx.stroke();
  }
}
