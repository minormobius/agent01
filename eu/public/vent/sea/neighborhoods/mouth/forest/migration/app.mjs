import { settings, bodies, examples, Jkg, years } from './model.mjs';
import { paint, portrait } from './scene.mjs';
const el = (id) => document.getElementById(id),
  set = (id, text) => {
    el(id).textContent = text;
  };
const fmt = (n, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d, minimumFractionDigits: d });
const opts = [
  [
    'body',
    'Filter feeder',
    {
      rover: 'Rover · 100 W',
      cold: 'Scout · 12.2 W',
      large: 'Large · 250 W',
      giant: 'Giant · 1 kW',
      wide: 'Wide · 1 kW',
    },
  ],
  ['rule', 'Where to swim', { loop: 'Fixed circuit', follow: 'Best meal', stay: 'Stay home' }],
  [
    'water',
    'Krill layer',
    {
      rolling: 'Staggered',
      together: 'Synchronized',
      3: '3 m',
      3.25: '3.25 m',
      3.5: '3.5 m',
      3.75: '3.75 m',
      4: '4 m',
      5: '5 m',
      10: '10 m',
      13.75: '13.75 m',
      32: '32 m',
    },
  ],
  ['range', 'Forests in reach', [1, 6, 7, 8, 9, 10, 12, 16, 24, 48, 96, 128]],
  ['pack', 'Feeding adults', [1, 2, 3, 4, 5, 6, 7]],
  ['stops', 'Stops per quarter', [6, 12, 24, 48, 90, 96, 102, 144]],
  ['home', 'Starting terrace', Array.from({ length: 400 }, (_, i) => i + 1)],
  [
    'reserve',
    'Reserve capacity',
    { 10: '10 days', 20: '20 days', 40: '40 days', 80: '80 days', 120: '120 days' },
  ],
  ['local', 'Krill renewal', { 0: 'Together', 1: 'Local clocks' }],
  ['access', 'Accessible food', { 0.25: '25%', 0.5: '50%', 0.75: '75%', 1: '100%' }],
  ['oxygen', 'Accessible O₂', { 0.25: '25%', 0.6: '60%', 0.75: '75%', 1: '100%' }],
  ['spacing', 'Distance scale', { 1: 'Original', 5: '×5', 20: '×20', 50: '×50' }],
  ['current', 'Reversing flow', { 0: 'Still', 0.00835339691783396: '8.35 mm/s', 0.1: '100 mm/s' }],
];
const buttons = Array.from(document.querySelectorAll('[data-case]'));
const url = new URL(location.href),
  q = url.searchParams;
const chart = el('chart'),
  energy = el('energy'),
  time = el('time');
const c = el('animal').getContext('2d');
c.translate(140, 196);
c.scale(1.995, 1.995);
portrait(c);
let code = Object.hasOwn(examples, q.get('case')) ? q.get('case') : 'circuit';
let serial = 0,
  run,
  points,
  timer = 0,
  lastTime = 0,
  position = 0,
  worker;
