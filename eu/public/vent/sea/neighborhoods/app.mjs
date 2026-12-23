import { code } from '../../field/field.mjs';
const $ = (id) => document.getElementById(id),
  num = (n, k = 1) => n.toFixed(k),
  pct = (n) => (n == null ? '—' : n < 0.0001 ? '<0.01%' : num(100 * n, n < 0.1 ? 2 : 1) + '%');
const colors = ['#89f1c4', '#c7afff', '#ffc179'],
  ink = '#e7efe9',
  fog = '#a8c6d2',
  gold = '#f9c680',
  mint = colors[0];
const glows = ['#69e7b2', '#bc98ff', '#fba747'];
const PI = Math.PI,
  T = 2 * PI,
  clip = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const canvas = (w = 880, h = 572) =>
  Object.assign(document.createElement('canvas'), { width: w, height: h });
function rand(s) {
  return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
}
const sides = [0, 1],
  titles = ['Rook Rift', 'Sill Ring'];
$('duo').innerHTML = sides
  .map(
    (k) =>
      `<article><div class="line"><div><span class="side" id="place${k}">${k ? 'Eastern ring' : 'Western fracture'}</span><h3 id="title${k}">${titles[k]}</h3></div><div class="mark" id="mark${k}"></div></div><div class="view"><canvas class="map" id="map${k}" width="880" height="572" aria-label="${titles[k]}"></canvas></div><div id="stats${k}" class="stats"></div><div id="bits${k}" class="bits"></div></article>`,
  )
  .join('');
const maps = sides.map((k) => $('map' + k)),
  ctx = maps.map((m) => m.getContext('2d'));
const say = (k, t) => ($(k).textContent = t);
let busy = false,
  wanted = null,
  seq = 0,
  result = null,
  view,
  playing = false,
  section = false,
  selected = 19,
  timer;
let moving = !matchMedia('(prefers-reduced-motion: reduce)').matches,
  time = 0,
  last = 0;
const worker = new Worker(new URL('./engine.mjs', import.meta.url), { type: 'module' });
function error(msg) {
  say('fail', 'Calculation failed. ' + msg);
  say('status', '');
  stop();
  busy = false;
}
worker.onerror = (e) => error(e.message);
// The query string can reopen a particular experiment from a shared link.
const params = new URLSearchParams(location.search);
const requested = Array.from({ length: 96 }, (_, i) => code(i)).indexOf(params.get('site'));
if (requested >= 0) selected = requested;
const controls = ['layout', 'balanced', 'weather', 'touch', 'year'];
for (const key of controls) {
  const value = params.get(key);
  if (value === null) continue;
  if (
    key === 'year'
      ? /^\d{1,3}$/.test(value) && +value <= 300
      : [...$(key).options].some((o) => o.value === value)
  )
    $(key).value = value;
}
function shareSelection() {
  const q = new URLSearchParams();
  for (const key of controls) {
    const el = $(key);
    const original = key === 'year' ? el.defaultValue : el.options[0].value;
    if (el.value !== original) q.set(key, el.value);
  }
  if (selected !== 19 && result) q.set('site', result.sites[selected].code);
  if (section) q.set('view', 'plumes');
  const addr = location.pathname + (q.size ? '?' + q : '') + location.hash;
  if (addr !== location.pathname + location.search + location.hash) history.replaceState(null, '', addr);
}
function request() {
  clearTimeout(timer);
  const cfg = {
    layout: $('layout').value,
    balanced: !!+$('balanced').value,
    year: +$('year').value,
    weather: $('weather').value,
    touch: +$('touch').value,
    seq: ++seq,
  };
  say('yr', 'Yr ' + cfg.year);
  say('status', 'Calculating…');
  if (busy) wanted = cfg;
  else {
    busy = true;
    worker.postMessage(cfg);
  }
}
worker.onmessage = ({ data: d }) => {
  if (d.error) {
    error(d.error);
    return;
  }
  if (d.views) view = d.views.map((v) => ({ ...v, base: stone(v) }));
  if (wanted) {
    worker.postMessage(wanted);
    wanted = null;
    return;
  }
  result = d;
  busy = false;
  render();
  if (!playing) shareSelection();
  say('status', 'Year ' + d.cfg.year);
  document.body.dataset.ready = d.cfg.seq;
  if (playing) {
    if (d.cfg.year >= 300) stop();
    else
      timer = setTimeout(() => {
        $('year').value = Math.min(300, d.cfg.year + (d.cfg.year < 20 ? 1 : 5));
        request();
      }, 135);
  }
};
function stop() {
  clearTimeout(timer);
  playing = false;
  shareSelection();
  say('play', '▷ Grow');
  $('play').classList.remove('active');
}
$('play').onclick = () => {
  if (playing) return stop();
  playing = true;
  $('play').classList.add('active');
  say('play', 'Ⅱ Stop');
  $('year').value = 0;
  request();
};
for (const key of ['layout', 'balanced', 'touch', 'weather', 'year'])
  $(key).oninput = () => {
    stop();
    request();
  };
