import { run, code, names, selection, context, replay, district } from './sea/case.mjs';
import { portrait, portraitSpan } from './sea/tubes.mjs';
import { inks } from './sea/map.mjs';
import stations from './sea/tubes/stations.mjs';
const $ = (id) => document.getElementById(id);
const q = new URLSearchParams(location.search),
  spec = selection(q),
  tile = district()[spec.field - 1];
const terrain = run(tile.seed),
  sites = terrain.frames[spec.year];
let record = [],
  end,
  line,
  day,
  angle = 0,
  bores = false,
  animation,
  span,
  source;
const canvas = $('specimen');
for (const [i, v] of sites.entries()) {
  const name = code(i);
  $('site').add(new Option(name + ' · ' + (names[v.strain] || 'Bare mineral'), name));
}
$('site').value = spec.site;
function links() {
  const ctx = context(spec);
  const update = (id, url) => {
    $(id).href = url;
    document.querySelector('[data-section="' + id + '"]').href = url;
  };
  $('field').href = 'sea/?' + ctx;
  document.querySelector('[data-section="sea"]').href = $('field').href;
  update('flow', 'sea/flow/?' + ctx);
  update('range', 'sea/range/?' + ctx);
  const comparable = tile.seed === 976 && spec.year === 250 && stations[spec.site];
  $('compare').hidden = !comparable;
  const test = document.querySelector('[data-section="tubes"]');
  test.hidden = !comparable;
  if (comparable) test.href = 'sea/tubes/?' + ctx;
  if (comparable) {
    $('compare').href = 'sea/tubes/?' + ctx;
    $('compare').textContent = 'Test branching at ' + spec.site + ' →';
  }
  history.replaceState(null, '', '?' + ctx);
}
function draw() {
  if (!end) {
    canvas.getContext('2d').clearRect(0, 0, canvas.width, canvas.height);
    return;
  }
  portrait(canvas, record[day], line, angle, bores, span);
}
function stop() {
  cancelAnimationFrame(animation);
  animation = 0;
  $('play').textContent = 'Grow';
}
function show(d) {
  if (!end) return;
  day = Math.min(Math.max(0, d), end.day);
  const f = record[day];
  $('time').value = day;
  $('day').textContent = 'Day ' + day.toLocaleString('en-US');
  $('height').textContent = f.mm.toFixed(1) + ' mm';
  $('count').textContent =
    f.forks + ' fork' + (f.forks === 1 ? '' : 's') + ' · ' + f.joins + ' fusion' + (f.joins === 1 ? '' : 's');
  $('stone').textContent = (f.deposited / 1000).toFixed(2) + ' g';
  $('oxygen').textContent = (f.oxygen / 1000).toFixed(2) + ' mmol';
  const stage =
    day === 0
      ? 'The supplied collar has three living bands.'
      : f.living === 0
        ? 'The colony has lost all living tissue.'
        : !f.tips
          ? 'The tips are dead. ' + f.living + ' bands still have living tissue.'
          : f.bands.length === 3
            ? 'The colony is accumulating material for its first extension.'
            : f.tips +
              ' living tip' +
              (f.tips === 1 ? '' : 's') +
              ' fed by ' +
              (f.flow * 1000).toFixed(1) +
              ' mg/s of hot water.';
  if ($('story').textContent !== stage) $('story').textContent = stage;
  for (const b of $('steps').children) b.setAttribute('aria-pressed', +b.dataset.day === day);
  draw();
}
function load() {
  stop();
  angle = 0;
  bores = false;
  mode();
  spec.site = $('site').value;
  source = sites[$('site').selectedIndex];
  line = source.strain;
  links();
  $('identity').textContent =
    'Terrace ' + tile.seed + ' / Year ' + spec.year + ' / ' + spec.site + ' / Seed ' + spec.seed;
  $('hot').textContent = source.t.toFixed(1) + ' °C';
  record = [];
  end = replay(source, spec.seed, { record });
  $('steps').replaceChildren();
  for (const key of ['bore', 'time', 'play']) $(key).disabled = !end;
  $('status').hidden = !!end;
  if (!end) {
    for (const id of ['stone', 'oxygen', 'height', 'day', 'count', 'outcome']) $(id).textContent = '—';
    $('status').textContent = 'Bare outlet';
    $('story').textContent =
      'No colony occupies this outlet in the selected year. Choose another outlet to grow a tube.';
    $('time').value = 0;
    draw();
    return;
  }
  span = portraitSpan(end);
  document.documentElement.style.setProperty('--species', inks[line]);
  $('time').max = end.day;
  const events = [
    ['Collar', 0],
    ['Extend', record.find((f) => f.bands.length > 3)?.day],
    ['Fork', record.find((f) => f.forks)?.day],
    ['Fuse', record.find((f) => f.joins)?.day],
    ['End', end.day],
  ];
  for (const [title, d] of events.filter((a) => a[1] != null).sort((a, b) => a[1] - b[1])) {
    const b = document.createElement('button');
    b.textContent = title;
    b.dataset.day = d;
    b.onclick = () => {
      stop();
      show(d);
    };
    $('steps').append(b);
  }
  const reason = {
    failure: 'The model stops at the first predicted structural failure.',
    extinct: 'All tissue has died.',
    blocked: 'No growing tip has a clear path.',
    pause: 'The tube has gone a year without adding a band.',
    horizon: 'The growth trial reached its time limit.',
    'tip loss': 'All growing tips have died, but tissue survives on the wall.',
  };
  $('outcome').textContent =
    'At ' +
    spec.site +
    ', the ' +
    names[line] +
    ' form reaches ' +
    end.mm.toFixed(1) +
    ' mm by day ' +
    end.day.toLocaleString('en-US') +
    '. ' +
    reason[end.reason];
  show(end.day);
}
function mode() {
  $('bore').setAttribute('aria-pressed', bores);
  $('bore').textContent = bores ? 'Show wall' : 'Show bore';
  $('legend').classList.toggle('bores', bores);
  $('legend').firstElementChild.textContent = bores ? 'Flow path' : 'Living wall';
}
$('site').onchange = load;
$('bore').onclick = () => {
  bores = !bores;
  mode();
  draw();
};
$('time').oninput = () => {
  stop();
  show(+$('time').value);
};
$('play').onclick = () => {
  if (animation) {
    stop();
    return;
  }
  if (day >= end.day) show(0);
  $('play').textContent = 'Pause';
  let last = performance.now(),
    t = day;
  function play(now) {
    const elapsed = Math.min(100, now - last);
    last = now;
    t += elapsed * (t > end.last + 10 ? 0.32 : 0.046);
    const d = Math.floor(t);
    if (d !== day) show(d);
    if (day === end.day) stop();
    else animation = requestAnimationFrame(play);
  }
  animation = requestAnimationFrame(play);
};
let x;
canvas.onpointerdown = (e) => {
  x = e.clientX;
  canvas.setPointerCapture(e.pointerId);
};
canvas.onpointermove = (e) => {
  if (canvas.hasPointerCapture(e.pointerId)) {
    angle += (e.clientX - x) * 0.018;
    x = e.clientX;
    draw();
  }
};
canvas.onkeydown = (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    angle += e.key === 'ArrowRight' ? 0.2 : -0.2;
    draw();
  }
};
new ResizeObserver(draw).observe(canvas);
load();
document.fonts.ready.then(draw);
