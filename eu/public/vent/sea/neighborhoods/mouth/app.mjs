import { grow, at, duration, availability, bore } from './engine.mjs';
import { jets } from './jets.mjs';
import { illustration } from './plate.mjs';
import { experiment } from './settings.mjs';
const $ = (k) => document.getElementById(k),
  say = (k, v) => ($(k).textContent = v);
const q = new URLSearchParams(location.search);
const settings = experiment(q);
const year = /^\d{1,3}$/.test(q.get('year')) ? Math.min(300, +q.get('year')) : 250;
const layout = ['0', '120', '180', '240', 'spread'].includes(q.get('layout')) ? q.get('layout') : '180';
const balanced = q.get('balanced') === '1';
const touch = ['0', '0.75', '1'].includes(q.get('touch')) ? +q.get('touch') : 1;
const draw = illustration($('art'));
const pct = (x) => (100 * x).toFixed(x > 0 && x < 0.1 ? 1 : 0) + '%';
const power = (x) => (x >= 1000 ? (x / 1000).toFixed(2) + ' kW' : x.toFixed(x < 1 ? 3 : 1) + ' W');
const grams = (x) => (x * 12.011e-6).toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' g';
const cm = (x) => (x / 10).toFixed(1) + ' cm';
const worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
let s,
  sites,
  cache,
  top = false,
  playing = false,
  clock = 0,
  prev = 0,
  age = settings.day;
