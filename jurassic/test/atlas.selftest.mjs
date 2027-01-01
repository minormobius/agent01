// The fossil map, checked without a browser.   node jurassic/test/atlas.selftest.mjs
//
// The catalogue adds up, the continents are where the plate model puts them, every place
// we write about has sources and finds behind it, and no location is sharper than we
// promise (a tenth of a degree, half a degree on the Navajo Nation).
import { readFileSync, existsSync } from 'node:fs';
import { unpackEarth, unpackFinds, GROUPS, KIN, unit, polar, spin, kmBetween } from '../atlas/js/data.js';
import { SITES } from '../atlas/js/sites.js';
import { SIL } from '../atlas/js/silhouettes.js';
import { STAGES, PERIODS, stage, period, when, sea, OLD, YOUNG, END } from '../atlas/js/time.js';
const at = (p) => new URL('../' + p, import.meta.url), read = (p) => readFileSync(at(p), 'utf8'); let bad = 0; const ck = (c, m) => { if (!c) bad++; console.log(`  ${c ? '✓' : '✗'} ${m}`); };
const raw = JSON.parse(read('atlas/data/finds.json')), E = unpackEarth(JSON.parse(read('atlas/data/earth.json'))), F = unpackFinds(raw);

console.log('— the catalogue —');
{ let n = 0; for (let i = 0; i < F.N; i++) n += F.n[i]; ck(n === F.finds && n > 26000, `${n} finds, and the rows add up`); ck(F.places.length > 5000 && F.places.every((p) => p.rows.length), `${F.places.length} places, none empty`); ck(F.taxa.every((t) => t.n > 0 && KIN[t.kin] && GROUPS[t.group]), `${F.taxa.length} names, each in a group`); ck(raw.spans.every(([a, b]) => a >= b && a > END - 1 && b < OLD + 1), 'every age runs from older to younger, inside the Mesozoic');
  for (const [name, kin, kind] of [['Triceratops', 7, 0], ['Stegosaurus', 6, 0], ['Iguanodon', 5, 0], ['Diplodocus', 3, 0], ['Archaeopteryx', 2, 0], ['Dilophosaurus', 1, 0], ['Pteranodon', 8, 0], ['Ichthyosaurus', 9, 0], ['Plesiosaurus', 10, 0], ['Tylosaurus', 11, 0], ['Grallator', 1, 1]]) { const t = F.byName.get(name.toLowerCase()); ck(t && t.kin === kin && t.kind === kind, `${name}: ${t && KIN[t.kin]}, ${t && t.n} finds`); }
  const T = F.byName.get('triceratops'), S = F.byName.get('stegosaurus'); ck(T.old <= 73 && T.young >= 65.9, `Triceratops lived ${T.old}–${T.young}`); ck(S.old < 165 && S.young > 140, `Stegosaurus lived ${S.old}–${S.young}, one doubtful find left aside`);
  const see = { groups: GROUPS.map(() => true), kinds: [true, true, true], taxon: null, t: 0 }; F.count(see); ck(F.shown === F.finds && F.at === F.places.length, 'today shows all of it'); F.count({ ...see, taxon: T }); ck(F.shown === T.n && F.at === T.places.size, 'one animal shows only itself'); F.count({ ...see, t: 150 }); const a = F.shown; F.count({ ...see, t: 150, taxon: T }); ck(a > 500 && F.shown === 0, `150 million years ago: ${a} finds and no Triceratops`); }

console.log('— nobody is led to a quarry —');
{ ck(raw.places.every(([y, x]) => Number.isInteger(y) && Number.isInteger(x)), 'no place is finer than a tenth of a degree'); const nn = raw.places.filter(([y, x]) => y >= 350 && y <= 373 && x >= -1118 && x <= -1083); ck(nn.length > 5 && nn.every(([y, x]) => y % 5 === 0 && x % 5 === 0), `${nn.length} places on and around the Navajo Nation, all to half a degree`); ck(SITES.every((s) => s.at.every((v) => Math.abs(v * 10 - Math.round(v * 10)) < 1e-9)) && SITES[0].at.every((v) => v % 0.5 === 0), 'nor are the places we write about'); }

