// Oblique illustration of a simulated stand. Fish, crown and shoals are enlarged.
export function paint(canvas, frame, park = 0, card = false) {
  const ctx = canvas.getContext('2d'),
    { PI, cos, sin, min, max } = Math;
  const w = 1200,
    H = 660;
  ctx.setTransform(canvas.width / w, 0, 0, canvas.height / H, 0, 0);
  let seed = 740 + park;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  function gradient(a, b, c, d, ...colors) {
    const g = ctx.createLinearGradient(a, b, c, d);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function fill(c, path) {
    ctx.fillStyle = c;
    ctx.fill(new Path2D(path));
  }
  function line(c, d, x, y, u, v) {
    ctx.strokeStyle = c;
    ctx.lineWidth = d;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(u, v);
    ctx.stroke();
  }
  function oval(x, y, a, b, c) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(x, y, a, b, 0, 0, 2 * PI);
    ctx.fill();
  }
  function glow(x, y, r, c) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c);
    g.addColorStop(1, c.slice(0, 7) + '00');
    oval(x, y, r, r, g);
  }
  ctx.fillStyle = gradient(0, 0, 0, H, '#104462', '#146780', '#0b435a', '#092635', '#03161e');
  ctx.fillRect(0, 0, w, H);
  glow(794, -135, 675, '#80f5d486');
  for (let i = 0; i < 36; i++) {
    const x = rand() * 1580;
    fill(
      gradient(x, 0, x, 485, '#a4fbea0c', '#b8fff500'),
      'M' + x + ' -10 l-295 550 h' + (16 + rand() * 122) + ' l370 -550 Z',
    );
  }
  for (let i = 0; i < 800; i++)
    oval(rand() * w, rand() * H, rand() * 1.6, rand() * 1.6, i % 4 ? '#b2f4fa39' : '#ffffff6a');
  function bed(x, y, width, height, light) {
    let d = 'M' + (x - width) + ' ' + y;
    for (let j = -9; j <= 10; j++)
      d += ' L' + (x + j * width * 0.1) + ' ' + (y - height * (1 - j * j * 0.009) * (0.74 + 0.33 * rand()));
    fill(gradient(x, y - height, x, y, light, '#03161e'), d + 'Z');
  }
  for (let j = 0; j < 3; j++) {
    ctx.globalAlpha = 0.28 + j * 0.19;
    for (let x = 0; x < 1300; x += 90)
      bed(x, 555 + j * 55, 120 + rand() * 255, 75 + rand() * 125, '#267088');
  }
  ctx.globalAlpha = 1;
  const rows = frame.trees.filter((s) => Math.floor(s.j / 3) === park);
  const project = (s) => {
    const u = s.x + (park ? -86 : 93),
      v = s.z + (park ? 19 : 12);
    const a = park ? 0.68 : 0.24;
    return { ...s, u: u * cos(a) + v * sin(a), d: v * cos(a) - u * sin(a) };
  };
  const field = rows.map(project).sort((a, b) => a.d - b.d);
  const span = (k) => [min(...field.map((s) => s[k])), max(...field.map((s) => s[k]))];
  const [x0, x1] = span('u'),
    [z0, z1] = span('d');
  const scale = min(21, 305 / max(11, ...field.map((s) => s.h)));
  let plankton = [];
  for (const s of field) {
    seed = 1823 * (1 + s.i);
    const depth = (s.d - z0) / (z1 - z0);
    const x = 65 + (1070 * (s.u - x0)) / (x1 - x0);
    const y = 485 + depth * 124 - (s.y + 20) * 2.7;
    const R = s.radius * 22 * (0.76 + 0.38 * depth);
    const h = s.h * scale * (0.84 + 0.16 * depth),
      top = y - h;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.56 + 0.44 * depth;
    bed(0, 84, R * 5, 89, '#245565');
    for (let j = 0; j < 7; j++)
      bed((rand() - 0.5) * R * 5, 27, R * (1 + rand()), 25 + R * rand(), '#2e5c68');
    if (h > 0) {
      const color = gradient(-R, 0, R, 0, '#15313c', '#337385', '#7db6b2', '#acd3bb', '#457887', '#163645');
      for (let j = 0; j < 26; j++) {
        const u = (j / 25 - 0.5) * 2 * R,
          r = (0.2 + rand() * 0.22) * R,
          yy = -h * (1 - 0.18 * rand());
        fill(
          color,
          'M' +
            u +
            ' 6 l' +
            (-r - u * 0.6) +
            ' 0 L' +
            (u * 0.77 - r * 0.6) +
            ' ' +
            yy * 0.73 +
            ' L' +
            u * 0.7 +
            ' ' +
            yy +
            ' L' +
            (u * 0.8 + r * 0.6) +
            ' ' +
            yy * 0.89 +
            ' L' +
            (u * 1.6 + r) +
            ' 6 Z',
        );
      }
      for (let j = 0; j < 110; j++) {
        const dy = rand(),
          a = (rand() - 0.5) * R * (1.68 + 0.7 * dy ** 4),
          b = -h * dy;
        line(j % 3 ? '#d9f6d135' : '#02223155', 0.4 + rand() * 2, a, b, a * 1.1, b + rand() * h * 0.21);
      }
      for (let j = 0; j < h * 0.15; j++) {
        const f = rand(),
          a = (rand() - 0.5) * R * 1.8;
        oval(a, -h * f, rand() * R * 0.63, rand() * 3, '#bfd6ad55');
      }
    }
    ctx.translate(0, -h);
    oval(0, 0, R, 0.3 * R, '#153844');
    if (s.live) {
      const power = min(1, s.work / 18);
      glow(0, -13, R * 4 + 8, '#49edcf46');
      for (let j = 0; j < 14; j++) {
        const a = (rand() - 0.5) * R,
          b = -52 - rand() * 120;
        ctx.beginPath();
        ctx.moveTo(a, 0);
        ctx.bezierCurveTo(a - 24, -65, a + 55, b * 0.7, a + rand() * 90, b);
        ctx.strokeStyle = gradient(0, 0, 0, b, '#d1fff710', '#91edff00');
        ctx.lineWidth = 3 + rand() * 13;
        ctx.stroke();
      }
      const count = 34 + Math.floor(R);
      for (let j = 0; j < count; j++) {
        const a = rand() * PI,
          b = R * (0.42 + rand() * 0.75),
          u = cos(a) * b,
          v = -sin(a) * b;
        const p = u * (1.17 + rand() * 0.8),
          q = v * (0.8 + rand()) - 4;
        const ink = j % 3 ? '#53d3b5' : '#1b837d';
        line(ink, 2, u * 0.5, 1, p, q);
        if (j % 2)
          for (let k = 0.3; k < 1; k += 0.15)
            line(
              '#78eabe',
              1.2,
              u * 0.5 + (p - u * 0.5) * k,
              q * k,
              u * 0.5 + (p - u * 0.5) * k + 4 * Math.sign(p),
              q * k - 4,
            );
        oval(p, q, 1.6, 1.8, rand() < 0.65 ? '#9df5c1' : '#fff5b2');
      }
      if (power > 0.01) glow(0, -R * 0.7, 1.4 * R, '#9cf8a55c');
      const share = s.C / frame.nodes[s.j].C;
      const n = (frame.shoal[s.j] * share) / 94;
      for (let k = 0; k < n; k++) {
        const r = rand(),
          d = rand() - 0.5;
        plankton.push([
          x + (r - 0.24) * 157,
          top - R * 2 - 14 - r * 48 + sin(6 * r + s.i) * 18 + d * (9 + rand() * 57),
          0.6 + rand() * 1.7,
        ]);
      }
    }
    ctx.restore();
  }
  for (const [x, y, r] of plankton) {
    line('#ff9468ad', r * 0.75, x + 3 * r, y - r, x, y);
    oval(x, y, r, r * 0.75, r > 1.9 ? '#ffe9a7' : '#ffc16a');
  }
  for (let j = 0; j < 70; j++) bed(rand() * w, 700, 40 + rand() * 126, 47 + rand() * 62, '#1d4a50');
  ctx.fillStyle = gradient(0, 565, 0, H, '#03161e00', '#03161eeb');
  ctx.fillRect(0, 565, w, 95);
  // A hypothetical filter feeder appears only after a full century on ration.
  if (frame.full === 100) {
    ctx.save();
    ctx.translate(card ? 820 : 626, card ? 168 : 132);
    ctx.rotate(-0.07);
    if (card) ctx.scale(1.19, 1.19);
    fill(
      '#0c3246',
      'M-39 -38 Q14 -114 82 -104 Q16 -61 81 -21 L163 -8 Q229 -94 270 -78 Q231 -25 198 -2 Q259 34 269 71 Q216 49 169 7 L-111 5 L-8 79 L-35 12Z',
    );
    const body =
      'M-235 -7 C-228 -43 -140 -65 -52 -55 C27 -46 117 -13 202 -9 L202 3 C75 4 63 29 -66 39 C-170 48 -220 28 -233 13 Q-207 1 -235 -7 Z';
    fill(gradient(0, -57, 0, 43, '#3a888b', '#153f55', '#0a2c42', '#294b5a', '#90b6af'), body);
    ctx.save();
    ctx.clip(new Path2D(body));
    for (let j = 0; j < 23; j++) {
      const x = -230 + j * 17;
      for (let k = 0; k < 5; k++) {
        const y = k * 11 - 53 + ((x + 72) / 37) ** 2;
        oval(x + rand() * 5, y, 1.1 + rand() * 2, 1 + rand(), '#84d0c5a1');
      }
    }
    ctx.restore();
    for (let j = 0; j < 6; j++) {
      const x = -159 + j * 8;
      ctx.beginPath();
      ctx.moveTo(x, -15);
      ctx.quadraticCurveTo(x + 15, 1, x + 3, 23);
      ctx.strokeStyle = '#72adac';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    fill('#10334a', 'M-109 6 Q-42 4 15 22 Q45 70 104 87 Q-7 84 -109 6Z');
    fill('#376371', 'M-105 6 Q-16 3 21 29 Q11 24 -105 6Z');
    oval(-201, -16, 6, 5, '#082b3a');
    oval(-202, -17, 2.6, 2.4, '#fbd594');
    for (let j = 0; j < 12; j++) line('#d9cfa68c', 1, -231 + j, -7, -229 + j, 12);
    ctx.restore();
  }
}
