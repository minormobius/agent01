// Check a sheet with the page's own collision test (../fold.js), which shares no code with the solver:
//   node check.mjs sheets/grown_6.json
import { audit } from '../fold.js';
import fs from 'node:fs';
for (const f of process.argv.slice(2)) {
  const m = JSON.parse(fs.readFileSync(f));
  const r = audit({ P: m.P, T: m.T }); console.log(f, JSON.stringify(r), 'euler', r.vertices - r.edges + r.triangles);
}
