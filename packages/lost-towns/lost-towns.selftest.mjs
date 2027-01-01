// node packages/lost-towns/lost-towns.selftest.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
import { parse } from '../../ur/js/atf.js'; import { journeys, kind, named } from './build.mjs'; import { grid, km, BOX } from './model.mjs'; import { hiddenCities } from './test.mjs'; import { kingdom } from './synth.mjs'; import { townOf } from './towns.mjs';
const here = path.dirname(fileURLToPath(import.meta.url)), E = JSON.parse(fs.readFileSync(path.join(here, 'data/evidence.json'))); let bad = 0; const ok = (n, c, x = '') => { console.log((c ? 'ok   ' : 'FAIL ') + n + (c ? '' : '  ' + x)); if (!c) bad++; };
const trip = (...l) => journeys(parse('@obverse\n' + l.map((x, i) => `${i + 1}. ${x}`).join('\n')));
{ const e = trip('3(disz) gurusz u4 3(disz)-sze3', 'umma{ki}-ta', 'nibru{ki}-sze3', 'ma2 gid2-da')[0]; ok('a plain trip: 3 men, 3 days, Umma to Nippur', e.men === 3 && e.days === 3 && e.from[0] === 'Umma' && e.to[0] === 'Nippur' && kind(e) === 'one way', JSON.stringify(e)); }
ok('42 men for 1 day is a labour total', kind(trip('4(u) 2(disz) gurusz u4 1(disz)-sze3', 'a-pi4-sal4{ki}-ta nibru{ki}-sze3 ma2 gid2-da')[0]) === 'man-days');
ok('the Girsu canal is not Girsu', kind(trip('2(disz) gurusz u4 1(disz)-sze3 umma{ki}-ta', 'an-za-gar3 i7 gir2-su{ki}-sze3 ma2 gid2-da')[0]) === null);
ok('a raft is not a boat', kind(trip('2(disz) gurusz u4 9(disz)-sze3', 'umma{ki}-ta', 'nibru{ki}-sze3', 'ma2-la2-a gid2-da')[0]) === 'raft');
ok('a man called Lu-Lagash is not Lagash', townOf('lu2-lagasz{ki}') === null && townOf('lagasz{ki}-ta') === 'Lagash');
{ const s = named(parse('@obverse\n1. 1(disz) udu nibru{ki}-sze3\n2. lugal uri5{ki}-ma\n@reverse\n1. mu en eridu{ki} ba-hun\n@seal 1\n1. ensi2 umma{ki}')); ok('dates, seals and the royal title are not places', [...s].join() === 'Nippur', [...s].join()); }
ok('distance: Umma to Nippur is about 80 km', Math.abs(km(E.at.Umma, E.at.Nippur) - 80) < 3, km(E.at.Umma, E.at.Nippur));
try { execFileSync(process.execPath, [path.join(here, 'build.mjs'), '--check']); ok('evidence table matches the tablets', true); } catch { ok('evidence table matches the tablets', false, 'run build.mjs'); }
// In a world where distance does govern naming, the method must find hidden towns; if not, a failed test means nothing.
{ const c = grid({ ...BOX, step: 6 }), v = [1, 2, 3].map((s) => hiddenCities(kingdom(E, s), c, ['ABC'])), m = v.map((r) => r.medians.ABC), cov = v.reduce((s, r) => s + r.covered, 0) / v.reduce((s, r) => s + r.of, 0);
  console.log('     made-up kingdoms: median error', m.map((x) => x.toFixed(0)).join(', '), 'km; 80% regions held', (100 * cov).toFixed(0) + '%'); ok('the method finds towns in a made-up kingdom', m.every((x) => x <= 30), m.join());
  // Over 16 kingdoms the "80%" regions held 241 of 336 towns, 72%: too narrow, and the README says so. This guards against it getting worse.
  ok('its regions are no worse than the README admits', cov >= 0.6, cov); }
{ const r = JSON.parse(fs.readFileSync(path.join(here, 'data/result.json'))), now = hiddenCities(E, undefined, ['ABC']); ok('result.json is what the test gives now', Math.abs(now.medians.ABC - r.medians.ABC) < 0.01 && now.covered === r.covered && now.passed === r.passed, now.medians.ABC + ' vs ' + r.medians.ABC); }
{ const out = execFileSync(process.execPath, [path.join(here, 'bcch.mjs')], { encoding: 'utf8' }), v = [...out.matchAll(/paper (\d+) mine (\d+)/g)]; ok('the 2019 paper\'s printed distances are right', v.length === 15 && v.every((m) => Math.abs(m[1] - m[2]) <= 4), out); ok('five of its answers sit on another known town', [...out.matchAll(/estimate is ([\d.]+) km/g)].filter((m) => +m[1] < 2).length === 5); }
{ const t = JSON.parse(fs.readFileSync(path.join(here, 'data/travel.json'))); ok('the travel verdict follows from its numbers', t.lead === t.effort <= 0.75 * t.straight && t.rows.length === 21); }
process.exit(bad ? 1 : 0);
