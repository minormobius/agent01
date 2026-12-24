import { evolve } from '../evolution/history.mjs';
const $ = (id) => document.getElementById(id);
const dialog = $('draw');
let inputs,
  flow,
  cache,
  current,
  selection,
  returnTo = '',
  rendered;
const palette = ['#6ddece', '#ffae75', '#b9adff'];
const match = () => location.hash.match(/^#draw-(\d+)(-varied)?$/);
const number = (n) => n.toLocaleString('en-US');
const pass = (r) => r.early_pass && r.late_pass;
const groups = {
  all: ['All draws', () => true],
  pass: ['Both pass', pass],
  flows: ['Ocean simulations', (r) => flow.has(r.id)],
  core: ['Only early core', (r) => pass(r) && r.early_core_km > 0 && !r.late_core_km],
  freeze: ['Froze after cutoff', (r) => r.at_cut_ocean_km > 0 && r.cut_ocean_km === 0],
  double: ['Freeze under 2× loss', (r) => r.strong_loss_ocean_km === 0],
  soft: ['Melt at 1550 K', (r) => r.lower_solidus_peak > 0],
  melt: ['Melt at 1650 K', (r) => r.early_peak_melt > 0],
  misses: [
    'Heat test exceptions',
    (r) => r.at_cut_ocean_km > 0 && r.rock_support >= 1 !== r.cut_ocean_km > 0,
  ],
};
// The experiment files contain numeric columns and one unquoted law name.
async function csv(url) {
  const res = await fetch(url);
  if (!res.ok) throw Error('Table unavailable');
  const [header, ...rows] = (await res.text()).trim().split('\n');
  const keys = header.split(',');
  return rows.map((row) => {
    const record = {};
    row.split(',').forEach((v, i) => (record[keys[i]] = v === '' ? null : keys[i] === 'law' ? v : Number(v)));
    return record;
  });
}
async function load() {
  const [a, b, extra] = await Promise.all([csv('thermal.csv'), csv('circulation.csv'), csv('stress.csv')]);
  for (const row of extra) Object.assign(a[row.id - 1], row);
  inputs = a;
  flow = new Map();
  for (const r of b) {
    if (!flow.has(r.id)) flow.set(r.id, []);
    flow.get(r.id).push(r);
  }
  for (const [id, [label, test]] of Object.entries(groups)) {
    const rows = a.filter(test);
    $('subset').add(new Option(label + ' (' + number(rows.length) + ')', id));
    groups[id].push(rows);
  }
  selection = inputs;
}
function draw() {
  if (!dialog.open || !rendered) return;
  const canvas = $('plot'),
    w = canvas.clientWidth,
    h = canvas.clientHeight,
    dpr = Math.min(3, devicePixelRatio || 1);
  if (!w || !h) return;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const g = canvas.getContext('2d');
  g.scale(dpr, dpr);
  const k = $('variable').value;
  const peak = Math.max(1, ...rendered.flatMap((frames) => frames.map((f) => f[k])));
  const inc = peak <= 5 ? 1 : peak < 200 ? 10 : peak < 700 ? 50 : 100;
  const limit = Math.ceil(peak / (inc * 4)) * inc * 4;
  const X = (t) => 36 + ((w - 52) * t) / 4500,
    Y = (v) => h - 27 - ((h - 42) * v) / limit;
  g.font = '11px Plex, monospace';
  g.textAlign = 'right';
  g.textBaseline = 'middle';
  for (let i = 0; i <= 4; i++) {
    const v = (limit * i) / 4;
    g.fillStyle = '#adbdc9';
    g.fillText(v, 30, Y(v));
    g.fillStyle = '#ffffff1f';
    g.fillRect(X(0), Y(v), w - 52, 1);
  }
  g.textAlign = 'center';
  g.fillStyle = '#adbdc9';
  for (const t of [0, 1, 2, 3, 4, 4.5]) g.fillText(t, X(1000 * t), h - 11);
  g.fillStyle = '#b9adff15';
  g.fillRect(X(4000), Y(limit), X(4500) - X(4000), h - 42);
  for (const [i, frames] of rendered.entries()) {
    g.strokeStyle = palette[i];
    g.setLineDash(i === 1 ? [6, 3] : []);
    g.lineWidth = 2.15;
    g.beginPath();
    for (const f of frames) if (i !== 2 || f.time >= 4000) g.lineTo(X(f.time), Y(f[k]));
    g.stroke();
  }
}
const fmt = (v) => v.toFixed(1);
function updateLinks() {
  const r = current;
  const ocean = flow.get(r.id)?.filter((s) => s.law === $('law').value);
  $('oceanRuns').hidden = !ocean;
  $('blocks').hidden = !pass(r);
  $('blocks').href = '/ice/?draw=' + r.id + '&onset=0.5&pressure=0.06&eta=14.5';
  if (ocean) {
    const format = (x) => (x === 0 ? '0' : Number(x.toPrecision(3)));
    $('exports').textContent =
      'Early ' +
      format(ocean[0].export_m) +
      ' m · Late ' +
      format(ocean[1].export_m) +
      ' m. ' +
      ocean[0].grain +
      ' μm grains at ' +
      ocean[0].burst +
      '× peak speed. ' +
      ocean[0].memory +
      ' kyr mixing time.';
  }
  for (const [i, id] of ['early', 'late'].entries()) {
    const input = {};
    for (const k of ['water', 'metal', 'start', 'radio', 'bound', 'viscosity', 'seed']) input[k] = r[k];
    input.onset = i ? 3.5 : 0.5;
    if (ocean) {
      for (const k of ['grain', 'burst', 'contrast', 'memory', 'mobility']) input[k] = ocean[i][k];
      input.view = 'bed';
    }
    $(id).textContent = (i ? 'Late' : 'Early') + (ocean ? ' currents' : ' history') + ' →';
    $(id).href = (ocean ? '/ocean/?' : '/evolution/?') + new URLSearchParams(input);
  }
}
function show(r) {
  current = r;
  $('drawID').value = r.id;
  $('ingredients').textContent =
    r.start +
    ' K start · ' +
    r.water +
    '% water (' +
    r.bound +
    '% bound) · ' +
    r.metal +
    '% metal · ' +
    r.radio +
    '× radiogenic heating · log viscosity ' +
    r.viscosity;
  $('busy').hidden = true;
  $('compare').hidden = false;
  $('heatTest').hidden = !pass(r);
  const double = pass(r) && $('strong').checked;
  $('summary').replaceChildren();
  for (const [key, label] of [
    ['early', 'Early · 0.5 Gyr'],
    ['late', 'Late · 3.5 Gyr'],
    [double ? 'strong_loss' : 'cut', 'Cutoff · 4 Gyr'],
  ]) {
    const col = document.createElement('div');
    const lines = [
      label,
      fmt(r[key + '_ocean_km']) + ' km liquid',
      fmt(r[key + '_ice_km']) + ' km ice',
      key === 'strong_loss'
        ? '2× loss'
        : key === 'cut'
          ? '1× loss'
          : r[key + '_pass']
            ? 'Pass'
            : 'Outside screen',
    ];
    for (const item of lines) {
      const line = document.createElement('span');
      line.textContent = item;
      col.append(line);
    }
    $('summary').append(col);
  }
  const lost = double ? r.strong_loss_fraction : r.cut_500_fraction;
  $('cut').textContent =
    lost == null
      ? 'No liquid was present when tidal heating stopped.'
      : 'After 500 Myr without tidal heat, ' +
        (lost === 0
          ? 'the ocean froze completely.'
          : (100 * lost).toFixed(1) + '% of the liquid volume at cutoff remained.') +
        ' Rock power / full-shell loss was ' +
        (r.rock_support / (double ? 2 : 1)).toFixed(3) +
        '.';
  const pct = (v) => (v > 0 && v < 0.00005 ? '<0.005%' : (100 * v).toFixed(3) + '%');
  $('meltNote').textContent =
    'Peak melt proxy in the early run was ' +
    pct(r.early_peak_melt) +
    ' at a 1650 K onset and ' +
    pct(r.lower_solidus_peak) +
    ' with the onset lowered to 1550 K. These scenarios cannot predict eruptions.';
  $('meltNote').hidden = $('variable').value !== 'temperature';
  updateLinks();
  rendered = [
    evolve({ ...r, onset: 0.5 }),
    evolve({ ...r, onset: 3.5 }),
    evolve({ ...r, onset: 0.5 }, 1, { stopMyr: 4000, lossAfterStop: double ? 2 : 1 }),
  ];
  draw();
}
function select(r) {
  history.replaceState(
    null,
    '',
    '#draw-' + r.id + (flow.has(r.id) && $('law').value === 'varied' ? '-varied' : ''),
  );
  show(r);
}
function close() {
  if (match()) history.replaceState(null, '', location.pathname + location.search + returnTo);
  dialog.close();
}
async function route() {
  const m = match();
  if (!m) {
    if (dialog.open) dialog.close();
    returnTo = location.hash;
    return;
  }
  if (!dialog.open) dialog.showModal();
  try {
    await (cache ??= load());
    if (!dialog.open || location.hash !== m[0]) return;
    const r = inputs[Number(m[1]) - 1] || inputs[0];
    $('law').value = m[2] ? 'varied' : 'fixed';
    if (!selection.includes(r)) {
      $('subset').value = 'all';
      selection = inputs;
    }
    show(r);
  } catch (e) {
    cache = null;
    $('busy').hidden = false;
    $('busy').textContent = 'Could not load the experiments. Reopen to try again.';
    console.error(e);
  }
}
$('close').onclick = close;
dialog.oncancel = (e) => {
  e.preventDefault();
  close();
};
$('back').onclick = () =>
  select(selection[(selection.indexOf(current) + selection.length - 1) % selection.length]);
$('forward').onclick = () => select(selection[(selection.indexOf(current) + 1) % selection.length]);
$('drawID').onchange = (e) => {
  const r = inputs[+e.target.value - 1] || current;
  if (!selection.includes(r)) {
    $('subset').value = 'all';
    selection = inputs;
  }
  select(r);
};
$('drawID').onkeydown = (e) => {
  if (e.key === 'Enter') e.target.blur();
};
$('subset').onchange = (e) => {
  $('strong').checked = e.target.value === 'double';
  $('variable').value = ['soft', 'melt'].includes(e.target.value)
    ? 'temperature'
    : e.target.value === 'core'
      ? 'core'
      : 'ocean';
  selection = groups[e.target.value][2];
  select(selection[0]);
};
$('strong').onchange = () => show(current);
$('variable').onchange = () => {
  $('meltNote').hidden = $('variable').value !== 'temperature';
  draw();
};
$('law').onchange = () => select(current);
window.addEventListener('hashchange', route);
window.addEventListener('resize', draw);
route();
