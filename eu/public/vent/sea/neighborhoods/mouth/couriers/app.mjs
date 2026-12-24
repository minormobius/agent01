import { freeze } from './model.mjs';
import { parse } from '../insulation/profile.mjs';
const el = (id) => document.getElementById(id);
const set = (id, v) => (el(id).textContent = v);
const fmt = (v, n = 2) => v.toFixed(n);
const wait = (v) => (Number.isFinite(v) ? fmt(v) : 'Stalled');
const controls = ['wall', 'seed', 'cargo', 'return', 'recovery'];
let trials;
function draw(t, v, percent) {
  const x = (i) => 50 + 34.5 * i;
  const curve = Array.from({ length: 51 }, (_, i) => t.scenario(i / 5).rate);
  const top = Math.ceil((Math.max(...curve) + v.cargo + 0.03) * 10) / 10;
  const low = Math.min(-0.1, Math.floor((Math.min(...curve) - 0.02) * 10) / 10);
  const y = (r) => 160 - (125 * (r - low)) / (top - low);
  let html = '<text x="50" y="18">Net calcite · g/day</text>';
  for (const val of [low, 0, top]) {
    html +=
      '<path d="M50 ' +
      y(val) +
      'H395" stroke="' +
      (val === 0 ? '#66858b' : '#214752') +
      '"/><text x="41" y="' +
      (y(val) + 4) +
      '" text-anchor="end">' +
      fmt(val, 1) +
      '</text>';
  }
  for (const i of [0, 2, 4, 6, 8, 10])
    html += '<text x="' + x(i) + '" y="179" text-anchor="middle">' + i + '%</text>';
  html +=
    '<text x="223" y="202" text-anchor="middle">Meal carbon returned at wall</text><path d="M50 ' +
    y(t.base.net) +
    'H395" stroke="#c9dce2" stroke-dasharray="6 5"/><path d="M' +
    x(percent) +
    ' 26V160" stroke="#82a9af" stroke-dasharray="2 3"/>';
  for (const [delta, color] of [
    [0, '#ffb570'],
    [v.cargo, '#7de6ca'],
  ]) {
    html +=
      '<polyline fill="none" stroke="' +
      color +
      '" stroke-width="2.6" points="' +
      curve.map((rate, i) => x(i / 5) + ',' + y(rate + delta)).join(' ') +
      '"/>';
    html +=
      '<circle r="5" stroke="#041f25" stroke-width="1.5" fill="' +
      color +
      '" cx="' +
      x(percent) +
      '" cy="' +
      y(v.wall.net + delta) +
      '"/>';
  }
  el('chart').innerHTML = html;
}
function sync() {
  const query = new URLSearchParams(controls.map((id) => [id, el(id).value]));
  history.replaceState(null, '', '?' + query);
}
function update() {
  const group = trials.filter((t) => t.r.test === el('wall').value);
  const t = group.find((t) => t.r.seed === +el('seed').value);
  const { r, base, water } = t;
  const pct = +el('return').value,
    cargo = +el('cargo').value;
  const v = t.scenario(pct, cargo);
  el('thermal').href =
    '../insulation/?seed=' +
    r.seed +
    '&year=6&wall=2&water=0' +
    (r.test === 'standard' ? '&side=original' : '');
  set('weight', cargo + ' µg');
  set('percent', fmt(pct, 1) + '%');
  set('surplus', fmt(r.rate_g_day) + ' g C/day');
  set('meal', fmt(v.reward) + ' g C/day');
  set('gap', fmt(r.gap_g, 3) + ' g');
  set(
    'accounts',
    'Feeding ' +
      Math.round(r.adults).toLocaleString('en-US') +
      ' adult equivalents leaves ' +
      fmt(v.left) +
      ' g C/day. The next lift costs ' +
      fmt(r.price_g, 3) +
      ' g of calcite. The colony has ' +
      fmt(r.bank_g, 3) +
      ' g.',
  );
  set('wait', fmt(t.days) + ' d → ' + wait(v.days) + (v.rate > 0 ? ' d' : ''));
  set(
    'result',
    'The wall ' +
      (v.wall.net < 0 ? 'loses ' : 'adds ') +
      fmt(Math.abs(v.wall.net), 3) +
      ' g/day. The shoal brings ' +
      fmt(v.cargo, 3) +
      ' g/day. Matching the no-krill rate takes ' +
      fmt(v.match, 1) +
      ' µg per adult per day at this CO₂ return.',
  );
  const rows = [
    ['No krill', t.scenario()],
    ['CO₂ only', t.scenario(pct)],
    ['Grains only', t.scenario(0, cargo)],
    ['Both together', v],
    ['46% capture', t.scenario(0, 0, 0.46)],
  ];
  el('trials').innerHTML = rows
    .map(
      ([key, z]) =>
        '<tr><td>' + key + '</td><td>' + fmt(z.rate, 3) + '</td><td>' + wait(z.days) + '</td></tr>',
    )
    .join('');
  draw(t, v, pct);
  const dissolving = group.filter((b) => b.scenario(pct).rate < 0).length;
  const faster = group.filter((b) => b.scenario(pct, cargo).days < b.days).length;
  set(
    'parcel',
    'The visitors add ' +
      fmt(v.dose, 1) +
      ' µmol of CO₂ per kg of wall water. Their meal costs ' +
      fmt(v.reward) +
      ' g C/day, of which ' +
      fmt(v.respired, 3) +
      ' g C/day returns here.',
  );
  set(
    'count',
    'With this wall and CO₂ dose, ' +
      dissolving +
      ' of 12 lineages lose mineral before cargo arrives. With cargo, ' +
      faster +
      ' of 12 can afford the next lift sooner than without visitors.',
  );
  set(
    'volume',
    'Match the original ' +
      fmt((1000 * base.net) / 2.71, 1) +
      ' mm³ of calcite per day using the same ' +
      fmt(water, 1) +
      ' kg of daily wall water. Each row replaces the entire volume on its own.',
  );
  el('substitute').innerHTML = t
    .targets(+el('recovery').value / 100)
    .map(
      (m) =>
        '<tr><td>' +
        m.name +
        ' <span>' +
        m.formula +
        '</span></td><td>' +
        fmt(m.grams, 3) +
        '</td><td>' +
        fmt(m.retained) +
        '</td><td>' +
        fmt(m.supply, 1) +
        '</td></tr>',
    )
    .join('');
  set(
    'where',
    'The colony fixes ' +
      fmt(t.roots) +
      ' g C/day from its lateral roots and ' +
      fmt(t.local) +
      ' g C/day directly at the wall, before costs. Only the local draw changes the water that makes the skeleton. The model has accumulated ' +
      fmt(r.spare_kg_C, 1) +
      ' kg of unspent carbon. That is an accounting balance. Tissue storage and export are unresolved.',
  );
}
async function start() {
  const response = await fetch('budget.csv');
  if (!response.ok) throw Error('Missing budgets');
  trials = parse(await response.text()).map(freeze);
  if (trials.length !== 24) throw Error('Incomplete budgets');
  for (const t of trials) if (t.r.test === 'late') el('seed').add(new Option('Seed ' + t.r.seed, t.r.seed));
  el('seed').value = '978';
  const query = new URLSearchParams(location.search);
  for (const id of controls) {
    const e = el(id),
      v = query.get(id);
    if (
      v !== null &&
      (e.type === 'range'
        ? Number.isFinite(+v) && +v >= +e.min && +v <= +e.max
        : [...e.options].some((o) => o.value === v))
    )
      e.value = v;
    e.oninput = update;
    e.onchange = () => {
      update();
      sync();
    };
  }
  function adjust(values) {
    for (const [id, v] of Object.entries(values)) el(id).value = v;
    update();
    sync();
  }
  el('away').onclick = () => adjust({ return: 0 });
  el('none').onclick = () => adjust({ cargo: 0 });
  el('reset').onclick = () => adjust({ return: 5, cargo: 200, recovery: 10, seed: 978, wall: 'late' });
  update();
  el('lab').hidden = false;
  el('status').hidden = true;
}
start().catch((e) => {
  set('status', 'Could not load the experiment. Reload or download the budgets below.');
  console.error(e);
});