$('current').value = q.get('weather') === 'quiet' ? 'quiet' : 'swift';
$('pressure').value = settings.head;
$('goal').value = settings.goal * 100;
$('age').value = age;
let pendingUrl;
const stop = () => {
  playing = false;
  say('play', age >= duration ? 'Replay' : 'Grow');
};
function render() {
  if (!s) return;
  const day = +$('age').value,
    head = +$('pressure').value,
    weather = $('current').value,
    mode = settings.mode;
  const goal = +$('goal').value / 100;
  function calc(goal, mode = 'collar') {
    const key = [head, weather, goal, mode].join('/');
    if (!cache.has(key)) {
      if (cache.size >= 8) cache.delete(cache.keys().next().value);
      cache.set(key, grow(s, { head, weather, goal, mode }));
    }
    return at(cache.get(key), day);
  }
  const f = calc(goal, mode),
    plume = jets(s, f, weather, { touch });
  const bare = mode === 'bare';
  const base = new URLSearchParams({ layout, year, site: s.code, weather, balanced: +balanced, touch });
  $('map').href = '../?' + base;
  const params = base + '&' + new URLSearchParams({ head, day, mode, goal: Math.round(goal * 100) });
  $('dive').href = '../swim/?' + params + '&mouth=1';
  clearTimeout(pendingUrl);
  if (!playing && location.search !== '?' + params) {
    pendingUrl = setTimeout(() => window.history.replaceState(null, '', '?' + params), 120);
  }
  say(
    'place',
    s.code +
      '  /  ' +
      (layout === 'spread' ? 'TERRACE' : s.i < 48 ? 'ROOK RIFT' : 'SILL RING') +
      '  /  YR ' +
      year,
  );
  say('day', 'Day ' + day);
  say('phase', f.phase);
  say('pct', Math.round(100 * goal) + '%');
  say('pa', head + ' Pa');
  say('height', cm(f.h));
  say('catch', pct(f.captured));
  say('heat', pct(f.efficiency));
  const active = { bare, rim: !bare && goal === 0, seal: !bare && goal === 1, plan: top, section: !top };
  for (const id of Object.keys(active)) $(id).setAttribute('aria-pressed', active[id]);
  const targets = [...new Set([0, 0.9, 1, goal])].sort((a, b) => a - b);
  $('compare').innerHTML = targets
    .map((t) => {
      const v = calc(t);
      return (
        '<tr class="' +
        (!bare && t === goal ? 'active' : '') +
        '"><td>' +
        (t ? pct(t) : 'Open') +
        '</td><td>' +
        cm(v.h) +
        '</td><td>' +
        power(v.work) +
        '</td><td>' +
        grams(v.balance) +
        '</td></tr>'
      );
    })
    .join('');
  const best = targets.map((t) => [t, calc(t)]).sort((a, b) => b[1].balance - a[1].balance);
  say(
    'reading',
    s.strain < 0
      ? 'This spring had no resident. Select an occupied spring to grow a collar.'
      : Math.abs(best[0][1].balance - best.at(-1)[1].balance) < 1e-4
        ? 'The strategies are tied at this age. They build the same rim before closing the center.'
        : 'At day ' +
          day +
          ', ' +
          (best[0][0] === 0 ? 'the open rim' : pct(best[0][0]) + ' closure') +
          ' has the most unspent carbon among these targets. All start with two ducts on the same spring.',
  );
  say('inlet', f.q.toFixed(2) + ' g/s at ' + f.t.toFixed(1) + ' °C');
  say('watts', power(f.input));
  const parts = [
    ['Central bypass', f.direct],
    ['Duct exhaust', f.exhaust],
    ['Through the wall', f.transfer],
    ['  ↳ Chemical work', f.work],
  ];
  $('ledger').innerHTML = parts
    .map(([k, v], i) => {
      if (i < 3) $('bar').children[i].style.width = (100 * v) / (f.input || 1) + '%';
      return '<div class="row"><span>' + k + '</span><b>' + power(v) + '</b></div>';
    })
    .join('');
  const speed = (q, r) => (r ? ((1000000 * q) / (1030 * Math.PI * r * r)).toFixed(1) : '0');
  say(
    'flow',
    'The chamber holds ' +
      f.p.toFixed(2) +
      ' Pa above the bath. ' +
      f.bypass.toFixed(2) +
      ' g/s escapes through the center' +
      (f.aperture ? ' at ' + speed(f.bypass, f.aperture) + ' mm/s.' : '.') +
      (f.n ? ' Each duct carries ' + f.each.toFixed(3) + ' g/s at ' + speed(f.each, bore) + ' mm/s.' : ''),
  );
  say(
    'jet',
    'At 35 cm above the highest outlet, the jets have drawn in ' +
      (plume.entrained * 1000).toFixed(2) +
      ' L/s of seawater. Their combined mean is ' +
      plume.temperature.toFixed(1) +
      ' °C. The inlet’s thermal work limit is ' +
      power(availability(f.q, f.t)) +
      '.',
  );
  say(
    'assumption',
    'Map ' +
      s.code +
      ' had ' +
      s.paths +
      ' parallel paths and ' +
      power(s.W) +
      ' at year ' +
      year +
      '. Here the same source feeds one ' +
      (s.radius * 2).toFixed(1) +
      ' mm opening, sized at an assumed 12 mm/s. The cutaway shows two representative ducts. The top view shows every one.',
  );
  draw(s, f, plume, top);
  document.body.dataset.ready = 'true';
}
function select() {
  s = sites[+$('site').value];
  cache = new Map();
  stop();
  render();
}
worker.onerror = (e) => say('status', e.message || 'Could not load this spring.');
worker.onmessage = ({ data }) => {
  sites = data;
  worker.terminate();
  for (const s of sites) $('site').add(new Option(s.code + ' · ' + s.name, s.i));
  $('site').value = (sites.find((s) => s.code === q.get('site')) || sites[19]).i;
  select();
  $('status').hidden = true;
};
worker.postMessage({ layout, year, balanced });
$('site').onchange = select;
for (const k of ['bare', 'rim', 'seal'])
  $(k).onclick = () => {
    settings.mode = k === 'bare' ? 'bare' : 'collar';
    $('goal').value = k === 'seal' ? 100 : 0;
    render();
  };
for (const k of ['age', 'pressure', 'goal', 'current'])
  $(k).oninput = () => {
    if (k === 'age') {
      age = +$('age').value;
      stop();
    }
    if (k === 'goal') settings.mode = 'collar';
    render();
  };
$('plan').onclick = () => {
  top = true;
  render();
};
$('section').onclick = () => {
  top = false;
  render();
};
function tick(t) {
  if (!playing) return;
  if (t - prev > 60) {
    age = Math.min(duration, age + Math.min(160, t - clock) * 0.145);
    prev = clock = t;
    $('age').value = Math.floor(age);
    if (age >= duration) stop();
    render();
  }
  if (playing) requestAnimationFrame(tick);
}
$('play').onclick = () => {
  if (playing) {
    stop();
    render();
    return;
  }
  if (age >= duration || age === settings.day) age = 0;
  playing = true;
  prev = clock = performance.now();
  say('play', 'Pause');
  requestAnimationFrame(tick);
};
window.addEventListener('resize', render);
document.fonts.ready.then(render);
