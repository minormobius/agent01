// GROW's claims: the page's growth is the paper's, bit for bit; the land it starts from is the paper's land; the cut plan
// spends the city's road; the capacities it quotes are paper 1's medians; moving a centre regrows from where it was.
// node ana/grow/test/grow.selftest.mjs
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { S, W, P, ROAD, LATTICES, PAPER, landParts, makeLand, start, axisOf, plan } from '../js/grow.js';
import { grow, physarumCity } from '../../dice/js/physarum.js';
import { sampleLand } from '../../dice/js/assign.js';
import { rng } from '../../dice/js/dice.js';

const HERE = dirname(fileURLToPath(import.meta.url)); let pass = 0, fail = 0;
const ok = (c, msg) => { if (c) { pass++; console.log(`✓ ${msg}`); } else { fail++; console.log(`✗ ${msg}`); } };
const median = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

// 1. the land: landParts + makeLand are sampleLand, draw for draw and value for value
{ let worst = 0, same = true;
  for (let seed = 1; seed <= 8; seed++) {
    const A = sampleLand(rng(seed), [[0, 0, 0], [S, S, S]], 1.5 * P), Bp = landParts(seed), B = makeLand(Bp), r = rng(1000 + seed);
    same &&= JSON.stringify(A.centres) === JSON.stringify(Bp.centres);
    for (let i = 0; i < 400; i++) { const p = [r() * S, r() * S, r() * S]; worst = Math.max(worst, Math.abs(A.jobs(p) - B.jobs(p)), Math.abs(A.homes(p) - B.homes(p))); }
  }
  ok(same && worst === 0, `the land is sampleLand's: the same centres on seeds 1–8, jobs and homes equal at 3,200 points (worst ${worst})`); }

// 2. stepping: 300 steps of the page's grower are physarum.js grow, every tube bit for bit, on every lattice
for (const key of Object.keys(LATTICES)) {
  const land = makeLand(landParts(2)), g = start(key, land, { seed: 2 }); while (g.G.it < 300 && !(g.G.it > 21 && g.G.change < 1e-5)) g.G.step();
  const ref = grow(g.cand, { land: sampleLand(rng(2), [[0, 0, 0], [S, S, S]], 1.5 * P), mu: 1, seed: 2 });
  ok(ref.iters === g.G.it && ref.D.every((d, e) => d === g.G.D[e]), `${LATTICES[key].name}: stepped ${g.G.it} times, the page's tubes equal the paper's (${g.cand.edges.length} tubes)`);
}

// 3. the plan: the strongest tubes cut to the city's road, as physarumCity's skeleton
{ const land = makeLand(landParts(1)), g = start('48', land, { seed: 1 }); for (let i = 0; i < 300; i++) g.G.step();
  const p = plan(g.cand, g.G.D), ref = physarumCity({ K: 4, a: 48, land: sampleLand(rng(1), [[0, 0, 0], [S, S, S]], 1.5 * P), seed: 1 });
  ok(Math.abs(p.road - ROAD) <= 0.02 * ROAD && ROAD === 21600, `the 48 m plan on seed 1 spends ${p.road.toFixed(0)} m of the city's ${ROAD} m`);
  ok(p.streets === ref.skeleton.edges.length, `and it is the paper's plan: ${p.streets} streets, as physarumCity's skeleton (${ref.skeleton.edges.length}); ${p.junctions} junctions, ${p.bends} bends, the largest ${p.largest}`); }

// 4. the capacities quoted: paper 1's medians (data/runs/physarum.json; the cube from capacity-hi)
{ const run = (f) => JSON.parse(readFileSync(join(HERE, '../../papers/p1/data/runs', f), 'utf8'));
  const ph = run('physarum.json').results, hi = run('capacity-hi.json').results, key = { 'physarum@1@48': '48', 'physarum@1': '36', 'physarum@1@72d': '72d' };
  const got = Object.fromEntries(Object.entries(key).map(([d, k]) => [k, median(ph.filter((r) => r.d === d).map((r) => r.capacity))]));
  got.cube = median(hi.filter((r) => r.d === 'cube' && r.f === 0).map((r) => r.capacity));
  ok(Object.keys(PAPER).every((k) => Math.abs(got[k] - PAPER[k]) < 0.005), `the capacities quoted are the paper's medians: ${Object.entries(got).map(([k, v]) => `${k} ${v.toFixed(2)}`).join(', ')}`); }

// 5. moving a centre: new demand and sinks, the same tubes carrying on; the growth stays finite and positive
{ const parts = landParts(3), g = start('48', makeLand(parts), { seed: 3 }); for (let i = 0; i < 60; i++) g.G.step();
  const before = Float64Array.from(g.G.D), sinks0 = g.G.sinks.join();
  parts.centres[0].c = parts.centres[0].c.map((v) => S - v); g.G.setLand(makeLand(parts));
  ok(g.G.D.every((d, e) => d === before[e]) && g.G.sinks.join() !== sinks0, 'moving a centre draws new sinks and keeps every tube as it was');
  for (let i = 0; i < 60; i++) g.G.step();
  ok(g.G.D.every((d) => Number.isFinite(d) && d > 0) && g.G.it === 120, 'and the growth carries on from there, every tube finite and positive'); }

// 6. axes: the lattice's streets run east, north or ana; only the diagonal lattice has diagonals
{ const a48 = axisOf(start('48', null).cand), a72 = axisOf(start('72d', null).cand);
  ok(a48.every((k) => k >= 0) && [0, 1, 2].every((k) => a48.filter((x) => x === k).length === a48.length / 3) && a72.some((k) => k < 0), 'the 48 m lattice\'s streets split evenly three ways; the 72 m lattice offers diagonals'); }

console.log(`\ngrow: ${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
