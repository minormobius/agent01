import { family } from './family.mjs';
import { valid, withoutTiers } from './radial.mjs';
import { forms } from './branch.mjs';
import { grow, at, duration, availability, bore } from './engine.mjs';
import { jets } from './jets.mjs';
import { illustration } from './plate.mjs';
import { experiment } from './settings.mjs';
const $ = (k) => document.getElementById(k),
  say = (k, v) => ($(k).textContent = v);
const descriptions = {
  roots: 'Basal filters supply carbon to the straight chimney.',
  fan: 'The same roots feed a crown that spreads away from the plume.',
  fork: 'Each flue can split in two, adding surface and flow resistance.',
  web: 'Filter bridges connect nearby forks and collect carbon from the current.',
};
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
$('spread').value = settings.spread * 100;
$('uptake').value = settings.efficiency * 100;
let pendingUrl;
const lab = family(settings, render, () => s);
const auto = settings.form === 'evolve' && !valid(q.get('genes')) && settings.mode !== 'bare';
$('breed').disabled = true;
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
  const form = settings.form,
    spread = +$('spread').value / 100,
    efficiency = +$('uptake').value / 100;
  const extended = form !== 'collar';
  const compareForms = extended && mode !== 'bare';
  const evolved = form === 'evolve';
  const show = Object.keys(forms);
  if (evolved) show.push('evolve');
  function calc(
    goal,
    mode = 'collar',
    morph = form,
    genes = morph === 'evolve' ? settings.genes : undefined,
  ) {
    const days = day <= 1095 ? 1095 : duration;
    const key = [head, weather, goal, mode, morph, spread, efficiency, genes, days].join('/');
    if (!cache.has(key)) {
      if (cache.size >= 12) cache.delete(cache.keys().next().value);
      cache.set(key, grow(s, { head, weather, goal, mode, form: morph, spread, efficiency, genes, days }));
    }
    return at(cache.get(key), day);
  }
  const f = calc(goal, mode),
    plume = jets(s, f, weather, { touch });
  const bare = mode === 'bare';
  const base = new URLSearchParams({ layout, year, site: s.code, weather, balanced: +balanced, touch });
  $('map').href = '../?' + base;
  const params =
    base +
    '&' +
    new URLSearchParams({
      head,
      day,
      mode,
      goal: Math.round(goal * 100),
      form,
      ...(evolved && settings.genes ? { genes: settings.genes } : {}),
      spread: Math.round(spread * 100),
      uptake: Math.round(efficiency * 100),
    });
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
  const tree = f.tree;
  const diagram = Boolean(tree);
  document.body.classList.toggle('branch', diagram);
  $('growth').hidden = $('rootsLedger').hidden = !extended;
  $('base').hidden = !diagram;
  if (!diagram && top === 'root') top = false;
  const slice = lab.update(f);
  say('heading', evolved ? 'Radial roots' : diagram ? 'Roots & crown' : 'A living vent');
  say('section', diagram ? 'Side' : 'Section');
  $('key').innerHTML = diagram
    ? '<i></i>Chimney<i></i>Roots<i></i>Bridges'
    : '<i></i>Hot water<i></i>Living wall<i></i>Mixing';
  say('description', descriptions[form] || '');
  say('bias', pct(spread));
  say('fraction', pct(efficiency));
  say(
    'warning',
    diagram || !extended
      ? ''
      : bare
        ? 'Choose a rim or a seal to restore living ducts.'
        : s.strain < 0
          ? 'Choose an occupied spring to grow roots.'
          : f.dead
            ? 'Only the mineral skeleton remains.'
            : evolved
              ? 'The colony has yet to put out roots.'
              : 'Roots start at 6 cm of duct length. Try the fast current or allow more time.',
  );
  say('height', cm(f.h));
  say('middle', compareForms ? 'Work' : 'Flow inside');
  say('last', compareForms ? 'Spare C' : 'Heat across');
  say('catch', compareForms ? power(f.work) : pct(f.captured));
  say('heat', compareForms ? grams(f.balance) : pct(f.efficiency));
  const active = {
    bare,
    rim: !bare && goal === 0,
    seal: !bare && goal === 1,
    plan: top === true,
    base: top === 'root',
    section: !top,
  };
  for (const key of Object.keys(forms)) active[key] = form === key;
  for (const id of Object.keys(active)) $(id).setAttribute('aria-pressed', active[id]);
  const targets = compareForms ? show : [...new Set([0, 0.9, 1, goal])].sort((a, b) => a - b);
  const rows = targets.map((t) => [
    compareForms ? forms[t] || 'Radial' : t ? pct(t) : 'Open',
    compareForms ? calc(goal, 'collar', t) : calc(t, 'collar', 'collar'),
    compareForms ? t === form : !bare && t === goal,
  ]);
  const control = evolved && compareForms && s.strain >= 0 ? withoutTiers(settings.genes) : null;
  $('matched').hidden = !control || control === settings.genes;
  if (!$('matched').hidden) {
    const paired = new URLSearchParams(params);
    paired.set('genes', control);
    $('controlLink').href = '?' + paired;
    rows.push(['No tiers', calc(goal, 'collar', form, control), false]);
  }
  say('target', compareForms ? 'Growth' : 'Target');
  $('compare').innerHTML = rows
    .map(
      ([label, v, active]) =>
        '<tr class="' +
        (active ? 'active' : '') +
        '"><td>' +
        label +
        '</td><td>' +
        cm(v.h) +
        '</td><td>' +
        power(v.work) +
        '</td><td>' +
        grams(v.balance) +
        '</td></tr>',
    )
    .join('');
  const best = rows.slice().sort((a, b) => b[1].balance - a[1].balance);
  say(
    'reading',
    s.strain < 0
      ? 'There was no resident at this spring.'
      : Math.abs(best[0][1].balance - best.at(-1)[1].balance) < 1e-4
        ? 'The strategies are tied at this age. They begin with the same two ducts.'
        : 'At day ' +
          day +
          ', ' +
          best[0][0] +
          (compareForms ? '' : ' target') +
          ' has the most unspent carbon in this comparison. All start with two ducts on the same spring.',
  );
  if (extended) {
    const stats = [
      ['Hot wall area', (f.area / 100).toFixed(1) + ' cm²'],
      ['Collector area', ((tree?.area || 0) / 100).toFixed(1) + ' cm²'],
      ['Forks / bridges', (tree?.fork ? f.n : 0) + ' / ' + (tree?.bridges || 0)],
      ['Flow through ducts', pct(f.captured)],
      ['Heat through wall', pct(f.efficiency)],
      ['Local carbon used', Math.max(0, f.work / 0.48 - f.used).toFixed(2) + ' µmol/s'],
      ['Imported carbon used', f.used.toFixed(2) + ' µmol/s'],
      ['Transport cost', power(f.pumping)],
    ];
    $('collection').innerHTML = stats
      .map(([a, b]) => '<div class="row"><span>' + a + '</span><b>' + b + '</b></div>')
      .join('');
    say(
      'collectorNote',
      tree && !f.dead
        ? 'The filters could supply ' +
            f.imported.toFixed(2) +
            ' µmol/s after overlap. Upstream filters reduce what downstream surfaces can catch by ' +
            pct(tree.shadow) +
            ' overall.'
        : 'No active collectors.',
    );
  }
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
      (f.n
        ? ' Each basal duct carries ' + f.each.toFixed(3) + ' g/s at ' + speed(f.each, bore) + ' mm/s.'
        : ''),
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
      ' mm opening, sized at an assumed 12 mm/s. The top view shows every outlet.',
  );
  draw(s, f, plume, top, slice);
  document.body.dataset.ready = 'true';
}
function select() {
  s = sites[+$('site').value];
  lab.reset();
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
  if (auto) lab.start(valid(q.get('parent')) ? q.get('parent') : null);
  $('status').hidden = true;
};
worker.postMessage({ layout, year, balanced });
$('site').onchange = select;
for (const k of ['bare', 'rim', 'seal'])
  $(k).onclick = () => {
    lab.reset();
    settings.mode = k === 'bare' ? 'bare' : 'collar';
    $('goal').value = k === 'seal' ? 100 : 0;
    render();
  };
for (const key of Object.keys(forms))
  $(key).onclick = () => {
    lab.stop();
    settings.form = key;
    if (settings.mode === 'bare') {
      settings.mode = 'collar';
      $('goal').value = 100;
    }
    render();
  };
$('base').onclick = () => {
  top = 'root';
  render();
};
let delay;
for (const k of ['age', 'pressure', 'goal', 'current', 'spread', 'uptake'])
  $(k).oninput = () => {
    if (k === 'age') {
      age = +$('age').value;
      stop();
    }
    if (k !== 'age') lab.reset();
    if (k === 'goal') settings.mode = 'collar';
    clearTimeout(delay);
    if (settings.form !== 'collar' && ['pressure', 'goal', 'spread', 'uptake'].includes(k)) {
      $({ pressure: 'pa', goal: 'pct', spread: 'bias', uptake: 'fraction' }[k]).textContent =
        $(k).value + (k === 'pressure' ? ' Pa' : '%');
      delay = setTimeout(render, 90);
    } else render();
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
