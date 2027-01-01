// node packages/mounds/mounds.selftest.mjs : the numbers add up, and no mound's whereabouts are in the repo.
// (The fit itself needs about 2 GB of open maps and ~10 minutes: prep.py, then find.py.)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const here = path.dirname(fileURLToPath(import.meta.url)); let bad = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : '  ' + x)); if (!c) bad++; };
const r = JSON.parse(fs.readFileSync(path.join(here, 'data/result.json'))), c = r.curve['0.05'];
ok('the verdict follows from the numbers and the plan', r.pass.half === c.model >= 0.5 && r.pass.three_times_luck === c.model >= 3 * c.luck && r.pass.beats_height === c.model >= 1.25 * c.height && r.passed === Object.values(r.pass).every(Boolean));
{ const v = Object.values(r.curve); ok('searching more ground never finds fewer', v.every((q, i) => !i || (q.model >= v[i - 1].model && q.luck >= v[i - 1].luck && q.height >= v[i - 1].height))); }
// Any "45.xxxx" next to a "31.xxxx" is a place in Iraq. Looters read maps, and the site outlines aren't ours to copy.
{ const files = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== '__pycache__') walk(p); } else files.push(p); } })(here);
  const spot = /\b4[3-9]\.\d{3,}[^\d]{1,12}3[0-4]\.\d{3,}|\b3[0-4]\.\d{3,}[^\d]{1,12}4[3-9]\.\d{3,}/; const hit = files.filter((f) => spot.test(fs.readFileSync(f, 'latin1'))); ok('no coordinates of any mound', !hit.length, hit.join());
  ok('no candidate lists, pictures or outlines', !files.some((f) => /\.(csv|png|jpe?g|npy|npz|tif|shp|dbf|geojson)$/i.test(f)), files.join()); }
try { execFileSync('python3', ['-c', 'import ast,sys\nfor f in sys.argv[1:]: ast.parse(open(f).read())', ...fs.readdirSync(here).filter((f) => f.endsWith('.py')).map((f) => path.join(here, f))]); ok('the scripts parse', true); } catch (e) { e.code === 'ENOENT' ? console.log('skip  no python here') : ok('the scripts parse', false, String(e.stderr).slice(-200)); }
process.exit(bad ? 1 : 0);
