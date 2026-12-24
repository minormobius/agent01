// Orthographic views from the model's three-dimensional centerlines.
import { geometry, forkAt } from './branch.mjs';
const { min, max, abs, cos, sin, hypot, sqrt, PI, round } = Math;
export function specimen(s, f, jets, view, angle, tools) {
  const { g, ctx, w, h, circle, glow, gradient, label, line, noise } = tools;
  const { lines, edges } = geometry(s, f),
    rootView = view === 'root',
    plan = view !== false;
  const { tips, path } = f.tree;
  const sliced = tools.slice !== undefined;
  const reach =
    max(
      s.radius + 9,
      ...[...edges, ...lines]
        .filter((e) => !rootView || e.kind === 'root' || e.kind === 'feather')
        .map((e) => hypot(e.b[0], e.b[2])),
    ) + 6;
  const height = edges.reduce((h, e) => max(h, e.b[1]), f.h);
  const small = w < 530;
  const k = plan
    ? min(w * 0.405, h * 0.314) / reach
    : min((w * 0.39) / reach, (h * 0.57) / (height + reach * 0.19));
  const tilt = plan ? PI / 2 : 0.215,
    c = cos(angle),
    d = sin(angle),
    co = cos(tilt),
    si = sin(tilt);
  const X = w * 0.5,
    Y = plan ? h * 0.526 : h * 0.8;
  const project = ([x, y, z]) => [
    X + (x * c - z * d) * k,
    Y - (y * co - (x * d + z * c) * si) * k,
    (x * d + z * c) * co + y * si,
  ];
  const shadow = (x, y, rx, ry, col, stroke) => {
    g.beginPath();
    g.ellipse(x, y, max(rx, 0.1), max(ry, 0.1), 0, 0, 2 * PI);
    g.fillStyle = col;
    g.fill();
    if (stroke) {
      g.strokeStyle = stroke;
      g.lineWidth = 1;
      g.stroke();
    }
  };
  const flecks = [],
    rays = [];
  g.save();
  if (!plan) {
    // Faceted top of the mineral stack.
    const lip = (s.radius + 11) * k;
    const points = [
      [0, h],
      [0, h * 0.91],
    ];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120,
        q = abs(t - 0.5) * 2;
      points.push([w * t, Y + h * 0.15 * q ** 0.52 + noise(i, 29) * h * 0.014]);
    }
    points.push([w, h]);
    g.beginPath();
    for (const p of points) g.lineTo(...p);
    g.closePath();
    g.fillStyle = gradient(0, Y, 0, h, ['#456360', '#153339', '#061b24', '#061823']);
    g.fill();
    g.save();
    g.clip();
    for (let i = 0; i < 900; i++) {
      const a = w * noise(i),
        b = Y + h * 0.21 * noise(i, 23);
      line(
        [
          [a, b],
          [a + w * 0.018, b + 2],
          [a + w * 0.056, b + 8 * noise(i, 4)],
        ],
        i % 4 ? '#00233070' : '#82c1b322',
        1 + noise(i, 6) * 2,
      );
    }
    g.restore();
    glow(X, Y, lip * 2, '#fa8b423f');
    shadow(X, Y, lip, lip * si, '#4f4839', '#ffc590');
    // Draw each integrated jet in the same projection as its outlet.
    for (const node of jets.paths) {
      const [x, y] = project([node[3] * 1000, node[4] * 1000, node[5] * 1000]);
      if (y < h * 0.095) continue;
      const radius = max(1, node[6] * k * 1000);
      const a = min(0.36, (k * 0.24) / radius) * min(1, (y - h * 0.095) / (h * 0.13));
      const hot = min(1, (node[10] - 4) / 110);
      circle(
        x,
        y,
        radius,
        'rgba(' + (83 + hot * 150) + ',' + (201 - hot * 43) + ',' + (255 - hot * 146) + ',' + a + ')',
      );
      if (node[9] !== -1) flecks.push([x, y, radius]);
    }
  } else {
    const ring = (s.radius + 9) * k;
    for (let j = 1; j <= 5; j++) circle(X, Y, (reach * k * j) / 5, 'transparent', '#7bcfc530');
    circle(X, Y, ring, '#05212b', '#3f887f');
    circle(X, Y, k * s.radius, '#745339', '#be8e55');
    if (f.aperture) circle(X, Y, f.aperture * k, '#eb9651');
  }
  // Longitudinal color gradients carry the warm interior up each tube.
  const items = [];
  for (const e of rootView ? [] : lines) {
    const a = project(e.a),
      b = project(e.b),
      r = (4.5 * k) / (f.tree.fork && e.start >= (f.tree.forkAt ?? forkAt) ? sqrt(2) : 1);
    const parts = plan ? 1 : max(1, ceilDiv(e.end - e.start, 18));
    for (let j = 0; j < parts; j++) {
      const t = j / parts,
        v = (j + 1) / parts,
        mid = e.start + ((e.end - e.start) * (v + t)) / 2;
      items.push({
        a: mix(a, b, t),
        b: mix(a, b, v),
        r,
        depth: (a[2] + b[2]) / 2,
        alive: f.bands[Math.floor(mid / 3)].profit > 0,
      });
    }
    if (!plan) rays.push({ a, b, type: 0 });
  }
  for (const e of edges) {
    const bridge = e.kind === 'bridge';
    if ((bridge && rootView) || (sliced && e.origin !== tools.slice)) continue;
    const a = project(e.a),
      b = project(e.b);
    items.push({ a, b, r: max(0.7, e.width * k * 0.42), kind: e.kind, depth: (a[2] + b[2]) / 2 });
    if (!f.dead) rays.push({ a: b, b: a, type: bridge ? 2 : 1 });
  }
  items.sort((p, q) => p.depth - q.depth);
  g.lineCap = 'round';
  for (const p of items) {
    const { a, b, r, kind } = p;
    const depth = plan ? 1 : min(1, max(0.38, 0.73 + (0.38 * p.depth) / reach));
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      length = hypot(dx, dy);
    g.globalAlpha = depth;
    if (kind) {
      const gold = kind === 'bridge',
        t = gold ? '#f7aa5b' : '#49b3e0';
      line([a, b], '#05212b', 2 * r + 1.3);
      line([a, b], f.dead ? '#795e49' : t, 1.65 * r);
      line([a, b], gold ? '#ffdf9d' : '#b6fcff', max(0.4, 0.52 * r));
      if (kind !== 'feather' && length > 6) {
        for (let j = 2; j < length - 1; j += 3.1) {
          const [x, y] = mix(a, b, j / length);
          line(
            [
              [x - (r * dy) / length, y + (r * dx) / length],
              [x + (r * dy) / length, y - (r * dx) / length],
            ],
            '#041a283e',
            0.9,
          );
        }
      }
      if (kind !== 'bridge') circle(b[0], b[1], max(0.78, r * 0.62), '#c6fbff');
      continue;
    }
    if (length < 0.05) {
      circle(a[0], a[1], r, '#439683');
      continue;
    }
    const nx = -dy / length,
      ny = dx / length;
    const set = p.alive
      ? ['#082931', '#268a78', '#91f7cb', '#52c19c', '#1d6059', '#061f2a']
      : ['#2b302d', '#b88554', '#edc388', '#745a48'];
    const hue = gradient(a[0] - r * nx, a[1] - r * ny, a[0] + r * nx, a[1] + r * ny, set);
    line([a, b], hue, r * 2);
    if (!plan)
      for (let j = 2; j < length; j += max(3, k * 3)) {
        const [x, y] = mix(a, b, j / length);
        line(
          [
            [x - nx * r, y - ny * r],
            [x, y + 1],
            [x + nx * r, y + ny * r],
          ],
          '#03282566',
          0.8,
        );
      }
  }
  g.globalAlpha = 1;
  if (!rootView) {
    const radius = (4.5 * k) / (f.tree.fork ? sqrt(2) : 1);
    for (const t of tips.map(project).sort((a, b) => a[2] - b[2])) {
      shadow(t[0], t[1], radius, si * radius, '#082425', f.dead ? '#b0765c' : '#a7ffde');
      shadow(t[0], t[1], radius * 0.59, si * radius * 0.59, '#f49453');
    }
  }
  g.restore();
  const length = [1, 2, 5, 10, 20, 50, 100, 200].filter((n) => n * k < w * 0.16).pop() || 1;
  const xx = 0.06 * w,
    yy = h * 0.882;
  line(
    [
      [xx, yy - 4],
      [xx, yy],
      [xx + k * length, yy],
      [xx + k * length, yy - 4],
    ],
    '#c9e9e7',
  );
  label(length / 10 + ' cm', xx, yy - 10);
  const note = sliced
    ? 'Roots at ' + tools.slice.toFixed(1) + ' mm'
    : rootView
      ? 'Root intake'
      : f.tree.fork
        ? tips.length + ' outlets'
        : tips.length + ' ducts';
  label(note, w * 0.94, yy, '#bbf8e6', 'right');
  label('Drag to rotate', w * 0.94, h * 0.95, '#90b2b8', 'right', small ? 9 : 12);
  const t0 = w * 0.5,
    yy0 = h * 0.197;
  const dx = c * min(42, w * 0.079),
    dy = d * si * min(42, w * 0.079);
  if (plan) {
    const x = t0 + dx,
      y = yy0 + dy;
    line(
      [
        [t0 - dx, yy0 - dy],
        [x, y],
      ],
      '#85cde9',
      1.5,
    );
    line(
      [
        [x - dx * 0.2 - dy * 0.12, y - dy * 0.2 + dx * 0.12],
        [x, y],
        [x - dx * 0.2 + dy * 0.12, y - dy * 0.2 - dx * 0.12],
      ],
      '#85cde9',
      1.5,
    );
  }
  return (time) => {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    function point(x, y, r, c) {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * PI);
      ctx.fill();
    }
    if (!f.dead)
      for (let i = 0; i < rays.length; i++) {
        const { a, b, type } = rays[i],
          u = (noise(i, 12) + time * (0.52 + 0.54 * noise(i, 7))) % 1;
        if (type && (!f.used || i % Math.max(2, Math.ceil(rays.length / 500)) !== 1)) continue;
        const [x, y] = mix(a, b, u);
        point(x, y, type ? 0.93 : 1.16, type ? '#b7ecff9f' : '#ffad528d');
      }
    if (flecks.length)
      for (let i = 0; i < 130; i++) {
        const u = (noise(i, 3) + time * 0.21) % 1;
        const [x, y, r] = flecks[Math.floor(u * flecks.length)];
        point(x + r * 0.75 * sin(i * 4 + time * 0.92), y, 1.1, '#9ce8ff40');
      }
    ctx.restore();
  };
}
function mix(a, b, u) {
  return a.map((x, i) => x * (1 - u) + b[i] * u);
}
function ceilDiv(x, n) {
  return Math.ceil(x / n);
}
