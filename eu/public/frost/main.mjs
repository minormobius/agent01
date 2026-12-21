import { steps, day, sky, wrap, clip } from './thermal.mjs';
import { globe, W, H, index, lat, lon, attrition } from './globe.mjs';
import { span, center, settings, encode, context, sensitivity, skin } from './patch.mjs';
import { field, layers, tempAt, direct, plot } from './map.mjs';
import { presets, locationModel } from './place.mjs';
import { frame } from '../surface/world.mjs';
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search),
  q = Object.fromEntries(params);
const int = (k, lo, hi, d) => (Number.isInteger(+q[k]) ? clip(+q[k], lo, hi) : d);
let opts = settings(params),
  global = q.scope === 'world',
  key = Object.hasOwn(layers, q.layer) ? q.layer : global ? 'temp' : 'sun';
let la = Number.isFinite(+q.lat) ? clip(+q.lat, -90, 90) : presets.inset[1];
let lo = Number.isFinite(+q.lon) ? wrap(+q.lon) : presets.inset[2];
let pin =
  Object.entries(presets).find(([, p]) => Math.abs(la - p[1]) < 1e-6 && Math.abs(lo - p[2]) < 1e-6)?.[0] ||
  'custom';
let t = int('t', 0, steps - 1, q.lat == null ? 89 : Math.round((wrap(-lo - 44) / 360) * steps) % steps);
let id = int('cell', 0, span * span - 1, center),
  r,
  model,
  localFrame,
  grid,
  bounds,
  worker,
  run = 0,
  timer;
const colors = {};
const styles = {
  shear: 'Ice in motion',
  smooth: 'Smooth survey',
  linear: 'Bilinear fit',
  quiet: 'Low relief',
  chaos: 'Rubble fields',
  broken: 'Fractured ice',
};
const fmt = (x, d = 1) => x.toFixed(d),
  pct = (x) => fmt(x * 100, 0) + '%';
