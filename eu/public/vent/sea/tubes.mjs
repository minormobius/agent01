// Orthographic software rasterizer. The same projection works offline without WebGL.
import { view, label, inks } from './map.mjs';
const { min, max, cos, sin, PI, abs, floor, hypot } = Math;
const add = (a, b) => a.map((u, i) => u + b[i]),
  sub = (a, b) => a.map((u, i) => u - b[i]),
  norm = (v) => v.map((x) => x / (hypot(...v) || 1));
const cross = ([a, b, c], [x, y, z]) => [b * z - c * y, c * x - a * z, a * y - b * x];
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function raster(c, w, h) {
  const im = c.createImageData(w, h),
    buf = im.data,
    Z = new Float32Array(w * h);
  Z.fill(-Infinity);
  function tri(a, b, d) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1],
      ex = d[0] - a[0],
      ey = d[1] - a[1],
      det = dx * ey - ex * dy;
    if (abs(det) < 1e-6) return;
    const lx = max(0, floor(min(a[0], b[0], d[0]))),
      hx = min(w - 1, max(a[0], b[0], d[0]));
    const ly = max(0, floor(min(a[1], b[1], d[1]))),
      hy = min(h - 1, max(a[1], b[1], d[1]));
    for (let y = ly; y <= hy; y++)
      for (let x = lx; x <= hx; x++) {
        const u = ((x - a[0]) * ey - (y - a[1]) * ex) / det,
          v = ((y - a[1]) * dx - (x - a[0]) * dy) / det,
          t = 1 - u - v;
        if (t < -0.00001 || u < -0.00001 || v < -0.00001) continue;
        const k = y * w + x,
          z = t * a[2] + u * b[2] + v * d[2];
        if (z <= Z[k]) continue;
        Z[k] = z;
        const grit = ((Math.imul(k, 0x57f374b9) ^ Math.imul(x, 42739)) >>> 25) * 0.093 - 6;
        buf[4 * k + 3] = 255;
        for (let i = 0; i < 3; i++) buf[k * 4 + i] = t * a[i + 3] + u * b[i + 3] + v * d[i + 3] + grit;
      }
  }
  const ring = (A, B) => {
    for (let i = 0; i < A.length; i++) {
      const j = (i + 1) % A.length;
      tri(A[i], B[i], A[j]);
      tri(B[i], A[j], B[j]);
    }
  };
  return {
    ring,
    finish() {
      c.putImageData(im, 0, 0);
    },
  };
}
export function renderTube(mesh, g, index, angle, bores, s, x, y) {
  const turn = angle + [1.96, -2.23, 3.34][index],
    C = cos(turn),
    S = sin(turn),
    A = 0.3;
  const rotate = ([a, b, d]) => [
    a * C + d * S,
    b * cos(A) - (d * C - a * S) * sin(A),
    b * sin(A) + (d * C - a * S) * cos(A),
  ];
  const bands = g.bands.map((b) => ({ ...b, a: rotate(b.a), b: rotate(b.b) }));
  const links = g.links.map((b) => ({ ...b, a: rotate(b.a), b: rotate(b.b) }));
  const center = (min(...bands.map((b) => b.b[0] - b.R), -4) + max(...bands.map((b) => b.b[0] + b.R), 4)) * 0.5;
  const nodes = bands.map((b) => norm(sub(b.b, b.a)));
  const kids = bands.map(() => []);
  bands.forEach((b, j) => {
    if (b.parent >= 0) kids[b.parent].push(j);
  });
  const directions = nodes.map((v, i) =>
    norm(add(v, norm(kids[i].reduce((n, j) => add(n, nodes[j]), [0, 0, 0])))),
  );
  for (const [j, b] of [...bands, ...links].entries()) {
    const axis = norm(sub(b.b, b.a)),
      parent = bands[b.parent],
      l = b.brace ? axis : b.parent < 0 ? axis : directions[b.parent],
      r = b.brace ? axis : directions[j];
    const X = norm(cross(axis, abs(axis[2]) > 0.94 ? [0, 1, 0] : [0, 0, 1]));
    const start = bores ? b.r : parent && kids[b.parent].length === 1 ? (parent.R + b.R) / 2 : b.R;
    const stop = bores ? b.r : kids[j]?.length === 1 ? (b.R + bands[kids[j][0]].R) / 2 : b.R;
    const isTip = !b.brace && !kids[j].length;
    const tint = rgb(
      bores ? (b.brace ? '#fff1a1' : '#ff9063') : b.brace ? '#ffd899' : b.alive ? inks[index] : '#9db0b8',
    );
    function slice(t, R, brite, wall = 1) {
      const p = add(
          b.a,
          sub(b.b, b.a).map((v) => v * t),
        ),
        n = norm(
          add(
            l.map((v) => v * (1 - t)),
            r.map((v) => v * t),
          ),
        );
      const v = norm(cross(n, X)),
        u = norm(cross(v, n)),
        row = [];
      for (let i = 0; i < 40; i++) {
        const f = (2 * PI * i) / 40,
          N = add(
            u.map((x) => x * cos(f)),
            v.map((x) => x * sin(f)),
          );
        const d = R * (1 + 0.012 * sin(f * 7 + j * 0.4) + 0.008 * sin(f * 13 - j));
        const pt = add(
          p,
          N.map((a) => d * a),
        );
        const a = wall === 0 ? n : N.map((v) => v * wall);
        const diff = max(0, -0.54 * a[0] + 0.65 * a[1] + 0.54 * a[2]),
          shine = powPos(-0.37 * a[0] + 0.34 * a[1] + 0.864 * a[2], 22);
        const rim = (1 - abs(a[2])) ** 3;
        const strength = (0.34 + 0.65 * diff + 0.08 * rim + 0.04 * sin(f * 18 + j * 0.2)) * brite;
        const light = brite * (64 * shine + rim * 21);
        row.push([
          x + (pt[0] - center) * s,
          y - pt[1] * s,
          pt[2],
          ...tint.map((v, k) => v * strength + light + (k === 2 ? 9 : 0)),
        ]);
      }
      return row;
    }
    const outer = [
      slice(0, start, 0.52),
      slice(0.085, start * 1.022, 1.06),
      slice(0.21, start * 0.99, 0.86),
      slice(0.79, stop, 1),
      slice(0.94, stop * 1.019, 1.13),
      slice(1, stop, 0.82),
    ];
    for (let n = 1; n < outer.length; n++) mesh.ring(outer[n - 1], outer[n]);
    if (isTip || bores || b.brace || kids[j]?.length > 1) {
      const bore = bores ? 0.001 : b.r;
      mesh.ring(slice(1, stop, 1.2, 0), slice(1, bore, 1.12, 0));
      mesh.ring(slice(1, bore, 0.56, -1), slice(0.17, bore, 0.1, -1));
      mesh.ring(slice(0.17, bore, 0.1, -1), slice(0.16, 0, 0.1, -1));
    }
  }
}
const powPos = (x, n) => max(0, x) ** n;
export function showTubes(tubes, angle, bores) {
  const { c, w, h, k } = view('tubes', 2);
  const mesh = raster(c, c.canvas.width, c.canvas.height),
    s = min((h - 24) / 45, w / 91),
    base = h - 12;
  tubes.forEach((g, i) => {
    if (g) renderTube(mesh, g, i, angle, bores, s * k, ((i + 0.5) * w * k) / 3, base * k);
  });
  mesh.finish();
  c.globalCompositeOperation = 'destination-over';
  c.strokeStyle = '#40636a65';
  c.lineWidth = 0.6;
  for (let j = 0; j <= 40; j += 10) {
    const y = base - j * s;
    c.beginPath();
    c.moveTo(0, y);
    c.lineTo(w, y);
    c.stroke();
  }
  for (const i of [1, 2]) {
    c.beginPath();
    c.moveTo((i * w) / 3, 10);
    c.lineTo((i * w) / 3, base);
    c.stroke();
  }
  for (let j = 0; j < 3; j++) {
    const x = (w / 3) * (j + 0.5),
      g = c.createRadialGradient(x, base - s * 15, 1, x, base - s * 15, w * 0.23);
    g.addColorStop(0, '#224650');
    g.addColorStop(1, '#0b212900');
    c.fillStyle = g;
    c.fillRect((j * w) / 3, 0, w / 3, h);
  }
  c.globalCompositeOperation = 'source-over';
  label(c, 0, base - 40 * s - 6, '10 mm grid', '#abc6cb', 'left', 10);
}
// Print plate. Every position in one cluster occupies the same 4 px/mm scale.
export function renderPlate(seed, year, rows) {
  const canvas = document.getElementById('census'),
    w = (canvas.width = 2672),
    h = (canvas.height = 1800),
    c = canvas.getContext('2d');
  const mesh = raster(c, w, h),
    off = 112,
    pitch = 156,
    top = 276,
    stride = 228;
  const live = rows.filter((r) => r.g),
    forked = live.filter((r) => r.g.forks).length,
    joined = live.filter((r) => r.g.joins).length;
  rows.forEach(({ g, line }, i) => {
    if (g)
      renderTube(
        mesh,
        g,
        line,
        0,
        false,
        4,
        off + pitch * ((i % 16) + 0.5),
        top + stride * Math.floor(i / 16) + 169,
      );
  });
  mesh.finish();
  c.globalCompositeOperation = 'destination-over';
  for (let j = 0; j < 6; j++) {
    const y = top + j * stride;
    for (let m = 0; m <= 4; m++) {
      c.fillStyle = m === 0 ? '#39515a' : '#1c3741';
      c.fillRect(off, y + 169 - m * 40, 16 * pitch, 1);
    }
    c.fillStyle = j % 2 ? '#091e26' : '#0d252e';
    c.fillRect(off, y, 16 * pitch, stride);
  }
  c.fillStyle = '#06171d';
  c.fillRect(0, 0, w, h);
  c.globalCompositeOperation = 'source-over';
  label(
    c,
    69,
    67,
    'EUROPA 976     /     THE 1,480-TONNE SEA     /     TERRACE ' + seed + '     /     YEAR ' + year,
    inks[0],
    'left',
    25,
  );
  c.fillStyle = '#f3efe7';
  c.textAlign = 'left';
  c.font = '69px Georgia';
  c.fillText('One channel from each occupied outlet', 66, 155);
  label(
    c,
    w - 68,
    69,
    live.length + ' OCCUPIED     ' + forked + ' FORKED     ' + joined + ' FUSED',
    '#ff9975',
    'right',
    25,
  );
  ['CROWN', 'VEIL', 'SPIRE', 'BARE'].forEach((k, j) => {
    const n = rows.filter((a) => a.line === (j === 3 ? -1 : j)).length;
    label(c, w - 68 - (3 - j) * 208, 141, k + ' ' + n, [...inks, '#98aeb4'][j], 'right', 25);
  });
  for (let i = 0; i < 16; i++)
    label(c, off + pitch * (i + 0.5), 246, String(i + 1).padStart(2, '0'), '#b0c3c8', 'center', 25);
  for (let i = 0; i < rows.length; i++) {
    const { g, line } = rows[i],
      x = off + pitch * ((i % 16) + 0.5),
      y = top + stride * Math.floor(i / 16);
    if (i % 16 === 0) label(c, 64, y + 115, 'ABCDEF'[i / 16], '#fff4e5', 'center', 36);
    if (g) label(c, x, y + 205, g.mm.toFixed(1), inks[line], 'center', 22);
    else label(c, x, y + 205, '—', '#69838d', 'center', 22);
  }
  label(
    c,
    69,
    h - 89,
    'HEIGHT IN MILLIMETRES     /     10 mm GRID     /     COLOR MARKS LIVING TISSUE     /     GREY MARKS EXPOSED MINERAL',
    '#bed2d3',
    'left',
    22,
  );
  c.font = '27px Inter';
  c.fillStyle = '#a9c2c5';
  c.textAlign = 'left';
  c.fillText(
    'Each channel begins with a 9 mm collar and grows for up to three years at the selected year’s flow and temperature. Outlets are shown in index order.',
    69,
    h - 36,
  );
}
