import { catalog, defaults, onset, recovery } from './web.mjs';
import { controls, replay } from './swim.mjs';
import { paint } from './scene.mjs';
const el = (id) => document.getElementById(id);
const write = (id, s) => (el(id).textContent = s);
const fmt = (n, d = 1) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const percent = (x) => fmt(100 * x, 0) + '%';
const names = { chain: 'Chain', detritus: 'Scavengers', linked: 'Linked' };
const colors = { chain: '#80d7f8', detritus: '#d6aeff', linked: '#ffbe7a' };
const webChoices = ['web', 'Food web', ...Object.entries(names)];
const cut = ['drop', 'Supply cut', [0.25, '25%'], [0.5, '50%'], [0.75, '75%']];
const priority = ['priority', 'Scavenger O₂ cap', [1, '100%'], [0.25, '25%']];
const shocks = [
  ['food', 'Food'],
  ['vent', 'Food + O₂'],
];
const runs = {
  base: {},
  blind: { scent: 0 },
  flight: { fear: 5 },
  mix: { mixing: 0.01 },
  shock: { event: 'food' },
  double: { event: 'vent', drop: 0.3 },
};
const tests = {
  food: {},
  vent: { shock: 'vent' },
  cap: { shock: 'vent', priority: 0.25 },
  light: { pressure: 0.1 },
};
const hunting = [
  ['scent', 'Food cue', [3, 'Follow'], [0, 'Ignore']],
  ['swim', 'Swimming speed', [0.012, '12 mm/s'], [0.006, '6 mm/s'], [0, 'Drift']],
  ['mixing', 'Mixing (m²/s)', [0.001, '0.001'], [0.003, '0.003'], [0.01, '0.01'], [0.03, '0.03']],
  ['fear', 'Alarm response', [0, 'None'], [1.5, 'Moderate'], [5, 'Strong']],
  ['school', 'Other krill', [1.2, 'Attract'], [0, 'Ignore']],
  webChoices,
  ['event', 'Year 3 shortage', ['none', 'None'], ...shocks],
  ['drop', 'Supply cut', ...[25, 30, 35, 40, 45, 50].map((n) => [n / 100, n + '%'])],
  [
    'home',
    'Starting point',
    ...Array.from({ length: 12 }, (_, i) => {
      const id = 1 + ((192 + i * 137) % 400);
      return [id, 'Forest ' + id];
    }),
  ],
  ['current', 'Cross-current', [controls.current, '8.35 mm/s'], [0.025, '25 mm/s']],
  ['thermal', 'Warm water', [1, 'Avoid'], [0, 'Ignore']],
  priority,
];
const feeding = [
  webChoices,
  ['seed', 'Terrain', ...catalog.map((t) => [t.seed, 'Seed ' + t.seed])],
  ['shock', 'Cut supply of', ...shocks],
  cut,
  ['length', 'Duration', [2, '6 months'], [4, '1 year']],
  ['pressure', 'Harvest ceiling', [0.125, '12.5%'], [0.1, '10%'], [0.08, '8%']],
  priority,
  ['refuge', 'Rare prey shelter', [0, 'None'], [0.15, 'Some'], [0.45, 'More']],
];
const query = new URLSearchParams(location.search);
let page = query.get('tab') === 'web' ? 'web' : 'hunt';
function panel(id, key, presets, base, fields, update) {
  const buttons = document.querySelectorAll('[data-' + key + ']');
  const selects = new Map();
  let settings;
  function apply(preset, read = false) {
    settings = { ...base, ...presets[preset] };
    for (const [name, sel] of selects) {
      if (read && query.has(name) && Array.from(sel.options).some((x) => x.value === query.get(name)))
        settings[name] = typeof base[name] === 'number' ? Number(query.get(name)) : query.get(name);
      sel.value = settings[name];
    }
  }
  function render() {
    const params = new URLSearchParams();
    if (id === 'web') params.set('tab', 'web');
    const match = Object.keys(presets).find((k) =>
      fields.every(([name]) => settings[name] === (presets[k][name] ?? base[name])),
    );
    for (const b of buttons) b.setAttribute('aria-pressed', b.dataset[key] === match);
    if (match && Object.keys(presets[match]).length) params.set(key, match);
    if (!match)
      for (const [name] of fields) if (settings[name] !== base[name]) params.set(name, settings[name]);
    history.replaceState(null, '', location.pathname + (params.size ? '?' + params : ''));
    if (id === 'hunt') {
      selects.get('drop').disabled = settings.event === 'none';
      el('conditions').parentElement.open =
        el('conditions').parentElement.open ||
        ['home', 'priority', 'thermal', 'current'].some((k) => settings[k] !== base[k]);
    }
    stop();
    update({ ...settings });
  }
  for (const [name, title, ...opts] of fields) {
    const label = document.createElement('label'),
      sel = document.createElement('select');
    label.textContent = title;
    sel.id = id + '-' + name;
    for (const [value, text] of opts) sel.add(new Option(text, value));
    sel.onchange = () => {
      settings[name] = typeof base[name] === 'number' ? Number(sel.value) : sel.value;
      render();
    };
    label.append(sel);
    el(id === 'hunt' && selects.size >= 8 ? 'conditions' : id + 'Controls').append(label);
    selects.set(name, sel);
  }
  for (const b of buttons)
    b.onclick = () => {
      apply(b.dataset[key]);
      render();
    };
  const k = query.get(key);
  apply(page === id && Object.hasOwn(presets, k) ? k : Object.keys(presets)[0], page === id);
  return render;
}
let animation = 0;
function stop() {
  cancelAnimationFrame(animation);
  animation = 0;
  write('play', 'Play');
  write('recover', 'Play');
}
function player(button, input, jump, initial, draw, speed) {
  const slider = el(input);
  slider.oninput = () => {
    stop();
    draw(+slider.value);
  };
  el(jump).onclick = () => {
    stop();
    slider.value = initial();
    draw(+slider.value);
  };
  el(button).onclick = () => {
    if (animation) {
      stop();
      return;
    }
    const start = performance.now(),
      from = +slider.value >= +slider.max ? 0 : +slider.value;
    write(button, 'Pause');
    function advance(now) {
      const f = Math.min(+slider.max, from + (Math.max(0, now - start) * speed) / 1000);
      slider.value = Math.round(f);
      draw(f);
      if (f >= +slider.max) stop();
      else animation = requestAnimationFrame(advance);
    }
    animation = requestAnimationFrame(advance);
  };
}
let worker, run, shot, entry;
function hunt(o) {
  worker?.terminate();
  delete el('hunt').dataset.ready;
  el('status').hidden = false;
  write('status', 'Swimming the circuit…');
  for (const id of ['play', 'clock', 'entry', 'stop']) el(id).disabled = true;
  worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
  worker.onerror = () => write('status', 'The circuit failed to load. Please reload the page.');
  worker.onmessage = ({ data }) => {
    if (data.error) {
      write('status', data.error);
      return;
    }
    run = data;
    worker.terminate();
    const completed = run.loss === null;
    write(
      'outcome',
      run.paid ? 'Journey sustained' : completed ? 'Reserve shrinking' : 'Reserve exhausted',
    );
    write(
      'story',
      completed
        ? 'After 12 years the giant has ' + fmt(run.days) + ' days of fuel left. It started with 20.'
        : 'The giant runs out of fuel after ' +
            fmt(run.elapsed * 365, 0) +
            ' days. It started with 20 days in reserve.',
    );
    if (o.event !== 'none') {
      const source = o.event === 'food' ? 'food' : 'food and O₂';
      el('story').append(' Year 3 cut of ' + percent(o.drop) + ' in ' + source + ' for six months.');
    }
    el('stop').max = run.log.length;
    el('stop').value = o.event === 'none' ? 1 : Math.min(run.log.length, onset * o.range + 1);
    selectStop();
    for (const id of ['play', 'clock', 'entry', 'stop']) el(id).disabled = false;
    el('status').hidden = true;
    el('hunt').dataset.ready = 'true';
  };
  worker.postMessage(o);
}
function selectStop() {
  stop();
  const index = +el('stop').value - 1,
    r = run.log[index],
    q = Math.floor(index / run.o.range);
  shot = replay(run.o, r);
  drawFuel(index);
  entry = shot.frames.findIndex((f) => f.hour >= 0);
  el('clock').max = shot.frames.length - 1;
  el('clock').value = entry + 9;
  write('where', 'Forest ' + r.id + (r.hit ? ' · Shortage' : ''));
  write('stopLabel', fmt(index + 1, 0) + ' / ' + fmt(run.log.length, 0));
  write('peak', fmt(r.peak) + ' g/m³');
  write('width', fmt(r.depth, 2) + ' m');
  write('taken', fmt(r.kg) + ' kg');
  write('burn', fmt(r.need) + ' kg');
  write(
    'compare',
    'This visit covers ' + percent(r.kg / r.need) + ' of the cost of travelling and feeding.',
  );
  write(
    'supply',
    'Year ' + (1 + Math.floor(q / 4)) + ' · Q' + (1 + (q % 4)) + ' · ' + fmt(r.days) + ' days in reserve',
  );
  paintVisit(+el('clock').value);
}
function drawFuel(index) {
  const c = el('reserves'),
    g = c.getContext('2d'),
    w = c.width,
    h = c.height;
  const x = (i) => (i * w) / run.log.length,
    y = (days) => h - 4 - (days * (h - 8)) / run.o.reserve;
  g.fillStyle = '#051b25';
  g.fillRect(0, 0, w, h);
  const start = onset * run.o.range;
  if (run.o.event !== 'none') {
    g.fillStyle = '#ffa04a44';
    g.fillRect(x(start), 0, x(run.o.length * run.o.range), h);
  }
  g.fillStyle = '#376173';
  g.fillRect(0, h / 2, w, 2);
  g.strokeStyle = '#7de6ca';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(0, h / 2);
  run.log.forEach((r, i) => g.lineTo(x(i + 1), y(r.days)));
  g.stroke();
  g.fillStyle = 'white';
  g.fillRect(x(index) - 1, 0, 3, h);
}
el('reserves').onclick = (e) => {
  if (el('stop').disabled) return;
  el('stop').value = 1 + Math.floor((e.offsetX / el('reserves').clientWidth) * run.log.length);
  selectStop();
};
function paintVisit(f) {
  paint(el('view'), shot, f);
  const a = shot.frames[Math.round(f)],
    minutes = Math.round(Math.abs(a.hour) * 60);
  write(
    'hour',
    a.hour === 0
      ? 'Arrival'
      : (a.hour > 0 ? '+' : '−') +
          Math.floor(minutes / 60) +
          ' h ' +
          String(minutes % 60).padStart(2, '0') +
          ' min',
  );
  write('moment', 'Peak ' + fmt(a.peak) + ' g/m³  ·  ' + fmt(a.net / 1000) + ' kg caught so far');
}
el('stop').oninput = selectStop;
player('play', 'clock', 'entry', () => entry, paintVisit, 7);

