import { R } from '../interior/model.mjs';
import { makeFigure } from '../interior/cutaway.mjs';
import {
  span,
  clamp,
  evolve,
  controls,
  defaults,
  parseConfig,
  events,
  presets,
  version,
} from './history.mjs';
import { templates, relief, column, latitude, longitude, width, height } from './terrain.mjs';
import { $, graphs, left, right, section, paintMap, historyPlot } from './charts.mjs';

const all = (selector) => document.querySelectorAll(selector);
const q = Object.fromEntries(new URLSearchParams(location.search));
function param(key, fallback, max) {
  return q[key] && Number.isFinite(+q[key]) ? clamp(Math.round(+q[key]), 0, max) : fallback;
}
let config = parseConfig({ ...(Object.hasOwn(presets, q.case) ? presets[q.case] : defaults), ...q });
let time = param('t', span, span),
  x = param('x', 262, width - 1),
  y = param('y', 116, height - 1);
let seed = param('seed', 1610, 999999);
let layer = q.layer === 'roof' ? 'roof' : 'floor',
  mode = Object.hasOwn(graphs, q.graph) ? q.graph : 'water';
let frames,
  fig,
  fields,
  grid = {},
  mapVisible = false,
  playing = false,
  drawnTime = -1,
  delay;
const image = new Image();
image.src = '/interior/hemispheres.jpg';
const times = all('.time');
const fmtAge = (t) => (t / 1000).toFixed(3);
function mark(group, key, value) {
  for (const b of $(group).children) b.setAttribute('aria-pressed', b.dataset[key] === value);
}
function fill(input) {
  input.style.setProperty('--percent', (100 * (input.value - input.min)) / (input.max - input.min) + '%');
}
function nameFor(c) {
  return Object.keys(presets).find((name) => Object.entries(presets[name]).every(([k, v]) => v === c[k]));
}
function paramSummary() {
  const name = nameFor(config);
  mark('cases', 'case', name);
  $('adjust').classList.toggle('custom', !name);
  for (const [key, [, unit]] of Object.entries(controls)) {
    const slider = $(key + 'Input');
    slider.value = config[key];
    fill(slider);
    $(key + 'Value').value = config[key] + ' ' + unit;
  }
}
for (const [key, [title, , lo, hi, step]] of Object.entries(controls)) {
  const label = document.createElement('label');
  const input = document.createElement('input'),
    output = document.createElement('output');
  Object.assign(input, { id: key + 'Input', type: 'range', min: lo, max: hi, step });
  input.setAttribute('aria-label', title);
  output.id = key + 'Value';
  output.htmlFor.add(input.id);
  label.append(title, output, input);
  $('params').append(label);
  input.oninput = () => {
    pause();
    config[key] = +input.value;
    paramSummary();
    clearTimeout(delay);
    delay = setTimeout(solve, 60);
  };
  input.onchange = () => {
    if (delay) solve();
  };
}
$('adjust').onclick = () => {
  const node = $('controls');
  node.hidden = !node.hidden;
  $('adjust').setAttribute('aria-expanded', !node.hidden);
};
function preset(name) {
  pause();
  config = { ...presets[name] };
  solve();
}
$('reset').onclick = () => preset('reference');
for (const b of $('cases').children) b.onclick = () => preset(b.dataset.case);
for (const b of $('graphs').children)
  b.onclick = () => {
    mode = b.dataset.graph;
    mark('graphs', 'graph', mode);
    historyPlot(frames, mode, time);
  };
for (const b of $('layers').children)
  b.onclick = () => {
    layer = b.dataset.layer;
    mark('layers', 'layer', layer);
    renderMap(true);
  };
