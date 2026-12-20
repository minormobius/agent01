import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
const read = (name) => readFileSync(new URL(name, import.meta.url));
const asset = (name) => read('./public/paper/' + name);
const html = asset('index.html').toString();
const refs = JSON.parse(asset('references.json'));
const unique = new Set(refs.map((r) => r.id));
assert.equal(unique.size, 24);
for (const key of unique) {
  assert.ok(html.includes('id="ref-' + key + '"'), key);
  assert.ok(html.includes('href="#ref-' + key + '"'), key);
}
for (const [, id] of html.matchAll(/(?:href="#|data-text=")([a-z0-9-]+)"/g))
  if (id.startsWith('draw-')) assert.ok(Number(id.slice(5)) >= 1 && Number(id.slice(5)) <= 4096);
  else assert.ok(html.includes('id="' + id + '"'), id);
assert.equal((html.match(/<math\b/g) || []).length, 172);
assert.equal((html.match(/<figure\b/g) || []).length, 6);
assert.equal((html.match(/<table>/g) || []).length, 7);
assert.doesNotMatch(html, /draft\.invalid|<merror|math-error|<!--MANUSCRIPT-->/);
for (const file of [
  'paper.md',
  'SOURCES.md',
  'references.json',
  'crossings.csv',
  'histories.png',
  'pairs.png',
  'interfaces.png',
  'flow.png',
  'freeze.png',
  'exchange.png',
  'thermal.csv',
  'circulation.csv',
  'stress.csv',
  'neutral.csv',
]) {
  assert.deepEqual(asset(file), read('./papers/evolution/' + file));
}
for (const path of ['', 'evolution/'])
  assert.match(read('./public/' + path + 'index.html').toString(), /href="\/paper\/"/);
for (let i = 1; i <= 14; i++) {
  const svg = asset('page-' + i + '.svg').toString();
  assert.match(svg, /^<svg /);
  assert.ok(svg.includes('</svg>'));
  assert.doesNotMatch(
    svg,
    /&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)/,
    'Invalid XML entity on page ' + i,
  );
}
assert.equal(asset('rxiv.pdf').subarray(0, 5).toString(), '%PDF-');
assert.ok(asset('europa.zip').includes('typst/main.typ'));
console.log('Working paper ✓ sections, citations, math, figures, data and proof files');

// Audit the draft's denominators and the exceptions in the tables. Use
// archived results here so CI does not need to integrate the full ensemble.
function table(name) {
  const [keys, ...lines] = asset(name + '.csv')
    .toString()
    .trim()
    .split('\n');
  const cols = keys.split(',');
  return lines.map((line) => {
    const fields = line.split(',');
    assert.equal(fields.length, cols.length);
    return Object.fromEntries(fields.map((v, i) => [cols[i], v === '' ? null : cols[i] === 'law' ? v : +v]));
  });
}
const draws = table('thermal'),
  stress = table('stress'),
  wet = draws.filter((r) => r.at_cut_ocean_km > 0);
const both = draws.filter((r) => r.early_pass && r.late_pass);
const count = (rows, test) => rows.filter(test).length;
assert.equal(draws.length, 4096);
assert.equal(stress.length, draws.length);
assert(draws.every((r, i) => r.id === i + 1 && r.id === stress[i].id));
assert.equal(both.length, 540);
assert.equal(
  count(both, (r) => r.early_core_km > 0 && !r.late_core_km),
  62,
);
assert.equal(
  count(both, (r) => r.late_first50_Myr !== null && r.late_first50_Myr < 3500),
  440,
);
assert.equal(wet.length, 4082);
assert.equal(
  count(wet, (r) => !r.cut_ocean_km),
  941,
);
assert.equal(
  count(wet, (r) => r.rock_support >= 1 === r.cut_ocean_km > 0),
  4064,
);
assert.equal(
  count(both, (r) => !r.cut_ocean_km),
  0,
);
assert.equal(
  count(stress, (r) => r.strong_loss_ocean_km === 0),
  145,
);
assert.equal(
  count(draws, (r) => r.early_peak_melt > 0),
  2,
);
assert.equal(
  count(stress, (r) => r.lower_solidus_peak > 0),
  131,
);
assert.equal(
  count(stress, (r) => r.refined_cut_ocean_km != null),
  227,
);
for (const [i, row] of stress.entries())
  if (row.refined_cut_ocean_km != null) assert.equal(row.refined_cut_ocean_km > 0, draws[i].cut_ocean_km > 0);
const ocean = table('circulation'),
  neutral = table('neutral');
assert.equal(ocean.length, 512);
assert.equal(neutral.length, 256);
for (const law of ['fixed', 'varied', 'neutral']) {
  const subset = [...ocean, ...neutral].filter((r) => r.law === law);
  const pairs = subset.filter((r) => r.onset === 0.5).map((a, i) => [a, subset[2 * i + 1]]);
  assert.equal(pairs.length, 128);
  for (const [i, [a, b]] of pairs.entries()) {
    assert.equal(a.id, both[i].id);
    assert.equal(a.id, b.id);
    assert.equal(a.seed, b.seed);
    assert.equal(b.onset, 3.5);
    assert(a.bed_residual_m < 1e-6 && b.bed_residual_m < 1e-6);
  }
  assert.equal(
    count(pairs, ([a, b]) => b.rms_cm_s > a.rms_cm_s),
    law === 'neutral' ? 2 : 128,
  );
  assert.equal(
    count(pairs, ([a, b]) => b.matched_rms_cm_s > a.rms_cm_s),
    2,
  );
  assert.equal(
    count(pairs, ([a, b]) => b.export_m < a.export_m),
    law === 'varied' ? 36 : 128,
  );
  if (law === 'varied')
    assert.deepEqual(
      pairs.filter(([a, b]) => a.export_m < b.export_m).map(([a]) => a.id),
      [567],
    );
}
console.log('Verified thermal histories, heat-loss and solidus tests and paired current results.');
