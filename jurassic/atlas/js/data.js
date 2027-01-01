// The catalogue and the continents, unpacked. See tools/atlas.mjs for how they are made.
import { OLD, YOUNG, END } from './time.js';
const R = Math.PI / 180, bytes = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer;
export const GROUPS = [
  { key: 'theropods', name: 'Meat-eaters and birds', one: 'Theropod', c: '#8c3000', kin: [1, 2] }, { key: 'longnecks', name: 'Long-necks', one: 'Sauropodomorph', c: '#c97b17', kin: [3] },
  { key: 'ornithischians', name: 'Horned, plated, duck-billed', one: 'Ornithischian', c: '#32a088', kin: [4, 5, 6, 7] }, { key: 'pterosaurs', name: 'Pterosaurs', one: 'Pterosaur', c: '#8a0293', kin: [8] },
  { key: 'sea', name: 'Sea reptiles', one: 'Sea reptile', c: '#2666e3', kin: [9, 10, 11] }, { key: 'unsorted', name: 'Dinosaur, not sure which', one: 'Dinosaur', c: '#7d6b78', kin: [0] },
];
export const KIN = ['Dinosaur', 'Theropod', 'Bird or close to it', 'Long-neck', 'Bird-hipped dinosaur', 'Ornithopod', 'Armoured or plated dinosaur', 'Horned or dome-headed dinosaur', 'Pterosaur', 'Ichthyosaur', 'Plesiosaur or kin', 'Mosasaur'];
const groupOf = []; GROUPS.forEach((g, i) => g.kin.forEach((k) => { groupOf[k] = i; }));
const CC = { UK: 'GB', SJ: 'NO' }, says = (() => { try { return new Intl.DisplayNames(['en'], { type: 'region' }); } catch { return null; } })();
const country = (c) => { if (c === 'O2') return 'At sea'; try { return says.of(CC[c] || c); } catch { return c; } };
export const unit = (lat, lng) => [Math.cos(lat * R) * Math.cos(lng * R), Math.cos(lat * R) * Math.sin(lng * R), Math.sin(lat * R)];
export const polar = (v) => [Math.asin(Math.max(-1, Math.min(1, v[2]))) / R, Math.atan2(v[1], v[0]) / R];
export const kmBetween = (a, b) => 6371 * Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])));
export const spin = (q, v, back) => { const w = q[0], s = back ? -1 : 1, x = s * q[1], y = s * q[2], z = s * q[3], a = 2 * (y * v[2] - z * v[1]), b = 2 * (z * v[0] - x * v[2]), c = 2 * (x * v[1] - y * v[0]); return [v[0] + w * a + y * c - z * b, v[1] + w * b + z * a - x * c, v[2] + w * c + x * b - y * a]; };
export const tidy = (lat, lng, d = 0) => `${Math.abs(lat).toFixed(d)}° ${lat < 0 ? 'south' : 'north'}, ${Math.abs(lng).toFixed(d)}° ${lng < 0 ? 'west' : 'east'}`;

export function unpackEarth(j) {
  const pts = new Int16Array(bytes(j.points)), n = pts.length / 2, xyz = new Float32Array(n * 3); for (let i = 0; i < n; i++) xyz.set(unit(pts[i * 2 + 1] / 100, pts[i * 2] / 100), i * 3);
  const c = new Int16Array(bytes(j.coast)), m = c.length / 4, ends = new Float32Array(m * 6); for (let i = 0; i < m; i++) { ends.set(unit(c[i * 4 + 1] / 100, c[i * 4] / 100), i * 6); ends.set(unit(c[i * 4 + 3] / 100, c[i * 4 + 2] / 100), i * 6 + 3); }
  const turns = new Int16Array(bytes(j.turns)), P = j.plates.length, N = j.times, now = new Float32Array(P * 4), E = { P, xyz, plateOf: new Uint8Array(bytes(j.plateOf)), tris: new Uint16Array(bytes(j.tris)), ends, coastPlate: new Uint8Array(bytes(j.coastPlate)), partner: new Uint8Array(bytes(j.coastInner)), now, t: -1 };
  // where every plate is at time t: between the five-million-year marks, the shortest turn
  E.turnsAt = (t, out = new Float32Array(P * 4)) => { const f = Math.max(0, Math.min(N - 1.0001, t / j.step)), i = Math.floor(f), k = f - i; for (let p = 0; p < P; p++) { const a = (p * N + i) * 4, o = p * 4; let l = 0; for (let d = 0; d < 4; d++) { const v = turns[a + d] * (1 - k) + turns[a + 4 + d] * k; out[o + d] = v; l += v * v; } l = Math.sqrt(l) || 1; for (let d = 0; d < 4; d++) out[o + d] /= l; } return out; };
  E.set = (t) => { if (t !== E.t) { E.turnsAt(t, now); E.t = t; } }; E.q = (p, from = now) => from.subarray(p * 4, p * 4 + 4);
  // which plate lies under a point of the globe as it stands, if it is land
  E.plateAt = (v) => { const { tris, plateOf } = E, loc = new Map(); for (let i = 0; i < tris.length; i += 3) { const p = plateOf[tris[i]]; let u = loc.get(p); if (!u) { u = spin(E.q(p), v, true); loc.set(p, u); } const a = tris[i] * 3, b = tris[i + 1] * 3, c = tris[i + 2] * 3; if (xyz[a] * u[0] + xyz[a + 1] * u[1] + xyz[a + 2] * u[2] < 0.9) continue; const side = (o, e) => u[0] * (xyz[o + 1] * xyz[e + 2] - xyz[o + 2] * xyz[e + 1]) + u[1] * (xyz[o + 2] * xyz[e] - xyz[o] * xyz[e + 2]) + u[2] * (xyz[o] * xyz[e + 1] - xyz[o + 1] * xyz[e]), s = side(a, b), r = side(b, c), q = side(c, a); if ((s >= 0 && r >= 0 && q >= 0) || (s <= 0 && r <= 0 && q <= 0)) return p; } return -1; };
  return E;
}

