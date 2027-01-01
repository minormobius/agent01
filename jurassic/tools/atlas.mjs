#!/usr/bin/env node
// Bakes the two data files the map runs on.
//
//   atlas/data/finds.json   every Mesozoic dinosaur, pterosaur and marine-reptile
//                           occurrence in the Paleobiology Database, gathered into
//                           places about 11 km across
//   atlas/data/earth.json   today's coastlines cut up by tectonic plate, and where
//                           each plate was every 5 million years (Merdith et al. 2021)
//
//   npm i --prefix <cache> mapshaper earcut
//   node jurassic/tools/atlas.mjs --cache <cache>      fetches what the cache lacks
//
// Not deployed. Sources: paleobiodb.org (CC BY 4.0), the GPlates Web Service and
// repo.gplates.org. Behind a proxy, run with NODE_USE_ENV_PROXY=1.
//
// LOCATIONS ARE COARSENED ON PURPOSE. 0.1 degree everywhere, 0.5 on the Navajo Nation,
// whose fossils are its own. Do not tighten this: nobody should be able to walk to a
// quarry with this map.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const arg = process.argv.indexOf('--cache'); if (arg < 0) { console.error('usage: atlas.mjs --cache <dir>'); process.exit(2); }
const CACHE = resolve(process.argv[arg + 1]), OUT = join(dirname(fileURLToPath(import.meta.url)), '../atlas/data'); mkdirSync(CACHE, { recursive: true }); mkdirSync(OUT, { recursive: true });
const need = createRequire(join(CACHE, 'x.js')), mapshaper = need('mapshaper'), earcut = need('earcut').default || need('earcut');
const wait = (ms) => new Promise((f) => setTimeout(f, ms));
async function get(name, url, bin) {
  const f = join(CACHE, name); if (existsSync(f)) return readFileSync(f, bin ? null : 'utf8');
  for (let i = 0; ; i++) { const r = await fetch(url).catch((e) => ({ ok: false, status: e.message })); if (r.ok) { const b = Buffer.from(await r.arrayBuffer()); writeFileSync(f, b); return bin ? b : b.toString('utf8'); } if (i > 4) throw new Error(`${r.status} ${url.slice(0, 120)}`); await wait(1500 * (i + 1)); }
}
const tsv = (t) => { const L = t.trim().split(/\r?\n/), h = L[0].split('\t'); return L.slice(1).map((l) => { const c = l.split('\t'), o = {}; h.forEach((k, i) => { o[k] = (c[i] || '').replace(/^"|"$/g, ''); }); return o; }); };
const b64 = (a) => Buffer.from(a.buffer, a.byteOffset, a.byteLength).toString('base64');

// ------------------------------------------------------------------ the finds
const P = 'https://paleobiodb.org/data1.2', AGE = 'min_ma=65.9&max_ma=252.5&time_rule=major&vocab=pbdb';
const SETS = { dino: 'Dinosauria', ptero: 'Pterosauria', ichthyo: 'Ichthyosauromorpha', saurop: 'Sauropterygia', mosa: 'Mosasauridae', mosa2: 'Mosasauroidea' };
// order matters: the last clade that claims a name keeps it
const KIN = [['Dinosauria', 0], ['Theropoda', 1], ['Avialae', 2], ['Sauropodomorpha', 3], ['Ornithischia', 4], ['Ornithopoda', 5], ['Thyreophora', 6], ['Marginocephalia', 7], ['Pterosauria', 8], ['Ichthyosauromorpha', 9], ['Sauropterygia', 10], ['Mosasauroidea', 11], ['Mosasauridae', 11]];
const occ = (await Promise.all(Object.entries(SETS).map(async ([k, n]) => tsv(await get(k + '.tsv', `${P}/occs/list.tsv?base_name=${n}&${AGE}&show=coords,loc,class,strat,ref,ident`))))).flat();
const kin = new Map(), attr = new Map();
for (const [n, i] of KIN) for (const t of tsv(await get(`tx_${n}.tsv`, `${P}/taxa/list.tsv?base_name=${n}&rank=min_subspecies,max_unranked_clade&taxon_status=all&show=attr,app&vocab=pbdb`))) { for (const k of [t.taxon_name, t.accepted_name]) if (k) kin.set(k, i); if (!attr.has(t.taxon_name)) attr.set(t.taxon_name, [t.taxon_attr.replace(/[()]/g, ''), +t.orig_no]); }