$('try').onclick = () => {
  stop();
  $('layout').value = $('layout').value === '180' ? '0' : '180';
  $('balanced').value = 0;
  $('year').value = 250;
  request();
};
function motion() {
  say('motion', moving ? 'Pause flow' : 'Start flow');
}
$('motion').onclick = () => {
  moving = !moving;
  motion();
  if (moving) requestAnimationFrame(animate);
};
function mode(s) {
  section = s;
  shareSelection();
  ['plan', 'side'].forEach((n, i) => $(n).setAttribute('aria-pressed', String(+s === i)));
  if (result) render();
}
$('plan').onclick = () => mode(false);
$('side').onclick = () => mode(true);
function stone(v) {
  const { w, h, dem: d } = v,
    c = canvas(w, h),
    g = c.getContext('2d'),
    img = g.createImageData(w, h),
    a = img.data;
  const noise = rand(135),
    delta = v.span / w;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = x + y * w,
        t = d[i],
        u = (d[i + (x < w - 1 ? 1 : 0)] - d[i - (x ? 1 : 0)]) / (2 * delta),
        b = (d[i + (y < h - 1 ? w : 0)] - d[i - (y ? w : 0)]) / (2 * delta);
      const relief = (0.51 * u + 0.62 * b + 0.6) / Math.hypot(u, b, 1),
        norm = clip((t + 31) / 26);
      let s = clip(0.05 + 0.45 * norm + 0.35 * relief);
      const edge = clip(0.5 + 2.7 * Math.min(x / w, 1 - x / w, y / h, 1 - y / h));
      const r = (noise() - 0.5) * 6,
        contour = 1 - clip(Math.abs(t - 2 * Math.round(t / 2)) / (0.042 + delta * 0.56 * Math.hypot(u, b)));
      const f = clip(s * edge),
        k = r + contour * 15;
      a[4 * i] = 5 + 42 * f * f + k * 0.65;
      a[4 * i + 1] = 19 + 86 * f + k;
      a[4 * i + 2] = 32 + 81 * f + k;
      a[4 * i + 3] = 255;
    }
  g.putImageData(img, 0, 0);
  return c;
}
function disk(g, x, y, r, col, fill = true, lw = 1.5) {
  g.beginPath();
  g.arc(x, y, r, 0, T);
  if (fill) {
    g.fillStyle = col;
    g.fill();
  } else {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.stroke();
  }
}
function line(g, x, y, X, Y, col, width = 1) {
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(X, Y);
  g.lineWidth = width;
  g.strokeStyle = col;
  g.stroke();
}
function label(g, s, x, y, size = 19, color = ink, align = 'left') {
  g.save();
  g.fillStyle = color;
  g.font = size + 'px ui-monospace,monospace';
  g.textAlign = align;
  g.shadowColor = '#00101a';
  g.shadowBlur = 6;
  g.fillText(s, x, y);
  g.restore();
}
function sample(q, x, z) {
  const { nx, ny, dx } = result;
  const a = clip((x + 300) / dx - 0.5, 0, nx - 1.001),
    b = clip((z + 100) / dx - 0.5, 0, ny - 1.001),
    i = Math.floor(a),
    j = Math.floor(b);
  const l = a - i,
    m = b - j,
    k = j * nx + i;
  return (q[k] * (1 - l) + q[k + 1] * l) * (1 - m) + (q[k + nx] * (1 - l) + q[k + nx + 1] * l) * m;
}
function plan(k, v, g) {
  const { x, z, span, w, h, base } = v,
    F = w / span;
  v.project = (X, Z, Y) => [(X - x) * F + w / 2, (Z - z) * F + h / 2];
  g.drawImage(base, 0, 0);
  const noise = rand(152 + k),
    paths = [],
    U = result.U,
    V = result.V;
  const speed = result.cfg.weather === 'quiet' ? 0.001175 : 0.008353;
  for (let i = 0; i < 325; i++) {
    let X = -90 + noise() * (w + 105),
      Y = noise() * h,
      t = 0;
    const lim = 12 + noise() * 90,
      p = [];
    g.beginPath();
    g.moveTo(X, Y);
    const a = sample(U, x + (X - w / 2) / F, z + (Y - h / 2) / F),
      b = sample(V, x + (X - w / 2) / F, z + (Y - h / 2) / F);
    const scale = Math.hypot(a, b) / speed;
    while (t < lim) {
      const xx = x + (X - w / 2) / F,
        zz = z + (Y - h / 2) / F;
      const u = sample(U, xx, zz),
        l = sample(V, xx, zz),
        f = 3 / Math.max(speed * 0.13, Math.hypot(u, l));
      X += u * f;
      Y += l * f;
      g.lineTo(X, Y);
      p.push([X, Y]);
      t += 3;
    }
    g.strokeStyle = 'rgba(157,223,242,' + (0.07 + 0.17 * noise()) + ')';
    g.lineWidth = 1.25;
    g.stroke();
    paths.push({
      p,
      rate: clip(scale, 0.09, 3) * (speed > 0.005 ? 1.9 : 0.9),
      off: noise(),
      a: 0.15 + 0.45 * noise(),
    });
  }
  v.paths = paths;
  const bar = span > 200 ? 50 : 10;
  line(g, 28, h - 35, 28 + bar * F, h - 35, ink, 2.5);
  for (const X of [28, 28 + bar * F]) line(g, X, h - 41, X, h - 30, ink, 2.5);
  label(g, bar + ' m', 38 + bar * F, h - 29, 20);
  label(g, '2 m contours', w - 24, h - 29, 18, fog, 'right');
}
function ribbon(g, x, y, X, Y, r, R, c) {
  g.beginPath();
  g.moveTo(x - r, y);
  g.lineTo(x + r, y);
  g.lineTo(X + R, Y);
  g.lineTo(X - R, Y);
  g.closePath();
  g.fillStyle = c;
  g.fill();
}
function cut(k, v, g) {
  const { w, h } = v,
    own = (i) => +(i >= 48) === k;
  const tracks = result.profiles.filter((a) => own(a[9])),
    joins = result.events.filter((a) => a.ids.some(own));
  const output = result.lids.filter((a) => a.ids.some(own));
  const Xs = tracks.map((a) => a[3]),
    Ys = tracks.map((a) => a[1]);
  const end = Math.max(...Xs, ...output.map((a) => a.x + a.r)),
    start = Math.min(...Xs, ...output.map((a) => a.x - a.r));
  const minY = Math.min(-28, ...Ys) - 2.5,
    maxY = 30,
    sy = (h - 102) / (maxY - minY),
    sx = (w - 98) / (end - start);
  const xp = (x) => 53 + (x - start) * sx,
    yp = (y) => 50 + (maxY - y) * sy;
  v.project = (x, z, y) => [xp(x), yp(y)];
  const sky = g.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#133747');
  sky.addColorStop(0.68, '#091d2c');
  sky.addColorStop(1, '#06131e');
  g.fillStyle = sky;
  g.fillRect(0, 0, w, h);
  for (let y = -30; y <= 30; y += 10)
    if (y >= minY) {
      line(g, 46, yp(y), w - 15, yp(y), y === 30 ? '#70b5caa6' : '#6394b639', 1.6);
      label(g, y, 38, yp(y) + 6, 16, fog, 'right');
    }
  label(g, 'm', 36, 28, 18, fog, 'right');
  label(g, 'top of layer', w - 18, 28, 18, fog, 'right');
  const link = new Map();
  for (const m of joins) for (const i of m.ids) link.set(i + '_' + m.y, m);
  const segments = [],
    noise = rand(83 + k);
  g.save();
  g.globalCompositeOperation = 'lighter';
  const lastR = new Map();
  for (const [x, y, z, X, Y, Z, r, n, q, i] of tracks) {
    const a = xp(x),
      b = yp(y),
      c = xp(X),
      d = yp(Y),
      radius = Math.min(60, r * sx),
      R = lastR.get(i) ?? 0.5;
    const m = link.get(i + '_' + Y);
    lastR.set(i, radius);
    ribbon(g, a, b + 0.6, c, d - 0.55, R, radius, n > 1 ? '#3496ad20' : '#3f809717');
    line(g, a, b, c, d, n > 1 ? '#5ee3f2a0' : '#7fd0e380', n > 1 ? 2.1 : 1.2);
    if (m) {
      line(g, c, d, xp(m.x), d, '#67c3df66', 1.4);
      disk(g, xp(m.x), d, 2.3, '#a5e0e6a6');
    }
    if (noise() < 0.13) segments.push({ x: a, y: b, X: c, Y: d, off: noise(), r: n > 1 ? 2.8 : 1.5 });
  }
  g.restore();
  v.paths = segments;
  for (const a of output) {
    const X = xp(a.x),
      r = a.r * sx;
    line(g, X - r, 50, X + r, 50, '#9ae8f3', 3);
    if (output.length <= 7) label(g, a.ids.length, X, 79, 19, ink, 'center');
  }
  label(g, 'west', 20, h - 19, 18, fog);
  label(g, 'east', w - 20, h - 19, 18, fog, 'right');
}
function mark(g, v, k) {
  const points = (v.points = []),
    spread = result.cfg.layout === 'spread';
  const mini = section || spread;
  for (const s of result.sites.slice(k * 48, k * 48 + 48)) {
    const [x, y] = v.project(s.x, s.z, s.y + s.height),
      r = (mini ? 3.2 : 5.5) + (mini ? 4 : 7) * Math.sqrt(Math.min(1, s.W / 9500));
    const color = colors[s.strain],
      halo = glows[s.strain];
    points.push({ x, y, i: s.i, r });
    if (color) {
      const f = g.createRadialGradient(x, y, 0, x, y, r * 3.45);
      f.addColorStop(0, halo + '90');
      f.addColorStop(0.4, halo + '39');
      f.addColorStop(1, halo + '00');
      disk(g, x, y, r * 3.45, f);
    }
    disk(g, x, y, r + 1.7, '#061521');
    disk(g, x, y, r, color || '#132637');
    disk(g, x, y, r, color ? '#fffeefcd' : '#b1cad4', false, 1.75);
    if (color) disk(g, x - 0.1 * r, y - 0.18 * r, 0.29 * r, '#fffbeaaf');
  }
}
function paint() {
  if (!result) return;
  for (const k of sides) {
    const v = view[k],
      g = ctx[k];
    if (!v.layer) continue;
    g.drawImage(v.layer, 0, 0);
    g.save();
    g.globalCompositeOperation = 'lighter';
    if (section) {
      for (const p of v.paths) {
        const a = (time * 0.85 + p.off) % 1;
        disk(
          g,
          p.x * (1 - a) + p.X * a,
          p.y * (1 - a) + p.Y * a,
          p.r,
          'rgba(166,240,255,' + 0.5 * Math.sin(PI * a) + ')',
        );
      }
    } else
      for (const p of v.paths) {
        const a = ((time * p.rate * 20) / p.p.length + p.off) % 1,
          j = Math.floor(a * p.p.length),
          b = p.p[j],
          c = p.p[Math.max(0, j - 3)];
        line(g, c[0], c[1], b[0], b[1], 'rgba(171,226,244,' + p.a * Math.sin(PI * a) + ')', 1.8);
      }
    g.restore();
    g.drawImage(v.vents, 0, 0);
    const p = v.points.find((a) => a.i === selected);
    if (p) {
      const { x, y, r } = p;
      disk(g, x, y, r + 7, ink, false, 2.1);
      const X = clip(x, 51, v.w - 51),
        Y = y < 63 ? y + 51 : y - r - 14;
      g.fillStyle = '#07141cf0';
      g.fillRect(X - 32, Y - 26, 64, 29);
      label(g, result.sites[selected].code, X, Y - 4, 21, ink, 'center');
    }
  }
}
function animate(ms) {
  if (!moving) return;
  if (ms - last >= 36) {
    time += Math.min(0.1, (ms - last) / 1000);
    last = ms;
    paint();
  }
  requestAnimationFrame(animate);
}
function strip() {
  const el = $('strip'),
    g = el.getContext('2d'),
    w = el.width,
    h = el.height;
  const X = (x) => (w * (x + 300)) / 600,
    Y = (z) => h * 0.5 + z * 0.99;
  g.fillStyle = '#0b1f2b';
  g.fillRect(0, 0, w, h);
  const r = rand(133);
  for (let i = 0; i < 450; i++) {
    const x = r() * w,
      y = r() * h;
    line(g, x, y, x + 8 + r() * 85, y, '#8fbacf22', 1.5);
  }
  for (let i = -200; i < 300; i += 100) line(g, X(i), 0, X(i), h, '#82a8b438', 1);
  for (const v of result.sites) {
    const x = X(v.x),
      y = Y(v.z);
    disk(g, x, y, 6, '#061420');
    disk(g, x, y, 4.7, colors[v.strain] || '#91aab6');
    if (v.root >= 0 && v.i < 48 !== v.root < 48) disk(g, x, y, 8.5, '#fcfce8ce', false, 1.6);
  }
  for (let i = 0; i < 2; i++) {
    const pts = result.sites.slice(i * 48, i * 48 + 48);
    const x = X(pts.reduce((a, v) => a + v.x, 0) / 48);
    if (result.cfg.layout !== 'spread') label(g, titles[i], x, h - 19, 28, ink, 'center');
  }
}
function historyChart(spread) {
  for (const k of sides) {
    const g = $('plot' + k).getContext('2d'),
      offset = k ? 0 : 3;
    say(k ? 'east' : 'west', (spread ? (k ? 'East' : 'West') : titles[k]) + '  /  48 outlets');
    const X = (i) => 10 + (880 * i) / 300,
      Y = (k) => 168 - 3.25 * k;
    g.fillStyle = '#1a3340';
    g.fillRect(10, 12, 880, 156);
    for (let i = 0; i < 300; i++) {
      let a = 0;
      for (let q = 0; q < 3; q++) {
        const n = result.hist[i][q + offset];
        g.fillStyle = colors[q] + 'd6';
        if (n > 0) g.fillRect(X(i), Y(n + a), 3.2, 3.25 * n);
        a += n;
      }
    }
    for (const i of [0, 50, 100, 150, 200, 250, 300]) {
      label(
        g,
        i + (i === 300 ? ' yr' : ''),
        X(i),
        204,
        22,
        fog,
        !i ? 'left' : i === 300 ? 'right' : 'center',
      );
      if (i && i < 300) line(g, X(i), 12, X(i), 168, '#07141c44', 1.7);
    }
    const a = X(result.cfg.year);
    line(g, a, 3, a, 174, '#07141c', 6);
    line(g, a, 3, a, 174, ink, 2.5);
    disk(g, a, 8, 6, ink);
  }
}
for (const k of sides)
  $('plot' + k).onclick = (e) => {
    const b = e.currentTarget.getBoundingClientRect();
    stop();
    $('year').value = Math.round(300 * clip((((e.clientX - b.left) * 900) / b.width - 10) / 880));
    request();
  };
