import { specimen } from './specimen.mjs';
// Section through two representative ducts folded into the cutting plane.
// The plan view keeps the actual azimuths. Every geometric length is in mm.
import { bore, outer } from './engine.mjs';
import { center } from './jets.mjs';
const { min, max, sin, cos, PI, abs, round, exp, sqrt } = Math,
  tau = 2 * PI;
const amber = '#ffb670',
  mint = '#8cf9cd',
  blue = '#86d9ff',
  white = '#effaf4';
export function illustration(canvas) {
  const layer = document.createElement('canvas'),
    ctx = canvas.getContext('2d'),
    g = layer.getContext('2d');
  let w,
    h,
    r,
    drawMotion,
    start = 0,
    dirty = true;
  function circle(x, y, rad, color, edge) {
    g.beginPath();
    g.arc(x, y, max(0.01, rad), 0, tau);
    g.fillStyle = color;
    g.fill();
    if (edge) {
      g.strokeStyle = edge;
      g.stroke();
    }
  }
  function line(points, color, size = 1) {
    g.beginPath();
    for (const [x, y] of points) g.lineTo(x, y);
    g.strokeStyle = color;
    g.lineWidth = size;
    g.stroke();
  }
  function glow(x, y, d, c) {
    const grad = g.createRadialGradient(x, y, 0, x, y, d);
    grad.addColorStop(0, c);
    grad.addColorStop(1, '#00293700');
    circle(x, y, d, grad);
  }
  function label(text, x, y, col = white, align = 'left', size = w < 540 ? 10 : 12) {
    g.textAlign = align;
    g.font = size + 'px Plex,monospace';
    g.fillStyle = col;
    g.fillText(text, x, y);
  }
  function gradient(x, y, X, Y, colors) {
    const z = g.createLinearGradient(x, y, X, Y);
    colors.forEach((v, i) => z.addColorStop(i / (colors.length - 1), v));
    return z;
  }
  function noise(i, k = 0) {
    const t = sin(92.48 * i + 51 * k + 3.25) * 13242.32;
    return t - Math.floor(t);
  }
  function plan(s, f, x, y, k, small) {
    const R = s.radius * k,
      ring = (s.radius + 2 * outer) * k;
    g.lineWidth = 1;
    glow(x, y, ring * 1.7, '#2b8b9270');
    circle(x, y, ring + 3, '#153232', '#67949760');
    circle(x, y, R, gradient(x - R, y - R, x + R, y + R, ['#c5925d', '#504333', '#a27657']), '#ecb173');
    for (let j = 0; j < 26; j++) circle(x, y, (R * (j + 1)) / 26, 'transparent', '#ffbb7630');
    if (f.aperture > 0) {
      const a = f.aperture * k;
      circle(x, y, a, gradient(x - a, y - a, x + a, y + a, ['#713d27', '#ff9844', '#92391c']), '#ffdb9a');
      glow(x, y, a * 1.3, '#ffbb6199');
    }
    for (let j = 0; j < s.count; j++) {
      const [u, v] = center(s, j),
        X = x + u * k,
        Y = y + v * k;
      if (j >= f.n) {
        circle(X, Y, outer * k, '#021b23', '#59868a');
        continue;
      }
      const a = outer * k,
        c = f.dead ? '#b9936a' : mint;
      circle(X, Y, a, gradient(X - a, Y - a, X + a, Y + a, [c, '#3c8275', '#0c4343', c]), c);
      circle(X, Y, bore * k, '#522918', amber);
      circle(X, Y, bore * k * 0.8, '#e88143');
      if (!small)
        for (let i = 0; i < 16; i++) {
          const q = (tau * i) / 16;
          line(
            [
              [X + cos(q) * a * 0.6, Y + sin(q) * a * 0.6],
              [X + cos(q) * a * 0.97, Y + sin(q) * a * 0.97],
            ],
            '#c4fff154',
          );
        }
    }
    if (small) {
      label(f.n + ' / ' + s.count + ' ducts', x, y + ring + 20, mint, 'center');
      return;
    }
    for (let i = 0; i < 96; i++) {
      const a = (tau * i) / 96,
        R = ring + 11;
      line(
        [
          [x + cos(a) * R, y + sin(a) * R],
          [x + cos(a) * (R + (i % 8 ? 3 : 9)), y + sin(a) * (R + (i % 8 ? 3 : 9))],
        ],
        '#acd9d996',
      );
    }
    label(
      round(f.closure * 100) + '% closed   ·   ' + f.n + ' of ' + s.count + ' ducts',
      x,
      y + ring + 47,
      mint,
      'center',
    );
    label('Central opening   ' + (2 * f.aperture).toFixed(1) + ' mm', x, y + ring + 61, amber, 'center');
  }
  let angle = -0.34,
    grab,
    last;
  canvas.onpointerdown = (e) => {
    if (!last?.[1].tree) return;
    canvas.setPointerCapture(e.pointerId);
    grab = { x: e.clientX, angle };
  };
  canvas.onlostpointercapture = () => (grab = null);
  canvas.onpointermove = (e) => {
    if (!grab) return;
    angle = grab.angle + ((e.clientX - grab.x) * 5) / w;
    paint(...last);
    dirty = true;
  };
  function paint(s, f, jets, top, slice) {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    r = min(2, devicePixelRatio);
    if (!w || !h) return;
    canvas.width = layer.width = w * r;
    canvas.height = layer.height = h * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    g.setTransform(r, 0, 0, r, 0, 0);
    g.fillStyle = gradient(0, 0, 0, h, ['#061823', '#0c3441', '#092a36', '#061720']);
    g.fillRect(0, 0, w, h);
    const x = round(w * 0.5),
      y = h * 0.787,
      isPhone = w < 540;
    glow(x, h * 0.47, h * 0.6, '#227e8990');
    for (let i = 0; i < 1500; i++)
      circle(noise(i) * w, noise(i, 2) * h, 0.1 + noise(i, 5) * 1.1, '#bbffff1a');
    for (let i = 0; i < w; i += 36) for (let j = 18; j < h; j += 36) circle(i, j, 0.65, '#c9ffff48');
    if (f.tree) {
      drawMotion = specimen(s, f, jets, top, angle, {
        slice,
        g,
        ctx,
        w,
        h,
        circle,
        glow,
        gradient,
        label,
        line,
        noise,
      });
      return;
    }
    const t = s.radius + outer;
    if (top) {
      const k = min(w * 0.355, h * 0.265) / (t + outer),
        X = w * 0.5,
        Y = h * 0.473;
      plan(s, f, X, Y, k, false);
      drawMotion = (time) => {
        for (let j = 0; j < f.n; j++) {
          const [a, b] = center(s, j);
          const phase = (time * (0.2 + f.each) + j * 0.13) % 1;
          ctx.strokeStyle = 'rgba(251,240,188,' + (1 - phase) + ')';
          ctx.beginPath();
          ctx.arc(X + a * k, Y + b * k, k * bore * phase, 0, tau);
          ctx.stroke();
        }
        if (f.aperture)
          for (let i = 0; i < 4; i++) {
            const p = (time * 0.6 + i * 0.25) % 1;
            ctx.strokeStyle = 'rgba(255,233,185,' + (1 - p) + ')';
            ctx.beginPath();
            ctx.arc(X, Y, k * f.aperture * p, 0, tau);
            ctx.stroke();
          }
      };
      return;
    }
    const k = min(
      (w * 0.217) / (t + outer),
      max(50, min(h * 0.53, h * 0.787 - 99)) / max(f.h, 4 * t),
      (h * 0.125) / t,
    );
    const base = y + 9 * k,
      cap = y - f.h * k,
      lip = s.radius * k,
      channel = t * k;
    // Plume cross-sections, integrated centre lines and entrainment envelopes.
    const nodes = [];
    for (const a of jets.paths) {
      const px = x + a[3] * 1000 * k,
        py = y - a[4] * 1000 * k;
      if (py < -h * 0.3) continue;
      const size = max(1.5, a[6] * 1000 * k);
      const heat = min(1, (a[10] - 4) / 120);
      const intensity = min(1, (h * 0.53) / max(size, 1)) * (1 - exp((-1.1 * k) / size));
      g.fillStyle =
        'rgba(' +
        (75 + heat * 164) +
        ',' +
        (188 - heat * 49) +
        ',' +
        (235 - heat * 150) +
        ',' +
        min(0.6, intensity * 0.34) +
        ')';
      g.beginPath();
      g.ellipse(px, py, size, size * 0.75, 0, 0, tau);
      g.fill();
      nodes.push([px, py, size, heat, a[11]]);
    }
    g.fillStyle = gradient(0, 0, 0, h * 0.21, ['#061823', '#061823b0', '#06182300']);
    g.fillRect(0, 0, w, h * 0.21);
    // Fracture and mineral terrace in section, deterministic stratification.
    for (const sign of [-1, 1]) {
      g.save();
      g.translate(x, y);
      g.scale(sign, 1);
      const edge = t + outer + 2;
      g.beginPath();
      g.moveTo(edge * k, 0);
      g.lineTo((edge + 3) * k, 0);
      for (let j = 1; j <= 50; j++) {
        const u = j / 50;
        g.lineTo(
          (edge + 3) * k + u * w * 0.6,
          h * (0.13 * sqrt(u) + 0.026 * noise(j, sign) + 0.012 * sin(u * 19)),
        );
      }
      g.lineTo(w, h);
      g.lineTo(s.radius * k * 0.65, h);
      g.lineTo(s.radius * k * 0.65, 12 * k);
      g.lineTo(edge * k, 9 * k);
      g.closePath();
      g.fillStyle = gradient(0, 0, 0, h * 0.23, ['#795a3d', '#334b49', '#142a31', '#041923']);
      g.fill();
      g.strokeStyle = '#cea274';
      g.stroke();
      g.clip();
      for (let i = 0; i < 620; i++) {
        const a = noise(i, 5) * w * 0.65,
          b = noise(i, 6) * h * 0.23;
        line(
          [
            [a, b],
            [a + 6, b + 1],
            [a + 34, b + noise(i, 3) * 8],
          ],
          i % 4 ? '#020b1544' : '#efba852f',
          0.5 + noise(i, 2) * 2,
        );
      }
      g.restore();
    }
    glow(x, base, channel * 2, '#ff732d47');
    const gold = gradient(x - lip, y, x + lip, y, ['#873c1f', '#ee873c', '#ffcc74', '#e68232', '#84351f']);
    const half = (t + outer + 2) * k;
    g.fillStyle = gold;
    g.beginPath();
    g.moveTo(x - half, y);
    g.lineTo(x + half, y);
    g.lineTo(x + half, base);
    g.lineTo(x + 0.65 * lip, y + 12 * k);
    g.lineTo(x + 0.65 * lip, h);
    g.lineTo(x - 0.65 * lip, h);
    g.lineTo(x - 0.65 * lip, y + 12 * k);
    g.lineTo(x - half, base);
    g.closePath();
    g.fill();
    // The far side of the shared shell is visible behind the cut.
    if (f.n) {
      const cols = Math.max(3, Math.ceil(s.count / 2));
      for (let j = 0; j < Math.round((cols * f.n) / s.count); j++) {
        const a = x + channel * cos((PI * (j + 1)) / cols),
          b = x + channel * cos((PI * j) / cols),
          u = min(a, b),
          v = max(a, b);
        const color = f.dead ? '#99805e' : '#37b39a';
        const grad = gradient(u, cap, v, cap, ['#092527', '#257569', color, '#1d5b59', '#061f25']);
        g.fillStyle = grad;
        g.fillRect(u, cap, v - u + 1, y - cap);
        g.fillStyle = gradient(x, cap, x, y, ['#001c2444', '#001b2488', '#021c20a0', '#e0602426']);
        g.fillRect(u, cap, v - u + 1, y - cap);
        for (let i = 0; i < f.bands.length; i++) {
          const yy = y - 3 * k * i,
            live = f.bands[i].profit > 0;
          line(
            [
              [u, yy - 1],
              [(u + v) / 2, yy],
              [v, yy - 1],
            ],
            live ? '#89edc447' : '#f09f5944',
            max(0.55, k * 0.22),
          );
        }
        line(
          [
            [u, cap - 1],
            [v, cap - 1],
          ],
          f.dead ? '#897660' : mint,
          1.8,
        );
      }
      for (let i = 0; i < f.h; i += 12) {
        const yy = y - i * k;
        line(
          [
            [x - channel, yy],
            [x, yy + 1.5 * k],
            [x + channel, yy],
          ],
          '#0420268c',
          max(1, k * 1.5),
        );
      }
      glow(x, y, channel * 1.45, '#f6793d66');
      glow(x, cap, channel * 1.8, '#91ffec5c');
    }
    for (const sign of [-1, 1]) {
      const X = x + sign * channel;
      // Mineral ceiling and central iris.
      g.fillStyle = gradient(0, y - 2 * k, 0, y, ['#f8c588', '#765542', '#ffb065']);
      g.fillRect(x + sign * k * f.aperture, y - 1.5 * k, sign * (half - k * f.aperture), 1.5 * k);
      if (!f.n) continue;
      for (let j = 0; j < f.bands.length; j++) {
        const b = f.bands[j],
          yy = y - (j + 1) * 3 * k,
          c = b.profit > 0 ? mint : '#a98f7c';
        const thermal = min(1, (b.inlet - 4) / 160);
        g.fillStyle =
          'rgb(' + (75 + 179 * thermal) + ',' + (191 - 34 * thermal) + ',' + (244 - 175 * thermal) + ')';
        g.fillRect(X - k * bore, yy, k * 2 * bore, 3 * k + 1);
        for (const side of [-1, 1]) {
          const a = X + side * bore * k,
            z = X + side * (outer + noise(j, side) * 0.32) * k;
          g.fillStyle = gradient(a, yy, z, yy, ['#ffa465', '#a0704a', '#1a3f39', c]);
          g.fillRect(a, yy, z - a, 3 * k + 0.5);
          line(
            [
              [a, yy],
              [z, yy],
            ],
            '#06232894',
            0.65,
          );
        }
      }
      line(
        [
          [X - k * outer, cap],
          [X - k * bore, cap],
        ],
        mint,
        2,
      );
      line(
        [
          [X + k * bore, cap],
          [X + k * outer, cap],
        ],
        mint,
        2,
      );
    }
    // Depth ticks and magnified plan are independent of the auto-fit zoom.
    const tagX = min(w - (isPhone ? 69 : 105), x + half + clampWidth(w)),
      font = isPhone ? 10 : 12;
    const text = (str, X, Y, color) => {
      line(
        [
          [X, Y],
          [tagX - 8, Y],
        ],
        '#a4cbcd88',
      );
      circle(X, Y, 2, color);
      label(str, tagX, Y + 4, color, 'left', font);
    };
    if (f.n) {
      text((f.h / 10).toFixed(1) + ' cm', x + channel + k * outer, cap, mint);
      label(round(f.exit) + ' °C out', tagX, cap - 14, amber, 'left', font);
    }
    text(round(f.t) + ' °C in', x + 0.5 * lip, base + max(3 * k, 12), amber);
    if (w > 630) label('COMMON CHAMBER', tagX, base + max(3 * k, 12) + 22, '#aec5c5', 'left', 10);
    const bar = [1, 2, 5, 10, 20, 50, 100, 200].filter((z) => z * k < w * 0.145).pop() || 1;
    const xx = w * 0.065,
      yy = h * 0.7;
    line(
      [
        [xx, yy - 4],
        [xx, yy],
        [xx + bar * k, yy],
        [xx + bar * k, yy - 4],
      ],
      '#cce9e9',
    );
    label(bar >= 10 ? bar / 10 + ' cm' : bar + ' mm', xx, yy - 10);
    plan(s, f, w * 0.162, h * 0.37, min(w * 0.092, h * 0.094) / (t + outer), true);
    g.fillStyle = gradient(0, h * 0.9, 0, h, ['#04182100', '#041821ed', '#041821']);
    g.fillRect(0, h * 0.9, w, h * 0.1);
    drawMotion = (time) => {
      ctx.globalCompositeOperation = 'lighter';
      function blip(X, Y, col, size, opacity) {
        ctx.globalAlpha = opacity;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(X, Y, size, 0, tau);
        ctx.fill();
      }
      if (nodes.length)
        for (let i = 0; i < 470; i++) {
          const p = (noise(i, 19) + time * (0.09 + noise(i, 5) * 0.08)) % 1;
          const a = nodes[Math.floor(p * nodes.length)];
          const X = a[0] + a[2] * 0.84 * (sin(i * 38) + 0.21 * sin(time * 3 + i));
          if (a[1] > h * 0.17)
            blip(X, a[1], a[3] > 0.6 ? amber : blue, 0.45 + noise(i, 12) * 1.5, 0.28 * (1 - p));
        }
      for (let i = 0; i < 100; i++) {
        const p = (time * (0.42 + 0.34 * noise(i)) + noise(i, 7)) % 1;
        const X = x + (noise(i, 2) - 0.5) * lip * 1.1;
        if (p < 0.3) blip(X, h - ((h - base) * p) / 0.3, white, 1.2, 0.49);
        else if (noise(i, 11) < f.captured) {
          const q = (p - 0.3) / 0.7,
            sg = i % 2 ? 1 : -1;
          const bx = x + sg * channel + (noise(i, 10) - 0.5) * bore * k * 1.5;
          blip(
            X + (bx - X) * min(1, q * 5),
            q < 0.2 ? base - 5 * q * (base - y) : y - ((q - 0.2) / 0.8) * (y - cap),
            amber,
            1.4,
            0.5,
          );
        } else {
          const q = (p - 0.3) / 0.7;
          blip(
            x + ((X - x) * f.aperture) / s.radius,
            base - q * (base - y + h * 0.1),
            amber,
            1.3,
            0.48 * (1 - q),
          );
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };
  }
  function clampWidth(w) {
    return min(49, w * 0.047);
  }
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  function tick(ms) {
    requestAnimationFrame(tick);
    if (!drawMotion || document.hidden || (!dirty && (reduced.matches || ms - start < 31))) return;
    dirty = false;
    start = ms;
    ctx.drawImage(layer, 0, 0, w, h);
    drawMotion(ms * 0.001);
  }
  requestAnimationFrame(tick);
  return (...args) => {
    last = args;
    paint(...args);
    dirty = true;
  };
}