const taxa = [], tIdx = new Map(), places = [], pIdx = new Map(), spans = [], sIdx = new Map(), rocks = [], rIdx = new Map(), where = [], wIdx = new Map(), rows = new Map(), refs = new Set();
const idx = (list, map, key, make) => { let i = map.get(key); if (i === undefined) { i = list.length; map.set(key, i); list.push(make()); } return i; };
const navajo = (la, lo) => la > 34.9 && la < 37.4 && lo > -112 && lo < -108;
let skipped = 0; const seen = new Set();
for (const o of occ) {
  if (seen.has(o.occurrence_no)) continue; seen.add(o.occurrence_no); const la = +o.lat, lo = +o.lng, mx = +o.max_ma, mn = +o.min_ma; if (!isFinite(la) || !isFinite(lo) || !o.accepted_name || o.lat === '') { skipped++; continue; }
  const name = o.genus ? o.genus.replace(/ \(.*/, '') : o.accepted_name, known = !!o.genus, g = navajo(la, lo) ? 2 : 10, y = Math.round(la * g) / g, x = Math.round(lo * g) / g;
  const egg = /oolith/i.test(name + o.family), trace = egg ? 2 : /I/.test(o.flags) ? 1 : 0;
  const t = idx(taxa, tIdx, name, () => ({ name, known, trace, kin: kin.get(name) ?? kin.get(o.accepted_name) ?? 0, family: /NO_|^$/.test(o.family) || o.family === name ? '' : o.family, by: (attr.get(name) || [''])[0], id: (attr.get(name) || [0, +o.accepted_no])[1], n: 0 }));
  const w = idx(where, wIdx, o.cc + '|' + o.state, () => [o.cc, o.state]), p = idx(places, pIdx, y + ',' + x, () => ({ y, x, w, rocks: new Map(), n: 0 }));
  const s = idx(spans, sIdx, mx + ',' + mn, () => [mx, mn]); places[p].n++; taxa[t].n++; refs.add(o.reference_no);
  if (o.formation) { const r = idx(rocks, rIdx, o.formation, () => o.formation); places[p].rocks.set(r, (places[p].rocks.get(r) || 0) + 1); } const k = p + ',' + t + ',' + s; rows.set(k, (rows.get(k) || 0) + 1);
}

// ------------------------------------------------------------------ the plates
const GWS = 'https://gws.gplates.org', MODEL = 'MERDITH2021', STEP = 5, LAST = 250;
const gpml = gunzipSync(await get('coast.gpmlz', null, true)).toString('utf8'), polys = [];
for (const f of gpml.split('<gml:featureMember>').slice(1)) { const pid = +(/<gpml:reconstructionPlateId>[\s\S]*?<gpml:value>(\d+)/.exec(f) || [])[1]; if (!pid) continue; for (const m of f.matchAll(/<gml:exterior>[\s\S]*?<gml:posList[^>]*>([^<]+)</g)) { const v = m[1].trim().split(/\s+/).map(Number), r = []; for (let i = 0; i < v.length; i += 2) r.push([v[i + 1], v[i]]); if (r.length > 3) polys.push({ type: 'Feature', properties: { pid }, geometry: { type: 'Polygon', coordinates: [r] } }); } }
console.log(polys.length, 'coast polygons,', polys.reduce((a, p) => a + p.geometry.coordinates[0].length, 0), 'points');
// every plate's turn, as a quaternion, every STEP million years
const R = Math.PI / 180, xyz = ([lo, la]) => [Math.cos(la * R) * Math.cos(lo * R), Math.cos(la * R) * Math.sin(lo * R), Math.sin(la * R)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a); return a.map((v) => v / l); };
const qf = join(CACHE, 'turns.json'), turns = existsSync(qf) ? JSON.parse(readFileSync(qf, 'utf8')) : {}, times = []; for (let t = 0; t <= LAST; t += STEP) times.push(t);
const pids = [...new Set(polys.map((p) => p.properties.pid))], jobs = []; for (const t of times) { const miss = pids.filter((p) => !(turns[t] && p in turns[t])); for (let i = 0; i < miss.length; i += 80) jobs.push([t, miss.slice(i, i + 80)]); }
await Promise.all([0, 1, 2, 3, 4, 5].map(async () => { while (jobs.length) { const [t, l] = jobs.pop(), j = await (await fetch(`${GWS}/rotation/get_euler_pole_and_angle?times=${t}&pids=${l.join(',')}&model=${MODEL}`)).json(); turns[t] = { ...turns[t], ...Object.values(j)[0] }; } })); writeFileSync(qf, JSON.stringify(turns));
const path = (pid) => { let was = [1, 0, 0, 0]; return times.map((t) => { const [lo, la, an] = turns[t][pid] || [0, 0, 0], a = xyz([lo, la]), s = Math.sin(an * R / 2); let q = [Math.cos(an * R / 2), a[0] * s, a[1] * s, a[2] * s]; if (q[0] * was[0] + q[1] * was[1] + q[2] * was[2] + q[3] * was[3] < 0) q = q.map((v) => -v); return (was = q); }); };
// pieces that never part by more than half a degree ride as one
const size = new Map(); for (const p of polys) size.set(p.properties.pid, (size.get(p.properties.pid) || 0) + p.geometry.coordinates[0].length);
const heads = [], rides = new Map(); for (const pid of pids.sort((a, b) => size.get(b) - size.get(a))) { const q = path(pid), same = heads.find((h) => h.q.every((u, i) => { const v = q[i]; return 2 * Math.acos(Math.min(1, Math.abs(u[0] * v[0] + u[1] * v[1] + u[2] * v[2] + u[3] * v[3]))) < 0.5 * R; })); if (same) rides.set(pid, same.pid); else { heads.push({ pid, q }); rides.set(pid, pid); } }
console.log(pids.length, 'plates,', heads.length, 'that move differently'); for (const p of polys) p.properties.pid = rides.get(p.properties.pid);
// simplified together, so neighbours keep their shared edge and no crack shows until they really part
const ms = (cmd, input) => mapshaper.applyCommands(cmd, input);
const done = await ms('-i c.json -snap interval=0.0005 -clean gap-fill-area=0 overlap-rule=max-area -simplify weighted interval=16km keep-shapes -filter "this.area > 2.2e9" -dissolve2 pid -explode -filter "this.area > 2.2e9" -o out.json precision=0.01', { 'c.json': JSON.stringify({ type: 'FeatureCollection', features: polys }) });
const land = JSON.parse(done['out.json']).features.flatMap((f) => (f.geometry.type === 'MultiPolygon' ? f.geometry.coordinates.map((c) => ({ properties: f.properties, geometry: { coordinates: c } })) : [f]));
console.log(land.length, 'pieces after simplifying,', land.reduce((a, f) => a + f.geometry.coordinates.flat().length, 0), 'points');

