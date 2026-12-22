import stations from '../tubes/stations.mjs';
import { code } from '../../field/field.mjs';
import { district, context, selection } from '../case.mjs';
import { backgrounds, framesPerHour } from './model.mjs';
import { canvasFor, plot } from './paint.mjs';
const $ = (id) => document.getElementById(id),
  set = (id, s) => ($(id).textContent = s),
  pct = (x) => (x * 100).toFixed(1) + '%';
const query = new URLSearchParams(location.search);
function read(k, a, b, v) {
  const x = +query.get(k);
  return query.has(k) && Number.isInteger(x) && x >= a && x <= b ? x : v;
}
const tile = district()[read('field', 1, 400, 193) - 1],
  seed = tile.seed,
  year = read('year', 200, 299, 250);
const labels = Array.from({ length: 96 }, (_, i) => code(i));
const start = labels.indexOf(query.get('site'));
const display = canvasFor($('scene'), seed),
  reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let h = read('minutes', 0, 1440, 360) / 60,
  playing = false,
  anim = !reduced,
  lift = query.get('lift') !== '0';
let worker,
  runs,
  sites,
  inFlight = 0,
  loaded = false;
const source = $('source');
source.add(new Option('All productive vents', -1));
labels.forEach((name, i) => source.add(new Option(name + ' · ' + (i % 16 < 6 ? 'focused' : 'seep'), i)));
set('context', 'Terrace ' + seed + '  /  Year ' + year + '  /  600 × 200 m');
function mode(name, initial) {
  const v = query.get(name);
  $(name).value = Array.from($(name).options).some((o) => o.value === v) ? v : initial;
}
source.value = start;
mode('speed', 'slow');
mode('angle', '0');
mode('bed', 'reef');
$('spread').value = read('mix', 0, 16, 6) * 0.005;
function params() {
  return {
    speed: { slow: backgrounds[0], fast: backgrounds[1], still: 0 }[$('speed').value],
    angle: +$('angle').value,
    diffusion: +$('spread').value,
    source: +source.value,
    flat: $('bed').value === 'flat',
  };
}
let chosen = labels.includes(query.get('outlet')) ? query.get('outlet') : selection(query).site;
function links() {
  const q = new URLSearchParams({ field: tile.id, year });
  if (source.value >= 0) q.set('site', code(+source.value));
  const focus = selection(query);
  if (+source.value >= 0) chosen = code(+source.value);
  focus.site = chosen;
  const address = context(focus);
  if (focus.seed !== 976) q.set('seed', focus.seed);
  if (+source.value < 0) q.set('outlet', focus.site);
  const compare = document.querySelector('[data-section="tubes"]');
  compare.hidden = !(seed === 976 && year === 250 && stations[chosen]);
  compare.href = '../tubes/?' + address;
  $('return').href = '../?' + address;
  document.querySelector('[data-section="tube"]').href = '/vent/?' + address;
  document.querySelector('[data-section="range"]').href = '../range/?' + address;
  document.querySelector('[data-section="sea"]').href = $('return').href;
  for (const k of ['speed', 'angle', 'bed']) q.set(k, $(k).value);
  q.set('mix', Math.round(+$('spread').value * 200));
  q.set('lift', +lift);
  q.set('minutes', Math.round(h * 60));
  history.replaceState(null, '', '?' + q);
}
const focus = () => runs[lift ? 0 : 1];
function update() {
  const minutes = Math.round(h * 60);
  set('clock', String(Math.floor(minutes / 60)).padStart(2, '0') + ':' + String(minutes % 60).padStart(2, '0'));
  $('time').value = h;
  if (!loaded) return;
  display.time(h);
  const a = h * framesPerHour,
    i = Math.floor(a),
    f = a - i;
  const sample = (r, k) => (1 - f) * r.budget[i][k] + f * r.budget[Math.min(i + 1, 96)][k];
  const r = focus();
  for (const [j, k] of ['left', 'lifted', 'exited'].entries()) {
    const v = sample(r, k);
    set(k, pct(v));
    $('bar').children[j].style.width = 100 * v + '%';
  }
  plot($('curve'), runs, h);
}
function center() {
  const el = $('window'),
    s = sites[+source.value];
  el.scrollLeft = el.scrollWidth * (s ? s.x / 600 + 0.5 : 0.5) - el.clientWidth / 2;
}
function present() {
  $('on').setAttribute('aria-pressed', lift);
  $('off').setAttribute('aria-pressed', !lift);
  if (!loaded) return;
  const r = focus();
  display.fill(r, sites, +source.value, $('bed').value === 'flat', runs[0].budget[0].peak);
  const a = runs[0].budget.at(-1),
    b = runs[1].budget.at(-1);
  set('with', pct(a.left));
  set('without', pct(b.left));
  const t = r.budget.at(-1);
  set(
    'reading',
    'After 24 hours, ' +
      pct(t.left) +
      ' remains in the bottom layer. ' +
      (lift ? pct(t.lifted) + ' rose with the plumes and ' : '') +
      pct(t.exited) +
      ' passed out of the mapped area.',
  );
  set(
    'balance',
    'Water budget in m³/s · ' +
      r.incoming.toFixed(2) +
      ' in, ' +
      r.up.toFixed(2) +
      ' up, ' +
      r.outgoing.toFixed(2) +
      ' out the sides. Maximum tracer balance error ' +
      r.error.toExponential(1) +
      ' of the released mass.',
  );
  update();
  links();
}
function setPlaying(v) {
  playing = v;
  $('play').classList.toggle('playing', playing);
  $('play').setAttribute('aria-label', playing ? 'Pause dye transport' : 'Play dye transport');
}
function solve() {
  setPlaying(false);
  const opts = params();
  set('diff', opts.diffusion.toFixed(3) + ' m²/s');
  $('angle').disabled = !opts.speed;
  $('wait').hidden = false;
  set('wait', 'Solving the water balance…');
  $('hint').hidden = true;
  $('csv').disabled = $('play').disabled = $('copy').disabled = true;
  $('pinned').setAttribute('aria-busy', 'true');
  loaded = false;
  if (inFlight) worker.terminate();
  if (!worker || inFlight) worker = new Worker(new URL('./worker.mjs', import.meta.url), { type: 'module' });
  const job = ++inFlight;
  const active = worker;
  const onError = (text) => {
    if (active !== worker) return;
    inFlight = 0;
    set('wait', text);
    worker.terminate();
    worker = null;
  };
  worker.onerror = () => onError('Could not load the solver. Try reset.');
  worker.onmessage = ({ data }) => {
    if (active !== worker || data.job !== inFlight) return;
    if (data.error) {
      onError(data.error);
      return;
    }
    runs = data.runs;
    sites = data.sites;
    inFlight = 0;
    loaded = true;
    $('pinned').setAttribute('aria-busy', 'false');
    $('csv').disabled = $('play').disabled = $('copy').disabled = false;
    $('wait').hidden = true;
    present();
    center();
  };
  worker.postMessage({ job, seed, year, opts });
}
for (const k of ['source', 'speed', 'angle', 'bed', 'spread']) $(k).onchange = solve;
$('spread').oninput = () => set('diff', (+$('spread').value).toFixed(3) + ' m²/s');
$('on').onclick = () => {
  lift = true;
  present();
};
$('off').onclick = () => {
  lift = false;
  present();
};
$('restart').onclick = () => {
  setPlaying(false);
  h = 0;
  update();
  links();
};
$('time').oninput = (e) => {
  setPlaying(false);
  h = +e.target.value;
  update();
};
$('time').onchange = links;
$('curve').onclick = (e) => {
  setPlaying(false);
  h = Math.max(0, Math.min(24, (24 * (e.offsetX - 34)) / ($('curve').clientWidth - 55)));
  update();
  links();
};
$('play').onclick = () => {
  if (h >= 24) h = 0;
  setPlaying(!playing);
  links();
};
$('reset').onclick = () => {
  h = 6;
  lift = true;
  source.value = -1;
  $('angle').value = '0';
  $('speed').value = 'slow';
  $('spread').value = 0.03;
  $('bed').value = 'reef';
  solve();
};
$('guide').onclick = () => $('methods').showModal();
$('done').onclick = () => $('methods').close();
$('dots').onclick = (e) => {
  if (!loaded) return;
  const hit = display.closest(e.clientX, e.clientY);
  if (hit && +source.value !== hit.s.i) {
    source.value = hit.s.i;
    solve();
  }
};
$('dots').onpointermove = (e) => {
  if (!loaded || e.pointerType === 'touch') return;
  const el = $('hint'),
    hit = display.closest(e.clientX, e.clientY);
  el.hidden = !hit;
  if (!hit) return;
  const box = $('map').getBoundingClientRect();
  el.style.left = Math.min(box.width - 88, Math.max(88, hit.u - box.x)) + 'px';
  el.style.top = Math.max(38, hit.v - box.y - 6) + 'px';
  set('hint', code(hit.s.i) + ' · ' + (hit.s.W / 1000).toFixed(2) + ' kW');
};
$('dots').onpointerleave = () => ($('hint').hidden = true);
function motion() {
  set('trails', anim ? 'Pause currents' : 'Show currents');
  $('trails').setAttribute('aria-pressed', anim);
}
$('trails').onclick = () => {
  anim = !anim;
  motion();
};
$('copy').onclick = async () => {
  links();
  try {
    await navigator.clipboard.writeText(location.href);
    set('copy', 'Copied');
  } catch {
    set('copy', 'Use address bar');
  }
  setTimeout(() => set('copy', 'Copy link'), 2000);
};
$('csv').onclick = () => {
  const p = params(),
    lines = [
      'seed,year,source,speed_m_s,angle_deg,mixing_m2_s,flat,lift,hours,remaining,lifted,side_export,center_x_m,center_z_m',
    ];
  runs.forEach((r, i) =>
    r.budget.forEach((b) =>
      lines.push(
        [
          seed,
          year,
          labels[p.source] ?? 'all',
          p.speed,
          p.angle,
          p.diffusion,
          +p.flat,
          1 - i,
          b.h,
          b.left,
          b.lifted,
          b.exited,
          b.x,
          b.z,
        ].join(','),
      ),
    ),
  );
  const url = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Europa-flow-' + seed + '-' + year + '.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
};
let last = 0;
function frame(t) {
  if (t - last >= 32) {
    const dt = Math.min(100, t - last);
    last = t;
    if (loaded && anim) display.move();
    if (loaded && playing) {
      h = Math.min(24, h + dt * 0.001);
      update();
      if (h === 24) {
        setPlaying(false);
        links();
      }
    }
  }
  requestAnimationFrame(frame);
}
let previousWidth = window.innerWidth;
window.addEventListener('resize', () => {
  if (loaded) {
    if (previousWidth !== window.innerWidth) center();
    update();
  }
  previousWidth = window.innerWidth;
});
motion();
update();
solve();
requestAnimationFrame(frame);
