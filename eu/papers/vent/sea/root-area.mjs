// Isolate the uptake effect of the planform at equal total blade area.
// This is a static fluid interception control, independent of growth time.
import { writeFileSync } from 'node:fs';
import { history } from '../../../public/vent/sea/neighborhoods/snapshot.mjs';
import { spring } from '../../../public/vent/sea/neighborhoods/mouth/engine.mjs';
import { span, interception } from '../../../public/vent/sea/neighborhoods/mouth/branch.mjs';
import { flow } from '../../../public/vent/sea/neighborhoods/plumes.mjs';
const sim = history({ layout: '180', balanced: false });
const lines = ['site,grid_mm,area_mm2,round_umol_s,biased_umol_s,change_percent'];
const area = (edges) => edges.reduce((x, e) => x + e.length * e.width, 0);
for (const cell of [0.5, 1, 2]) {
  const values = [];
  for (let i = 0; i < 96; i++) {
    const s = spring(sim, i, 250);
    if (s.strain < 0) continue;
    const ref = span(s, 'roots', 0).collectors,
      skewed = span(s, 'roots', 0.8).collectors;
    const k = area(ref) / area(skewed);
    const matched = skewed.map((e) => ({ ...e, width: e.width * k }));
    if (Math.abs(area(ref) - area(matched)) > 1e-7) throw Error('Area mismatch');
    const [a, b] = [ref, matched].map(
      (e) => interception(e, s.radius + 9, flow.swift, 0.18, cell).delivery,
    );
    const ratio = 100 * (b / a - 1);
    values.push(ratio);
    lines.push([s.code, cell, area(ref), a, b, ratio].join(','));
  }
  console.log(cell, values.filter((v) => v > 0).length, values.sort((a, b) => a - b)[41]);
}
if (process.argv.includes('--write'))
  writeFileSync('public/vent/sea/neighborhoods/mouth/area.csv', lines.join('\n') + '\n');