const plates = [], plIdx = new Map(), plate = (pid) => { const h = rides.get(pid) ?? pid; if (!turns[0][h]) throw new Error('no turns for plate ' + h); return idx(plates, plIdx, h, () => h); };
const V = [], VP = [], T = [], E = [];
for (const f of land) {
  const pl = plate(f.properties.pid), rings = f.geometry.coordinates.map((r) => r.slice(0, -1)).filter((r) => r.length > 2); if (!rings.length) continue;
  // flatten about the middle of the piece, equal-area, then cut into triangles
  const all = rings.flat().map(xyz), c = unit(all.reduce((a, p) => [a[0] + p[0], a[1] + p[1], a[2] + p[2]], [0, 0, 0])), e = unit(Math.abs(c[2]) > 0.95 ? [1 - c[0] * c[0], -c[0] * c[1], -c[0] * c[2]] : [-c[1], c[0], 0]), n = [c[1] * e[2] - c[2] * e[1], c[2] * e[0] - c[0] * e[2], c[0] * e[1] - c[1] * e[0]];
  const flat = [], holes = []; let k = 0; rings.forEach((r, i) => { if (i) holes.push(k); for (const q of r) { const p = xyz(q), s = Math.sqrt(2 / Math.max(1e-6, 1 + dot(p, c))); flat.push(dot(p, e) * s, dot(p, n) * s); k++; } });
  const base = V.length, mid = new Map(); for (const p of all) { V.push(p); VP.push(pl); }
  const half = (a, b) => { const key = a < b ? a + '_' + b : b + '_' + a; let m = mid.get(key); if (m === undefined) { m = V.length; V.push(unit([0, 1, 2].map((i) => V[a][i] + V[b][i]))); VP.push(pl); mid.set(key, m); } return m; };
  // long edges would cut through the ball: halve them, each edge the same way from both sides
  const lim = Math.cos(7 * R), put = (a, b, d) => { const L = [[a, b, d], [b, d, a], [d, a, b]].map((q) => [...q, dot(V[q[0]], V[q[1]])]).sort((p, q) => p[3] - q[3])[0]; if (L[3] >= lim) { T.push(a, b, d); return; } const m = half(L[0], L[1]); put(L[0], m, L[2]); put(m, L[1], L[2]); };
  const tri = earcut(flat, holes); for (let i = 0; i < tri.length; i += 3) put(base + tri[i], base + tri[i + 1], base + tri[i + 2]);
}
// the coast: edges one piece has to itself, and edges two plates share today, each with
// its neighbour's number, so the page can ink them once the two have parted
{ const count = new Map(), key = (p) => p[0].toFixed(2) + ',' + p[1].toFixed(2); for (const f of land) for (const r of f.geometry.coordinates) for (let i = 1; i < r.length; i++) { const a = key(r[i - 1]), b = key(r[i]), k = a < b ? a + '|' + b : b + '|' + a; const c = count.get(k) || []; c.push([r[i - 1], r[i], f.properties.pid]); count.set(k, c); } for (const c of count.values()) { const [a, b, pid] = c[0]; if (c.length > 1 && new Set(c.map((q) => q[2])).size === 1) continue; if ((Math.abs(a[0]) > 179.9 && Math.abs(b[0]) > 179.9) || (a[1] < -89 && b[1] < -89)) continue; for (const q of c) { const o = c.find((z) => z[2] !== q[2]); E.push([a, b, plate(q[2]), o ? plate(o[2]) + 1 : 0]); } } }

