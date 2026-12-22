import { selection, context, district } from '../case.mjs';
import stations from '../tubes/stations.mjs';
const focus = selection(new URLSearchParams(location.search));
const previous = context(focus);
const trial = document.querySelector('[data-section="tubes"]');
trial.hidden = !(district()[focus.field - 1].seed === 976 && focus.year === 250 && stations[focus.site]);
trial.href = '../tubes/?' + previous;
for (const k of ['tube', 'sea', 'flow'])
  document.querySelector('[data-section="' + k + '"]').href += '?' + previous;
import data from './scenarios.mjs';
const $ = (id) => document.getElementById(id),
  show = (id, s) => ($(id).textContent = s);
const R = 1444.140093743237,
  PI = Math.PI,
  rockMW = 419203.436,
  km = 2 * R,
  powerPerKg = (0.8 * 0.1 * 480000) / 0.012011 / 31536000;
const neat = (v, d = 0) => v.toLocaleString('en-US', { maximumFractionDigits: d });
const mass = (g) =>
  g >= 1000 ? neat(g / 1000, 2) + ' t' : g < 0.1 ? neat(g * 1000, 2) + ' g' : neat(g, 2) + ' kg';
const power = (w) =>
  w < 1 ? neat(w * 1000, 2) + ' mW' : w < 1000 ? neat(w, 1) + ' W' : neat(w / 1000, 2) + ' kW';
const days = (d) => (d < 0.001 && d > 0 ? '<0.001' : neat(d, 3)),
  inv = (f) => km * Math.asin(Math.sqrt(Math.min(1, f)));
const designs = [
  ['Original terrace', 'standard', 1, 1],
  ['2× fields · fixed pipes', 'fixed', 1, 0.5],
  ['4× fields · fixed pipes', 'fixed', 1, 0.25],
  ['10× fields · fixed pipes', 'fixed', 1, 0.1],
  ['2× fields · scaled pipes', 'resized', 1, 0.5],
  ['4× fields · scaled pipes', 'resized', 1, 0.25],
  ['10× fields · scaled pipes', 'resized', 1, 0.1],
  ['Greater food and oxygen access', 'access', 1, 1],
  ['Reduced heat loss', 'retention', 1, 1],
  ['Better access + reduced loss', 'terrace', 1, 1],
  ['10× engine alone', 'engine', 10, 1],
  ['100× engine alone', 'engine', 100, 1],
  ['Access + reduced loss + 10× engine', 'combined', 10, 1],
  ['Access + reduced loss + 100× engine', 'combined', 100, 1],
  ['10× fields + better access and pipes', 'network', 1, 0.1],
  ['10× fields + access, pipes, 10× engine', 'network', 10, 0.1],
  ['10× fields + access, pipes, 100× engine', 'network', 100, 0.1],
  ['10× fields + reduced loss', 'pipes', 1, 0.1],
  ['4× fields + reduced loss', 'pipes', 1, 0.25],
  ['2× fields + reduced loss', 'pipes', 1, 0.5],
  ['10× fields + food, pipes, 25% O₂', 'foodOnly', 1, 0.1],
];
const options = designs.map(([s, tag, gain, q], i) => {
  const row = data.find((d) => d.tag === tag && d.gain === gain && d.q === q && d.rate === 0.25);
  if (!row) throw Error(s);
  $('design').add(new Option(s, i));
  return row;
});
const presets = [
  ['Baseline', 1, 0, 1, 'blue', 500],
  ['Split the flow', 1, 3, 1, 'blue', 500],
  ['Scale the pipes', 1, 6, 1, 'blue', 500],
  ['Cold hunter', 10, 17, -1, '1000', 500],
  ['Hot districts', 10, 14, 400, 'minke', 1000],
  ['Current case', 10, 15, 400, 'blue', 2000],
  ['Extreme case', 30, 16, 400, 'blue', 2000],
];
let seed = 976,
  geo;