function number(x) {
  if (!x) return '0';
  return Math.abs(x) < 0.001 ? x.toExponential(1).replace('e-', 'e−') : x.toPrecision(3);
}
const signed = (v) => (v < 0 ? '−' + number(-v) : '+' + number(v));
const coord = (a, l) => fmt(Math.abs(a), 5) + '° ' + (a < 0 ? 'S' : 'N') + ' · ' + fmt(l, 5) + '° E';
const select = (id, label, value) => $(id).add(new Option(label, value));
for (const [name, p] of Object.entries(presets)) select('place', p[0], name);
select('place', 'Map pin', 'custom');
$('place').lastChild.disabled = true;
function point(k) {
  if (global) return [lat(k), lon(k)];
  const m = (span - 1) / 2;
  return localFrame.coords(
    model.x + ((k % span) - m) * opts.spacing,
    model.z + (Math.floor(k / span) - m) * opts.spacing,
  );
}
function locationQuery() {
  const base = { lat: la, lon: lo, t, layer: key, scope: global ? 'world' : 'terrain', ...encode(opts) };
  if (!global) {
    Object.assign(base, { cell: id, style: model.style, seed: model.seed }, model.experiment);
    if (model.site) base.site = model.site.id;
  }
  return base;
}
function links() {
  if (!r) return;
  const loc = locationQuery();
  history.replaceState(null, '', '?' + new URLSearchParams(loc) + location.hash);
  linkWalk(loc);
}
function linkWalk(loc) {
  const [a, l] = point(id);
  const walk = { ...loc, lat: a.toFixed(8), lon: l.toFixed(8), frost: 1, phase: t };
  if (!global) {
    walk.frame = model.origin.join(',');
    walk.anchor = la + ',' + lo;
  }
  $('walk').href = '/surface/?' + new URLSearchParams(walk);
}
function drawLayer() {
  $('layer').value = key;
  const [, stops, min, max, text] = layers[key];
  $('min').textContent = min;
  $('max').textContent = max;
  $('ramp').style.background = 'linear-gradient(90deg,' + stops.join(',') + ')';
  $('hint').textContent =
    text + (['temp', 'sun'].includes(key) ? '' : ' The clock changes the temperature readout.');
  if (r) paint();
}
function paint() {
  if (!r) return;
  const [a, l] = point(id),
    s = sky(a, l, (360 * t) / steps, opts.eclipse, 360 / steps);
  field($('map'), r, key, t, id);
  plot($('plot'), r, id, t, bounds);
  $('temp').textContent = fmt(tempAt(r, id, t)) + ' K';
  const local = wrap(Math.round(s.hour * 60), 1440);
  const label =
    s.up <= 0 ? 'Night' : s.sun === 0 ? 'Eclipse' : direct(r, id, t) === 0 ? 'Local shade' : 'Sunlit';
  $('state').textContent =
    String(Math.floor(local / 60)).padStart(2, '0') +
    ':' +
    String(local % 60).padStart(2, '0') +
    ' · ' +
    label;
  $('orbit').textContent = fmt(((t / steps) * day) / 3600) + ' h · Sun ' + fmt(s.el, 0) + '°';
  $('clock').value = t;
  $('clock').setAttribute('aria-valuetext', $('orbit').textContent);
}
function inspect() {
  if (!r) return;

  const [a, l] = point(id),
    mapped = global ? !!r.mapped[id] : r.ctx.mapped;
  const dose = global ? r.dose[id] : r.ctx.dose;
  $('coords').textContent = coord(a, l);
  $('site').textContent = global ? 'Planetary cell' : presets[pin]?.[0].split(' · ')[0] || 'Local ice';
  $('high').textContent = fmt(r.high[id]) + ' K';
  $('low').textContent = fmt(r.low[id]) + ' K';
  $('shade').textContent = global ? '—' : pct(r.shade[id]);
  $('view').textContent = global ? '100%' : pct(r.view[id]);
  $('sinter').textContent = pct(r.sinter[id]);
  $('loss').textContent = '−' + number(r.loss[id]) + ' µm';
  $('arrival').textContent = '+' + number(r.arrival[id]) + ' µm';
  $('erosion').textContent = '−' + number(attrition(dose)) + ' µm';
  $('net').textContent = signed(r.net[id]) + ' µm';
  $('crystal').textContent = pct(r.crystal[id]);
  $('properties').textContent =
    'Bond albedo ' +
    fmt(r.albedo[id], 3) +
    ' · Thermal inertia ' +
    fmt(r.gamma[id], 0) +
    ' J m⁻² K⁻¹ s⁻½. ' +
    (mapped
      ? 'Base values estimated from the Galileo figure.'
      : 'Outside the digitized data. Base values use a hemispheric trend.');
  const mix = skin(r.loss[id], r.arrival[id], dose);
  $('skin').textContent =
    '100-year illustration · ' +
    pct(mix.fresh) +
    ' of the top 10 µm came from returning water. A layer starting at 2% nonvolatile residue reaches ' +
    fmt(100 * mix.salt, 2) +
    '%' +
    (mix.salt >= 0.25 ? ' (model cap)' : '') +
    '.';
  bounds = global ? null : sensitivity(grid, r.ctx, id).bounds;
  $('band').textContent =
    'Amber marks direct light' +
    (opts.eclipse ? ', lavender marks Jupiter’s eclipse' : '') +
    '. ' +
    (global
      ? 'Select a cell and trace terrain to see local uncertainty.'
      : 'The teal band spans nine assumptions, varying albedo by ±0.03 and inertia by ±25%.');
  $('range').textContent = '';
  if (bounds) {
    const range = (k, f) =>
      f(Math.min(...bounds.map((b) => b[k]))) + ' to ' + f(Math.max(...bounds.map((b) => b[k])));
    $('range').textContent =
      'Across the nine cases, peak temperature ranges from ' +
      range('high', fmt) +
      ' K and thermal loss from ' +
      range('loss', number) +
      ' µm/yr. ' +
      (bounds.some((b) => b.net < 0) && bounds.some((b) => b.net > 0) ? 'The balance changes sign.' : '');
  }
  $('source').textContent = global
    ? '2° cells · 0° E at the left and right edges. Select a point to inspect it, then choose Terrain to trace nearby horizons.'
    : (model.site
        ? model.site.name +
          ' · ' +
          Math.round(model.site.step) +
          ' m elevation grid anchors the wider scene. '
        : 'No elevation grid in this scene. ') +
      'Contours every ' +
      (opts.spacing === 2 ? '5' : '50') +
      ' m. Shadows come from the ' +
      styles[model.style].toLowerCase() +
      ' terrain, including estimated relief between samples. Use the arrow keys to move the probe.';
  $('parent').hidden = global || !model.plates;
  if (!global) $('parent').href = '/ice/?' + new URLSearchParams(model.experiment);
  links();
  paint();
}
function fail(error) {
  console.error(error);
  $('loading').hidden = false;
  $('work').textContent = 'The model could not load. Try another location or reload.';
  $('progress').hidden = true;
}
function stop() {
  clearInterval(timer);
  timer = null;
  $('play').textContent = 'Play';
  if (r) links();
}
function sliders() {
  for (const k of ['bias', 'factor', 'dose', 'heat', 'ir']) {
    $(k).value = opts[k];
    $(k + 'Out').textContent =
      k === 'ir'
        ? fmt(opts.ir * 100, 0) + '%'
        : k === 'heat'
          ? fmt(opts[k] * 1000, 0) + ' mW/m²'
          : (k === 'bias' ? (opts[k] > 0 ? '+' : '') : '×') + fmt(opts[k], 2);
  }
}
async function calculate() {
  const token = ++run;
  if (worker) worker.terminate();
  r = null;
  stop();
  document.querySelector('.lab').setAttribute('aria-busy', 'true');
  $('eclipsenow').textContent = opts.eclipse ? 'Eclipse' : 'Phase 0';
  $('copy').disabled = true;
  $('progress').hidden = false;
  $('loading').hidden = false;
  $('walk').hidden = true;
  $('export').disabled = true;
  $('work').textContent = global ? 'Reading the global model…' : 'Tracing local horizons…';
  $('progress').removeAttribute('value');
  $('world').setAttribute('aria-pressed', global);
  $('patch').setAttribute('aria-pressed', !global);
  document.querySelector('.viewer').classList.toggle('global', global);
  $('settings').hidden = global;
  $('focus').hidden = !global;
  $('map').height = global ? 582 : 1164;
  $('extent').textContent = global
    ? 'Global · 2°'
    : opts.spacing === 2
      ? '194 m · 2 m grid'
      : '2.91 km · 30 m grid';
  $('scale').style.width = global ? '16.667%' : '20.62%';
  $('scale').textContent = global ? '60°' : opts.spacing === 2 ? '40 m' : '600 m';
  $('place').value = pin;
  $('eclipse').checked = opts.eclipse;
  $('feedback').checked = opts.feedback;
  $('spacing').value = opts.spacing;
  sliders();
  $('layer').replaceChildren();
  for (const [k, [label]] of Object.entries(layers)) {
    if (global ? k !== 'shade' : k !== 'mapped') select('layer', label, k);
  }
  if (!Array.from($('layer').options).some((o) => o.value === key)) key = global ? 'temp' : 'sun';
  drawLayer();
  try {
    const name = global ? 'world' + opts.eclipse : 'patch' + opts.eclipse;
    const [w, loc] = await Promise.all([
      (colors[name] ??= globe(opts.eclipse, global)),
      global ? null : locationModel(la, lo, q),
    ]);
    if (token !== run) return;
    function ready(out) {
      r = out;
      $('copy').disabled = false;
      document.querySelector('.lab').setAttribute('aria-busy', 'false');
      $('loading').hidden = true;
      $('walk').hidden = false;
      $('export').disabled = false;
      inspect();
    }
    if (global) {
      id = index(la, lo);
      w.fresh ??= Float32Array.from(w.loss, (loss, k) => skin(loss, w.arrival[k], w.dose[k]).fresh);
      return ready({ ...w, eclipse: opts.eclipse });
    }
    model = loc;
    localFrame = frame(...loc.origin);
    $('style').replaceChildren();
    for (const v of model.allowed) select('style', styles[v], v);
    $('style').value = model.style;
    $('useDraw').hidden = !model.plates;
    if (model.plates)
      $('useDraw').textContent =
        (model.edited ? 'Use edited draw #' : 'Use draw #') +
        model.experiment.draw +
        ' · ' +
        fmt(model.drawFlux * 1000, 1) +
        ' mW/m²';
    worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
    worker.onerror = fail;
    worker.onmessage = ({ data }) => {
      if (token !== run) return;
      if (data.error) return fail(data.error);
      if (data.grid) grid = data.grid;
      if (data.value != null) {
        $('work').textContent = 'Solving the ice temperature…';
        $('progress').value = data.value;
      }
      if (data.out) {
        worker.terminate();
        worker = null;
        ready(data.out);
      }
    };
    worker.postMessage({ ...model, opts, ctx: context(w, la, lo, opts) });
  } catch (e) {
    if (token === run) fail(e);
  }
}
$('layer').onchange = (e) => {
  key = e.target.value;
  drawLayer();
  links();
};
$('clock').oninput = (e) => {
  stop();
  t = +e.target.value;
  paint();
};
$('clock').onchange = links;
$('play').onclick = () => {
  if (timer) return stop();
  if (!['sun', 'temp'].includes(key)) {
    key = 'temp';
    drawLayer();
  }
  $('play').textContent = 'Pause';
  timer = setInterval(() => {
    t = (t + 1) % steps;
    paint();
    if (r) linkWalk(locationQuery());
  }, 105);
};
$('eclipsenow').onclick = () => {
  stop();
  t = 0;
  if (!['sun', 'temp'].includes(key)) key = 'temp';
  drawLayer();
  links();
};
$('plot').onclick = (e) => {
  if (!r) return;
  stop();
  const rect = $('plot').getBoundingClientRect();
  t = wrap(
    Math.round(clip((((e.clientX - rect.left) / rect.width) * 760 - 68) / 656) * steps) +
      Math.round((wrap(180 - point(id)[1]) / 360) * steps),
    steps,
  );
  paint();
  links();
};
function choose(x, y) {
  const w = global ? W : span,
    h = global ? H : span;
  id = clip(y, 0, h - 1) * w + (global ? wrap(x, w) : clip(x, 0, w - 1));
  if (global) {
    la = lat(id);
    lo = lon(id);
    pin = 'custom';
    $('place').value = pin;
    delete q.site;
    delete q.style;
  }
  inspect();
}
$('map').onclick = (e) => {
  if (!r) return;
  const box = $('map').getBoundingClientRect();
  choose(
    Math.floor(((e.clientX - box.left) / box.width) * (global ? W : span)),
    Math.floor(((e.clientY - box.top) / box.height) * (global ? H : span)),
  );
};
$('map').onkeydown = (e) => {
  const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  if (!d || !r) return;
  e.preventDefault();
  const w = global ? W : span;
  choose((id % w) + d[0], Math.floor(id / w) + d[1]);
};
$('place').onchange = (e) => {
  pin = e.target.value;
  [, la, lo] = presets[pin];
  id = center;
  q.site = pin;
  delete q.style;
  global = false;
  t = Math.round((wrap(-lo - 44) / 360) * steps) % steps;
  calculate();
};
$('world').onclick = () => {
  if (global) return;
  global = true;
  calculate();
};
$('focus').onclick = $('patch').onclick = () => {
  if (!global) return;
  global = false;
  id = center;
  calculate();
  window.scrollTo(0, $('patch').getBoundingClientRect().top + scrollY - 20);
};
for (const k of ['bias', 'factor', 'dose', 'heat', 'ir']) {
  $(k).oninput = () => {
    opts[k] = +$(k).value;
    sliders();
  };
  $(k).onchange = calculate;
}
$('useDraw').onclick = () => {
  opts.heat = clip(model.drawFlux, 0.005, 0.2);
  calculate();
};
for (const k of ['eclipse', 'feedback'])
  $(k).onchange = () => {
    opts[k] = $(k).checked;
    calculate();
  };
