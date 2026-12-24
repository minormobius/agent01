import { presets, span, clamp } from '../evolution/history.mjs';
import {
  N,
  W,
  H,
  step,
  flow,
  thermal,
  mean,
  options,
  settings,
  stress,
  critical,
  lat,
  lon,
  version,
  workspace,
} from './model.mjs';
import { $, paint, particles, plot, signed } from './map.mjs';

const q = Object.fromEntries(new URLSearchParams(location.search));
let model = thermal(q),
  config = options(q);
function param(key, max, fallback = 0) {
  return Number.isFinite(+q[key]) ? clamp(Math.round(+q[key]), 0, max) : fallback;
}
const linked = 'x' in q && 'y' in q;
let index = linked ? Math.floor(param('y', H * 3 - 1) / 3) * W + Math.floor(param('x', W * 3 - 1) / 3) : 0;
let auto = !linked;
let t = Math.round(param('t', span, span) / step);
let layer = ['current', 'bed', 'lid', 'heat'].includes(q.view) ? q.view : 'current';
let animate =
  q.motion !== undefined ? q.motion !== '0' : !matchMedia('(prefers-reduced-motion: reduce)').matches;
let upper = q.level === 'ice';
const coords = (k) => [lon(k % W), lat(Math.floor(k / W))];
const work = workspace();
let epochs,
  fields,
  history,
  worker,
  token = 0,
  animating = false,
  raf = 0,
  plan,
  recorded = config.burst > 1 ? config.burst : 4;
const target = document.querySelector('.marker');
const text = (id, value) => ($(id).textContent = value);
const show = (id, visible) => ($(id).hidden = !visible);
const preset = () =>
  Object.keys(presets).find((name) => Object.keys(model).every((k) => presets[name][k] === model[k]));
