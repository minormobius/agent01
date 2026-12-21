/* Bake the junction scenes to data/<id>.json for the live viewer (a Voronoi city takes seconds to build; a tap
   should not). Coordinates rounded to 1 cm. Rerun after a change to scenes.js or to DICE's engine.
     node ana/papers/p1/live/bake.mjs [--check]   (--check: fail if a baked file is stale) */
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { scene, FIGURES } from './scenes.js';
const HERE = dirname(fileURLToPath(import.meta.url)), check = process.argv.includes('--check'), r = (v) => Math.round(v * 100) / 100;
mkdirSync(join(HERE, 'data'), { recursive: true });
let stale = 0;
for (const f of FIGURES) for (const [i, [id, label]] of f.panels.entries()) {
  const s = scene(id), cols = [...new Set(s.segs.map((g) => g.col))];
  const out = JSON.stringify({ id, label, figure: f.n, panel: i, centre: s.centre.map(r), radius: r(s.radius), upAxis: s.upAxis, legend: s.legend, cols,
    segs: s.segs.map((g) => [...g.a.map(r), ...g.b.map(r), cols.indexOf(g.col), g.w, g.alpha]) });
  const file = join(HERE, 'data', `${id}.json`);
  if (check) { if (!existsSync(file) || readFileSync(file, 'utf8') !== out) { console.log(`stale: data/${id}.json`); stale++; } }
  else { writeFileSync(file, out); console.log(`wrote data/${id}.json (${s.segs.length} lines)`); }
}
if (check) { console.log(stale ? `${stale} stale` : 'baked scenes current'); process.exit(stale ? 1 : 0); }