$('style').onchange = () => {
  q.style = $('style').value;
  calculate();
};
$('spacing').onchange = () => {
  opts.spacing = +$('spacing').value;
  id = center;
  calculate();
};
$('reset').onclick = () => {
  opts = settings(new URLSearchParams());
  delete q.style;
  id = center;
  calculate();
};
$('copy').onclick = async () => {
  if (!r) return;
  stop();
  try {
    await navigator.clipboard.writeText(location.href);
    $('copy').textContent = 'Copied';
  } catch {
    $('copy').textContent = 'Copy address bar';
  }
  setTimeout(() => ($('copy').textContent = 'Copy link'), 1600);
};
$('export').onclick = () => {
  if (!r) return;
  stop();
  const rows = [
    'lat_deg,lon_E_deg,phase_deg,current_K,direct_W_m2,low_K,peak_K,terrain_shade_fraction,albedo,thermal_inertia,galileo_figure_base,thermal_um_yr,incoming_um_yr,net_um_yr,crystal_fraction,fresh_fraction_100yr,sky_view_factor,fraction_at_least_115K,radiation_index,residue_fraction_100yr,local_height_m',
  ];
  for (let k = 0; k < r.high.length; k++) {
    const dose = global ? r.dose[k] : r.ctx.dose;
    rows.push(
      [
        ...point(k),
        (t * 360) / steps,
        tempAt(r, k, t),
        direct(r, k, t),
        r.low[k],
        r.high[k],
        global ? '' : r.shade[k],
        r.albedo[k],
        r.gamma[k],
        global ? r.mapped[k] : +r.ctx.mapped,
        r.loss[k],
        r.arrival[k],
        r.net[k],
        r.crystal[k],
        r.fresh[k],
        global ? 1 : r.view[k],
        r.sinter[k],
        dose,
        skin(r.loss[k], r.arrival[k], dose).salt,
        global ? '' : r.height[k],
      ].join(','),
    );
  }
  const a = document.createElement('a');
  a.download = 'europa-frost-' + (global ? 'world' : 'local') + '.csv';
  a.href = URL.createObjectURL(new Blob([rows.join('\n') + '\n'], { type: 'text/csv' }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 8000);
};
calculate();
