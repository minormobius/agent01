import { height, fault, labels, code } from '../field/field.mjs';
import { sky, district, radius, trace } from './case.mjs';
export const $ = (id) => document.getElementById(id),
  set = (id, s) => ($(id).textContent = s);
const { PI, sin, cos, atan2, pow, min, max, abs, round, floor, hypot } = Math;
const tau = PI * 2;
export const inks = ['#77e4c6', '#ffbf70', '#cfafff'],
  pale = '#d8ebe7',
  dim = '#91b3b9',
  orange = '#ff9877';
export const districts = sky(),
  tiles = district();
export function view(id, limit = 2) {
  const elt = $(id),
    w = elt.clientWidth,
    h = elt.clientHeight,
    k = limit,
    c = elt.getContext('2d');
  elt.width = round(w * k);
  elt.height = round(h * k);
  c.scale(k, k);
  return { c, w, h, k };
}
export function dot(c, x, y, r, color, line = 0) {
  c.beginPath();
  c.arc(x, y, r, 0, tau);
  if (line) {
    c.strokeStyle = color;
    c.lineWidth = line;
    c.stroke();
  } else {
    c.fillStyle = color;
    c.fill();
  }
}
function seg(c, x, y, u, v, color, width = 1) {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.lineWidth = width;
  c.strokeStyle = color;
  c.stroke();
}
export function label(c, x, y, s, color = pale, align = 'left', px = 10) {
  c.font = px + 'px Plex,monospace';
  c.textAlign = align;
  c.fillStyle = color;
  c.fillText(s, x, y);
}
function rule(c, x, y, l, units) {
  seg(c, x, y, x + l, y, pale, 1.5);
  for (let i of [x, x + l]) seg(c, i, y - 3, i, y + 2, pale);
  label(c, x + l * 0.5, y - 7, units, pale, 'center');
}
export function world() {
  const { c, w, h } = view('world'),
    r = min(h * 0.46, w * 0.44),
    x = w / 2,
    y = h / 2,
    reach = +$('reach').value,
    z = r * sin(min(PI / 2, reach / (2 * radius)));
  const bg = c.createRadialGradient(x - r * 0.35, y - r * 0.55, 0, x, y, r);
  bg.addColorStop(0, '#1a4754');
  bg.addColorStop(0.75, '#123341');
  bg.addColorStop(1, '#081d29');
  dot(c, x, y, r, bg);
  for (let i = 0; i < 36; i++) {
    const a = (i * PI) / 18,
      m = r + (i % 3 ? 3 : 6);
    seg(c, x, y, x + r * cos(a), y + r * sin(a), '#649aae46', 0.65);
    seg(c, x + (r + 1) * cos(a), y + (r + 1) * sin(a), x + m * cos(a), y + m * sin(a), '#548192', 0.8);
  }
  for (let i = 1; i < 9; i++) dot(c, x, y, r * sin((i * PI) / 18), '#679da64d', 0.65);
  dot(c, x, y, r, '#548493', 0.85);
  dot(c, x, y, z, '#7afed113');
  dot(c, x, y, z, inks[0], 1.1);
  let n = 0;
  for (const p of districts) {
    const u = x + r * p.u,
      v = y + r * p.v,
      ok = p.km <= reach;
    if (ok) {
      dot(c, u, v, 3.3, '#ff976827');
      n++;
    }
    dot(c, u, v, ok ? 1.95 : 1.28, ok ? orange : '#8eacb6');
  }
  dot(c, x, y, 4.4, '#071d23');
  dot(c, x, y, 4.4, '#fff3bb', 1);
  dot(c, x, y, 1.8, '#fff3bb');
  if (w > h + 44) {
    label(c, 2, 16, '976', pale);
    label(c, 2, 30, 'SEED', dim);
    label(c, w - 2, h - 23, '250', pale, 'right');
    label(c, w - 2, h - 9, 'SITES', dim, 'right');
  }
  set('rad', reach.toLocaleString('en-US') + ' km');
  $('local').innerHTML =
    '<b>' +
    n +
    ' of 250 districts</b> in range<br><span class="num">' +
    (n * 5.9217886772).toFixed(1) +
    ' tonnes</span> of catch per year.';
}
export function province(choice) {
  const { c, w, h } = view('shelf'),
    scale = min((w - 6) / 32, (h - 25) / 16);
  const x = (u) => w / 2 + u * scale,
    y = (v) => h / 2 + v * scale - 5;
  c.fillStyle = '#091c23';
  c.fillRect(x(-16), y(-8), 32 * scale, 16 * scale);
  c.save();
  c.beginPath();
  c.rect(x(-16), y(-8), 32 * scale, 16 * scale);
  c.clip();
  for (let j = 0; j < 10; j++) {
    for (let k = -8; k <= 8; k++) {
      c.beginPath();
      for (let u = -17; u <= 17; u += 0.13)
        c.lineTo(x(u), y(trace(j, u) + 0.088 * k + (0.052 * sin(3 * u + j) * k) / 8));
      c.strokeStyle = k === 0 ? '#a77f71' : k % 2 ? '#31606c' : '#1b424e';
      c.lineWidth = k === 0 ? 0.9 : 0.47;
      c.stroke();
    }
  }
  for (let i = -16; i <= 16; i += 4) seg(c, x(i), y(-8), x(i), y(8), '#badbe72a', 0.55);
  for (let j = -8; j <= 8; j += 4) seg(c, x(-16), y(j), x(16), y(j), '#badbe72a', 0.55);
  for (const v of tiles) {
    c.fillStyle = v === choice ? '#fff5c7' : '#ff9a78';
    c.fillRect(x(v.x) - 0.3 * scale, y(v.y) - 0.1 * scale, 0.6 * scale, 0.2 * scale);
  }
  c.restore();
  const p = x(choice.x),
    q = y(choice.y);
  dot(c, p, q, 7.5, '#07272e', 3);
  dot(c, p, q, 7.5, inks[0], 1.6);
  rule(c, x(-16), y(8) + 19, scale * 5, '5 km');
  label(c, x(16), y(8) + 19, '32 × 16 km', dim, 'right');
  set('tray', 'Field ' + String(choice.id).padStart(3, '0') + ' / 400');
  return tiles.map((v) => [x(v.x) / w, y(v.y) / h]);
}
let terrain, key;
// Local rock surface with directional illumination and four-metre contours.
export function backdrop(seed) {
  if (key === seed) return terrain;
  key = seed;
  const w = 1440,
    h = 480,
    z = new Float32Array(w * h),
    can = document.createElement('canvas');
  can.width = w;
  can.height = h;
  const c = can.getContext('2d'),
    im = c.createImageData(w, h),
    data = im.data;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) z[j * w + i] = height(i / 2.4 - 300, j / 2.4 - 100, seed);
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      const a = j * w + i,
        t = z[a],
        dx = 2.4 * (z[a + (i < w - 1 ? 1 : 0)] - t),
        dz = 2.4 * (z[a + (j < h - 1 ? w : 0)] - t);
      const f = (0.66 * dz + 0.65 * dx + 0.63) / hypot(dx, dz, 1);
      const rock = min(1, max(0, (t + 18) / 36));
      const line = abs(t - 4 * round(t / 4)) < 0.16 * hypot(dx, dz);
      const far = z[min(h - 1, j + 12) * w + min(w - 1, i + 12)] - t;
      const shade =
        (0.57 + 0.45 * f + 0.07 * sin(0.34 * i + 0.54 * j) + 0.027 * min(5, far)) * (line ? 1.42 : 1);
      data[4 * a] = 6 + (13 + rock * 54) * shade;
      data[4 * a + 1] = 17 + (43 + rock * 61) * shade;
      data[4 * a + 2] = 24 + (50 + rock * 59) * shade;
      data[4 * a + 3] = 255;
    }
  c.putImageData(im, 0, 0);
  terrain = can;
  return can;
}
export function terrace(sim, year, ids, picked, heat) {
  const { c, w, h } = view('floor', 2.4),
    arr = sim.frames[year],
    row = sim.sample[year];
  const sx = (a) => w * (0.5 + a / 600),
    sy = (b) => h * (0.5 + b / 200);
  c.drawImage(backdrop(sim.o.seed), 0, 0, w, h);
  const vignette = c.createLinearGradient(0, 0, 0, h);
  vignette.addColorStop(0, '#03141bb0');
  vignette.addColorStop(0.34, '#03141b15');
  vignette.addColorStop(0.7, '#03141b11');
  vignette.addColorStop(1, '#03141bbb');
  c.fillStyle = vignette;
  c.fillRect(0, 0, w, h);
  c.beginPath();
  for (let i = -300; i < 301; i++) c.lineTo(sx(i), sy(fault(i, sim.o.seed)));
  c.lineWidth = 1.1;
  c.setLineDash([5, 5]);
  c.strokeStyle = '#cce1e484';
  c.stroke();
  c.setLineDash([]);
  const maxp = max(...arr.map((v) => v.W));
  const pts = sim.R.sites.map((s, i) => {
    const a = arr[i],
      x = sx(s.x),
      y = sy(s.z),
      r = heat ? 2.2 + 5.8 * Math.sqrt(a.W / maxp) : s.diffuse ? 2.9 : 4;
    if (!heat && a.shoal > 1) dot(c, x, y, 4 + Math.sqrt(a.shoal) * 0.17, '#ff976aca', 1);
    const color = heat ? 'hsl(' + round(193 - (178 * a.t) / 199) + ',91%,64%)' : inks[a.strain];
    dot(c, x, y, r + 1, '#071b24');
    if (color) dot(c, x, y, r, color);
    else dot(c, x, y, r, '#9bb1b6', 1);
    return [x / w, y / h];
  });
  for (const [j, s] of sim.R.rock.entries()) {
    const x = sx(s.x),
      top = sy(min(...sim.R.sites.filter((v) => s.j === v.j).map((v) => v.z)));
    seg(c, x, 25, x, max(25, top - 13), '#c5e7ec74', 0.8);
    label(c, x, 17, String.fromCharCode(65 + j) + ' · ' + row.stats[j], pale, 'center', 11);
  }
  if (picked >= 0) {
    const x = pts[picked][0] * w,
      y = pts[picked][1] * h;
    dot(c, x, y, 11, '#04171a', 3.5);
    dot(c, x, y, 11, '#fff8d3', 1.6);
    seg(c, x, y + 11, x, h - 25, '#fff8d3', 1);
    c.fillStyle = '#fff2cb';
    c.fillRect(x - 17, h - 26, 34, 19);
    label(c, x, h - 12, code(picked), '#08202a', 'center', 12);
  }
  if (pts[picked]?.[0] < 0.19) rule(c, w - 19 - w / 6, h - 14, w / 6, '100 m');
  else rule(c, 17, h - 14, w / 6, '100 m');
  set('terrace', 'Terrace ' + sim.o.seed);
  set('yr', year);
  $('field').innerHTML =
    '<b>' +
    row.occupied +
    ' occupied</b> of 96 · ' +
    (row.meanKrill / 1000).toFixed(1) +
    ' kg of krill · ' +
    (row.catchC / 100).toFixed(1) +
    ' kg caught';
  set('status', (row.output / 1000).toFixed(0) + ' kW');
  $('key').innerHTML = heat
    ? '<span>Cool water</span><span style="width:25%;height:6px;background:linear-gradient(to right,#46d4fb,#76fe74,#ebe65c,#ff7042)"></span><span>199 °C · size shows outlet power</span>'
    : row.live
        .map(
          (n, i) =>
            '<span><i style="background:' +
            inks[i] +
            '"></i>' +
            ['Crown', 'Veil', 'Spire'][i] +
            ' ' +
            n +
            '</span>',
        )
        .join('') +
      '<span><i class="hallow"></i>Bare ' +
      (96 - row.occupied) +
      '</span><span><i style="border:1px solid ' +
      orange +
      '"></i>Krill</span>';
  return pts;
}