function solve() {
  clearTimeout(delay);
  delay = null;
  config = parseConfig(config);
  paramSummary();
  frames = evolve(config);
  drawnTime = -1;
  const list = $('events');
  list.replaceChildren();
  for (const e of events(frames)) {
    const jump = document.createElement('button'),
      date = document.createElement('b');
    date.textContent = fmtAge(e.time) + ' Gyr';
    jump.append(date, ' ' + e.label);
    jump.onclick = () => seek(e.time);
    list.append(jump);
  }
  if (!list.childElementCount) list.textContent = 'No thresholds crossed in this run.';
  const s = frames.at(-1);
  const ice = s.ice >= 19 && s.ice <= 39,
    inertia = Math.abs(s.moment - 0.3547) <= 0.0024;
  $('comparison').textContent =
    'At 4.5 Gyr, ' +
    (s.ocean > 0
      ? 'liquid water is present. '
      : 'the water layer is frozen, in tension with magnetic induction. ') +
    'The ' +
    s.ice.toFixed(1) +
    ' km ice shell falls ' +
    (ice ? 'inside' : 'outside') +
    ' the Juno pure-ice range. The inertia factor of ' +
    s.moment.toFixed(4) +
    ' falls ' +
    (inertia ? 'inside' : 'outside') +
    ' the Galileo hydrostatic range.';
  $('balance').textContent =
    'The largest fractional energy residual in this run is ' +
    Math.max(...frames.map((s) => Math.abs(s.imbalance))).toExponential(2) +
    '. This checks the numerical budget only.';
  render();
}
function render() {
  const s = frames[time];
  $('age').textContent = fmtAge(time);
  $('stamp').textContent = fmtAge(time) + ' Gyr';
  for (const input of times) {
    input.value = time;
    fill(input);
    input.setAttribute('aria-valuetext', time + ' million years');
  }
  const rock = s.temperature.toFixed(0);
  $('rock').textContent = rock + ' K';
  $('melt').textContent = (s.melt * 100).toFixed(1) + '% melt proxy';
  $('convection').textContent = s.nu > 1 ? 'Possible' : 'Below onset';
  $('rayleigh').textContent = 'Ra ' + s.ra.toExponential(1) + ' / 1e8';
  $('flow').textContent = s.ocean <= 0 ? 'No ocean' : s.flow ? 'Possible' : 'Below onset';
  $('darcy').textContent = 'Raₚ ' + (s.ocean <= 0 ? '—' : s.darcy.toFixed(1)) + ' / 39.5';
  $('flux').textContent = s.rockFlux.toFixed(1) + ' mW/m²';
  $('surface').textContent = 'Surface ' + s.surfaceFlux.toFixed(1) + ' mW/m²';
  historyPlot(frames, mode, time);
  if (fig) {
    const depths = [0, s.ice, s.ice + s.ocean, R / 1000 - s.core, R / 1000];
    fig.setModel({ depths, radii: depths.map((km) => R - km * 1000) });
    fig.draw(null);
    $('globe').setAttribute(
      'aria-label',
      'Model cutaway, ' +
        s.ice.toFixed(1) +
        ' km ice, ' +
        s.ocean.toFixed(1) +
        ' km ocean, ' +
        s.core.toFixed(1) +
        ' km core radius.',
    );
  }
  if (mapVisible) renderMap();
}
function renderMap(force = false) {
  if (!fields) fields = templates(seed);
  const s = frames[time];
  if (force || time !== drawnTime) {
    grid = relief(fields, s, grid);
    paintMap(grid, layer, s);
    drawnTime = time;
  }
  section(grid, s, x, y);
  const params = stateParams();
  params.set('level', layer === 'roof' ? 'ice' : 'bed');
  $('toOcean').href = '/ocean/?' + params;
}
function playback(on) {
  playing = on;
  for (const b of all('.play')) {
    b.querySelector('use').setAttribute('href', on ? '#stop' : '#go');
    b.setAttribute('aria-label', on ? 'Pause history' : 'Play history');
    if (b.querySelector('span')) b.querySelector('span').textContent = on ? 'Pause' : 'Play';
  }
}
let animation;
function pause() {
  if (!playing) return;
  playback(false);
  cancelAnimationFrame(animation);
}
function seek(t) {
  pause();
  time = t;
  render();
}
function toggle() {
  if (playing) {
    pause();
    return;
  }
  if (time === span) time = 0;
  const begin = performance.now() - time * 5;
  let last = -100;
  playback(true);
  function update(now) {
    if (!playing) return;
    if (now - last >= 65) {
      time = clamp(Math.floor((now - begin) / 5), 0, span);
      last = now;
      render();
      if (time === span) {
        pause();
        return;
      }
    }
    animation = requestAnimationFrame(update);
  }
  animation = requestAnimationFrame(update);
}
for (const b of all('.play')) b.onclick = toggle;
for (const input of times) input.oninput = () => seek(+input.value);
$('start').onclick = () => seek(0);
$('end').onclick = () => seek(span);
function drag(node, fn) {
  const move = (e) => {
    const box = node.getBoundingClientRect();
    fn(e.clientX - box.left, e.clientY - box.top, box.width, box.height);
  };
  node.onpointerdown = (e) => {
    node.setPointerCapture(e.pointerId);
    move(e);
  };
  node.onpointermove = (e) => {
    if (node.hasPointerCapture(e.pointerId)) move(e);
  };
}
drag($('history'), (u, v, w) => seek(Math.round(span * clamp((u - left) / (w - left - right)))));
drag($('field'), (u, v, w, h) => {
  x = clamp(Math.floor((u / w) * width), 0, width - 1);
  y = clamp(Math.floor((v / h) * height), 0, height - 1);
  renderMap();
});
$('field').onkeydown = (e) => {
  const delta = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!delta) return;
  e.preventDefault();
  x = (x + delta[0] + width) % width;
  y = clamp(y + delta[1], 0, height - 1);
  renderMap();
};
$('reroll').onclick = () => {
  seed = (seed + 1) % 1000000;
  fields = null;
  $('seed').textContent = 'Seed ' + seed;
  renderMap(true);
};
function download(file, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }));
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
const headings = [
  'time_Myr',
  'rock_K',
  'base_K',
  'ice_km',
  'ocean_km',
  'core_radius_km',
  'rock_radius_km',
  'exterior_water_wt_pct',
  'bound_water_wt_pct',
  'metal_separated_fraction',
  'melt_proxy',
  'log10_eta_Pa_s',
  'Ra',
  'Nu',
  'Ra_p',
  'flow_possible',
  'inertia_factor',
  'rock_density_kg_m3',
  'rock_mW_m2',
  'surface_mW_m2',
  'radiogenic_GW',
  'tidal_GW',
  'eccentricity',
  'energy_residual',
  'tidal_TW_Gyr',
  'stir_Gyr',
];
$('csv').onclick = () => {
  if (delay) solve();
  const intro = ['version', ...Object.keys(config), ...headings].join(',');
  const prefix = [version, ...Object.values(config)].join(',') + ',';
  download(
    'europa-history.csv',
    [intro, ...frames.map((s) => prefix + Object.values(s).join(','))].join('\n'),
  );
};
$('grid').onclick = () => {
  if (delay) solve();
  renderMap();
  const s = frames[time];
  if (!s.ocean) return;
  const rows = [
    [
      'version',
      ...Object.keys(config),
      'seed',
      'time_Myr',
      'lat_deg',
      'lon_east_deg',
      'synthetic_floor_up_km',
      'synthetic_roof_up_km',
      'ice_km',
      'ocean_km',
      'rock_depth_km',
    ].join(','),
  ];
  const prefix = [version, ...Object.values(config), seed, time].join(',') + ',';
  for (let i = 0; i < width * height; i++) {
    const c = column(s, grid, i);
    rows.push(
      prefix +
        [
          latitude(Math.floor(i / width)),
          longitude(i % width),
          grid.floor[i],
          grid.roof[i],
          c.ice,
          c.gap,
          c.depth,
        ]
          .map((x) => x.toFixed(6))
          .join(','),
    );
  }
  download('synthetic-europa-' + seed + '-' + time + 'Myr.csv', rows.join('\n'));
};
function stateParams() {
  const name = nameFor(config);
  return new URLSearchParams({
    ...(name ? { case: name } : config),
    t: time,
    layer,
    graph: mode,
    seed,
    x,
    y,
  });
}
$('share').onclick = async () => {
  const url = location.origin + location.pathname + '?' + stateParams();
  try {
    await navigator.clipboard.writeText(url);
    $('share').querySelector('span').textContent = 'Copied';
    setTimeout(() => ($('share').querySelector('span').textContent = 'Share'), 1800);
  } catch {
    window.prompt('Copy this simulation link', url);
  }
};
mark('layers', 'layer', layer);
mark('graphs', 'graph', mode);
$('seed').textContent = 'Seed ' + seed;
$('reroll').title = 'Generate new terrain with the next seed';
if (!nameFor(config)) $('adjust').click();
solve();
new IntersectionObserver(
  ([item]) => {
    mapVisible = item.isIntersecting;
    if (mapVisible) renderMap();
  },
  { rootMargin: '150px' },
).observe($('geography'));
Promise.all([image.decode().catch(() => {}), document.fonts.ready]).then(() => {
  fig = makeFigure($('globe'), image);
  render();
});
window.addEventListener('resize', render);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
