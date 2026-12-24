import { interior, defaults, bounds, names, inks, R } from './model.mjs';
import { makeFigure } from './cutaway.mjs';

const $ = (id) => document.getElementById(id);
const txt = (id, value) => {
  $(id).textContent = value;
};
const fmt = (v, n = 0) => v.toLocaleString('en-US', { maximumFractionDigits: n, minimumFractionDigits: n });
const km = (d) => d.toLocaleString('en-US', { maximumFractionDigits: 1 }) + ' km';
const mpa = (p) => fmt(p, p < 1 && p > 0 ? 2 : 1) + ' MPa';
const clip = (x, a, b) => Math.min(b, Math.max(a, x));
const url = new URL(location.href),
  params = url.searchParams;
const values = { ...defaults };
const descriptions = {
  ice: ['Ice thickness', 'km'],
  water: ['Ice + ocean thickness', 'km'],
  core: ['Metal core radius', 'km'],
  power: ['Heat from rock', 'GW'],
  salt: ['Freezing point depression', 'K'],
};
const numeric = (k, fallback) =>
  params.has(k) && params.get(k) !== '' && Number.isFinite(+params.get(k)) ? +params.get(k) : fallback;
for (const [key, [min, max, step]] of Object.entries(bounds)) {
  const [label, unit] = descriptions[key];
  $('parameters').insertAdjacentHTML(
    'beforeend',
    '<label for="' +
      key +
      '">' +
      label +
      '<output id="' +
      key +
      'Out" for="' +
      key +
      '"></output></label><input type="range" id="' +
      key +
      '" min="' +
      min +
      '" max="' +
      max +
      '" step="' +
      step +
      '">',
  );
  $(key).value = numeric(key, defaults[key]);
  values[key] = +$(key).value;
  $(key).addEventListener('input', () => {
    values[key] = +$(key).value;
    recalculate();
  });
}
let m = interior(values),
  depth = clip(numeric('depth', values.water), 0, R / 1000);
let zoom =
  depth > values.water
    ? 'all'
    : params.get('view') === 'liquid' && depth >= values.ice
      ? 'liquid'
      : params.get('view') === 'ocean'
        ? 'shell'
        : 'all';
let boundary = m.depths.indexOf(depth);
let figure;
const source = new Image();
source.src = 'hemispheres.jpg';
const graph = $('graph'),
  plot = graph.getContext('2d');
const measure = document.createElement('canvas').getContext('2d');
let pad = 40;
const start = () => (zoom === 'liquid' ? values.ice : 0);
const extent = () => (zoom !== 'all' ? values.water : R / 1000);
const edges = ['Surface', 'Base of ice', 'Seafloor', 'Core boundary', 'Center'];