function randgen(x) {
  return () => {
    x = (x + 0x6d2b79f5) | 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function mapData(N, B) {
  const key = [N, B, seed].join('/');
  if (geo && geo.key === key) return geo;
  const rand = randgen(seed),
    D = Math.ceil(N / B),
    partial = D * B - N,
    home = Math.floor((rand() * N) / B),
    points = [];
  // For a random center on a sphere, sin²(distance / 2R) is uniform.
  const u = new Float64Array(D);
  let last = 0;
  for (let i = 0; i < D; i++) {
    const v = i === home ? 0 : rand(),
      a = 2 * PI * rand();
    u[i] = v;
    if (i === D - 1) last = v;
    if (i !== home && points.length < 5400)
      points.push([v, Math.sqrt(v) * Math.cos(a), Math.sqrt(v) * Math.sin(a)]);
  }
  u.sort();
  function inside(z) {
    let a = 0,
      b = D;
    while (a < b) {
      const m = (a + b) >>> 1;
      if (u[m] <= z) a = m + 1;
      else b = m;
    }
    return a * B - (z >= last ? partial : 0);
  }
  function need(n) {
    if (n > N) return Infinity;
    let a = 0,
      b = D - 1;
    while (a < b) {
      const m = (a + b) >>> 1;
      if (inside(u[m]) >= n) b = m;
      else a = m + 1;
    }
    return inv(u[a]);
  }
  geo = { key, D, u, points, inside, need };
  return geo;
}
function draw(map, z) {
  const canvas = $('globe'),
    ctx = canvas.getContext('2d'),
    n = canvas.width,
    r = n * 0.466;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, n, n);
  ctx.translate(n / 2, n / 2);
  function circle(x, y, d, c, line = false) {
    ctx.beginPath();
    ctx.arc(x, y, d, 0, 2 * PI);
    if (line) {
      ctx.strokeStyle = c;
      ctx.stroke();
    } else {
      ctx.fillStyle = c;
      ctx.fill();
    }
  }
  const bg = ctx.createRadialGradient(-0.22 * r, -0.28 * r, 0, 0, 0, r);
  bg.addColorStop(0, '#1d4450');
  bg.addColorStop(0.8, '#0d2835');
  bg.addColorStop(1, '#0b212b');
  circle(0, 0, r, bg);
  ctx.lineWidth = 1.4;
  circle(0, 0, r, '#466671', true);
  for (let i = 0; i < 24; i++) {
    let a = (PI * i) / 12;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(r * Math.cos(a), r * Math.sin(a));
    ctx.strokeStyle = '#7498a033';
    ctx.stroke();
  }
  for (let i = 1; i < 9; i++) circle(0, 0, r * Math.sin((i * PI) / 18), '#72979f41', true);
  const reach = r * Math.sqrt(z);
  circle(0, 0, reach, '#70fcd91a');
  const size = map.D > 3000 ? 2.35 : map.D > 600 ? 3.35 : map.D > 100 ? 5 : 7;
  for (const [v, x, y] of map.points) {
    if (v <= z) circle(x * r, y * r, size * 2.1, '#ff8e5725');
    circle(x * r, y * r, size, v <= z ? '#ff996d' : '#7898a8');
  }
  ctx.lineWidth = 2.6;
  circle(0, 0, reach, '#7fefd2', true);
  circle(0, 0, 12, '#091b20');
  circle(0, 0, 7, '#fff6cb');
  circle(0, 0, 18, '#ff996d', true);
  for (let i = 0; i < 72; i++) {
    const a = (PI * i) / 36,
      x = Math.cos(a),
      y = Math.sin(a),
      t = r + (i % 9 ? 11 : 19);
    ctx.beginPath();
    ctx.moveTo(x * (r + 5), y * (r + 5));
    ctx.lineTo(t * x, t * y);
    ctx.strokeStyle = '#548190';
    ctx.stroke();
  }
  show(
    'plotnote',
    map.D > 5401 ? '5,400 points shown · all districts counted' : 'Each point is one district · home at center',
  );
}
function update() {
  const row = options[+$('design').value],
    F = +$('fraction').value,
    N = Math.round((F * 1000) / row.q);
  const B = Math.min(N, +$('group').value < 0 ? Math.round(450 / row.output) : +$('group').value),
    m = mapData(N, B),
    target = $('target').value;
  const whale = target === 'blue' || target === 'minke',
    ration = target === 'blue' ? 15904 : target === 'minke' ? 685 : +target / powerPerKg / 365;
  const goal = whale ? 100 : 365,
    range = +$('range').value;
  const area = range === 4537 ? 1 : Math.sin(Math.min(PI / 2, range / km)) ** 2;
  const cnt = m.inside(area),
    take = cnt * row.catch,
    world = N * row.catch,
    daysHere = take / ration;
  const required = Math.ceil((ration * goal) / row.catch),
    radius = m.need(required);
  const animal =
    target === 'blue' ? 'blue whale' : target === 'minke' ? 'Antarctic minke' : power(+target) + ' hunter';
  show('distance', range === 4537 ? 'Whole moon' : neat(range) + ' km');
  show('seed', 'Map ' + seed);
  show(
    'available',
    daysHere < 1 / 1440
      ? neat(daysHere * 86400, 2) + ' sec'
      : daysHere < 1 / 24
        ? neat(daysHere * 1440, 1) + ' min'
        : daysHere < 1
          ? neat(daysHere * 24, 1) + ' hours'
          : neat(daysHere, 2) + ' days',
  );
  show(
    'result',
    'of food at the daily ration of one ' + animal + ' if it collects the annual catch within this radius.',
  );
  const pct = (100 * daysHere) / goal;
  show('progress', (pct < 0.01 ? '<0.01' : neat(pct, 2)) + '% of ' + goal + ' days · ' + mass(ration) + '/day');
  $('bar').style.width = Math.min(100, pct) + '%';
  show('near', neat(cnt) + ' / ' + neat(N));
  show('catch', mass(take));
  show('watts', power(take * powerPerKg));
  show('total', mass(world));
  show('globalW', power(world * powerPerKg));
  show(
    'all',
    days(world / ration) + ' ' + (whale ? 'feeding ' : '') + 'days per year if every terrace could be visited.',
  );
  show(
    'need',
    neat(required) +
      ' terraces for ' +
      goal +
      ' days. ' +
      (required > N
        ? 'The whole moon falls short.'
        : !radius
          ? 'One home district holds that much prey.'
          : 'On this map that takes a ' + neat(Math.ceil(radius)) + ' km radius.'),
  );
  show('center', mass(take) + ' in reach · ' + power(take * powerPerKg) + ' of food');
  show('heat', neat((rockMW * F) / 100000, 3) + ' GW');
  show('thermal', neat(row.supply, 3) + ' MW per terrace');
  show('terraces', neat(N));
  show('density', neat(m.D) + ' districts · ' + neat(N * 96) + ' outlets');
  show('live', mass(row.stock0));
  show('yield', mass(row.catch));
  show('yieldnote', 'Per terrace · middle 80% from ' + mass(row.p10) + ' to ' + mass(row.p90));
  const grouped =
    m.D > 1
      ? 'The median distance from one district center to its nearest neighbor in this placement model is ' +
        neat(inv(-Math.expm1(-Math.log(2) / (m.D - 1))), 1) +
        ' km.'
      : 'All terraces share one district.';
  show(
    'sizing',
    (B === 1 ? 'One terrace' : neat(B) + ' terraces together') +
      ' discharge' +
      (B === 1 ? 's' : '') +
      ' ' +
      neat(B * row.output, 2) +
      ' MW at the mouths and require' +
      (B === 1 ? 's' : '') +
      ' ' +
      neat(B * row.supply, 2) +
      ' MW of source capacity. At the mean rock heat flux of 16 mW/m², that equals all heat from a ' +
      neat(inv((B * row.supply) / rockMW), 1) +
      ' km radius, even with perfect collection.',
  );
  show(
    'spacing',
    'One full district provides ' +
      power(B * row.catch * powerPerKg) +
      ' in prey. ' +
      grouped +
      ' Grouping changes travel distances while holding total food fixed. Local heat collection and fault geometry remain untested.',
  );
  const hot = ['retention', 'terrace', 'combined', 'network', 'pipes', 'foodOnly'].includes(row.tag),
    rich = ['access', 'terrace', 'combined', 'network'].includes(row.tag);
  show(
    'physics',
    (row.q === 1 ? 'Full flow. ' : neat(row.q * 100) + '% flow per terrace. ') +
      (row.tag === 'fixed'
        ? 'The original pipes cool slower flows more strongly. '
        : row.q < 1
          ? 'Pipe conductance falls with flow. '
          : '') +
      (hot ? 'The thermal loss coefficient is quartered. ' : '') +
      'The engine starts at ' +
      neat(0.53 * row.gain, 2) +
      '% of local Carnot efficiency. Krill can reach ' +
      (rich
        ? '75% of surplus carbon and all net oxygen.'
        : row.tag === 'foodOnly'
          ? '75% of surplus carbon and 25% of net oxygen.'
          : '25% each of surplus carbon and net oxygen.'),
  );
  show(
    'balance',
    'The hunter removes up to 6.25% per quarter. Each terrace delivers ' +
      neat(row.output, 3) +
      ' MW at its mouths and fixes ' +
      mass(row.carbon) +
      ' of carbon per year. ' +
      row.dead +
      ' of 64 swarms disappeared by year 300.',
  );
  draw(m, area);
}
function preset(i) {
  const a = presets[i];
  ['fraction', 'design', 'group', 'target', 'range'].forEach((k, j) => ($(k).value = a[j + 1]));
  seed = 976;
  [...$('presets').children].forEach((b, j) => b.classList.toggle('active', i === j));
  update();
}
presets.forEach(([label], i) => {
  let b = document.createElement('button');
  b.textContent = label;
  b.onclick = () => preset(i);
  $('presets').appendChild(b);
});
function custom() {
  document.querySelectorAll('button.active').forEach((b) => b.classList.remove('active'));
  update();
}
document.querySelectorAll('select,input').forEach((el) => (el.oninput = custom));
$('reroll').onclick = () => {
  seed = 1 + ((seed + 7918) % 999999);
  custom();
};
preset(5);
