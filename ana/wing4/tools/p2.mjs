// W2 P2: M′ for each planform at fixed span area, Richardson from N = 8 and 16. Writes data/p2.json. ~4 min.
// node ana/wing4/tools/p2.mjs
import { writeFileSync } from 'node:fs';
import * as P from '../js/planform.js';
const N = +(process.argv[2] || 8);
const shapes = [
  ['disc', (n) => P.starMesh(P.disc, n), 8 / 3],
  ['ellipse b/a = 0.75', (n) => P.starMesh(P.ellipse(1, 0.75), n), P.ellipseExact(1, 0.75)],
  ['ellipse b/a = 0.5', (n) => P.starMesh(P.ellipse(1, 0.5), n), P.ellipseExact(1, 0.5)],
  ['ellipse b/a = 0.25', (n) => P.starMesh(P.ellipse(1, 0.25), n), P.ellipseExact(1, 0.25)],
  ['square', (n) => P.starMesh(P.rectangle(1, 1), n), null],
  ['rectangle 2:1', (n) => P.starMesh(P.rectangle(1, 0.5), n), null],
  ['rectangle 4:1', (n) => P.starMesh(P.rectangle(1, 0.25), n), null],
  ['annulus inner/outer = 0.25', (n) => P.annulusMesh(0.25, n), null],
  ['annulus inner/outer = 0.5', (n) => P.annulusMesh(0.5, n), null],
  ['annulus inner/outer = 0.75', (n) => P.annulusMesh(0.75, n), null],
];
const rows = [];
for (const [name, mesh, exact] of shapes) {
  const t = Date.now(), r = P.extrapolate(mesh, N);
  // the exact area of the shape (the mesh's polygon is a little short of it on curved rims)
  const area = name.startsWith('disc') ? Math.PI : name.startsWith('ellipse') ? Math.PI * +name.split('= ')[1]
    : name.startsWith('square') ? 4 : name.startsWith('rectangle') ? 4 / +name.split(' ')[1].split(':')[0]
    : Math.PI * (1 - (+name.split('= ')[1]) ** 2);
  const row = { shape: name, area, M_N: r.coarse, M_2N: r.fine, M: r.M, exact, err: exact ? r.M / exact - 1 : null, merit: P.merit(r.M, area) };
  rows.push(row);
  console.log(`${name.padEnd(28)} M′ ${r.coarse.toFixed(4)} → ${r.fine.toFixed(4)} → ${r.M.toFixed(4)}${exact ? `  exact ${exact.toFixed(4)} (${(row.err * 100).toFixed(2)}%)` : ''}  merit ${row.merit.toFixed(4)}  ${((Date.now() - t) / 1000).toFixed(0)} s`);
}
writeFileSync(new URL('../data/p2.json', import.meta.url), JSON.stringify({ problem: 'W2 P2: broadside added mass of a flat planform in 3D (density 1, unit speed); merit = M′ at the unit disc\'s area over the disc\'s 8/3', method: `linear elements, graded ring mesh, Richardson from N = ${N} and ${2 * N} assuming error ∝ N^-2`, rows }, null, 1) + '\n');
