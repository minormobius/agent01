import { grow, defaults } from './model.mjs';
import { paint } from './scene.mjs';
const el = (id) => document.getElementById(id);
const set = (id, v) => (el(id).textContent = v);
const num = (v, n = 1) => v.toFixed(n);
const years = (y) => Math.round(y).toLocaleString('en-US') + ' yr';
const meters = (h) => h + ' m';
const read = () =>
  Object.fromEntries(
    Object.keys(defaults).map((k) => [k, typeof defaults[k] === 'number' ? +el(k).value : el(k).value]),
  );
const presets = { base: { feed: 'one' }, split: { design: 'split' }, core: {}, leaky: { leak: 0.5 } };
const level = el('level');
let t, timer;
function sync() {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(t.o)) if (v !== defaults[k]) q.set(k, v);
  if (+level.value !== Math.min(240, t.points.length - 1)) q.set('height', +level.value / 4);
  history.replaceState(null, '', q.size ? '?' + q : location.pathname);
}
function show(index) {
  level.value = index;
  const p = t.points[+level.value],
    s = t.s;
  paint(el('scene'), t, p);
  set('elapsed', years(p.years));
  set('height', meters(p.h));
  set('temp', num(p.topT) + ' °C');
  set(
    'now',
    p.live
      ? 'The tip pays for its tissue. ' +
          p.active +
          ' of 150 mm cover local upkeep. The crown produces ' +
          num(p.work, 2) +
          ' W of chemical work.'
      : 'Only the mineral structure continues here. The tip has fallen below upkeep. No new colony is seeded.',
  );
  const table = (id, rows) =>
    (el(id).innerHTML = rows
      .map((row) => '<tr>' + row.map((v) => '<td>' + v + '</td>').join('') + '</tr>')
      .join(''));
  table('streams', [
    ['Available at bed', num(s.q) + ' g/s', num(s.W / 1000, 2) + ' kW'],
    ['Into tower', num(p.q, 2) + ' g/s', num((4 * p.q * (s.t - 4)) / 1000, 2) + ' kW'],
    ['Into crown', num(p.topQ, 2) + ' g/s', num(p.topW / 1000, 2) + ' kW'],
    ['Out to sea', num(p.topQ, 2) + ' g/s', num((4 * p.topQ * (p.out - 4)) / 1000, 2) + ' kW'],
  ]);
  table('rock', [
    ['Mineral mass', p.mass < 1000 ? num(p.mass) + ' kg' : num(p.mass / 1000) + ' t'],
    ['Retained calcite', num(p.deposit, 2) + ' kg/yr'],
    ['Surface repairs', num(p.repair, 2) + ' kg/yr'],
    ['Net advance', num((1000 * p.kgY) / p.kgM, 2) + ' mm/yr'],
    ['Load safety factor', num(p.safety, 2)],
  ]);
  set(
    'cost',
    p.h && p.kgY > 0
      ? 'Surface loss of ' +
          num(p.wearLimit, 2) +
          ' µm/yr would consume all new stone at this height. The load calculation requires a safety factor of at least 2.'
      : 'A functioning starter crown is supplied at the seabed. The clock counts new mineral above it.',
  );
}
function pause() {
  cancelAnimationFrame(timer);
  timer = null;
  set('play', '▶ Grow');
}
function run(index) {
  pause();
  t = grow(read());
  const { o, points, s, top, liveTop } = t;
  level.max = points.length - 1;
  const target = points[240];
  const reason = {
    load: 'The next lift fails the load test.',
    wear: 'Surface repairs use all new mineral.',
    mixing: 'The mixed water supplies no more calcite.',
    'study limit': 'The calculation stops at 80 m.',
  }[t.stop];
  set('verdict', !target ? 'Below target' : target.live ? 'Living at 60 m' : 'Stone at 60 m');
  set(
    'headline',
    target ? years(target.years) + ' to 60 m' : top.h ? 'Stops at ' + meters(top.h) : 'No mineral growth',
  );
  set(
    'finding',
    (!target
      ? reason
      : target.live
        ? 'The crown stays productive up to ' + meters(liveTop) + '.'
        : 'The growing tip last paid upkeep at ' + meters(liveTop) + '.') +
      (target ? ' The mineral column reaches ' + meters(top.h) + '. ' + reason : ''),
  );
  set(
    'source',
    num(s.t) +
      ' °C fluid enters ' +
      (o.design === 'core'
        ? 'one 50 mm bore, then divides into ' + s.n + ' fine tubes at the crown.'
        : s.n + ' exposed 5 mm bores at the bed.') +
      ' The surrounding ocean is 4 °C.',
  );
  set('end', meters(top.h));
  set('live', (liveTop === 80 ? '≥ ' : '') + meters(liveTop));
  set('width', num(o.radius, 2) + ' m');
  set('lost', num(o.leak, 2) + '%');
  set('wearout', o.wear + ' µm');
  el('k').disabled = o.design === 'split';
  el('target').disabled = !target;
  level.disabled = el('play').disabled = points.length < 2;
  for (const [id, v] of Object.entries(presets)) {
    const spec = { ...defaults, ...v };
    el(id).setAttribute(
      'aria-pressed',
      Object.keys(o).every((k) => o[k] === spec[k]),
    );
  }
  show(index ?? 240);
  sync();
}
function configure(values) {
  for (const [key, d] of Object.entries(defaults)) {
    const control = el(key),
      v = values[key];
    control.value = d;
    if (
      v != null &&
      (control.type === 'range'
        ? Number.isFinite(+v) && +v >= +control.min && +v <= +control.max
        : Array.from(control.options).some((o) => o.value === String(v)))
    )
      control.value = v;
  }
}
for (const k of Object.keys(defaults)) {
  el(k).oninput = () => run();
}
for (const [id, v] of Object.entries(presets))
  el(id).onclick = () => {
    configure(v);
    run();
  };
level.oninput = () => {
  pause();
  show(+level.value);
};
level.onchange = sync;
el('target').onclick = () => {
  pause();
  show(240);
  sync();
};
el('play').onclick = () => {
  if (timer) {
    pause();
    sync();
    return;
  }
  let start = performance.now(),
    i = 0;
  set('play', 'Ⅱ Pause');
  function tick(now) {
    const year = (t.top.years * (now - start)) / 12000;
    let changed = false;
    while (i < t.points.length - 1 && t.points[i + 1].years <= year) {
      i++;
      changed = true;
    }
    if (changed) show(i);
    if (i >= t.points.length - 1) {
      pause();
      sync();
      return;
    }
    timer = requestAnimationFrame(tick);
  }
  show(0);
  timer = requestAnimationFrame(tick);
};
const q = Object.fromEntries(new URLSearchParams(location.search));
configure(q);
run(Number.isFinite(+q.height) ? Math.round(+q.height * 4) : 240);
el('lab').hidden = false;