let results, model;
function experiment(o) {
  model = o;
  const terrain = catalog.find((s) => s.seed === o.seed);
  results = Object.fromEntries(Object.keys(names).map((web) => [web, recovery(terrain, { ...o, web })]));
  const current = results[o.web],
    delta = current.recovery - results.chain.recovery;
  const comparable =
    current.baseline >= 1 && results.chain.baseline >= 1 && current.recovery && results.chain.recovery;
  write(
    'verdict',
    current.baseline < 1
      ? 'No standing stock'
      : !current.recovery
        ? 'Return unconfirmed'
        : current.recovery + ' quarters',
  );
  write(
    'meaning',
    !comparable
      ? 'Return requires four consecutive quarters near the undisturbed stock.'
      : o.web === 'chain'
        ? 'The chain feeds krill directly from the forest.'
        : delta === 0
          ? 'Recovery takes as long as in the chain.'
          : Math.abs(delta) +
            ' quarter' +
            (Math.abs(delta) === 1 ? '' : 's') +
            ' ' +
            (delta < 0 ? 'sooner' : 'later') +
            ' than the simple chain.',
  );
  el('rows').replaceChildren();
  for (const [name, r] of Object.entries(results)) {
    const tr = el('rows').insertRow();
    tr.style.color = colors[name];
    tr.classList.toggle('selected', name === o.web);
    for (const v of [
      names[name],
      r.baseline >= 1 ? percent(r.worst) : '—',
      r.baseline >= 1 ? (r.recovery ? r.recovery + ' q' : 'Unmet') : '—',
    ])
      tr.insertCell().textContent = v;
  }
  el('quarter').max = current.rows.length - 1;
  el('quarter').value = onset;
  showQuarter(onset);
  el('web').dataset.ready = 'true';
}
function colonies(group, x, y, size) {
  const g = el(group);
  const n = Math.min(32, Math.ceil(Math.sqrt(Math.max(0, size) / 70)));
  if (g.childElementCount === n) return;
  g.replaceChildren();
  for (let i = 0; i < n; i++) {
    const dot = document.createElementNS(g.namespaceURI, 'ellipse'),
      a = i * 2.4,
      r = 31 * Math.sqrt((i + 0.4) / n);
    const t = x + r * Math.cos(a),
      u = y + r * Math.sin(a);
    for (const [k, v] of Object.entries({
      cx: t,
      cy: u,
      rx: 4.8,
      ry: 2.5,
      transform: 'rotate(' + i * 59 + ' ' + t + ' ' + u + ')',
    }))
      dot.setAttribute(k, v);
    g.append(dot);
  }
}
let lastQ;
function showQuarter(tick) {
  const q = (lastQ = Math.round(tick)),
    r = results[model.web],
    b = r.rows[q];
  write(
    'period',
    q < onset
      ? 'Before · Q' + (onset - q)
      : b.hit
        ? 'Cut · Q' + (q - onset + 1)
        : 'After · Q' + (q - onset - model.length + 1),
  );
  write('ratio', r.baseline >= 1 ? percent(b.ratio) + ' of twin' : 'No baseline');
  const kg = (x) => fmt(x / 1000, 1) + ' kg C';
  for (const [id, x] of Object.entries({
    fresh: b.direct,
    fall: b.unused,
    return: b.shed,
    recycle: b.scavenged,
    bridge: b.via,
    take: b.allowed * 0.1,
  })) {
    el(id).setAttribute('stroke-width', 2 + Math.min(5, Math.sqrt(Math.max(0, x) / 1000)));
    el(id).setAttribute('opacity', x > 0.001 ? 1 : 0.12);
  }
  el('guild').setAttribute('opacity', model.web === 'chain' ? 0.18 : 1);
  colonies('litterDots', 82, 246, b.litter);
  colonies('eaters', 422, 246, b.film);
  write('freshC', kg(b.direct));
  write('scavC', kg(b.scavenged));
  write('viaC', kg(b.via));
  write(
    'flow',
    fmt(b.live / 1000) + ' kg of krill before harvest · ' + fmt(b.allowed / 1000) + ' kg caught',
  );
  write(
    'oxygenNote',
    'Scavengers use ' + fmt(b.filmGas / 1000) + ' of ' + fmt(b.oxygen / 1000) + ' kg O₂ this quarter.',
  );
  graph(q);
}
function graph(q) {
  const c = el('history'),
    g = c.getContext('2d');
  const w = c.clientWidth,
    h = c.clientHeight;
  if (!w) return;
  const scale = Math.min(devicePixelRatio, 2);
  c.width = w * scale;
  c.height = h * scale;
  g.scale(scale, scale);
  const list = Object.values(results).filter((r) => r.baseline >= 1);
  const top = Math.max(1.1, ...list.flatMap((r) => r.rows.map((b) => b.ratio * 1.04)));
  const x = (i) => 40 + (i * (w - 45)) / +el('quarter').max,
    y = (v) => h - 10 - (v / top) * (h - 20);
  g.font = '11px monospace';
  g.fillStyle = '#ffae7725';
  g.fillRect(x(onset - 0.5), 0, x(onset + model.length - 0.5) - x(onset - 0.5), h - 10);
  for (const v of [0, 0.5, 1]) {
    g.fillStyle = '#abc6cf';
    g.fillText(percent(v), 2, y(v) + 4);
    g.fillStyle = '#315261';
    g.fillRect(40, y(v), w - 41, 1);
  }
  for (const name of Object.keys(results).sort(
    (a, b) => Number(a === model.web) - Number(b === model.web),
  )) {
    const r = results[name];
    if (r.baseline < 1) continue;
    g.beginPath();
    for (const b of r.rows) g.lineTo(x(b.q), y(b.ratio));
    g.lineWidth = name === model.web ? 2.7 : 1.8;
    g.strokeStyle = colors[name];
    g.setLineDash(name === 'detritus' ? [4, 4] : name === 'chain' ? [8, 3] : []);
    g.stroke();
  }
  g.fillStyle = '#fff9';
  g.fillRect(x(q), 1, 1, h - 10);
  const selected = results[model.web];
  if (selected.baseline >= 1) {
    g.fillStyle = colors[model.web];
    g.beginPath();
    g.arc(x(q), y(selected.rows[q].ratio), 4, 0, 2 * Math.PI);
    g.fill();
  }
}
el('history').onclick = (e) => {
  stop();
  const q = ((e.offsetX - 40) / (el('history').clientWidth - 45)) * +el('quarter').max;
  el('quarter').value = Math.round(q);
  showQuarter(+el('quarter').value);
};
addEventListener('resize', () => {
  if (page === 'web') graph(lastQ);
});
player('recover', 'quarter', 'impact', () => onset, showQuarter, 4);
const show = {
  hunt: panel('hunt', 'run', runs, controls, hunting, hunt),
  web: panel('web', 'test', tests, { ...defaults, seed: catalog[0].seed }, feeding, experiment),
};
function openTab(name) {
  worker?.terminate();
  page = name;
  for (const k of Object.keys(show)) {
    el(k).hidden = k !== name;
    el(k + 'Tab').setAttribute('aria-pressed', k === name);
  }
  show[name]();
}
for (const k of Object.keys(show))
  el(k + 'Tab').onclick = () => {
    if (page !== k) openTab(k);
  };
openTab(page);
