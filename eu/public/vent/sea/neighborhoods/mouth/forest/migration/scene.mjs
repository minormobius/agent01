// Illustrative fault contours and enlarged symbols. Terrace centres and route
// endpoints come directly from the district and migration models.
import { trace } from '../../../../case.mjs';
import { sites, thickness, area } from './model.mjs';
const { PI, min, max, cos, sin, atan2, hypot, abs, sqrt } = Math;
function ink(c) {
  const oval = (x, y, r, color, v = r) => {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, r, v, 0, 0, PI * 2);
    c.fill();
  };
  const path = (d, fill, stroke, width = 1) => {
    const p = new Path2D(d);
    if (fill) {
      c.fillStyle = fill;
      c.fill(p);
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke(p);
    }
  };
  const ramp = (y, h, ...colors) => {
    const g = c.createLinearGradient(0, y, 0, h);
    colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
    return g;
  };
  const glow = (x, y, r, color) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, color.substring(0, 7) + '00');
    oval(x, y, r, g);
  };
  return { oval, path, ramp, glow };
}
function noise(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
// Side profile for the field guide. An imagined adult has paired swept fins,
// throat pleats and a fine filtering basket at the mouth.
export function portrait(c) {
  const { oval, path, ramp, glow } = ink(c),
    rand = noise(798);
  glow(42, 2, 94, '#70e1c824');
  for (let j = 0; j < 195; j++) {
    const t = rand(),
      x = -58 + t * 118,
      y = -12 * sin(t * 4.2) + 26 * (rand() - 0.5) * (0.1 + t);
    oval(x, y, 0.4 + rand(), j % 3 ? '#ffc669' : '#ee8d4e', rand() * 0.6 + 0.3);
  }
  path(
    'M142 -24Q167 -96 238 -82Q188 -65 229 -22L240 -10 M140 0Q170 66 235 63L183 10',
    '#133f55',
    '#48888d',
  );
  path(
    'M110 -25 Q224 -38 293 -28 Q358 -18 395 -47 Q425 -74 475 -82 Q445 -49 423 -23 Q410 -11 438 20 L468 50 Q414 31 392 2 C358 -3 294 22 215 32 Z',
    ramp(-70, 36, '#5cb0ac', '#275b75', '#0d283c'),
    '#5da19f',
  );
  const body =
    'M46 -11 C69 -46 136 -55 199 -46 C256 -40 309 -9 395 -27 L410 -11 C321 7 273 34 192 39 C127 43 61 35 44 15 Q69 4 46 -11 Z';
  path(
    body,
    ramp(-51, 40, '#84cab6', '#36738a', '#194461', '#0e314c', '#286075', '#c8dfc6'),
    '#78afa9',
    1.3,
  );
  c.save();
  c.clip(new Path2D(body));
  for (let j = 0; j < 6; j++) {
    const y = 6 * j - 37;
    path('M52 ' + y + ' Q126 ' + (y - 24) + ' 221 ' + (y + 2) + ' T405 ' + (y + 14), null, '#a7f8e238', 1);
  }
  for (let k = 0; k < 380; k++) {
    const x = 52 + rand() * 351,
      y = -48 + rand() * 54 + 0.0006 * (x - 126) ** 2;
    oval(x, y, 0.5 + rand() * 1.4, k % 3 ? '#bcf7de8c' : '#86cec193', 0.7 + rand());
  }
  for (let j = 0; j < 8; j++)
    path('M47 ' + (11 + 3 * j) + 'Q109 ' + (34 + j * 3) + ' 226 ' + (30 + 2 * j), null, '#9fd9c390', 1);
  c.restore();
  for (let j = 0; j < 7; j++) {
    const x = 102 + 6 * j;
    path('M' + x + ' -9 q 12 20 -1 37', null, '#aadabf', 1.6);
  }
  path(
    'M153 7 C193 0 236 11 257 34 Q282 58 351 71 Q235 81 153 7',
    ramp(4, 68, '#418292', '#143d57', '#0d2e45'),
    '#5c959e',
    1,
  );
  path('M153 7 C194 0 233 13 267 43 C221 11 177 18 153 7', '#8bcfb1a8');
  for (let j = 0; j < 8; j++) path('M' + (160 + j * 8) + ' 12 Q270 73 338 70', null, '#7db3bf46', 0.75);
  path('M46 -12 Q58 -17 73 2 Q61 20 44 16 Q54 -2 46 -12', '#092338', '#8fd9c1');
  for (let i = 0; i < 11; i++)
    path(
      'M' + (47 + 1.8 * i) + ' ' + (-10 + i * 0.74) + 'q4 9 -2 ' + (24 - i * 1.5),
      null,
      '#eec483c4',
      0.85,
    );
  oval(79, -16, 5, '#0a2032', 4);
  oval(78, -17, 2, '#ffe0aa');
}
function glyph(c, x, y, angle, size) {
  const { path, oval } = ink(c);
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(size, size);
  c.shadowColor = '#001828';
  c.shadowBlur = 6;
  path(
    'M-15 0 Q-21 -3 -26 -12 Q-20 -12 -12 -3 L5 -6 Q1 -16 -7 -20 Q5 -22 13 -7 Q23 -6 23 0 Q23 7 13 7 Q5 22 -7 20 Q1 15 5 6 L-12 3 Q-22 12 -26 12 Q-21 3 -15 0',
    '#c9f6eb',
    '#082532',
    1.3,
  );
  c.shadowBlur = 0;
  path('M-13 0 L9 -4 Q21 0 9 4 Z', '#41979d');
  for (let j = -2; j <= 2; j++) oval(4 + j * 4, 0, 1, '#e4fff7');
  c.restore();
}
const cache = new WeakMap();
function backdrop(canvas, run) {
  const { width: w, height: h } = canvas;
  const { grounds: g, o } = run;
  const range = (k) => [min(...g.map((t) => t[k])), max(...g.map((t) => t[k]))];
  const [x0, x1] = range('x'),
    [y0, y1] = range('y');
  const s = min((w - 190) / max(x1 - x0, 2), (h - 180) / max(y1 - y0, 1.6));
  const X = (x) => w / 2 + s * (x - (x0 + x1) / 2),
    Y = (y) => h / 2 - s * (y - (y0 + y1) / 2);
  const layer = document.createElement('canvas');
  layer.width = w;
  layer.height = h;
  const c = layer.getContext('2d'),
    { oval, path, glow, ramp } = ink(c);
  const rand = noise(976);
  c.fillStyle = ramp(0, h, '#092b3e', '#0b3846', '#051b2a');
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 40; i++)
    glow(rand() * w, rand() * h, 80 + rand() * 300, i % 2 ? '#28738339' : '#01112160');
  for (let f = 0; f < 10; f++) {
    for (let i = -12; i <= 12; i++) {
      let d = '';
      for (let px = -6; px < w + 8; px += 5) {
        const x = (px - X(0)) / s;
        const off =
          0.045 * i * (1 + 0.16 * sin(x * 4 + f) + 0.083 * cos(2 * x - 3 * f)) +
          0.02 * sin(x * 7 + f + i * 0.28) +
          0.015 * sin(16 * x - i * 0.09);
        const y = Y(trace(f, x) + off);
        d += (d ? 'L' : 'M') + px + ' ' + y;
      }
      if (!i) {
        path(d, null, '#05192782', max(10, 0.23 * s));
        path(d, null, '#97dcbe46', 1.6);
      } else path(d, null, i % 4 ? '#52adb024' : '#7cceca41', 1);
    }
  }
  for (let j = 0; j < 5800; j++)
    oval(rand() * w, rand() * h, rand() * 1.3, j % 5 ? '#8dddd517' : '#b8ebe84a');
  const scale = [0.2, 0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].find((k) => (k * s) / o.spacing > 88) || 500;
  const gap = (s * scale) / o.spacing;
  for (let x = X(0) % gap; x < w; x += gap) path('M' + x + ' 0v' + h, null, '#bde1dd17');
  for (let y = Y(0) % gap; y < h; y += gap) path('M0 ' + y + 'h' + w, null, '#bde1dd17');
  const points = sites.map((t) => ({ ...t, u: X(t.x), v: Y(t.y) }));
  for (const p of points) oval(p.u, p.v, 3, '#73989f85');
  c.fillStyle = ramp(h - 100, h, '#02182300', '#031522d9');
  c.fillRect(0, h - 100, w, 100);
  c.font = '22px monospace';
  c.fillStyle = '#c1e0db';
  c.fillText(scale + ' km', 32, h - 45);
  path('M32 ' + (h - 36) + 'v9h' + gap + 'v-9', null, '#c1e0db', 3);
  c.textAlign = 'right';
  c.fillText('FAULT DISTRICT   /   ' + g.length + ' GROUNDS', w - 28, h - 28);
  return { layer, points, run };
}
export function paint(canvas, run, index, phase = 1) {
  let b = cache.get(canvas);
  if (!b || b.run !== run) {
    b = backdrop(canvas, run);
    cache.set(canvas, b);
  }
  const { layer, points } = b;
  const { o, log, grounds } = run,
    a = log[index];
  const c = canvas.getContext('2d'),
    { oval, path, glow } = ink(c);
  c.drawImage(layer, 0, 0);
  const p = (id) => points[id - 1];
  const wide = grounds.length > 30;
  for (const [i, t] of grounds.entries()) {
    const { u: x, v: y } = p(t.id),
      mass = a.stocks[i],
      depth = thickness(o.water, t, a.q);
    const density = (mass * 1000) / (area * depth);
    const r = (wide ? 7 : 14) * min(1.6, 0.41 + sqrt(density / 11));
    const exhausted = a.allowed[i] < 0.01;
    const color = exhausted ? '#7b9aa4' : density > 9 ? '#ffc479' : density > 3 ? '#78e7c7' : '#6eb3d8';
    glow(x, y, r * 4, color + (exhausted ? '10' : '64'));
    oval(x, y, r + 3, '#021d2a');
    oval(x, y, r, color);
    oval(x, y, r * 0.57, '#0d3b4c');
    oval(x, y, r * 0.7 * min(1, a.allowed[i] / 40), color);
    if (!wide) {
      c.font = '500 23px monospace';
      c.fillStyle = '#e2f2ec';
      c.textAlign = 'center';
      c.shadowColor = '#011620';
      c.shadowBlur = 6;
      c.fillText(t.id, x, y + r + 28);
      c.shadowBlur = 0;
    }
  }
  const tail = min(32, o.stops * 2);
  let angle = 0,
    xx,
    yy;
  for (let k = max(0, index - tail); k <= index; k++) {
    const l = log[k],
      start = p(l.from),
      end = p(l.to);
    const dx = end.u - start.u,
      dy = end.v - start.v;
    const t = k === index ? phase : 1;
    xx = start.u + dx * t;
    yy = start.v + dy * t;
    if (dx === 0 && dy === 0) continue;
    angle = atan2(dy, dx);
    c.globalAlpha = 0.08 + 0.84 * (1 - (index - k) / tail) ** 2;
    const d = 'M' + start.u + ' ' + start.v + ' L' + xx + ' ' + yy;
    path(d, null, '#082532', wide ? 5 : 8);
    path(d, null, k === index ? '#fff5c7' : '#ffd08a', wide ? 2 : 4);
  }
  c.globalAlpha = 1;
  for (const id of a.others) oval(p(id).u, p(id).v, 7, '#ef9ceb');
  const radius = wide ? 27 : 43;
  c.strokeStyle = a.alive ? '#fdedb1' : '#ff887f';
  c.lineWidth = 2;
  c.beginPath();
  c.arc(xx, yy, radius, 0, 2 * PI);
  c.stroke();
  glyph(c, xx, yy, angle, wide ? 1 : 1.5);
  return points;
}
export function card(canvas, run) {
  paint(canvas, run, 224);
  const c = canvas.getContext('2d'),
    { ramp } = ink(c);
  c.fillStyle = ramp(0, 630, '#031b2b55', '#031820bb', '#041e2799');
  c.fillRect(0, 0, 1200, 630);
  c.save();
  c.translate(514, 325);
  c.rotate(-0.18);
  c.scale(1.4, 1.4);
  portrait(c);
  c.restore();
}
