import { paint } from './scene.mjs';
const el = (id) => document.getElementById(id);
const set = (id, v) => {
  el(id).textContent = v;
};
const fmt = (n, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const descriptions = {
  paired:
    'Two springs share one hot channel. The colony sheds excess mineral when the water has lost 20% of its temperature advantage.',
  dense: 'Each spring grows its own tower. All spare mineral goes into height, even as the crown cools.',
  singles: 'Each spring keeps its own supply. Growth slows to a stop at 30% cooling.',
  race: 'Neighbouring crowns compete for 65% of the local supply. Hot, tall trunks draw more water. Growth stops at 30% cooling.',
  high: 'The same paired springs keep lifting their crowns as long as they can pay for new stone and tissue.',
  clumps: 'Four springs share one wider hot channel. Growth stops at 20% cooling.',
  bare: 'The paired towers have no lateral collectors. Only carbon reaching the fine ducts can feed a colony.',
};
const presets = Array.from(document.querySelectorAll('button[data-key]'));
const options = Array.from(document.querySelectorAll('select'));
const defaults = options.map((s) => s.value);
const url = new URL(location.href),
  q = url.searchParams;
const age = el('age'),
  canvas = el('scene'),
  chart = el('chart');
let key = Object.hasOwn(descriptions, q.get('stand')) ? q.get('stand') : 'paired';
let park = +(q.get('park') === 'sill'),
  frames,
  serial = 0,
  timer;
if (q.has('age') && Number.isFinite(+q.get('age'))) age.value = Math.round(+q.get('age') / 50) * 50;
for (const s of options)
  if (Array.from(s.options).some((o) => o.value === q.get(s.id))) s.value = q.get(s.id);
function save() {
  url.search = '';
  if (key !== 'paired') q.set('stand', key);
  if (park) q.set('park', 'sill');
  if (age.value !== '10000') q.set('age', age.value);
  options.forEach((s, i) => {
    if (defaults[i] !== s.value) q.set(s.id, s.value);
  });
  history.replaceState(null, '', url);
}
function graph(f) {
  const c = chart.getContext('2d'),
    w = chart.width,
    h = chart.height,
    Y = 10 + Math.max(...frames.map((t) => t.kg), f.required);
  const x = (i) => 8 + ((w - 16) * i) / (frames.length - 1),
    y = (k) => h - 9 - ((h - 18) * k) / Y;
  c.clearRect(0, 0, w, h);
  function stroke(color, width, points) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    points.forEach(([u, v]) => c.lineTo(u, v));
    c.stroke();
  }
  c.setLineDash([11, 8]);
  stroke('#a8c8d5', 2, [
    [0, y(f.required)],
    [w, y(f.required)],
  ]);
  c.setLineDash([]);
  stroke(
    '#7de6ca',
    5,
    frames.map((v, i) => [x(i), y(v.kg)]),
  );
  stroke(
    '#ffb570',
    4,
    frames.map((v, i) => [x(i), y(v.landed)]),
  );
  const u = x(f.age / 50);
  stroke('#dffafb', 2, [
    [u, 0],
    [u, h],
  ]);
  c.fillStyle = '#fff';
  c.beginPath();
  c.arc(u, y(f.landed), 7, 0, Math.PI * 2);
  c.fill();
}
function draw() {
  if (!frames) return;
  const f = frames[+age.value / 50];
  paint(canvas, f, park);
  set('time', 'Year ' + fmt(f.age));
  set('date', fmt(f.age));
  set('park', (park ? 'Sill Ring' : 'Rook Rift') + ' ⇄');
  const n = f.trees.filter((s) => s.live && Math.floor(s.j / 3) === park).length;
  canvas.setAttribute(
    'aria-label',
    (park ? 'Sill Ring' : 'Rook Rift') +
      ' with ' +
      n +
      ' living towers and ' +
      (f.full === 100 ? 'a feeding hunter' : 'no fully fed hunter'),
  );
  set(
    'headline',
    f.age <= 100
      ? 'Before the hunt'
      : f.age < 200
        ? 'First meals'
        : f.full === 100
          ? 'A full ration'
          : f.hunted < 1
            ? 'Empty grounds'
            : 'Short of food',
  );
  set('tall', f.tall);
  set('stock', fmt(f.hunted));
  set(
    'stand',
    f.live +
      ' living crowns · ' +
      fmt(f.height, 1) +
      ' m mean height' +
      (f.gap ? ' · ' + fmt(f.gap, 1) + ' m typical spacing' : ''),
  );
  set('taken', fmt(f.landed, 1) + ' kg/yr');
  el('fill').style.width = Math.min(100, (f.landed / f.required) * 100) + '%';
  set(
    'verdict',
    f.age <= 100
      ? 'The hunter arrives after year 100. It needs ' + fmt(f.required, 1) + ' kg a year.'
      : 'Needs ' +
          fmt(f.required, 1) +
          ' kg/yr. Every quarter covered in ' +
          f.full +
          ' of the past ' +
          Math.min(100, f.age - 100) +
          ' years. ' +
          fmt(f.density, 2) +
          ' g/m³ of krill.',
  );
  set('kg', fmt(f.kg, 1) + ' kg/yr');
  set(
    'yield',
    f.age <= 100
      ? 'The harvest starts with the hunt.'
      : fmt(f.stock) + ' krill remain. Replaced catch supplies ' + fmt(f.watts, 1) + ' W on average.',
  );
  set(
    'budget',
    fmt(f.food, 1) +
      ' kg of surplus carbon per year at the crowns. ' +
      (f.age
        ? 'Over the preceding ' +
          Math.min(f.age, 100) +
          ' years the forest released ' +
          fmt(f.oxygen, 1) +
          ' kg O₂/yr. The hunter used ' +
          fmt(f.draw, 1) +
          ' kg O₂/yr.'
        : 'The simulation starts with 2,000 one-gram krill.'),
  );
  graph(f);
}
function pause() {
  clearInterval(timer);
  timer = null;
  set('play', age.value === '10000' ? 'Replay' : 'Play');
}
function toggle() {
  if (timer) {
    pause();
    save();
    return;
  }
  if (+age.value >= 10000) age.value = 0;
  draw();
  set('play', 'Pause');
  timer = setInterval(() => {
    age.value = +age.value + 50;
    draw();
    if (+age.value >= 10000) {
      pause();
      save();
    }
  }, 80);
}
function failed() {
  set('status', 'Couldn’t run this case. Reload or open the CSV below.');
  el('status').hidden = false;
}
const worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
worker.onmessage = ({ data }) => {
  if (data.id !== serial) return;
  if (data.error) {
    failed();
    return;
  }
  frames = data.frames;
  draw();
  el('lab').dataset.ready = String(serial);
  el('status').hidden = true;
  el('lab').setAttribute('aria-busy', 'false');
  el('play').disabled = false;
};
worker.onerror = failed;
function calculate() {
  pause();
  frames = null;
  el('play').disabled = true;
  set('status', 'Growing the forest…');
  el('status').hidden = false;
  el('lab').setAttribute('aria-busy', 'true');
  el('lab').removeAttribute('data-ready');
  presets.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.key === key)));
  set('design', descriptions[key]);
  const config = { id: ++serial, key };
  options.forEach((s) => {
    config[s.id] = s.id === 'want' ? s.value : +s.value;
  });
  save();
  worker.postMessage(config);
}
presets.forEach(
  (b) =>
    (b.onclick = () => {
      key = b.dataset.key;
      calculate();
    }),
);
options.forEach((s) => (s.onchange = calculate));
el('reset').onclick = () => {
  key = 'paired';
  park = 0;
  age.value = 10000;
  options.forEach((s, i) => (s.value = defaults[i]));
  calculate();
};
el('park').onclick = () => {
  park = 1 - park;
  draw();
  save();
};
el('play').onclick = toggle;
age.oninput = () => {
  pause();
  draw();
};
age.onchange = save;
chart.onclick = (e) => {
  const r = chart.getBoundingClientRect();
  age.value = Math.round(((e.clientX - r.left) / r.width) * 200) * 50;
  pause();
  draw();
  save();
};
document.addEventListener('visibilitychange', () => {
  if (document.hidden && timer) {
    pause();
    save();
  }
});
calculate();
