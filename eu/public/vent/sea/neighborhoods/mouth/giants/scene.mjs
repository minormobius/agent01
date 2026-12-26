// An illustrated, vertically scaled section. Width and crown are enlarged.
// The load model is a uniform cylinder. Ledges and distant spires are scenery.
export function paint(canvas, t, p, card = false) {
  const c = canvas.getContext('2d'),
    w = 460,
    h = 520,
    B = 474,
    X = 220;
  const y = (z) => B - 5.25 * z,
    top = y(p.h);
  let rng = 9173;
  const rand = () => (rng = (Math.imul(1664525, rng) + 1013904223) >>> 0) / 4294967296;
  c.setTransform(canvas.width / w, 0, 0, canvas.height / h, 0, 0);
  const path = (pts, color, stroke = 0) => {
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    if (stroke) {
      c.lineWidth = stroke;
      c.strokeStyle = color;
      c.stroke();
    } else {
      c.closePath();
      c.fillStyle = color;
      c.fill();
    }
  };
  const dot = (x, y, r, color) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fill();
  };
  const glow = (x, y, r, col) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'transparent');
    dot(x, y, r, g);
  };
  const label = (text, x, y, color, size = 13, align = 'left') => {
    c.fillStyle = color;
    c.font = '500 ' + size + 'px monospace';
    c.textAlign = align;
    c.fillText(text, x, y);
  };
  const ocean = c.createLinearGradient(0, 0, 0, h);
  ocean.addColorStop(0, '#0b3948');
  ocean.addColorStop(0.62, '#082635');
  ocean.addColorStop(1, '#05131e');
  c.fillStyle = ocean;
  c.fillRect(0, 0, w, h);
  glow(220, 130, 230, '#21627190');
  for (let i = 0; i < 30; i++) {
    let x = rand() * 700;
    path(
      [
        [x, 0],
        [x + rand() * 50, 0],
        [x - 170, 430],
        [x - 240, 430],
      ],
      'rgba(98,205,224,' + rand() * 0.019 + ')',
    );
  }
  for (let j = 0; j < 3; j++) {
    const points = [[0, h]];
    for (let x = 0; x <= w; x += 4) {
      const val = 378 + j * 37 - (42 + rand() * 8) * Math.cos(x * 0.024 + j * 0.7) - rand() * 11;
      points.push([x, val]);
    }
    path([...points, [w, h]], ['#0a2736', '#09222f', '#071a27'][j]);
  }
  for (let j = 0; j < 22; j++) {
    const x = rand() * w,
      base = B - rand() * 25,
      width = 5 + rand() * 24;
    const cap = base - (rand() * rand() * 215 + 10);
    path(
      [
        [x - width, base],
        [x - width * 0.42, cap + 22],
        [x - 3, cap],
        [x + width * 0.2, cap - 6],
        [x + width * 0.52, cap + 45],
        [x + width, base],
      ],
      '#0a2230',
    );
    path(
      [
        [x - width, base],
        [x - width * 0.42, cap + 22],
        [x - 3, cap],
        [x + 1, cap + 20],
      ],
      '#11313c',
    );
  }
  for (let i = 0; i < 500; i++)
    dot(rand() * w, rand() * h, rand() * 1.1, 'rgba(185,234,231,' + rand() * 0.42 + ')');
  const radius = 12 + 16 * t.o.radius;
  const tier = (x, base, r, len) => {
    const crest = base - len;
    const edge = (sign, v) => x + sign * r * (1 + Math.pow(v, 7) * 1.25 + Math.sin(v * 30) * 0.042);
    c.save();
    c.beginPath();
    for (const sign of [-1, 1])
      for (let k = 0; k <= 80; k++) {
        const v = sign === 1 ? 1 - k / 80 : k / 80;
        c.lineTo(edge(sign, v) + rand() * 3, crest + v * len);
      }
    c.closePath();
    c.clip();
    const stone = c.createLinearGradient(x - 1.4 * r, 0, x + r * 1.3, 0);
    for (const [f, col] of [
      [0, '#547682'],
      [0.2, '#aac2b8'],
      [0.36, '#efebcc'],
      [0.6, '#9bb9ab'],
      [0.76, '#436b72'],
      [1, '#183241'],
    ])
      stone.addColorStop(f, col);
    c.fillStyle = stone;
    c.fillRect(x - 3 * r, crest, 6 * r, len + 1);
    for (let i = 0; i < 290; i++) {
      const xx = x + (rand() - 0.5) * 3 * r,
        yy = base - len * rand();
      path(
        [
          [xx, yy],
          [xx + 2 + rand() * 6, yy - 23 * rand()],
          [xx + 2, yy + 50 * rand()],
        ],
        rand() > 0.37 ? '#173c4a37' : '#fffbdb55',
      );
    }
    for (let i = 0; i < 570; i++) {
      const xx = x + (rand() - 0.5) * 3 * r,
        yy = base - len * rand();
      dot(xx, yy, 0.4 + rand() * 1.15, rand() > 0.4 ? '#1034423e' : '#e0fff648');
    }
    c.restore();
    for (let i = 0; i < Math.floor(len / 7); i++) {
      const v = rand() * 0.92,
        sign = rand() < 0.5 ? -1 : 1,
        xx = edge(sign, v),
        yy = crest + v * len,
        l = sign * r * (rand() * 0.84 + 0.12);
      path(
        [
          [xx - sign * 4, yy],
          [xx + l, yy - 3],
          [xx + l * 0.3, yy + 6],
          [xx - sign * 4, yy + 11],
        ],
        sign < 0 ? '#76978d' : '#143a46',
      );
      path(
        [
          [xx - sign * 6, yy + 2],
          [xx + l * 0.76, yy - 5],
          [xx + l, yy - 3],
          [xx, yy + 4],
        ],
        sign < 0 ? '#d0d8b7' : '#7a9b98',
      );
    }
  };
  tier(X, B + 6, radius, Math.max(7, B + 6 - top));
  const separate = t.o.design === 'split';
  for (let i = 0; i < (separate ? 5 : 1); i++) {
    const x = X + (separate ? (i - 2) * radius * 0.28 : 0);
    const core = c.createLinearGradient(0, B, 0, top);
    for (let f = 0; f <= 10; f++) {
      const leak = -Math.log1p(-t.o.leak / 100);
      const a = leak && p.h ? Math.expm1((leak * p.h * f) / 10) / Math.expm1(leak * p.h) : f / 10;
      const value = 4 + (t.s.t - 4) * ((p.topT - 4) / (t.s.t - 4)) ** a;
      const k = Math.max(0, Math.min(1, (value - 4) / 100));
      core.addColorStop(
        f / 10,
        'rgb(' +
          Math.round(75 + 180 * k) +
          ',' +
          Math.round(155 - 27 * k) +
          ',' +
          Math.round(179 - 125 * k) +
          ')',
      );
    }
    path(
      [
        [x, B],
        [x, top],
      ],
      '#112b35',
      separate ? 3 : 11,
    );
    path(
      [
        [x, B],
        [x, top],
      ],
      core,
      separate ? 1.5 : 7,
    );
  }
  if (p.live) {
    glow(X, top, 73, '#faaa5799');
    for (let j = 0; j < 48; j++) {
      const xx = X + (rand() - 0.5) * radius * 1.92,
        yy = top - 3 - rand() * 14;
      path(
        [
          [xx, top + 2],
          [xx, yy],
          [xx + (rand() - 0.5) * 10, yy - 7],
        ],
        j % 2 ? '#ffbc73' : '#90faf0',
        1.6,
      );
      dot(xx, yy, 1 + rand() * 1.8, '#fff3ba');
    }
  }
  if (p.topT > 8) {
    for (let i = 0; i < 105; i++) {
      const a = rand() * 110;
      const xx = X + (rand() - 0.5) * (radius + a * 0.43) + a * 0.49 + Math.sin(a * 0.11) * 5;
      dot(xx, top - 8 - a, rand() * 3 + 0.8, 'rgba(190,240,229,' + 0.26 * (1 - a / 110) + ')');
    }
  }
  for (let i = 0; i < 90; i++) {
    const x = rand() * w,
      b = B + rand() * 48,
      r = rand() * 18;
    path(
      [
        [x - r, b + r],
        [x - r * 0.5, b],
        [x + r * 0.36, b - 4],
        [x + r, b + r],
      ],
      '#04151f',
    );
    path(
      [
        [x - r * 0.5, b],
        [x + r * 0.36, b - 4],
        [x - 5, b + 4],
      ],
      '#295057',
    );
  }
  if (!card) {
    for (let j = 0; j <= 80; j += 5) {
      const a = y(j),
        ref = j === 60;
      path(
        [
          [48, a],
          [j % 20 ? 54 : 69, a],
        ],
        ref ? '#ffbf83' : '#95b9c2',
        1,
      );
      if (j % 20 === 0) label(j + ' m', 42, a + 5, ref ? '#ffbf83' : '#d4e4e3', 13, 'right');
      if (ref) {
        c.setLineDash([3, 5]);
        path(
          [
            [73, a],
            [X - radius - 15, a],
          ],
          '#ffbf83',
          1,
        );
        c.setLineDash([]);
      }
    }
    const yy = minY(top);
    path(
      [
        [X + radius + 3, top],
        [295, yy],
        [311, yy],
      ],
      p.live ? '#87e9c8' : '#83b0be',
      1,
    );
    label(p.h + ' m', 317, yy - 5, '#fff3de', 18);
    label(p.live ? 'Living crown' : 'Mineral tip', 317, yy + 14, p.live ? '#9bf5d6' : '#ccdfec', 13);
    label('60 m target', 77, y(60) - 7, '#ffc488', 12);
    label('Width enlarged', 442, 503, '#9bb7c3', 12, 'right');
  }
}
const minY = (v) => Math.max(49, Math.min(435, v));