for (const [id, label, choices] of opts) {
  const box = document.createElement('label');
  box.textContent = label;
  const select = document.createElement('select');
  select.id = id;
  for (const [value, name] of Array.isArray(choices)
    ? choices.map((n) => [n, n])
    : Object.entries(choices)) {
    select.add(new Option(name, value));
  }
  select.onchange = () => update();
  box.append(select);
  el(opts.findIndex((o) => o[0] === id) < 8 ? 'controls' : 'extra').append(box);
}
function preset(initial = false) {
  const values = { ...settings, ...examples[code] };
  for (const [id] of opts) {
    const custom = q.get(id);
    el(id).value =
      initial && Array.from(el(id).options).some((o) => o.value === custom) ? custom : values[id];
  }
  update(initial ? Number(q.get('stop')) : 0);
}
function save() {
  url.search = '';
  if (code !== 'circuit') q.set('case', code);
  const base = { ...settings, ...examples[code] };
  let changed = false;
  for (const [id] of opts)
    if (String(base[id]) !== el(id).value) {
      q.set(id, el(id).value);
      changed = true;
    }
  if (run) q.set('stop', time.value);
  history.replaceState(null, '', url);
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.case === code && !changed)));
}
function fail() {
  el('status').hidden = false;
  set('status', 'Could not run this case. Try a preset or open the CSV.');
}
function update(stop = 0) {
  pause();
  run = null;
  points = null;
  el('lab').removeAttribute('data-ready');
  el('status').hidden = false;
  set('status', 'Tracing the route…');
  el('play').disabled = time.disabled = el('last').disabled = true;
  const params = { ...bodies[el('body').value] };
  for (const [id] of opts) {
    if (id !== 'body') params[id] = ['water', 'rule'].includes(id) ? el(id).value : +el(id).value;
  }
  save();
  if (worker) worker.terminate();
  worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
  worker.onerror = fail;
  worker.onmessage = ({ data }) => {
    if (data.id !== serial) return;
    if (data.error) {
      fail();
      return;
    }
    run = data.run;
    worker.terminate();
    worker = null;
    el('status').hidden = true;
    el('play').disabled = time.disabled = el('last').disabled = false;
    time.max = run.log.length;
    time.value =
      Number.isFinite(stop) && stop > 0
        ? Math.round(stop)
        : Math.min(run.log.length, Math.max(2, Math.floor(run.o.stops * 0.78)));
    position = +time.value - 1;
    summary();
    draw(position);
    save();
    el('lab').dataset.ready = String(serial);
  };
  worker.postMessage({ id: ++serial, params });
}
function summary() {
  const { o, loss, paid, survivors, kg, burn, travel, log, days } = run;
  const duration = log.length / (o.stops * 4);
  const ok = paid === o.pack;
  set(
    'result',
    o.pack > 1
      ? paid + ' of ' + o.pack + ' on budget'
      : loss
        ? 'Reserve exhausted'
        : ok
          ? 'Journey sustained'
          : 'Drawing down',
  );
  set(
    'outcome',
    o.pack > 1
      ? survivors +
          ' survive. ' +
          paid +
          ' finish with at least their starting energy. Below, follow the first adult.'
      : loss
        ? 'The feeder runs out of energy after about ' + fmt(duration * 365, 0) + ' days.'
        : 'After twelve years, ' +
          fmt(days, 1) +
          ' days of energy remain from a starting reserve of ' +
          fmt(o.reserve / 2) +
          ' days.',
  );
  set('swim', fmt(run.km) + ' km');
  set('fields', run.seen + ' / ' + o.range);
  const wet = (x) => (x >= 1000 ? fmt(x / 1000, 1) + ' t' : fmt(x, 1) + ' kg');
  set('catch', wet(kg));
  set('min', fmt(run.low, 1) + ' d');
  const unit = burn * Jkg >= 1e9 ? 1e9 : 1e6;
  const E = (x) => fmt((x * Jkg) / unit, 2) + (unit === 1e9 ? ' GJ' : ' MJ');
  set('earn', E(kg));
  set('spend', E(burn));
  set(
    'cost',
    fmt((100 * travel) / (duration * 365 * 86400), 1) +
      '% of time in transit. ' +
      (loss
        ? 'At the last stop, the full energy bill exceeds food plus the reserve.'
        : wet(kg / duration) + ' of krill per year.'),
  );
  set(
    'caption',
    fmt(o.power, o.power < 15 ? 1 : 0) +
      ' W routine demand. Filters ' +
      fmt(o.mouth * o.feeding * 3600) +
      ' m³/h for up to ' +
      o.hours +
      ' hours a day. ' +
      (o.rule === 'loop'
        ? 'Each circuit visits every forest once.'
        : o.rule === 'stay'
          ? 'The feeder stays at its first forest.'
          : 'Each stop targets the best immediate net gain.'),
  );
  el('other').hidden = o.pack === 1;
}
function graph(index) {
  const d = energy.getContext('2d'),
    w = energy.width,
    h = energy.height;
  const { log, o } = run;
  const x = (i) => 4 + ((w - 8) * (i + 1)) / (4 * years * o.stops);
  const y = (v) => h - 5 - ((h - 10) * v) / o.reserve;
  d.clearRect(0, 0, w, h);
  d.fillStyle = '#244352';
  for (let i = 0; i <= years; i++) d.fillRect(4 + (i * (w - 8)) / years, 0, 1, h);
  d.fillRect(0, h / 2, w, 1.5);
  d.beginPath();
  d.moveTo(4, y(o.reserve / 2));
  for (let i = 0; i < log.length; i++) d.lineTo(x(i), y(log[i].days));
  d.strokeStyle = '#80e3ce';
  d.lineWidth = 3;
  d.stroke();
  d.lineTo(x(log.length - 1), h);
  d.lineTo(4, h);
  d.fillStyle = '#69dfc62b';
  d.fill();
  d.fillStyle = '#ffc27a';
  d.fillRect(x(index) - 1, 0, 3, h);
  d.beginPath();
  d.arc(x(index), y(log[index].days), 6, 0, Math.PI * 2);
  d.fill();
}
function draw(index, phase = 1) {
  const a = run.log[index],
    o = run.o;
  time.value = index + 1;
  points = paint(chart, run, index, phase);
  graph(index);
  set(
    'date',
    'Year ' + (1 + Math.floor(a.q / 4)) + ' · Q' + ((a.q % 4) + 1) + ' · Stop ' + (1 + (index % o.stops)),
  );
  set('fuel', fmt(a.days, 1) + ' days left');
  set(
    'meal',
    'Terrace ' +
      a.from +
      (a.to !== a.from ? ' → ' + a.to : ' · stayed') +
      ' · ' +
      fmt(a.km, 2) +
      ' km · ' +
      fmt(a.density, 1) +
      ' g/m³ in ' +
      a.depth +
      ' m. Ate ' +
      fmt(a.kg, 1) +
      ' kg, spent the equivalent of ' +
      fmt(a.burn, 1) +
      ' kg.',
  );
  set('play', timer ? 'Pause' : index === run.log.length - 1 ? 'Replay' : 'Play');
}
function pause() {
  cancelAnimationFrame(timer);
  timer = 0;
  set('play', 'Play');
}
function jump(value) {
  if (!run) return;
  pause();
  position = Math.max(0, Math.min(run.log.length - 1, Math.round(value)));
  draw(position);
  save();
}
function animate(now) {
  const speed = run.o.stops <= 24 ? 3 : 6;
  position += (Math.min(90, now - lastTime) * speed) / 1000;
  lastTime = now;
  if (position >= run.log.length - 1) {
    jump(run.log.length - 1);
    return;
  }
  const index = Math.ceil(position);
  draw(index, 1 + position - index);
  timer = requestAnimationFrame(animate);
}
el('play').onclick = () => {
  if (timer) {
    jump(Math.ceil(position));
    return;
  }
  if (position >= run.log.length - 1) position = 0;
  lastTime = performance.now();
  timer = requestAnimationFrame(animate);
};
time.oninput = () => {
  pause();
  position = +time.value - 1;
  draw(position);
};
time.onchange = save;
el('last').onclick = () => jump(run.log.length - 1);
energy.onclick = (e) => {
  if (!run) return;
  const r = energy.getBoundingClientRect();
  jump(((e.clientX - r.left) / r.width) * (years * 4 * run.o.stops) - 1);
};
chart.onclick = (e) => {
  if (!points) return;
  const r = chart.getBoundingClientRect(),
    scale = chart.width / r.width;
  const x = (e.clientX - r.left) * scale,
    y = (e.clientY - r.top) * scale;
  const distance = (p) => Math.hypot(p.u - x, p.v - y);
  const nearest = points.reduce((a, b) => (distance(a) < distance(b) ? a : b));
  if (distance(nearest) < Math.max(scale * 15, 21)) {
    el('home').value = nearest.id;
    update();
  }
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && timer) jump(Math.ceil(position));
});
buttons.forEach(
  (b) =>
    (b.onclick = () => {
      code = b.dataset.case;
      preset();
    }),
);
preset(true);