const thermalParams = () => (preset() ? { case: preset() } : model);
function position() {
  const x = index % W,
    y = Math.floor(index / W);
  return { x: x * 3 + 1, y: y * 3 + 1, t: t * step };
}
function refreshLink() {
  $('origin').href =
    '/evolution/?' +
    new URLSearchParams({
      ...thermalParams(),
      seed: config.seed,
      ...position(),
      layer: upper ? 'roof' : 'floor',
    }) +
    '#geography';
}
function press() {
  for (const b of $('layers').children) b.setAttribute('aria-pressed', b.dataset.key === layer);
  $('depth').querySelector('span').textContent = upper ? 'Under ice' : 'Near bed';
  $('animate')
    .querySelector('use')
    .setAttribute('href', animate ? '#stop' : '#play');
  $('animate').setAttribute('aria-pressed', animate);
  $('animate').title = animate ? 'Pause tracers and show arrows' : 'Animate tracers';
  $('depth').setAttribute('aria-pressed', upper);
}
const units = { memory: ' kyr', contrast: '%', grain: ' μm', burst: '×', mobility: '×' };
function controls() {
  for (const key of Object.keys(config)) {
    $(key).value = config[key];
    if (key in units)
      text(key + 'Out', (key === 'contrast' ? Math.round(100 * config[key]) : config[key]) + units[key]);
  }
  $('scenario').value = preset() || 'custom';
  $('new').querySelector('span').textContent = 'Seed ' + config.seed;
  text('boost', '(' + config.burst + '×)');
  text('size', '(' + config.grain + ' μm)');
  const steady = config.burst === 1;
  text('testTitle', steady ? 'Could short bursts lift these grains?' : 'What if the flow stays steady?');
  text(
    'testNote',
    steady
      ? 'Peak speed equals modeled current speed. Test brief bursts at ' +
          recorded +
          '× while keeping the same water circulation and grain size.'
      : 'This experiment tests brief events at ' +
          config.burst +
          '× the local mean speed. The multiplier is hypothetical. Compare with steady flow at the same point.',
  );
  text('compare', steady ? 'Try ' + recorded + '× bursts' : 'Try steady flow');
}
function maxCell(array, dir = 1) {
  let m = 0;
  for (let k = 1; k < N; k++) if (dir * array[k] > dir * array[m]) m = k;
  return m;
}
const missing = '—';
function probe() {
  if (!epochs) return;
  const s = history?.[t],
    k = index;
  const [longitude, latitude] = coords(k);
  text(
    'pos',
    Math.abs(latitude) +
      '°' +
      (latitude > 0 ? 'N' : 'S') +
      '  ' +
      Math.abs(longitude) +
      '°' +
      (longitude > 0 ? 'E' : 'W'),
  );
  target.style.left = (longitude + 180) / 3.6 + '%';
  target.style.top = (90 - latitude) / 1.8 + '%';
  target.hidden = !work.wet;
  const speed = work.speed[k];
  const heading = ((Math.atan2(work.east[k], work.north[k]) * 180) / Math.PI + (upper ? 540 : 360)) % 360;
  text('velocity', work.wet ? (speed * 100).toFixed(2) : missing);
  text('level', upper ? 'Under-ice current' : 'Near-bed current');
  $('needle').style.transform = 'rotate(' + heading + 'deg)';
  $('needle').style.opacity = speed ? 1 : 0;
  text(
    'bearing',
    speed
      ? (Math.round(heading) % 360) +
          '° ' +
          ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round(heading / 45) % 8]
      : missing,
  );
  const tau = stress(speed * config.burst),
    threshold = critical(config.grain);
  text('tau', work.wet ? (tau * 1000).toFixed(2) + ' mPa' : missing);
  text('critical', (threshold * 1000).toFixed(2) + ' mPa');
  text('gap', (work.gap[k] / 1000).toFixed(2) + ' km');
  text('shift', s ? signed(s.bed[k]) + ' m' : missing);
  text('ice', s ? signed(s.lid[k], 1) + ' m' : missing);
  $('shift').style.color = s?.bed[k] < 0 ? '#ff9d6e' : '#70ded4';
  let message = 'Calculating transport…';
  if (s) {
    const status = !config.mobility
      ? 'Mobility disabled.'
      : tau > threshold
        ? 'Above threshold.'
        : 'Below threshold.';
    const first = s.gross[k] > 0 ? history.find((f) => f.gross[k] > 0) : null;
    const exported = s.gross[k] < 0.005 ? '<0.01' : s.gross[k].toFixed(2);
    const delivery = first
      ? ' First export by ' +
        (first.time / 1000).toFixed(3) +
        ' Gyr. This cell exported ' +
        exported +
        ' m, counting repeat transport.'
      : ' No sediment exported here yet.';
    message = work.wet ? status + delivery : 'Transport is off below 1 km of mean liquid depth.';
  }
  text('notice', message);
  plot(history, k, t);
  refreshLink();
}
function updateTime() {
  text('date', ((t * step) / 1000).toFixed(3));
  $('time').value = t * step;
  $('time').style.setProperty('--pct', (100 * t * step) / span + '%');
}
function draw(reset = true) {
  updateTime();
  if (!epochs) return;
  const f = epochs[t],
    s = history?.[t];
  flow(f, fields, config, work);
  if (auto) {
    const cell = s && maxCell(s.bed, -1);
    index = s && s.bed[cell] < -1e-4 ? cell : work.maxIndex;
    if (history && work.wet) auto = false;
  }
  text('dry', f.ocean <= 0 ? 'Frozen · no liquid ocean' : 'Mean ocean depth below 1 km');
  show('dry', !work.wet);
  text('rock', (work.qRock * 1000).toFixed(1) + ' mW/m²');
  text('tidal', (work.qTide * 1000).toFixed(1) + ' mW/m²');
  text('rms', work.wet ? (work.rms * 100).toFixed(2) + ' cm/s' : missing);
  text('fraction', work.wet ? (work.active * 100).toFixed(2) + '%' : missing);
  text('throughput', s ? 'Mean cumulative sediment export · ' + mean(s.gross).toFixed(3) + ' m' : '');
  $('fast').disabled = !work.peak;
  $('scour').disabled = !s || !s.bed.some((x) => x < -0.0001);
  $('pile').disabled = !s || !s.bed.some((x) => x > 0.0001);
  $('depth').disabled = $('animate').disabled = !work.peak;
  const ready = s || layer === 'current' || layer === 'heat';
  if (ready) paint(work, s, layer);
  else $('back').getContext('2d').clearRect(0, 0, 1080, 540);
  particles(work, upper, animate, layer, reset);
  probe();
  explanation();
}
function explanation() {
  const d = {
    current: 'Tracers show the selected flow at about one Earth year per second.',
    heat: 'Heat input minus heat lost through ice, relative to the global mean. Orange marks excess heating.',
    bed: 'Orange shows net loss of loose grains, teal shows buildup. The scale is nonlinear near zero.',
    lid: 'Blue marks added ice. Orange marks thinning relative to the original ice underside.',
  };
  let note = d[layer];
  if (!work.wet)
    note = 'The thermal model supplies the water depth. No transport is calculated below the cutoff.';
  else if (!work.peak) note = 'Uniform heating has no horizontal temperature gradient to drive flow.';
  else if (layer === 'bed' && $('scour').disabled)
    note = 'No appreciable bed change yet. The flow lines trace water.';
  else if (layer === 'current' && !animate)
    note = 'Arrows show local direction. Longer arrows indicate faster currents.';
  text('explain', note + ' Select a point to probe the 2° grid.');
}
function schedule() {
  clearTimeout(plan);
  pause();
  controls();
  const id = ++token;
  if (worker && !history) {
    worker.terminate();
    worker = null;
  }
  epochs = history = null;
  for (const key of ['run', 'save', 'series', 'fast', 'scour', 'pile', 'depth', 'animate'])
    $(key).disabled = true;
  show('load', true);
  text('load', 'Building the basin…');
  show('dry', false);
  text('notice', 'Recalculating all epochs…');
  text('throughput', '');
  target.hidden = true;
  $('chart').getContext('2d').clearRect(0, 0, $('chart').width, $('chart').height);
  plan = setTimeout(() => {
    if (!worker) worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
    worker.onerror = () => {
      text('load', 'Model could not finish. Reset settings to retry.');
      show('load', true);
    };
    worker.onmessage = ({ data }) => {
      if (data.id !== token) return;
      if (data.epochs) {
        epochs = data.epochs;
        fields = data.fields;
        draw();
      }
      if (data.progress != null)
        text('load', 'Integrating sediment history · ' + Math.round(data.progress * 100) + '%');
      if (data.history) {
        history = data.history;
        show('load', false);
        for (const key of ['run', 'save', 'series']) $(key).disabled = false;
        draw();
      }
    };
    worker.postMessage({ config, thermal: model, id });
  }, 65);
}
function setTime(myr, manual = true) {
  if (manual) pause();
  const next = clamp(Math.round(myr / step), 0, span / step);
  const reset = manual || Math.abs(next - t) > 1;
  t = next;
  draw(reset);
}
function pause() {
  animating = false;
  cancelAnimationFrame(raf);
  $('run').querySelector('use').setAttribute('href', '#play');
  $('run').setAttribute('aria-label', 'Play geological history');
}
$('run').onclick = () => {
  if (animating) return pause();
  animating = true;
  $('run').querySelector('use').setAttribute('href', '#stop');
  $('run').setAttribute('aria-label', 'Pause geological history');
  if (t === span / step) setTime(0, false);
  let last = performance.now();
  function play(now) {
    if (!animating) return;
    if (now - last > 100) {
      setTime((t + 1) * step, false);
      last = now;
    }
    if (t === span / step) return pause();
    raf = requestAnimationFrame(play);
  }
  raf = requestAnimationFrame(play);
};
$('time').oninput = () => setTime(+$('time').value);
$('first').onclick = () => setTime(0);
$('last').onclick = () => setTime(span);
$('new').onclick = () => {
  config.seed = (config.seed + 1) % 1000000;
  schedule();
};
$('scenario').onchange = (e) => {
  model = thermal({ case: e.target.value });
  schedule();
};
$('adjust').onclick = () => {
  const open = $('params').hidden;
  show('params', open);
  $('adjust').setAttribute('aria-expanded', open);
};
$('reset').onclick = () => {
  config = { ...settings };
  model = thermal();
  recorded = 4;
  auto = true;
  t = span / step;
  layer = 'current';
  upper = false;
  press();
  updateTime();
  schedule();
};
for (const key of Object.keys(config)) {
  const control = $(key);
  if (key !== 'seed')
    control.oninput = () => {
      text(key + 'Out', (key === 'contrast' ? Math.round(+control.value * 100) : control.value) + units[key]);
    };
  control.onchange = () => {
    config = options({ ...config, [key]: control.value });
    if (config.burst > 1) recorded = config.burst;
    schedule();
  };
}
$('compare').onclick = () => {
  config.burst = config.burst === 1 ? recorded : 1;
  layer = 'bed';
  press();
  schedule();
  $('layers').scrollIntoView({ block: 'start' });
};
for (const b of $('layers').children)
  b.onclick = () => {
    layer = b.dataset.key;
    press();
    draw();
  };
