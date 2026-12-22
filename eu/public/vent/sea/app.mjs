import { run, code, names, replay, sum, selection, context } from './case.mjs';
import { world, province, terrace, $, set, inks, tiles } from './map.mjs';
import { portrait, portraitSpan, renderPlate } from './tubes.mjs';
import stations from './tubes/stations.mjs';
import { reef } from '../field/reef.mjs';
let sim,
  choice,
  site = 19,
  year = 250,
  angle = 0,
  bores = false,
  heat = false,
  tube,
  gridPts = [],
  mapPts = [],
  web,
  origin,
  drag = false,
  redraw = 0,
  request = 0;
const initial = selection(new URLSearchParams(location.search));
let growthSeed = initial.seed;
const archive = new Map(),
  N = (n) => Math.round(n).toLocaleString('en-US');
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
function channel(i) {
  if (i < 0) return null;
  const key = sim.o.seed + '-' + year + '-' + i + '-' + growthSeed;
  if (!archive.has(key)) {
    if (archive.size >= 192) archive.delete(archive.keys().next().value);
    archive.set(key, replay(sim.frames[year][i], growthSeed));
  }
  return archive.get(key);
}
function paint() {
  const k = sim.frames[year][site].strain;
  const span = portraitSpan(tube);
  portrait($('tubes'), tube, k, angle, bores, span);
  if ($('view').open && tube) portrait($('inset'), tube, k, angle, false, span, false);
}
function info() {
  const state = context({ field: choice.id, year, site: code(site), seed: growthSeed });
  const address = '?' + state;
  history.replaceState(null, '', address);
  $('grow').href = $('lens').href = document.querySelector('[data-section="tube"]').href = '../' + address;
  $('openFlow').href = 'flow/' + address;
  document.querySelector('[data-section="range"]').href = 'range/' + address;
  const paired = choice.seed === 976 && year === 250 && stations[code(site)];
  $('compareTubes').hidden = !paired;
  document.querySelector('[data-section="tubes"]').hidden = !paired;
  $('compareTubes').href = document.querySelector('[data-section="tubes"]').href = paired
    ? 'tubes/' + address
    : 'tubes/';
  $('compareTubes').textContent = 'Test branching at ' + code(site) + ' →';
  state.delete('site');
  state.set('outlet', code(site));
  document.querySelector('[data-section="flow"]').href = 'flow/?' + state;
  const v = sim.frames[year][site],
    s = sim.R.sites[site],
    g = tube;
  $('lens').hidden = !g;
  set('selectedTube', code(site) + ' · ' + (names[v.strain] || 'Bare'));
  set('lensText', code(site) + ' · ' + (g ? g.mm.toFixed(1) + ' mm →' : 'Bare'));
  set('size', g ? g.mm.toFixed(1) + ' mm · Seed ' + growthSeed : '');
  set('grow', g ? 'Grow this tube →' : 'View outlet →');
  $('xray').disabled = !g;
  set(
    'tip',
    g
      ? bores
        ? 'Orange marks the bore. Gold marks connections.'
        : 'Color marks living bands. Grey marks exposed mineral.'
      : 'No colony at this outlet.',
  );
  set('kind', s.diffuse ? 'Diffuse seep' : 'Focused outlet');
  $('list').innerHTML = [
    ['Mineral height', v.height.toFixed(2) + ' m'],
    ['Krill at patch', (v.shoal / 1000).toFixed(2) + ' kg'],
    ['Inlet water', v.t.toFixed(1) + ' °C'],
    ['Open flow per path', v.feed.toFixed(3) + ' g/s'],
    ['Parallel paths', N(s.paths)],
    ['Builder cover', (v.cover * 100).toFixed(1) + '%'],
  ]
    .map(([a, b]) => '<div><small>' + a + '</small><b>' + b + '</b></div>')
    .join('');
  $('detail').innerHTML = g
    ? '<b>' +
      code(site) +
      ' · ' +
      names[v.strain] +
      '</b> at day ' +
      N(g.day) +
      '. ' +
      g.living +
      ' of ' +
      g.bands.length +
      ' bands alive, ' +
      g.forks +
      ' fork' +
      (g.forks === 1 ? '' : 's') +
      ' and ' +
      g.joins +
      ' fusion' +
      (g.joins === 1 ? '' : 's') +
      '.'
    : 'Bare mineral. No lineage occupies this patch in year ' + year + '.';
  $('outlet').value = site;
  set('place', code(site) + ' · ' + (names[v.strain] || 'Bare') + ' · Year ' + year);
}
function chart() {
  mapPts = terrace(sim, year, [], site, heat);
}
function choose(i, pan = false) {
  site = (i + 96) % 96;
  tube = channel(site);
  paint();
  chart();
  info();
  const frame = $('floor').parentElement;
  if (pan && frame.scrollWidth > frame.clientWidth)
    frame.scrollLeft = mapPts[site][0] * $('floor').clientWidth - frame.clientWidth / 2;
  if ($('view').open) syncScene();
}
function refresh() {
  set('yr', year);
  const f = sim.frames[year];
  const seeps = sum(f.map((v, i) => (sim.R.sites[i].diffuse ? v.shoal : 0))) / 1000;
  set(
    'hunt',
    'In this snapshot, ' +
      seeps.toFixed(1) +
      ' kg of the ' +
      (sim.sample[year].meanKrill / 1000).toFixed(1) +
      ' kg in residence are at diffuse seeps.',
  );
  $('outlet').innerHTML = f
    .map((b, i) => '<option value="' + i + '">' + code(i) + ' · ' + (names[b.strain] || 'Bare') + '</option>')
    .join('');
  choose(site, true);
}
function field(i, reset = false, selected = -1) {
  cancelAnimationFrame(request);
  const id = (i + 400) % 400;
  choice = tiles[id];
  gridPts = province(choice);
  if (!sim || sim.o.seed !== choice.seed) sim = run(choice.seed);
  if (reset) {
    angle = 0;
    heat = false;
    bores = false;
    growthSeed = 976;
    year = 250;
    $('year').value = year;
    $('reach').value = 2000;
    world();
    toggles();
  }
  const f = sim.frames[year];

  site = selected >= 0 ? selected : reset ? 19 : f.reduce((k, v, i) => (v.shoal > f[k].shoal ? i : k), 0);
  refresh();
}
function toggles() {
  set('heat', heat ? 'Show lineages' : 'Show heat');
  set('xray', bores ? 'Walls' : 'Bores');
  $('xray').setAttribute('aria-pressed', String(bores));
}
function bind(id, get, current, select, step) {
  const el = $(id);
  el.onclick = (e) => {
    const a = el.getBoundingClientRect(),
      x = e.clientX - a.left,
      y = e.clientY - a.top;
    const d = get().map((p) => Math.hypot(p[0] * a.width - x, p[1] * a.height - y));
    select(d.indexOf(Math.min(...d)));
  };
  el.onkeydown = (e) => {
    const dir = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: -step, ArrowDown: step }[e.key];
    if (!dir) return;
    e.preventDefault();
    select(current() + dir);
  };
}
bind(
  'shelf',
  () => gridPts,
  () => choice.id - 1,
  (i) => field(i),
  40,
);
bind(
  'floor',
  () => mapPts,
  () => site,
  (i) => choose(i, true),
  16,
);
$('different').onclick = () => field(choice.id);
$('heat').onclick = () => {
  heat = !heat;
  toggles();
  chart();
};
$('xray').onclick = () => {
  bores = !bores;
  toggles();
  info();
  paint();
};
$('outlet').onchange = (e) => choose(+e.target.value, true);
$('best').onclick = () =>
  choose(
    sim.frames[year].reduce((k, v, i, a) => (v.shoal > a[k].shoal ? i : k), 0),
    true,
  );