function chart() {
  if ($('profiles').hidden) return;
  const w = graph.clientWidth,
    h = graph.clientHeight;
  if (w <= 0) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  graph.width = Math.round(w * dpr);
  graph.height = Math.round(h * dpr);
  const g = plot;
  g.scale(dpr, dpr);
  pad = w < 340 ? 32 : 39;
  const len = w - 2 * pad,
    top = 16,
    bottom = h - 22;
  const low = start(),
    end = extent(),
    span = end - low,
    max = m.at(end);
  const x = (d) => pad + ((d - low) / span) * len;
  const tempMin = zoom === 'liquid' ? Math.floor(m.at(low).temp * 2) / 2 - 0.5 : 0;
  const tempMax =
    zoom === 'liquid'
      ? tempMin + (max.temp - tempMin > 1.96 ? 3 : 2)
      : zoom === 'shell'
        ? 300
        : Math.ceil(max.temp / 400) * 400;
  const pressureMax =
    zoom !== 'all' ? Math.ceil(max.pressure / 40) * 40 : Math.ceil(max.pressure / 1000) * 1000;
  const y = (val, limit) => bottom - (val / limit) * (bottom - top);
  const orange = '#ff865b',
    blue = '#62caff';
  function line(x0, y0, x1, y1, c, width = 1) {
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
    g.strokeStyle = c;
    g.lineWidth = width;
    g.stroke();
  }
  g.font = (w < 340 ? '10' : '11') + 'px Plex, monospace';
  g.textBaseline = 'middle';
  for (let j = 0; j < 4 && m.depths[j] < end; j++) {
    if (m.depths[j] < low) continue;
    const x0 = x(m.depths[j]),
      x1 = x(Math.min(end, m.depths[j + 1]));
    g.fillStyle = inks[j] + '10';
    g.fillRect(x0, top, x1 - x0, bottom - top);
    line(x0, top, x0, bottom, '#ffffff29');
  }
  for (let i = 0; i <= 4; i++) {
    const f = i / 4,
      yy = y(f, 1);
    line(pad, yy, w - pad, yy, '#ffffff20');
    g.textAlign = 'right';
    g.fillStyle = orange;
    g.fillText(String(tempMin + f * (tempMax - tempMin)), pad - 6, yy, pad - 7);
    g.textAlign = 'left';
    g.fillStyle = blue;
    g.fillText(String(f * pressureMax), w - pad + 7, yy);
  }
  g.textAlign = 'center';
  g.fillStyle = '#a4acb7';
  const step = zoom === 'all' ? 400 : Math.ceil(span / 5 / 5) * 5;
  g.fillText(String(low), x(low), h - 8);
  for (let i = Math.ceil((low + span * 0.11) / step) * step; i < end - span * 0.126; i += step)
    g.fillText(String(i), x(i), h - 8);
  g.fillText(String(+end.toFixed(1)), x(end), h - 8);
  const samples = Array.from({ length: 401 }, (_, i) => low + (span * i) / 400);
  samples.push(...m.depths.filter((d) => d >= low && d <= end));
  const pts = samples.sort((a, b) => a - b).map(m.at);
  const probe = m.at(depth),
    xp = x(depth);
  line(xp, top - 5, xp, bottom, '#e5edf6a0');
  for (const [key, limit, color] of [
    ['temp', tempMax, orange],
    ['pressure', pressureMax, blue],
  ]) {
    const offset = key === 'temp' ? tempMin : 0;
    const ordinate = (v) => y(v - offset, limit - offset);
    g.beginPath();
    for (const p of pts) g.lineTo(x(p.depth), ordinate(p[key]));
    g.lineWidth = 2.25;
    g.strokeStyle = color;
    g.stroke();
    g.beginPath();
    g.arc(xp, ordinate(probe[key]), 4.4, 0, Math.PI * 2);
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = '#10131b';
    g.lineWidth = 1.5;
    g.stroke();
  }
  $('probe').style.width = len + 16 + 'px';
}
function display() {
  const p = m.at(depth);
  const id = boundary >= 0 ? edges[boundary] : names[p.layer];
  if (document.activeElement !== $('depth')) $('depth').value = +depth.toFixed(1);
  const style = getComputedStyle($('depth'));
  measure.font = style.fontWeight + ' ' + style.fontSize + ' ' + style.fontFamily;
  $('depth').style.width = Math.ceil(measure.measureText(String(+depth.toFixed(1))).width + 2) + 'px';
  txt('layer', id);
  $('layer').style.color = inks[p.layer];
  txt('radius', 'Radius ' + km(p.radius));
  txt('temp', fmt(p.temp, zoom === 'liquid' ? 2 : 1) + ' K');
  txt('celsius', fmt(p.temp - 273.15, zoom === 'liquid' ? 2 : 1) + ' °C');
  txt('pressure', mpa(p.pressure));
  txt('atm', fmt(p.pressure / 0.101325) + ' atm');
  txt('gravity', fmt(p.g, 3) + ' m/s²');
  for (const el of $('rows').children) el.classList.toggle('selected', +el.dataset.id === boundary);
  $('probe').min = start();
  $('probe').max = extent();
  $('probe').value = depth;
  $('probe').setAttribute('aria-valuetext', km(depth) + ' below surface, ' + id);
  for (const id of ['all', 'shell', 'liquid']) $(id).setAttribute('aria-pressed', String(zoom === id));
  txt('start', zoom === 'liquid' ? 'Base of ice' : 'Surface');
  txt('end', zoom !== 'all' ? 'Seafloor' : 'Center');
  chart();
  figure?.draw(1 - (depth * 1000) / R, p.layer);
}
function setDepth(d) {
  depth = Math.round(clip(d, 0, R / 1000) * 10) / 10;
  if (depth > values.water) zoom = 'all';
  else if (depth < start()) zoom = 'shell';
  boundary = m.depths.lastIndexOf(depth);
  display();
}
function pane(settings) {
  $('assumptions').hidden = !settings;
  $('profiles').hidden = settings;
  $('showProbe').setAttribute('aria-pressed', String(!settings));
  $('showModel').setAttribute('aria-pressed', String(settings));
  if (!settings) display();
}
$('showProbe').onclick = $('apply').onclick = () => pane(false);
$('showModel').onclick = () => pane(true);
$('reset').onclick = () => {
  Object.assign(values, defaults);
  boundary = 2;
  zoom = 'all';
  recalculate();
};
$('edit').onclick = () => {
  pane(true);
  document.querySelector('.instrument').scrollIntoView({ block: 'center' });
};
$('probe').oninput = (e) => setDepth(+e.target.value);
$('depth').oninput = (e) => {
  if (e.target.value !== '') setDepth(+e.target.value);
};
$('depth').onblur = () => {
  $('depth').value = +depth.toFixed(1);
};
$('depth').onkeydown = (e) => {
  if (e.key === 'Enter') e.target.blur();
};
for (const id of ['all', 'shell', 'liquid'])
  $(id).onclick = () => {
    zoom = id;
    setDepth(clip(depth, start(), extent()));
  };