$('animate').onclick = () => {
  animate = !animate;
  press();
  particles(work, upper, animate, layer, true);
  explanation();
};
$('depth').onclick = () => {
  upper = !upper;
  press();
  particles(work, upper, animate, layer, true);
  probe();
};
function select(k) {
  index = k;
  auto = false;
  probe();
}
$('fast').onclick = () => select(work.maxIndex);
$('scour').onclick = () => select(maxCell(history[t].bed, -1));
$('pile').onclick = () => select(maxCell(history[t].bed));
function drag(canvas, fn) {
  const move = (e) => {
    const box = canvas.getBoundingClientRect();
    fn(e.clientX - box.left, e.clientY - box.top, box.width, box.height);
  };
  canvas.onpointerdown = (e) => {
    canvas.setPointerCapture(e.pointerId);
    move(e);
  };
  canvas.onpointermove = (e) => {
    if (canvas.hasPointerCapture(e.pointerId)) move(e);
  };
}
drag($('trails'), (x, y, w, h) =>
  select(clamp(Math.floor((y / h) * H), 0, H - 1) * W + clamp(Math.floor((x / w) * W), 0, W - 1)),
);
drag($('chart'), (x, y, w) => setTime(((x - 40) / (w - 47)) * span));
$('trails').onkeydown = (e) => {
  const d = { ArrowUp: -W, ArrowDown: W, ArrowRight: 1, ArrowLeft: -1 }[e.key];
  if (!d) return;
  e.preventDefault();
  if (Math.abs(d) === 1) select(index - (index % W) + (((index % W) + d + W) % W));
  else if (index + d >= 0 && index + d < N) select(index + d);
};
$('share').onclick = async () => {
  const params = new URLSearchParams({
    ...thermalParams(),
    ...config,
    ...position(),
    view: layer,
    level: upper ? 'ice' : 'bed',
    motion: +animate,
  });
  const link = location.origin + location.pathname + '?' + params;
  try {
    await navigator.clipboard.writeText(link);
    $('share').querySelector('span').textContent = 'Copied';
    setTimeout(() => ($('share').querySelector('span').textContent = 'Share'), 1800);
  } catch {
    window.prompt('Copy this ocean experiment', link);
  }
};
function save(name, rows) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([rows.join('\n') + '\n'], { type: 'text/csv' }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
function csv(series) {
  pause();
  const cfg = { model: version, ...model, ...config };
  const columns = [
    'time_Myr',
    'lat_deg',
    'lon_E_deg',
    'ocean_km',
    'net_sediment_m',
    'gross_export_m',
    'ice_base_up_m',
  ];
  if (!series)
    columns.push(
      'local_gap_m',
      'bed_east_m_s',
      'bed_north_m_s',
      'speed_m_s',
      'peak_stress_Pa',
      'critical_Pa',
      'heat_anomaly_W_m2',
      'extra_melt_m_s',
    );
  const rows = [[...Object.keys(cfg), ...columns].join(',')];
  const prefix = Object.values(cfg).join(',') + ',';
  for (let i = 0; i < (series ? history.length : N); i++) {
    const k = series ? index : i,
      when = series ? i : t;
    const s = history[when],
      [x, y] = coords(k);
    const values = [s.time, y, x, epochs[when].ocean, s.bed[k], s.gross[k], s.lid[k]];
    if (!series)
      values.push(
        work.gap[k],
        work.east[k],
        work.north[k],
        work.speed[k],
        stress(config.burst * work.speed[k]),
        critical(config.grain),
        work.heating[k],
        work.melt[k],
      );
    rows.push(prefix + values.join(','));
  }
  save('europa-ocean-' + config.seed + '-' + (series ? 'probe' : t * step + 'Myr') + '.csv', rows);
}
$('save').onclick = () => csv(false);
$('series').onclick = () => csv(true);
window.addEventListener('resize', () => plot(history, index, t));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pause();
});
press();
updateTime();
schedule();