$('reset').onclick = () => field(192, true);
$('year').oninput = (e) => {
  const y = +e.target.value;
  set('yr', y);
  cancelAnimationFrame(request);
  request = requestAnimationFrame(() => {
    year = y;

    refresh();
  });
};
$('reach').oninput = world;
$('tubes').onpointerdown = (e) => {
  origin = e.clientX;
  drag = true;
  $('tubes').setPointerCapture(e.pointerId);
};
$('tubes').onlostpointercapture = () => (drag = false);
$('tubes').onpointermove = (e) => {
  if (!drag) return;
  angle += (e.clientX - origin) * 0.018;
  origin = e.clientX;
  cancelAnimationFrame(redraw);
  redraw = requestAnimationFrame(paint);
};
$('tubes').onkeydown = (e) => {
  if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
    e.preventDefault();
    angle += e.key === 'ArrowLeft' ? -0.2 : 0.2;
    paint();
  }
};
const scene = $('view');
function syncScene() {
  if (!web) return;
  paint();
  web.resize();
  web.set(sim);
  web.update(year, site);
  web.focus(site);
  web.orbit(0.92);
  web.zoom(0.16);
  web.paint(0);
}
function tick(t) {
  if (!scene.open || !web) return;
  if (web.dirty || !reduced) web.paint(t / 1000);
  requestAnimationFrame(tick);
}
$('dive').onclick = () => {
  scene.showModal();
  try {
    if (!web) web = reef($('sea'), (i) => choose(i, true), { decorative: false });
    syncScene();
    requestAnimationFrame(tick);
  } catch (e) {
    $('ocean').style.display = 'none';
    set('caption', 'This 3D view needs WebGL 2. The maps and tube specimens work without it.');
    for (let id of ['in', 'out', 'fit']) $(id).disabled = true;
  }
};
$('fit').onclick = () => syncScene();
$('in').onclick = () => web?.zoom(0.17);
$('out').onclick = () => web?.zoom(-0.2);
$('next').onclick = () => choose(site + 1, true);
$('close').onclick = () => scene.close();
function resize() {
  world();
  gridPts = province(choice);
  chart();
  paint();
  if (scene.open) web?.resize();
}
year = initial.year;
$('year').value = year;
field(initial.field - 1, false, Array.from({ length: 96 }, (_, i) => code(i)).indexOf(initial.site));
document.fonts.ready.then(resize);
let timer;
window.addEventListener('resize', () => {
  clearTimeout(timer);
  timer = setTimeout(resize, 90);
});
let generation = 0;
$('plate').onclose = () => generation++;
$('shut').onclick = () => $('plate').close();
$('all').onclick = async () => {
  const n = ++generation;
  $('census').hidden = true;
  $('census').style.display = 'none';
  $('save').disabled = true;
  set('loading', 'Regrowing the channels…');
  $('plate').showModal();
  const f = sim.frames[year],
    rows = [];
  for (let i = 0; i < 96; i++) {
    if (i % 6 === 0) {
      set('loading', 'Regrowing channels · ' + i + ' / 96');
      await new Promise((r) => requestAnimationFrame(r));
      if (n !== generation) return;
    }
    rows.push({ line: f[i].strain, g: channel(i) });
  }
  renderPlate(sim.o.seed, year, rows, growthSeed);
  $('census').hidden = false;
  $('census').style.display = 'block';
  $('save').disabled = false;
  set('loading', 'Select a specimen to inspect its outlet. Heights are in millimetres.');
};
$('save').onclick = () => {
  const a = document.createElement('a');
  a.href = $('census').toDataURL();
  a.download = 'Europa-1480-' + sim.o.seed + '-year-' + year + '-seed-' + growthSeed + '.png';
  a.click();
};
$('census').onclick = (e) => {
  const a = $('census').getBoundingClientRect(),
    i = Math.floor((((e.clientX - a.left) / a.width) * 2672 - 112) / 156),
    j = Math.floor((((e.clientY - a.top) / a.height) * 1800 - 276) / 228);
  if (i < 0 || i > 15 || j < 0 || j > 5) return;
  $('plate').close();
  choose(16 * j + i, true);
};