// which plate each place rides on
const pf = join(CACHE, 'place-plates.json'), have = existsSync(pf) ? JSON.parse(readFileSync(pf, 'utf8')) : {}, todo = places.filter((p) => !(p.y + ',' + p.x in have));
for (let i = 0; i < todo.length; i += 120) { const b = todo.slice(i, i + 120), j = await (await fetch(`${GWS}/reconstruct/reconstruct_points/?points=${b.map((p) => p.x + ',' + p.y).join(',')}&time=0&model=${MODEL}&fc`)).json(); j.features.forEach((f, n) => { have[b[n].y + ',' + b[n].x] = f.properties.pid || 0; }); writeFileSync(pf, JSON.stringify(have)); }
const lost = [], off = []; for (const p of places) { let pid = have[p.y + ',' + p.x]; if (!pid) { lost.push(p); const v = xyz([p.x, p.y]); let best = -2; for (let i = 0; i < V.length; i++) { const d = dot(V[i], v); if (d > best) { best = d; pid = plates[VP[i]]; } } } if (!rides.has(pid)) { const v = xyz([p.x, p.y]); let best = -2, q = 0; for (let i = 0; i < V.length; i++) { const d = dot(V[i], v); if (d > best) { best = d; q = plates[VP[i]]; } } off.push(pid); pid = q; } p.plate = plate(pid); }

const Q = new Int16Array(plates.length * times.length * 4); plates.forEach((pid, p) => path(pid).forEach((q, i) => Q.set(q.map((v) => Math.round(v * 32767)), (p * times.length + i) * 4)));

// -------------------------------------------------------------------- write
// taxa:   name, kin (KIN), 0 bones / 1 tracks / 2 eggs (+4 if no genus was given), family, named by, database number
// places: latitude and longitude in tenths, plate, where, up to three formations
// rows:   places on from the last row, taxon, span, finds
const ll = (v) => [Math.round(Math.atan2(v[1], v[0]) / R * 100), Math.round(Math.asin(Math.max(-1, Math.min(1, v[2]))) / R * 100)];
if (V.length > 65535) throw new Error('too many points for 16-bit indices: ' + V.length);
writeFileSync(join(OUT, 'earth.json'), JSON.stringify({ model: 'Merdith et al. 2021', step: STEP, times: times.length, plates, turns: b64(Q), points: b64(Int16Array.from(V.flatMap(ll))), plateOf: b64(Uint8Array.from(VP)), tris: b64(Uint16Array.from(T)), coast: b64(Int16Array.from(E.flatMap(([a, b]) => [...a, ...b].map((v) => Math.round(v * 100))))), coastPlate: b64(Uint8Array.from(E.map((e) => e[2]))), coastInner: b64(Uint8Array.from(E.map((e) => e[3]))) }));
if (plates.length > 255) throw new Error('too many plates: ' + plates.length);
const rk = [...rows].map(([k, n]) => [...k.split(',').map(Number), n]).sort((a, b) => a[0] - b[0] || b[3] - a[3]);
let was = 0; const flat = rk.flatMap(([p, t, s, n]) => { const d = p - was; was = p; return [d, t, s, n]; });
writeFileSync(join(OUT, 'finds.json'), JSON.stringify({
  asOf: new Date().toISOString().slice(0, 10), finds: rk.reduce((a, r) => a + r[3], 0), papers: refs.size, spans, rocks, where,
  taxa: taxa.map((t) => [t.name, t.kin, t.trace + (t.known ? 0 : 4), t.family, t.by, t.id]),
  places: places.map((p) => [Math.round(p.y * 10), Math.round(p.x * 10), p.plate, p.w, ...[...p.rocks].sort((a, b) => b[1] - a[1]).slice(0, 3).map((r) => r[0])]), rows: flat,
}));
console.log({ finds: seen.size - skipped, skipped, taxa: taxa.length, genera: taxa.filter((t) => t.known && !t.trace).length, places: places.length, rows: rk.length, papers: refs.size, plates: plates.length, points: V.length, tris: T.length / 3, coast: E.length, inner: E.filter((e) => e[3]).length, offPlate: lost.length, odd: off.length });
