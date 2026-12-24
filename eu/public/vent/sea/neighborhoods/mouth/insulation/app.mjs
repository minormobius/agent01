import { profile, parse, groups, ageBoundary, collar, bath } from './profile.mjs';
const el = (id) => document.getElementById(id),
  set = (id, val) => (el(id).textContent = val);
const colors = ['#7de6ca', '#ffb570'];
const ids = Array.from({ length: 12 }, (_, i) => i + 976);
const records = new Map();
const q = new URLSearchParams(location.search);
const pathKey = (test, seed, year) => [test, seed, year].join('/');
let trace,
  side = q.get('side') === 'original' ? 0 : 1,
  one = q.get('view') === 'seed';
const fmt = (x) => x.toFixed(1);
const power = (x) => (x >= 1000 ? (x / 1000).toFixed(2) + ' kW' : x.toFixed(2) + ' W');
const median = (v) => {
  v.sort((a, b) => a - b);
  return (v[5] + v[6]) / 2;
};
const pressed = (id, on) => el(id).setAttribute('aria-pressed', String(Boolean(on)));
const layers = [
  ['fluid', 'Fluid', '#ffb570'],
  ['pickup', 'Collector', '#ffd87e'],
  ['skin', 'Skin', '#7de6ca'],
];
const X = (i, count) => 44 + (i / (count - 1)) * 452,
  Y = (v) => 201 - v;