export function unpackFinds(j) {
  const taxa = j.taxa.map(([name, kin, k, family, by, id], i) => ({ i, name, kin, kind: k % 4, known: k < 4, family, by, id, group: groupOf[kin], n: 0, old: 0, young: 999, places: new Set(), rows: [] }));
  const places = j.places.map(([y, x, plate, w, ...rocks], i) => ({ i, lat: y / 10, lng: x / 10, v: unit(y / 10, x / 10), plate, cc: j.where[w][0], country: country(j.where[w][0]), state: j.where[w][1], rocks: rocks.map((r) => j.rocks[r]), rows: [] }));
  const N = j.rows.length / 4, place = new Uint16Array(N), taxon = new Uint16Array(N), old = new Float32Array(N), young = new Float32Array(N), n = new Uint16Array(N); let p = 0;
  for (let i = 0; i < N; i++) { p += j.rows[i * 4]; const t = j.rows[i * 4 + 1], s = j.spans[j.rows[i * 4 + 2]]; place[i] = p; taxon[i] = t; old[i] = Math.min(OLD, s[0]); young[i] = Math.max(END, s[1]); n[i] = j.rows[i * 4 + 3]; places[p].rows.push(i); const x = taxa[t]; x.n += n[i]; x.rows.push(i); x.places.add(p); }
  // when it lived: the span of its well-dated finds, without the odd one out at either
  // end, since a single doubtful bone can be filed fifty million years from the rest
  for (const x of taxa) { const tight = x.rows.filter((i) => old[i] - young[i] < 16), use = (tight.length ? tight : x.rows).sort((a, b) => old[a] + young[a] - old[b] - young[b]), all = use.reduce((a, i) => a + n[i], 0), cut = all < 8 ? 0 : all * 0.06; let c = 0; for (const i of use) { if (c + n[i] > cut && c < all - cut) { x.old = Math.max(x.old, old[i]); x.young = Math.min(x.young, young[i]); } c += n[i]; } }
  const byName = new Map(taxa.map((t) => [t.name.toLowerCase(), t])), cell = new Uint16Array(places.length * GROUPS.length);
  const F = { taxa, places, N, place, taxon, old, young, n, byName, finds: j.finds, papers: j.papers, asOf: j.asOf, size: new Float32Array(places.length), group: new Uint8Array(places.length), shown: 0, at: 0 };
  // what shows: `see` is { groups, kinds, taxon, t } with t = 0 for everything ever found
  F.passes = (i, see) => { const t = taxa[taxon[i]]; return see.taxon ? t === see.taxon : see.groups[t.group] && see.kinds[t.kind]; };
  F.count = (see) => { cell.fill(0); let all = 0; for (let i = 0; i < N; i++) if ((!see.t || (see.t <= old[i] && see.t >= young[i])) && F.passes(i, see)) { cell[place[i] * GROUPS.length + taxa[taxon[i]].group] += n[i]; all += n[i]; } let at = 0; for (let q = 0; q < places.length; q++) { let sum = 0, best = 0, g = 0; for (let k = 0; k < GROUPS.length; k++) { const c = cell[q * GROUPS.length + k]; sum += c; if (c > best && (k < 5 || !best)) { best = c; g = k; } } F.size[q] = sum; if (sum) { F.group[q] = g; at++; } } F.shown = all; F.at = at; };
  // finds per million years; one with a wide age is shared out across it
  F.ages = (see) => { const W = OLD - YOUNG, a = new Float32Array(W); for (let i = 0; i < N; i++) if (F.passes(i, see)) { const lo = Math.max(0, Math.floor(OLD - old[i])), hi = Math.min(W, Math.ceil(OLD - young[i])), w = n[i] / Math.max(1, hi - lo); for (let b = lo; b < hi; b++) a[b] += w; } return a; };
  F.near = (v, km, age) => { const out = []; for (const q of places) { const d = kmBetween(v, q.v); if (d > km) continue; const rows = age ? q.rows.filter((i) => old[i] >= age[1] && young[i] <= age[0]) : q.rows; if (rows.length) out.push({ place: q, d, rows }); } return out.sort((a, b) => a.d - b.d); };
  return F;
}