console.log('— the continents —');
// known answers from the GPlates Web Service, asked separately for single points
for (const [name, lat, lng, t, to] of [['Kayenta', 36, -110, 184, 16.8], ['Daohugou', 41.3, 119.2, 164, 56.8], ['Mount Kirkpatrick', -84.3, 166, 186, -62], ['central India', 19, 76, 70, -31.3]]) { E.set(0); const v = unit(lat, lng), p = E.plateAt(v), q = E.turnsAt(t), got = polar(spin(E.q(p, q), v))[0]; ck(p >= 0 && Math.abs(got - to) < 1.2, `${name} at ${t} million years ago: ${got.toFixed(1)}°, the model says ${to}°`); }
{ E.set(0); ck(E.now.every((v, i) => Math.abs(v - (i % 4 ? 0 : 1)) < 1e-3), 'today nothing has moved'); ck([[46, -101], [-11, -57], [8, 21], [50, 16], [62, 98], [-25, 134], [-80, 80]].every(([a, b]) => E.plateAt(unit(a, b)) >= 0) && [[0, -30], [20, -150], [-40, 80]].every(([a, b]) => E.plateAt(unit(a, b)) < 0), 'land is land and sea is sea'); E.set(200); const S = spin(E.q(0), [1, 0, 0]); ck(Math.abs(Math.hypot(...S) - 1) < 1e-4, 'turns stay turns between the marks');
  const gap = (t) => { E.set(0); const a = unit(-7, -35), b = unit(4, 10), pa = E.plateAt(a), pb = E.plateAt(b), q = E.turnsAt(t); return kmBetween(spin(E.q(pa, q), a), spin(E.q(pb, q), b)); }; ck(gap(0) > 4500 && gap(150) < 900, `Brazil and Cameroon: ${Math.round(gap(0))} km apart now, ${Math.round(gap(150))} km then`); }
ck(JSON.parse(read('atlas/data/earth.json')).turns.length > 1000 && F.places.every((p) => p.plate < E.P), 'every find rides a plate we have');

console.log('— the clock —');
ck(STAGES.length === 33 && STAGES.every((s, i) => !i || s[1] < STAGES[i - 1][1]), 'thirty-three stages, in order'); ck(stage(184)[0] === 'Toarcian' && stage(66.5)[0] === 'Maastrichtian' && stage(230)[0] === 'Carnian' && period(150)[0] === 'Jurassic' && when(184) === 'Early Jurassic' && when(95) === 'Late Cretaceous' && when(229) === 'Late Triassic' && when(58.5) === 'Paleocene' && stage(58.5)[0] === 'Thanetian', 'dates get their right names'); ck([0, 30, 66, 100, 145, 201, 252].every((t) => sea(t).every((v) => v >= 0 && v <= 1)), 'the sea always has a colour'); ck(PERIODS.length === 4 && PERIODS[3][0] === 'Paleocene' && PERIODS[3][2] === YOUNG && PERIODS[2][2] === END, 'three periods, and what came after them');

console.log('— the places —');
ck(SITES.length >= 12 && new Set(SITES.map((s) => s.id)).size === SITES.length, `${SITES.length} places`);
for (const s of SITES) { const why = []; E.set(0); const v = unit(...s.at), near = F.near(v, s.reach, s.age); if (!(s.age[0] > s.age[1] && s.t <= s.age[0] && s.t >= s.age[1])) why.push('its moment is outside its age'); if (!SIL[s.sil]) why.push('no silhouette'); if (s.refs.length < 2 || s.refs.some((r) => !r[0] || !r[1])) why.push('sources'); if (s.refs.some((r) => r[2] && !/^(10\.\d{4,}\/\S+|https:\/\/\S+)$/.test(r[2]))) why.push('a broken doi'); const after = s.age[0] < END; if (after ? near.length || s.stars.length || !s.known?.length : !near.length) why.push(after ? 'finds after the end' : 'no finds near it'); for (const n of s.stars) if (!F.byName.get(n.toLowerCase())?.n) why.push('no finds of ' + n); if (/—|–(?=\s)/.test(s.lede + s.tell.join(' '))) why.push('a dash'); if (s.live) for (const h of [s.live.href, s.live.also?.[0]].filter(Boolean)) if (!existsSync(at(h + 'index.html'))) why.push('a dead link: ' + h); const k = s.stars.filter((n) => near.some((h) => h.rows.some((i) => F.taxa[F.taxon[i]].name === n))); if (!after && !k.length) why.push('none of its stars were found there'); ck(!why.length, `${s.name}: ${s.refs.length} sources, ${near.length} places near${why.length ? '. ' + why.join(', ') : ''}`); }
ck(Object.values(SIL).every((s) => s.d.startsWith('M') && (!s.url || /^(public domain|CC BY \d\.0)$/.test(s.lic)) && (!/CC BY/.test(s.lic) || s.by)), 'every silhouette is free to use, and credited where it must be');

console.log('— the page —');
{ const h = read('index.html'), here = [...h.matchAll(/(?:href|src)="(?!https?:|data:|#)([^"?]+)"/g)].map((m) => m[1]), gone = here.filter((f) => !existsSync(at(f.endsWith('/') ? f + 'index.html' : f))); ck(!gone.length, `every local file is there${gone.length ? ': ' + gone : ''}`); ck(/plot=.*location\.replace\('forest\/'/.test(h), 'old links to a forest plot still find the forest'); ck(existsSync(at('atlas/og.jpg')), 'there is a picture for sharing'); ck(/^tools\/$/m.test(read('.assetsignore')), 'the tools are not deployed'); }
console.log(bad ? `\n${bad} failure(s)` : '\nall good'); process.exit(bad ? 1 : 0);
