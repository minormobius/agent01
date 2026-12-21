// Run from the extracted 0.4 archive. One transform per endpoint, then
// reconstruct the complete global response before sampling survey cells.
import { readFileSync, writeSync, openSync, closeSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { plate, elasticOptions, rhoIce, rhoWater } from '../../public/map/flexure.mjs';
const read = (path) => JSON.parse(readFileSync(path));
const lib = (name) => import(pathToFileURL(resolve('eu/public/evolution/' + name + '.mjs')));
const { templates, relief, column, width, height } = await lib('terrain');
const { evolve } = await lib('history');
const [dest, part = '0', parts = '1'] = process.argv.slice(2);
const worlds = read('eu/public/ice/forcing.json');
const ids = Array.from(new Set(worlds.map((w) => w.id)));
const cells = readFileSync(dest + '/cells.csv', 'utf8')
  .trim()
  .split(/\r?\n/)
  .slice(1)
  .map((line) => +line.split(',')[1]);
assert.equal(width, 540);
assert.equal(height, 270);
assert.equal(ids.length, 540);
const stream = openSync(dest + '/part' + part + '.jsonl', 'w');
const solve = plate(width);
for (let j = +part; j < ids.length; j += +parts) {
  const pair = worlds.filter((w) => w.id === ids[j]).sort((a, b) => a.onset - b.onset);
  assert.deepEqual(
    pair.map((w) => w.onset),
    [0.5, 3.5],
  );
  assert.equal(pair[0].input.seed, pair[1].input.seed);
  const basis = templates(pair[0].input.seed);
  for (const w of pair) {
    const f = evolve({ ...w.input, onset: w.onset }).at(-1);
    assert.ok(Math.abs(w.ice - f.ice) < 1e-5);
    const g = relief(basis, f);
    const freeboard = Float32Array.from(
      g.roof,
      (_, i) => (column(f, g, i).ice - f.ice) * 1000 * (1 - rhoIce / rhoWater),
    );
    const fields = solve(freeboard, elasticOptions);
    const samples = fields.map((z) => cells.map((i) => Math.fround(z[i])));
    writeSync(stream, JSON.stringify({ id: w.id, onset: w.onset, te: elasticOptions, samples }) + '\n');
  }
}
closeSync(stream);