function inspect() {
  const s = result.sites[selected],
    p = result.lids.find((l) => l.ids.includes(s.i)),
    q = s.strain;
  const founder =
    q === -1
      ? 'Vacant'
      : result.names[q] + (s.root === s.i ? ' · founder' : ' · from ' + result.sites[s.root].code);
  $('site').value = s.i;
  const { layout, year, balanced, weather, touch } = result.cfg;
  $('swim').href =
    'swim/?' + new URLSearchParams({ layout, year, balanced: +balanced, weather, touch, site: s.code });
  $('mouth').href = $('swim').getAttribute('href').replace('swim/', 'mouth/');
  if (!playing) shareSelection();
  $('local').innerHTML =
    `<b style="color:${colors[q] || fog}">${founder}</b> &nbsp; ${num(s.t)} °C &nbsp;·&nbsp; ${num(s.W / 1000, 2)} kW &nbsp;·&nbsp; ${num(s.food, 0)} g C/yr &nbsp;·&nbsp; ${p.ids.length === 1 ? 'Solo plume' : 'Shares a plume with ' + (p.ids.length - 1) + ' other' + (p.ids.length === 2 ? '' : 's')}`;
  paint();
}
function render() {
  const { cfg, sites, groups, stats, all } = result,
    spread = cfg.layout === 'spread';
  if (!$('site').options.length)
    $('site').innerHTML = sites.map((s) => `<option value="${s.i}">${s.code}</option>`).join('');
  for (const k of sides) {
    const a = groups[k],
      v = view[k],
      layer = canvas(),
      vents = canvas(),
      g = layer.getContext('2d');
    if (section) cut(k, v, g);
    else plan(k, v, g);
    mark(vents.getContext('2d'), v, k);
    Object.assign(v, { layer, vents });
    const title = spread ? (k ? 'Eastern groups' : 'Western groups') : titles[k];
    say(
      'place' + k,
      spread ? (k ? 'Nodes D – F' : 'Nodes A – C') : k ? 'East  /  nested arcs' : 'West  /  stepped fault',
    );
    say('title' + k, title);
    say('mark' + k, a.plumes + ' plume' + (a.plumes === 1 ? '' : 's') + ' ↑');
    $('stats' + k).innerHTML =
      `<span><b>${num(a.carbon)}</b>kg C / year</span><span><b>${num(a.heat)}</b>kW of heat</span><span><b>${Math.round(a.herd).toLocaleString('en-US')}</b>krill equiv.</span>`;
    $('bits' + k).innerHTML =
      `<span class="bar">${a.residents.map((n, i) => '<i style="width:' + (100 * n) / 48 + '%;background:' + colors[i] + '"></i>').join('')}</span>` +
      a.residents
        .map((n, i) => `<small style="color:${colors[i]}">${n} ${result.names[i]}</small>`)
        .join('') +
      '<small>' +
      (48 - a.cover) +
      ' vacant</small>';
    maps[k].setAttribute(
      'aria-label',
      title +
        ' ' +
        (section ? 'plume section' : 'outlet map') +
        ', ' +
        a.cover +
        ' occupied, ' +
        a.plumes +
        ' plumes',
    );
  }
  say(
    'caption',
    section
      ? 'Side projection of all 48 mouths per panel. Height is in metres relative to the terrace datum. Horizontal scale varies. Pale steps connect merging plumes to their shared centre. Numbers at the top count contributing springs when space allows.'
      : 'Streaks follow the depth-averaged current at an accelerated pace. Each map has its own scale. The bars count outlets by resident. Krill are modeled one-gram adult equivalents.',
  );
  strip();
  inspect();
  historyChart(spread);
  const [west, east] = groups,
    food = west.carbon + east.carbon;
  say(
    'gap',
    '600 m across · ' +
      num(result.gap, 0) +
      ' m between the closest outlets on opposite sides. White rings mark descendants of founders from the other side.',
  );
  const items = spread
    ? [
        [num(food), 'kg C / year'],
        [stats.plumes, 'plumes at top'],
        [num(stats.entrained), 'm³/s drawn in'],
        [pct(all.lifted), 'dye lifted in 24 h'],
      ]
    : [
        [pct(west.dye), 'Rook → Sill in 24 h'],
        [pct(east.dye), 'Sill → Rook in 24 h'],
        [pct(all.lifted), 'field dye lifted in 24 h'],
        [num(food), 'kg C / year together'],
      ];
  $('numbers').innerHTML = items.map(([v, t]) => '<span><b>' + v + '</b>' + t + '</span>').join('');
  const settlers =
    east.first != null
      ? 'The first western settler reached ' +
        (spread ? 'the east' : 'Sill') +
        ' in year ' +
        east.first +
        '.'
      : 'No western settler has reached ' + (spread ? 'the east' : 'Sill') + ' yet.';
  $('story').innerHTML =
    settlers +
    ' <strong>' +
    east.migrants +
    ' of ' +
    east.cover +
    '</strong> occupied eastern outlets have western ancestry. ' +
    (east.cover && east.heat > west.heat && east.carbon < west.carbon
      ? 'The east gets more heat, yet supplies just ' + pct(east.carbon / food) + ' of the surplus carbon.'
      : '');
  say(
    'help',
    (spread
      ? 'The six-group reference uses the same open-ended dispersal rule as the pair. '
      : 'Each direction uses its own pulse. Dye counts once, on first passing within 10 m of a spring on the other side. ') +
      'A separate pulse across all 96 springs measures upward transport. The current and plume controls change water transport only. Settlement uses a distance rule with an eastward bias.',
  );
  say('try', cfg.layout === '180' ? 'Return to 285 m' : 'Try 180 m');
}
maps.forEach((m, k) => {
  m.onclick = (e) => {
    if (!result) return;
    const b = m.getBoundingClientRect(),
      x = ((e.clientX - b.left) / b.width) * m.width,
      y = ((e.clientY - b.top) / b.height) * m.height;
    const score = (a) => Math.hypot(a.x - x, a.y - y);
    selected = view[k].points.reduce((a, b) => (score(a) < score(b) ? a : b)).i;
    inspect();
  };
});
$('site').oninput = () => {
  if (result) {
    selected = +$('site').value;
    inspect();
  }
};
if (params.get('view') === 'plumes') mode(true);
request();
motion();
if (moving) requestAnimationFrame(animate);