function updateUrl() {
  const state = new URLSearchParams({
    seed: el('seed').value,
    year: el('age').value,
    water: el('env').value,
    wall: el('wall').value,
  });
  if (!side) state.set('side', 'original');
  if (one) state.set('view', 'seed');
  const band = +el('position').value;
  if (band !== Math.min(3, trace.bands.length - 1)) state.set('band', band);
  history.replaceState(null, '', '?' + state);
}
function readBand() {
  const bands = trace.bands;
  const j = +el('position').value,
    b = bands[j],
    x = X(j, bands.length);
  el('pointer').innerHTML =
    '<path d="M' +
    x +
    ' 16V201" stroke="#f4ede2" stroke-dasharray="3 3"/>' +
    layers
      .map(
        ([k, , color]) =>
          '<circle cx="' +
          x +
          '" cy="' +
          Y(b[k]) +
          '" r="5" fill="' +
          color +
          '" stroke="#071923" stroke-width="2"/>',
      )
      .join('');
  set('distance', ((b.start + b.end) / 20).toFixed(2) + ' cm');
  set('zone', b.start < collar ? 'Seed collar' : b.old ? 'Old trunk' : 'Crown');
  const status = b.profit > 0 ? 'Pays upkeep' : b.skin + bath >= 71 ? 'Too hot' : 'Below upkeep';
  set('state', status);
  el('reading').innerHTML = layers
    .map(
      ([k, label, color]) =>
        '<tr><td style="color:' +
        color +
        '">' +
        label +
        '</td><td>' +
        fmt(b[k]) +
        ' K</td><td>' +
        (b.minimum ? fmt(b.minimum[k]) + ' K' : '—') +
        '</td></tr>',
    )
    .join('');
  set(
    'bandNote',
    'Skin temperature is ' +
      fmt(b.skin + bath) +
      ' °C. Across ' +
      b.n +
      ' ducts, ' +
      power(b.heat) +
      ' of heat crosses this 3 mm band. Chemical work is ' +
      (1000 * b.work).toFixed(1) +
      ' mW against ' +
      (1000 * b.upkeep).toFixed(1) +
      ' mW of local upkeep.',
  );
}
function drawProfile(r, index) {
  trace = profile(r);
  const { bands, oldHeat, oldWork, work } = trace;
  const n = bands.length,
    length = r.path;
  const active = bands.filter((b) => b.old);
  const paying = active.filter((b) => b.profit > 0).length;
  set('oldHeat', active.length ? power(oldHeat) : '—');
  set('oldWork', active.length ? power(oldWork) : '—');
  set('fraction', active.length && work ? Math.round((100 * oldWork) / work) + '%' : '—');
  set(
    'oldNote',
    active.length
      ? 'The shaded trunk excludes the 9 mm seed collar and the last 15 cm of duct. ' +
          paying +
          ' of its ' +
          active.length +
          ' bands cover local upkeep.'
      : 'This colony has yet to grow beyond the seed collar and the first 15 cm of duct. Inspect the bands below.',
  );
  if (active.length && active.every((b) => b.minimum)) {
    const range = (v) => {
      const lo = fmt(Math.min(...v)),
        hi = fmt(Math.max(...v));
      return (lo === hi ? lo : lo + '–' + hi) + ' K';
    };
    el('oldNote').textContent +=
      ' The collector runs ' +
      range(active.map((b) => b.pickup)) +
      ' above the 4 °C ocean. Its local break-even ΔT is ' +
      range(active.map((b) => b.minimum.pickup)) +
      '.';
  }
  let svg = '';
  if (active.length)
    svg +=
      '<rect x="' +
      (44 + (collar / length) * 452) +
      '" width="' +
      ((length - ageBoundary - collar) / length) * 452 +
      '" y="16" height="185" fill="#163743"/>';
  for (const t of [0, 40, 80, 120, 160])
    svg +=
      '<path d="M44 ' +
      Y(t) +
      'H496" stroke="#34535d"/><text x="36" y="' +
      (Y(t) + 5) +
      '" text-anchor="end">' +
      t +
      '</text>';
  for (const [k, , color] of layers)
    svg +=
      '<polyline fill="none" stroke="' +
      color +
      '" stroke-width="2.7" stroke-linejoin="round" points="' +
      bands.map((b, i) => X(i, n).toFixed(2) + ',' + Y(b[k]).toFixed(2)).join(' ') +
      '"/>';
  svg +=
    '<text x="44" y="228">Base</text><text text-anchor="middle" x="270" y="228">Duct length</text><text text-anchor="end" x="496" y="228">' +
    fmt(length / 10) +
    ' cm</text><g id="pointer"></g>';
  el('profile').innerHTML = svg;
  el('position').max = n - 1;
  el('position').value =
    Number.isInteger(index) && index >= 0 ? Math.min(n - 1, index) : Math.min(3, n - 1);
  readBand();
}
function plot(name, p, a, u) {
  const max = Math.max(...p.flat()) * 1.12;
  const X = (i) => 47 + i * 70,
    Y = (v) => 153 - (137 * v) / Math.max(max, 1e-6);
  let s = '';
  for (let j = 0; j < 4; j++) {
    const m = (max * j) / 3,
      y = Y(m);
    s +=
      '<path d="M47 ' +
      y +
      'H400" stroke="#284654"/><text text-anchor="end" x="39" y="' +
      (y + 4) +
      '">' +
      m.toFixed(0) +
      '</text>';
  }
  s += '<path d="M' + X(a) + ' 12V154" stroke="#7ba4ac" stroke-dasharray="4 3"/>';
  p.forEach((v, i) => {
    s +=
      '<polyline fill="none" stroke="' +
      colors[i] +
      '" stroke-width="2.5" points="' +
      v.map((n, j) => X(j) + ',' + Y(n)).join(' ') +
      '"/>';
    v.forEach(
      (n, j) =>
        (s +=
          '<circle cx="' +
          X(j) +
          '" cy="' +
          Y(n) +
          '" r="' +
          (j == a ? 5 : 3) +
          '" fill="' +
          colors[i] +
          '" stroke="#0a222e" stroke-width="1.5"/>'),
    );
  });
  for (let j = 0; j < 6; j++)
    s +=
      '<text text-anchor="middle" x="' +
      X(j) +
      '" y="178" style="fill:' +
      (j == a ? '#ffffff' : '#94b5c2') +
      '">' +
      (j === 0 ? 'Yr 1' : j + 1) +
      '</text>';
  el(name + 'chart').innerHTML = s;
  el(name + 'chart').setAttribute(
    'aria-label',
    p
      .map(
        (v, i) =>
          (i ? 'Test' : 'Original') +
          ' years one to six in ' +
          u +
          ' ' +
          v.map((n) => n.toFixed(1)).join(', '),
      )
      .join('. '),
  );
}
const statNames = [
  'Inlet °C',
  'Exhaust °C',
  'Tip skin °C',
  'Heat in kW',
  'Work W',
  'Mineral g/day',
  'Draft Pa',
];
function show(index) {
  const a = +el('age').value - 1,
    e = +el('env').value,
    w = +el('wall').value,
    seed = +el('seed').value;
  const pair = [groups[e][0], groups[e][w]];
  const record = (k, id = seed, year = a + 1) => records.get(pathKey(k, id, year));
  const data = (k, y, key) =>
    one ? record(k, seed, y)[key] : median(ids.map((id) => record(k, id, y)[key]));
  pressed('original', !side);
  pressed('test', side);
  pressed('median', !one);
  pressed('one', one);
  set('one', 'Seed ' + seed);
  set('which', el('wall').selectedOptions[0].text);
  for (const x of ['yh', 'yc', 'time']) set(x, 'Year ' + (a + 1));
  drawProfile(record(pair[side]), index);
  for (const [key, name, chart, scale, u] of [
    ['mm', 'height', 'h', 0.1, 'cm'],
    ['spare_kg_C', 'carbon', 'c', 1, 'kg C'],
  ]) {
    const r = pair.map((k) => Array.from({ length: 6 }, (_, j) => data(k, j + 1, key) * scale));
    el(name).innerHTML =
      '<span class="ice">' +
      fmt(r[0][a]) +
      '</span><em>→</em><span class="warm">' +
      fmt(r[1][a]) +
      '</span><em>' +
      u +
      '</em>';
    plot(chart, r, a, u);
  }
  const better = (key) =>
    ids.filter((id) => record(pair[1], id)[key] > record(pair[0], id)[key] + 1e-7).length;
  set(
    'result',
    'Across the 12 paired runs at year ' +
      (a + 1) +
      ', ' +
      better('mm') +
      ' grew taller and ' +
      better('spare_kg_C') +
      ' stored more carbon with this treatment.',
  );
  set(
    'envNote',
    [
      'Each duct has a fixed allowance of seawater. The source drives the flow.',
      'Rising water inside the duct adds buoyant pressure to the source.',
      'Rising water adds buoyant pressure. Taller walls can tap more of the external current.',
    ][e],
  );
  set(
    'rule',
    [
      '',
      'The whole extension is built thick above the seed collar.',
      'A new 3 mm lift also thickens the section 15 cm behind it.',
      'A new 3 mm lift also thickens the section 30 cm behind it.',
      'Same cost and thickness as the 15 cm rule, with conductivity adjusted to remove the added radial resistance.',
    ][w],
  );
  const metrics = ['inlet_C', 'exit_C', 'tipSkin_C', 'heat_W', 'work_W', 'mineral_g_day', 'draft_Pa'];
  el('stats').innerHTML = statNames
    .map(
      (name, j) =>
        '<tr><td>' +
        name +
        '</td>' +
        pair
          .map(
            (k) =>
              '<td>' +
              (data(k, a + 1, metrics[j]) / (j === 3 ? 1000 : 1)).toFixed([1, 1, 1, 2, 1, 3, 1][j]) +
              '</td>',
          )
          .join('') +
        '</tr>',
    )
    .join('');
  const phase = (k) => {
    const n = (one ? [seed] : ids).filter((id) => record(k, id).phase === 'Tip below upkeep').length;
    return one ? (n ? 'tip below upkeep' : 'waiting for mineral') : n + '/12 tips below upkeep';
  };
  set('limit', 'Original wall · ' + phase(pair[0]) + '. Test wall · ' + phase(pair[1]) + '.');
  updateUrl();
}
async function start() {
  const response = await fetch('./wall-runs.csv');
  if (!response.ok) throw Error('Results unavailable');
  for (const r of parse(await response.text())) records.set(pathKey(r.test, r.seed, r.year), r);
  if (records.size !== 1080) throw Error('Incomplete trial table');
  ids.forEach((seed) => el('seed').add(new Option('Seed ' + seed, seed)));
  el('seed').value = '978';
  for (const id of ['seed', 'wall', 'env', 'age']) {
    const value = q.get({ age: 'year', env: 'water' }[id] ?? id);
    if ([...el(id).options].some((o) => o.value === value)) el(id).value = value;
    el(id).onchange = () => {
      if (id === 'wall') side = 1;
      show();
    };
  }
  el('position').oninput = readBand;
  el('position').onchange = updateUrl;
  for (const [id, selected] of [
    ['original', 0],
    ['test', 1],
  ])
    el(id).onclick = () => {
      side = selected;
      show(+el('position').value);
    };
  for (const id of ['one', 'median'])
    el(id).onclick = () => {
      one = id === 'one';
      show(+el('position').value);
    };
  el('trace').onclick = (ev) => {
    const rect = el('profile').getBoundingClientRect();
    const t = (((ev.clientX - rect.left) / rect.width) * 520 - 44) / 452;
    el('position').value = Math.round(t * (trace.bands.length - 1));
    readBand();
    updateUrl();
  };
  show(q.has('band') ? Number(q.get('band')) : undefined);
  el('status').hidden = true;
  el('lab').hidden = false;
}
start().catch((err) => {
  set('status', 'The trial table could not load. Reload this page or use the results link below.');
  console.error(err);
});
