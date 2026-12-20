import { R, names, inks } from './model.mjs';

const tau = Math.PI * 2,
  q = tau / 4;
const az = 0.49,
  el = 0.4,
  cs = Math.cos,
  sn = Math.sin;
// Orthographic projection of the three axes bounding the removed octant.
// The camera lies inside the octant, so the three quarter disks have
// non-overlapping projections, and no hidden portion needs a depth sort.
const X = [cs(az), sn(el) * sn(az)],
  Y = [0, -cs(el)],
  Z = [-sn(az), sn(el) * cs(az)];
const faces = [
  [X, Y],
  [Y, Z],
  [Z, X],
];
const project = (i, angle, r) => {
  const [u, v] = faces[i];
  return [0, 1].map((k) => r * (u[k] * cs(angle) + v[k] * sn(angle)));
};
const plate = () => document.createElement('canvas');

function texture() {
  // A single deterministic illustration shared by each face. The flecks,
  // mineral bands and warm tint have no physical temperature scale.
  const t = plate(),
    s = (t.width = t.height = 830),
    ctx = t.getContext('2d');
  const bitmap = ctx.createImageData(s, s);
  let seed = 583;
  function rng() {
    return (seed = (seed * 16807) % 2147483647) / 2147483647;
  }
  const lattice = Float32Array.from({ length: 65536 }, rng);
  function field(x, y) {
    const i = Math.floor(x),
      j = Math.floor(y),
      a = x - i,
      b = y - j;
    const k = (j * 251 + i) & 65535;
    return (
      (lattice[k] * (1 - a) + lattice[(k + 1) & 65535] * a) * (1 - b) +
      (lattice[(k + 251) & 65535] * (1 - a) + lattice[(k + 252) & 65535] * a) * b
    );
  }
  for (let i = 0; i < s * s; i++) {
    const x = i % s,
      y = Math.floor(i / s);
    const bump =
      field(x / 60, y / 60) * 0.48 +
      field(x / 17, y / 17) * 0.26 +
      field(x / 5, y / 5) * 0.16 +
      field(x / 2, y / 2) * 0.1;
    const band = (Math.sqrt(x * x + y * y) + bump * 54) / 19;
    const veins = field(band, field(x / 220, y / 220) * 3);
    const value = 90 * bump + 48 * veins + 82 * field(x / 2.7, y / 3.7) + 78 * rng() - 21;
    bitmap.data[i * 4] = bitmap.data[i * 4 + 1] = bitmap.data[i * 4 + 2] = value;
    bitmap.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(bitmap, 0, 0);
  return t;
}
function gradient(g, stops) {
  for (const [f, color] of stops) g.addColorStop(f, color);
  return g;
}
const num = (n) => n.toLocaleString('en-US', { maximumFractionDigits: 1 });
const dot = (ctx, x, y, r, color, outline) => {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, tau);
  ctx.fillStyle = color;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = r * 0.36;
    ctx.stroke();
  }
};

