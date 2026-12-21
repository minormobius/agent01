// Post-0.4 sensitivity test. Read the immutable Conamara inputs and reuse
// the exact block, temperature, contact, rotation and screening functions.
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import {
  population,
  spinWeights,
  response,
  simulate,
  turn,
  metrics,
  fractions,
} from '../../public/ice/mechanics.mjs';
import { viscosities } from '../../public/ice/scene.mjs';

const worlds = JSON.parse(readFileSync(new URL('../../public/ice/forcing.json', import.meta.url)));
const blocks = population(),
  stencil = spinWeights(blocks);
const rows = {};
for (const w of worlds) {
  const full = response(w, blocks);
  const spread = response(w, blocks, 'noDrag');
  // The two loads have identical thermal preconditioning and compliance.
  // Their difference retains only drag. Cyclic contacts are added in simulate.
  const drag = full.map((f, i) => {
    assert.equal(f.compliance, spread[i].compliance);
    return { ...f, tx: f.tx - spread[i].tx, ty: f.ty - spread[i].ty };
  });
  for (const [label, forces, mode] of [
    ['full', full, 'full'],
    ['noSpread', drag, 'full'],
    ['noTide', full, 'noTide'],
    ['noDrag', spread, 'full'],
  ]) {
    const row = (rows[label] ??= { tested: 0, travel: 0, pass: 0, unflagged: 0, ids: [] });
    for (let p = 0; p < fractions.length; p++)
      for (const eta of viscosities) {
        const m = metrics(turn(stencil, simulate(blocks, forces, p, eta, mode), 'combined'));
        row.tested++;
        if (m.range) row.travel++;
        if (m.pass) {
          row.pass++;
          if (!m.extreme) row.unflagged++;
          row.ids.push([w.id, w.onset, fractions[p], eta].join('/'));
        }
        if (w.id === 110 && w.onset === 0.5 && fractions[p] === 0.06 && eta === 14.5)
          row.example = [m.moved, m.moderate, m.rotated];
      }
  }
}
assert.equal(rows.full.tested, 158760);
assert.equal(rows.full.pass, 71);
assert.equal(rows.full.unflagged, 9);
assert.deepEqual(rows.full.ids, rows.noDrag.ids);
assert.equal(rows.noTide.pass, 0);
for (const [key, row] of Object.entries(rows)) {
  row.retained = row.ids.filter((i) => rows.full.ids.includes(i)).length;
  const { ids, ...counts } = row;
  console.log(key, counts);
}
const result = JSON.stringify(rows, null, 2) + '\n';
const path = new URL('results.json', import.meta.url);
if (process.argv.includes('--check')) assert.equal(readFileSync(path, 'utf8'), result);
else writeFileSync(path, result);
