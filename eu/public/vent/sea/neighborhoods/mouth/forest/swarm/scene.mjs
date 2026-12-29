// The side view is an illustration. The particles sample a conservative
// distribution of wet mass, and the bar heights align with one metre bins.
import { portrait } from '../migration/scene.mjs';
import { count, crown } from './swim.mjs';
const W = 1200,
  H = 720,
  dy = H / count,
  base = H - (crown + 0.5) * dy;
const y = (i) => H - (i + 0.5) * dy;
const { PI, sin, cos, max, min } = Math;
function random(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}
const rng = random(976);
const dust = Array.from({ length: 2150 }, (_, i) => [(i + rng()) / 2150, rng(), rng(), rng(), rng()]);
function dot(c, x, y, r, ink, v = r) {
  c.beginPath();
  c.ellipse(x, y, r, v, 0, 0, 2 * PI);
  c.fillStyle = ink;
  c.fill();
}
function glow(c, x, y, r, color) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, color.slice(0, 7) + '00');
  dot(c, x, y, r, g);
}
function grad(c, x, y, w, h, ...colors) {
  const g = c.createLinearGradient(x, y, w, h);
  colors.forEach((a, i) => g.addColorStop(i / (colors.length - 1), a));
  return g;
}
function line(c, x, y, u, v, color, width) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(u, v);
  c.stroke();
}
function background() {
  const layer = document.createElement('canvas');
  layer.width = W;
  layer.height = H;
  const c = layer.getContext('2d'),
    r = random(123);
  c.fillStyle = grad(c, 0, 0, 0, H, '#051b31', '#0d3d52', '#125763', '#0e4a50', '#041e2c');
  c.fillRect(0, 0, W, H);
  glow(c, 315, 515, 580, '#6de7ca3a');
  glow(c, 1035, 70, 620, '#14637982');
  for (let j = 0; j < 50; j++) {
    const x = r() * 1600;
    c.fillStyle = grad(c, 0, 0, 0, H, '#61dff805', '#64f1df0a');
    c.beginPath();
    c.moveTo(x, 0);
    c.lineTo(x - 275, H);
    c.lineTo(x - 235 + r() * 65, H);
    c.fill();
  }
  for (let k = 0; k < 1900; k++) dot(c, r() * W, r() * H, r() * 1.75, k % 7 ? '#8bdce936' : '#c8fcf179');
  for (let k = 0; k < 37; k++) {
    const x = r() * W,
      front = k > 26,
      z = front ? base + 15 + r() * 30 : base + 15 + r() * 123;
    const radius = (13 + r() * 18) * (front ? 1.3 : 0.75);
    c.save();
    c.globalAlpha = front ? 0.97 : 0.58;
    const rock = grad(
      c,
      x - radius,
      0,
      x + radius,
      0,
      '#052331',
      '#296471',
      '#539397',
      '#a6cfbc',
      '#31616b',
      '#102e43',
    );
    for (let j = 0; j < 24; j++) {
      const dx = (r() - 0.5) * 2 * radius;
      line(c, x + dx, z + r() * 16, x + dx * 1.48, H + 4, rock, 3 + r() * 10);
    }
    for (let j = 0; j < 100; j++) {
      const dx = (r() - 0.5) * radius * 2.1,
        b = z + r() * 250;
      line(c, x + dx, b, x + dx * 1.11, b + r() * 33, j % 3 ? '#b8efe433' : '#09293488', 1.6);
    }
    glow(c, x, z, radius * 3, '#63ffd067');
    for (let j = 0; j < 46; j++) {
      const angle = PI * r(),
        L = (r() * 0.95 + 0.55) * radius;
      const u = x + cos(angle) * L,
        v = z - sin(angle) * L * 0.86;
      line(c, x + (u - x) * 0.24, z + 8, u, v, j % 3 ? '#4cb6a3' : '#68d4b6', 2);
      dot(c, u, v, 2, j % 3 ? '#8af8b9' : '#f4ffbd');
    }
    for (let j = 0; j < 10; j++) {
      c.strokeStyle = grad(c, x, z, x, z - 240, '#a2eacf22', '#6ec1cc00');
      c.lineWidth = 1 + r() * 14;
      c.beginPath();
      c.moveTo(x + (r() - 0.5) * 25, z);
      c.bezierCurveTo(x - 88 * r(), z - 90, x + 100 * r(), z - 116, x + 90 * r(), z - 245);
      c.stroke();
    }
    c.restore();
  }
  c.fillStyle = grad(c, 0, 635, 0, H, '#001b2400', '#001520d2');
  c.fillRect(0, 625, W, H - 625);
  return layer;
}
let plate;
function swarm(c, values, time, scale = 1) {
  const total = values.reduce((a, b) => a + b, 0);
  if (!total) return;
  let k = 0,
    mass = 0;
  const n = min(2150, Math.round(total * 31));
  for (let i = 0; i < n; i++) {
    const [, x, s, v, u] = dust[i];
    const rank = ((i + 0.5) / n) * total;
    while (k < count - 1 && mass + values[k] < rank) mass += values[k++];
    const fraction = (rank - mass) / (values[k] || 1);
    const a = (x * W + 38 * sin(u * 6.28 + time * 0.63) + W) % W;
    const b = y(k) + (scale > 1 ? -150 : 0) + dy * (0.5 - fraction) + sin(x * 22 + time * 0.39) * 3;
    const R = (0.62 + s * 1.74) * scale;
    const ink = s > 0.72 ? '#ffedaf' : '#ffbb68';
    c.globalAlpha = 0.42 + v * 0.58;
    line(c, a, b, a + R * 3, b + R * (u - 0.65), s > 0.6 ? '#f49d5d' : '#ffbd74', R * 0.81);
    dot(c, a, b, R, ink, 0.67 * R);
    if (s > 0.8) line(c, a, b, a - 2 * R, b - 2, '#ffe685', 0.8);
  }
  c.globalAlpha = 1;
}
export function paint(canvas, shot, tick, cover = false) {
  const c = canvas.getContext('2d'),
    frames = shot.frames,
    i = Math.floor(tick),
    a = frames[i],
    b = frames[min(i + 1, frames.length - 1)],
    u = tick - i;
  c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  if (!plate) plate = background();
  c.drawImage(plate, 0, 0);
  const values = a.values.map((v, j) => v * (1 - u) + b.values[j] * u);
  const time = a.hour + (b.hour - a.hour) * u;
  const focus = a.focus + (b.focus - a.focus) * u;
  const attack = time >= 0;
  if (attack) {
    c.save();
    c.translate(cover ? 597 : 370 + 166 * sin(time * 0.63 - 1), y(focus) - (cover ? 162 : 12));
    c.scale(cover ? 1.19 : 0.94, cover ? 1.19 : 0.94);
    portrait(c);
    c.restore();
  }
  swarm(c, values, time, cover ? 1.3 : 1);
  if (cover) return;
  const right = 1015;
  c.fillStyle = '#011720ba';
  c.fillRect(right - 19, 0, W - right + 19, H);
  const size = canvas.clientWidth < 500 ? 34 : 23;
  c.font = size + 'px monospace';
  for (let k = 0; k < count; k++) {
    const yy = y(k),
      amount = values[k];
    c.fillStyle = '#143b46';
    c.fillRect(right, yy - 9, 148, 18);
    c.fillStyle = amount > 13.3 ? '#ffd08a' : '#77d6c0';
    c.fillRect(right, yy - 9, min(148, amount * 4), 18);
  }
  c.textAlign = 'right';
  c.fillStyle = '#cff8ef';
  c.fillText('g/m³', 1167, 38);
  c.fillStyle = '#071d28ab';
  c.fillRect(0, 0, 77, H);
  c.textAlign = 'center';
  for (let k = crown - 4; k < count; k += 4) {
    c.fillStyle = '#c5e5ea';
    c.fillText((k > crown ? '+' : '') + (k - crown), 36, y(k) + 8);
    line(c, 69, y(k), 91, y(k), '#c5e5ea', 2);
  }
  c.fillStyle = '#c5e5ea';
  c.fillText('m', 36, 34);
  c.font = '500 ' + size + 'px monospace';
  c.fillStyle = '#e0f7f1';
  c.textAlign = 'left';
  c.fillText(attack ? (a.feeding ? 'FILTERING' : 'PASS') : 'GATHERING', 113, 55);
  if (attack) {
    c.fillStyle = '#fff8db';
    c.fillRect(right - 14, y(focus) - 10, 6, 20);
  }
}
export function card(canvas, shot) {
  paint(
    canvas,
    shot,
    shot.frames.findIndex((f) => f.hour >= 0.5),
    true,
  );
  const c = canvas.getContext('2d'),
    r = random(193);
  for (let i = 0; i < 510; i++) {
    const a = r(),
      x = 475 + a * 760,
      b = r();
    const yy = 260 + sin(a * 7.3) * 67 + sin(a * 15) * 14 + (r() - 0.5) * (60 + 75 * b);
    line(c, x, yy, x + 4 + 6 * b, yy + 3, '#ffac6eab', 2 + b);
    dot(c, x, yy, 1 + 2 * b, '#ffe4a4');
  }
}
