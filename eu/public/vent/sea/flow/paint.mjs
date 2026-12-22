import { backdrop, dot, label } from '../map.mjs';
import { code } from '../../field/field.mjs';
import { framesPerHour } from './model.mjs';
const { PI, min, max, floor, abs, hypot, cos, sin } = Math;
const clamp = (x) => max(0, min(1, x));
function random(n) {
  let state = n;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
}
function setup(canvas, w, h) {
  canvas.width = w;
  canvas.height = h;
  return canvas.getContext('2d');
}
export function canvasFor(scene, seed) {
  const W = 1800,
    H = 600;
  const [rock, dye, ink, top] = [...scene.querySelectorAll('canvas')].map((c) => setup(c, W, H));
  const plate = document.createElement('canvas'),
    d = plate.getContext('2d');
  const x = (s) => W * (0.5 + s.x / 600),
    y = (s) => H * (0.5 + s.z / 200);
  let flow,
    sites,
    source,
    field,
    sprites = [],
    pixels,
    ref = 0,
    lastTime = -1;
  const palette = [
    [29, 85, 103],
    [78, 58, 96],
    [171, 55, 83],
    [245, 88, 70],
    [255, 166, 83],
    [255, 219, 110],
    [255, 254, 211],
  ];
  const lut = Array.from({ length: 256 }, (_, i) => {
    const h = (i / 255) * (palette.length - 1),
      k = min(palette.length - 2, floor(h)),
      q = h - k;
    return [...palette[k].map((v, j) => v + (palette[k + 1][j] - v) * q), min(222, 2.8 * i)];
  });
  function under(flat) {
    rock.fillStyle = '#0b2530';
    rock.fillRect(0, 0, W, H);
    if (!flat) {
      rock.globalAlpha = 0.76;
      rock.drawImage(backdrop(seed), 0, 0, W, H);
      rock.globalAlpha = 1;
    }
    rock.strokeStyle = '#85cbdf24';
    rock.lineWidth = 1;
    rock.beginPath();
    for (let i = 0; i <= W; i += 150) {
      rock.moveTo(i, 0);
      rock.lineTo(i, H);
    }
    for (let i = 0; i <= H; i += 150) {
      rock.moveTo(0, i);
      rock.lineTo(W, i);
    }
    rock.stroke();
  }
  function markers() {
    top.clearRect(0, 0, W, H);
    for (const s of sites) {
      const u = x(s),
        v = y(s),
        r = 4 + Math.min(4, Math.sqrt(s.W / 600));
      if (source === s.i) {
        dot(top, u, v, 19, '#061c24', 6);
        dot(top, u, v, 19, '#fff7c7', 3);
      }
      dot(top, u, v, r + 1.8, '#081520');
      dot(top, u, v, r, s.food ? '#fff7e6' : '#b1ced5', 2);
    }
    const grad = top.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#041318c9');
    grad.addColorStop(0.13, '#04131800');
    grad.addColorStop(0.84, '#04131800');
    grad.addColorStop(1, '#041318c9');
    top.fillStyle = grad;
    top.fillRect(0, 0, W, H);
    for (let i = 0; i < 6; i++) {
      const where = sites.slice(i * 16, i * 16 + 16).reduce((a, s) => a + x(s) / 16, 0);
      label(top, where, 41, 'ABCDEF'[i], '#ecf8f0', 'center', 25);
    }
    top.strokeStyle = '#e1f3ed';
    top.lineWidth = 2.6;
    top.beginPath();
    top.moveTo(30, H - 42);
    top.lineTo(30, H - 29);
    top.lineTo(330, H - 29);
    top.lineTo(330, H - 42);
    top.stroke();
    label(top, 180, H - 46, '100 m', '#e1f3ed', 'center', 21);
    label(
      top,
      W - 30,
      H - 30,
      source < 0 ? 'ALL PRODUCTIVE OUTLETS' : 'SOURCE  /  ' + code(source),
      '#f4efe2',
      'right',
      22,
    );
  }
  function particle(s, rand) {
    s.x = rand() * (W - 1);
    s.y = rand() * (H - 1);
    s.age = 0;
    s.max = 10 + floor(rand() * 27);
  }
  let rand;
  function fill(run, patches, selection, flat, reference) {
    flow = run;
    sites = patches;
    source = selection;
    ref = reference;
    plate.width = run.nx;
    plate.height = run.ny;
    pixels = d.createImageData(run.nx, run.ny);
    under(flat);
    markers();
    lastTime = -1;
    const n = run.nx * run.ny;
    field = new Float32Array(2 * n);
    let energy = 0;
    for (let i = 0; i < n; i++) energy += run.U[i] ** 2 + run.V[i] ** 2;
    const speed = Math.sqrt(energy / n);
    rand = random(976);
    for (let i = 0; i < n; i++) {
      const v = hypot(run.U[i], run.V[i]);
      const a = v ? min(8 / v, 2.45 / max(speed, 1e-8)) : 0;
      field[i * 2] = run.U[i] * a;
      field[i * 2 + 1] = run.V[i] * a;
    }
    ink.clearRect(0, 0, W, H);
    sprites =
      speed > 1e-10
        ? Array.from({ length: 2400 }, () => {
            const s = {};
            particle(s, rand);
            s.age = rand() * s.max;
            return s;
          })
        : [];
    for (let i = 0; i < 19; i++) move();
  }
  function move() {
    if (!sprites.length) return;
    const nx = flow.nx,
      ny = flow.ny;
    ink.globalCompositeOperation = 'destination-out';
    ink.fillStyle = 'rgba(0,0,0,.089)';
    ink.fillRect(0, 0, W, H);
    ink.globalCompositeOperation = 'source-over';
    ink.strokeStyle = 'rgba(155,252,236,.58)';
    ink.lineWidth = 1.35;
    ink.beginPath();
    for (const s of sprites) {
      if (++s.age >= s.max || s.x < 0 || s.x > W || s.y < 0 || s.y > H) particle(s, rand);
      const a = min(nx - 1.001, max(0, (s.x * nx) / W - 0.5)),
        b = min(ny - 1.001, max(0, (s.y * ny) / H - 0.5));
      const col = floor(a),
        row = floor(b),
        j = (col + row * nx) * 2,
        rx = a - col,
        ry = b - row;
      const sample = (k) =>
        (1 - ry) * ((1 - rx) * field[k] + rx * field[k + 2]) +
        ry * ((1 - rx) * field[k + 2 * nx] + rx * field[k + 2 * nx + 2]);
      const dx = sample(j),
        dy = sample(j + 1);
      if (abs(dx) + abs(dy) < 0.06) continue;
      ink.moveTo(s.x, s.y);
      s.x += dx;
      s.y += dy;
      ink.lineTo(s.x, s.y);
    }
    ink.stroke();
  }
  function time(h) {
    if (h === lastTime || !flow) return;
    lastTime = h;
    const { history, nx, ny } = flow,
      n = nx * ny,
      f = h * framesPerHour,
      a = floor(f),
      b = min(a + 1, 96),
      t = f - a;
    for (let i = 0; i < n; i++) {
      const c = ((1 - t) * history[a * n + i] + t * history[b * n + i]) / ref;
      const j = clamp(Math.log1p(c * 3500) / Math.log(3501));
      const p = lut[Math.round(j * 255)];
      for (let k = 0; k < 4; k++) pixels.data[4 * i + k] = p[k];
    }
    d.putImageData(pixels, 0, 0);
    dye.clearRect(0, 0, W, H);
    dye.drawImage(plate, 0, 0, W, H);
  }
  function closest(px, py) {
    if (!sites) return;
    const box = scene.getBoundingClientRect();
    let near,
      dist = 23;
    for (const s of sites) {
      const u = box.x + (x(s) * box.width) / W,
        v = box.y + (y(s) * box.height) / H,
        gap = hypot(u - px, v - py);
      if (gap < dist) {
        dist = gap;
        near = { s, u, v };
      }
    }
    return near;
  }
  return { fill, time, move, closest };
}
export function plot(canvas, runs, h) {
  const w = canvas.clientWidth,
    H = canvas.clientHeight,
    c = setup(canvas, w * 2, H * 2);
  c.scale(2, 2);
  const X = (t) => 34 + (t * (w - 55)) / 24,
    Y = (v) => 10 + (1 - v) * (H - 34);
  c.lineWidth = 1;
  for (let j = 0; j <= 4; j++) {
    const y = Y(j / 4);
    c.fillStyle = '#32505a';
    c.fillRect(X(0), y, w - 55, 1);
    label(c, 27, y + 3, j * 25 + '%', '#b7cdd3', 'right', 10);
  }
  for (let k = 0; k <= 24; k += 6) label(c, X(k), H - 4, k + 'h', '#b7cdd3', 'center', 11);
  for (const j of [1, 0]) {
    const tone = j ? '#91b5e0' : '#81efd3';
    c.strokeStyle = tone;
    c.lineWidth = 2;
    c.beginPath();
    for (const b of runs[j].budget) c.lineTo(X(b.h), Y(b.left));
    c.stroke();
  }
  c.fillStyle = '#ffbf94';
  c.fillRect(X(h), 5, 1.4, H - 26);
}