$('match').onclick = () => {
  let best = Infinity;
  for (let c = bounds.core[0]; c <= bounds.core[1]; c += bounds.core[2]) {
    const error = Math.abs(interior({ ...values, core: c }).moment - 0.3547);
    if (error < best) {
      best = error;
      values.core = c;
    }
  }
  recalculate();
  notice('Closest fit at ' + values.core + ' km core radius');
};

function drag(element, move) {
  element.onpointerdown = (e) => {
    if (e.button !== 0 || !e.isPrimary) return;
    element.setPointerCapture(e.pointerId);
    move(e);
  };
  element.onpointermove = (e) => {
    if (element.hasPointerCapture(e.pointerId)) move(e);
  };
}
drag(graph, (e) => {
  const r = graph.getBoundingClientRect();
  setDepth(start() + clip((e.clientX - r.left - pad) / (r.width - 2 * pad), 0, 1) * (extent() - start()));
});
drag($('globe'), (e) => {
  const choice = figure?.pick(e);
  if (!choice) return;
  pane(false);
  if ('layer' in choice) {
    const i = choice.layer;
    setDepth((m.depths[i] + m.depths[i + 1]) / 2);
  } else setDepth(choice.depth);
});
function recalculate() {
  m = interior(values);
  if (boundary >= 0) depth = m.depths[boundary];
  depth = clip(depth, start(), extent());
  boundary = m.depths.lastIndexOf(depth);
  for (const [key, [, unit]] of Object.entries(descriptions)) {
    $(key).value = values[key];
    txt(key + 'Out', fmt(values[key], key === 'salt' ? 1 : 0) + ' ' + unit);
  }
  const match = Math.abs(m.moment - 0.3547) <= 0.0024;
  txt('inertia', m.moment.toFixed(4));
  txt('fit', match ? 'Within range' : 'Outside range');
  $('fit').style.color = match ? '#8edcbc' : '#ffaf88';
  txt(
    'check',
    'Galileo estimate 0.3547 ± 0.0024, assuming hydrostatic equilibrium. ' +
      (m.at(R / 1000).temp > 1850
        ? 'Very hot rock may melt. This model omits phase changes.'
        : 'This comparison alone cannot confirm a core.'),
  );
  const { water, ice, power, core } = values;
  const percent = 100 * (1 - (water * 1000) / R) ** 3;
  const volume = m.volume[1] / 1e18;
  $('composition').innerHTML =
    'In this model, ' +
    (core ? 'rock and metal occupy' : 'rock occupies') +
    ' <b>' +
    fmt(percent) +
    '% of the volume</b>. The ' +
    (water - ice) +
    ' km ocean holds about ' +
    fmt(volume, 2) +
    ' billion km³ of water.';
  const base = m.at(ice),
    floor = m.at(water);
  $('summary').innerHTML =
    'Pressure increases by <b>' +
    fmt(floor.pressure - base.pressure) +
    ' MPa</b> across the ocean. The modeled water warms by just <b>' +
    fmt(floor.temp - base.temp, 2) +
    ' K</b> over the same distance.';
  txt('density', fmt(m.rho[2]) + ' kg/m³');
  txt('rockHeat', fmt(power) + ' GW');
  txt('iceHeat', fmt(m.icePower / 1e9) + ' GW');
  $('bar').firstElementChild.style.width = (100 * power) / (power + m.icePower / 1e9) + '%';
  txt(
    'heatText',
    'At the surface, the model releases ' +
      fmt(m.flux * 1000, 1) +
      ' mW/m². It solves for the heating within the ice that would keep a ' +
      ice +
      ' km shell in balance. How much tidal energy Europa actually dissipates remains uncertain.',
  );
  $('rows').replaceChildren();
  m.depths.forEach((d, i) => {
    if (!core && i === 3) return;
    const p = m.at(d),
      row = document.createElement('tr');
    row.dataset.id = i;
    row.style.setProperty('--ink', inks[p.layer]);
    row.innerHTML =
      '<td><button>' +
      edges[i] +
      '</button></td><td>' +
      km(d) +
      '</td><td>' +
      fmt(p.temp, 1) +
      ' K</td><td>' +
      mpa(p.pressure) +
      '</td>';
    row.onclick = () => {
      pane(false);
      setDepth(d);
      document.querySelector('.instrument').scrollIntoView({ block: 'center' });
    };
    $('rows').append(row);
  });
  figure?.setModel(m);
  display();
}
function draft() {
  const h = +$('rise').value;
  const root = (h * m.rho[0]) / (m.rho[1] - m.rho[0]);
  txt('up', '+' + h + ' m');
  txt('riseOut', h + ' m');
  txt('down', fmt(root) + ' m extra draft');
  txt(
    'ratio',
    'For these densities, each meter of surface rise adds 9.3 m of submerged ice. Here the total increase in ice thickness is ' +
      fmt(root + h) +
      ' m.',
  );
  const lift = h * 0.044,
    drop = root * 0.044;
  const outline = (base, offset) => {
    const points = [];
    for (let x = 0; x <= 460; x += 2) {
      const ridge = Math.exp(-(((x - 230) / 78) ** 2));
      points.push(x + ',' + (base + offset * ridge));
    }
    return points;
  };
  $('shape').setAttribute(
    'd',
    'M' + outline(39, -lift).join(' L') + ' L' + outline(90, drop).reverse().join(' L') + ' Z',
  );
}
$('rise').value = numeric('rise', 100);
$('rise').oninput = draft;
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
function permalink() {
  const u = new URL('/interior/', location.origin);
  u.search = new URLSearchParams({
    ...values,
    depth: +depth.toFixed(1),
    view: zoom === 'shell' ? 'ocean' : zoom,
    rise: +$('rise').value,
  });
  return u.href;
}
let timer;
function notice(s) {
  clearTimeout(timer);
  txt('toast', s);
  $('toast').hidden = false;
  timer = setTimeout(() => ($('toast').hidden = true), 3200);
}
$('share').onclick = async () => {
  const link = permalink();
  try {
    await navigator.clipboard.writeText(link);
    notice('Model link copied');
  } catch {
    prompt('Copy this model link', link);
  }
};
$('csv').onclick = () => {
  const ds = new Set(m.depths);
  for (let i = 0; i < R / 1000; i++) ds.add(i);
  const lines = [
    'depth_km,radius_km,region,temperature_K,pressure_MPa,gravity_m_s2,ice_km,ice_plus_ocean_km,core_km,rock_GW,freezing_depression_K',
  ];
  for (const d of [...ds].sort((a, b) => a - b)) {
    const p = m.at(d),
      i = m.depths.lastIndexOf(d);
    lines.push(
      [
        d,
        p.radius.toFixed(1),
        i >= 0 ? edges[i] : names[p.layer],
        p.temp.toFixed(4),
        p.pressure.toFixed(5),
        p.g.toFixed(6),
        values.ice,
        values.water,
        values.core,
        values.power,
        values.salt,
      ].join(','),
    );
  }
  download(new Blob([lines.join('\n') + '\n'], { type: 'text/csv' }), 'europa-interior-model.csv');
};
$('save').disabled = true;
$('save').onclick = () => {
  const out = document.createElement('canvas');
  out.width = 1800;
  out.height = 1550;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#080b0f';
  ctx.fillRect(0, 0, 1800, 1550);
  ctx.drawImage(figure.base, 50, 134);
  ctx.fillStyle = '#fff';
  ctx.font = '550 65px Inter, sans-serif';
  ctx.fillText('Inside Europa', 84, 106);
  ctx.textAlign = 'right';
  ctx.font = '27px Plex, monospace';
  ctx.fillStyle = '#ff865b';
  ctx.fillText('EUROPA ATLAS   /   INTERIOR MODEL', 1710, 100);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#cbd2d9';
  ctx.font = '29px Inter, sans-serif';
  ctx.fillText(
    'Illustrative layers, to scale  •  Mean radius 1,560.8 km  •  An iron-rich core remains unconfirmed',
    84,
    1415,
  );
  ctx.fillText(
    'Galileo image PIA00502  ·  NASA/JPL/DLR                                     eu.mino.mobi/interior/',
    84,
    1483,
  );
  out.toBlob((blob) => download(blob, 'inside-europa.png'));
};
recalculate();
draft();
Promise.all([
  source.decode().catch(() => notice('Surface image unavailable. Reload to retry.')),
  document.fonts.ready,
]).then(() => {
  figure = makeFigure($('globe'), source);
  figure.setModel(m);
  display();
  $('save').disabled = false;
  $('globe').dataset.ready = 'true';
});
window.addEventListener('resize', () => {
  figure?.setModel(m);
  display();
});