export function makeFigure(canvas, source) {
  const t = texture();
  const ctx = canvas.getContext('2d'),
    base = plate(),
    g = base.getContext('2d');
  const W = 850,
    H = 620,
    cx = 303,
    cy = 309,
    radius = 278;
  const scale = 2;
  base.width = canvas.width = W * scale;
  base.height = canvas.height = H * scale;
  const sector = new Path2D();
  sector.moveTo(0, 0);
  sector.arc(0, 0, 1, 0, q);
  sector.closePath();
  const bounds = [];
  let pins, ratios, compact;
  function background() {
    g.save();
    g.translate(cx, cy);
    g.scale(radius, radius);
    const rim = g.createRadialGradient(0, 0, 0.98, 0, 0, 1.105);
    g.fillStyle = gradient(rim, [
      [0, '#91c8ff23'],
      [0.5, '#81adcd06'],
      [1, '#81bfff00'],
    ]);
    g.fillRect(-1.12, -1.12, 2.24, 2.24);
    g.beginPath();
    g.arc(0, 0, 1, 0, tau);
    g.clip();
    g.fillStyle = '#768593';
    g.fillRect(-1, -1, 2, 2);
    if (source.naturalWidth) g.drawImage(source, 57, 57, 884, 884, -1, -1, 2, 2);
    g.globalCompositeOperation = 'multiply';
    g.fillStyle = gradient(g.createRadialGradient(-0.54, -0.73, 0.19, -0.47, -0.61, 1.76), [
      [0, '#edfaff'],
      [0.46, '#adbfdb'],
      [0.79, '#455065'],
      [1, '#060911'],
    ]);
    g.fillRect(-1, -1, 2, 2);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = gradient(g.createRadialGradient(0, 0, 0.86, 0, 0, 1), [
      [0, '#0e111600'],
      [0.86, '#050a1426'],
      [1, '#07101e95'],
    ]);
    g.fillRect(-1, -1, 2, 2);
    g.lineWidth = 0.005;
    g.strokeStyle = '#c3e0ff60';
    g.stroke();
    g.restore();
  }
  function onFace(context, i, draw) {
    const [a, b] = faces[i];
    context.save();
    context.transform(radius * a[0], radius * a[1], radius * b[0], radius * b[1], cx, cy);
    draw();
    context.restore();
  }
  function paint(i) {
    onFace(g, i, () => {
      g.save();
      g.clip(sector);
      const [_, ice, rock, metal] = ratios;
      g.fillStyle = '#ebf9ff';
      g.fillRect(0, 0, 1, 1);
      function material(r, colors) {
        const fill = g.createRadialGradient(0, 0, 0, 0, 0, r);
        g.beginPath();
        g.moveTo(0, 0);
        g.arc(0, 0, r, 0, q);
        g.closePath();
        g.fillStyle = gradient(fill, colors);
        g.fill();
      }
      material(ice, [
        [0, '#0066a5'],
        [rock / ice, '#03436d'],
        [(rock / ice + 1) / 2, '#048fcf'],
        [0.98 + (0.02 * rock) / ice, '#62dafa'],
        [1, '#18799e'],
      ]);
      const fraction = metal / rock;
      material(rock, [
        [0, '#ce6233'],
        [fraction, '#cb6237'],
        [fraction + (1 - fraction) * 0.26, '#a14e30'],
        [0.83, '#795039'],
        [0.975, '#614539'],
        [1, '#34241f'],
      ]);
      if (metal > 0)
        material(metal, [
          [0, '#ffe095'],
          [0.62, '#ffb845'],
          [0.92, '#eb832b'],
          [1, '#ffc774'],
        ]);
      g.globalCompositeOperation = 'overlay';
      g.globalAlpha = 0.78;
      g.drawImage(t, 0, 0, 1, 1);
      g.globalAlpha = 1;
      g.globalCompositeOperation = 'source-over';
      g.fillStyle = ['#0b0f1803', '#180f1848', '#0b101876'][i];
      g.fillRect(0, 0, 1, 1);
      // Ambient occlusion at the inside corners and a sliver of reflected light.
      for (const v of [
        [0, 0, 0.13, 0],
        [0, 0, 0, 0.13],
      ]) {
        g.fillStyle = gradient(g.createLinearGradient(...v), [
          [0, '#0b050898'],
          [0.2, '#160e183f'],
          [1, '#10061000'],
        ]);
        g.fillRect(0, 0, 1, 1);
      }
      for (const r of ratios.slice(0, 4)) {
        if (!r) continue;
        g.beginPath();
        g.arc(0, 0, r, 0, q);
        g.lineWidth = 0.003;
        g.strokeStyle = r === rock ? '#08243e' : '#fff5dc80';
        g.stroke();
      }
      g.restore();
    });
  }
  function setModel(model, preview = false) {
    compact = canvas.clientWidth < 505;
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, W, H);
    ratios = model.radii.map((r) => r / R);
    background();
    for (let i = 0; i < 3; i++) paint(i);
    if (preview) return;
    pins = [
      [0, 1.11],
      [0, 0.78],
      [0, 0.37],
      [2, 1.33],
    ].map(([i, a], layer) => {
      const r = layer < 2 ? (ratios[layer] + ratios[layer + 1]) / 2 : layer === 2 ? 0.615 : ratios[3] * 0.6;
      const [x, y] = project(i, a, r * radius);
      return [cx + x, cy + y];
    });
    const lx = compact ? 608 : 631;
    bounds.length = 0;
    for (let i = 0; i < 4; i++) {
      const [x, y] = pins[i],
        ty = [99, 228, 358, 486][i];
      const w = model.depths[i + 1] - model.depths[i];
      const label = i === 3 ? 'Metal core?' : names[i];
      const size = compact ? 31 : 22;
      if (w > 0) {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x + 13, y);
        g.lineTo(lx - 56, ty);
        g.lineTo(lx - 17, ty);
        g.strokeStyle = '#0d0f1599';
        g.lineWidth = 3.8;
        g.stroke();
        g.strokeStyle = inks[i];
        g.lineWidth = 1.2;
        g.stroke();
        dot(g, x, y, 5.2, inks[i], '#10131d');
      }
      g.textAlign = 'left';
      g.fillStyle = '#f4f7fa';
      g.font = '550 ' + size + 'px Inter, sans-serif';
      g.fillText(label, lx, ty + 5, W - lx - 3);
      g.fillStyle = inks[i];
      g.font = (compact ? 24 : 17) + 'px Plex,monospace';
      const suffix = i === 3 ? ' km radius' : ' km';
      g.fillText(
        w < 1e-8 ? (i === 1 ? 'Frozen' : 'No core') : num(w) + suffix,
        lx,
        ty + (compact ? 44 : 35),
        W - lx - 2,
      );
      bounds.push({ left: lx - 50, top: ty - 51, bottom: ty + 66 });
    }
  }
  function draw(fraction, layer) {
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, W, H);
    ctx.drawImage(base, 0, 0, W, H);
    if (fraction === null) return;
    for (let i = 0; i < 3; i++)
      onFace(ctx, i, () => {
        ctx.beginPath();
        ctx.arc(0, 0, fraction, 0, q);
        ctx.lineWidth = 0.009;
        ctx.strokeStyle = '#00132688';
        ctx.stroke();
        ctx.lineWidth = 0.0045;
        ctx.strokeStyle = '#ffffffeb';
        ctx.stroke();
      });
    const [x, y] = project(0, 0.96, radius * fraction);
    dot(ctx, cx + x, cy + y, 8, '#081320', '#fff');
    dot(ctx, cx + x, cy + y, 4.5, inks[layer]);
    const b = bounds[layer];
    ctx.fillStyle = inks[layer];
    ctx.fillRect(b.left + 50, b.bottom - 7, compact ? 78 : 53, 2.5);
  }
  function pick(event) {
    const rect = canvas.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * W,
      y = ((event.clientY - rect.top) / rect.height) * H;
    const hit = bounds.findIndex((b) => x >= b.left && y >= b.top && y < b.bottom);
    if (hit >= 0) return { layer: hit };
    const u = (x - cx) / radius,
      v = (y - cy) / radius;
    for (const [[a, b], [c, d]] of faces) {
      const det = a * d - b * c,
        m = (u * d - v * c) / det,
        n = (v * a - u * b) / det;
      if (m >= -1e-6 && n >= -1e-6 && Math.hypot(m, n) <= 1.01)
        return { depth: Math.max(0, ((1 - Math.hypot(m, n)) * R) / 1000) };
    }
    return Math.hypot(u, v) < 1 ? { depth: 0 } : null;
  }
  return { setModel, draw, pick, base };
}
