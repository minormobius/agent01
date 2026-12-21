// DICE's selftest: the lane maths (VEHICLE.md §11) and the traffic simulation, against their published results.
import * as L from '../js/lanes.js';
import * as D from '../js/dice.js';
import * as N from '../js/net.js';
import { gridNetwork, planCurves } from '../js/grid.js';
import { ringNetwork, ringShape, singleRoundabout } from '../js/rings.js';
import * as AS from '../js/assign.js';
import * as PT from '../js/patterns.js';
import * as LY from '../js/layers.js';
let passes = 0, fails = 0;
const ok = (c, msg) => { if (c) { passes++; console.log(`  ✓ ${msg}`); } else { fails++; console.log(`  ✗ ${msg}`); } };

// 1. the cross-section: a ring of parking round a core of lanes; every space reachable
{
  const rows = [3, 4, 5, 6, 8].map((n) => ({ n, ...L.crossSection(n) }));
  const formula = rows.every((r) => r.park === 4 * (r.n - 1) && r.travel === (r.n - 2) ** 2);
  const reach = [3, 4, 5, 6, 8].every((n) => L.everySpaceReached(L.crossSection(n)));
  const s3 = L.perMetre(4, 2), s4 = L.perMetre(4, 3);
  ok(formula && reach && Math.abs(s4.spacesPerM / s3.spacesPerM - 6) < 1e-9,
    `a tube n × n lanes across parks its ring (4(n−1) rows) and drives its core ((n−2)²), every space next to a lane; a 12 m 4D street has ${s4.spacesPerM.toFixed(2)} spaces a metre and ${s4.lanes} lanes, a 12 m 3D street ${s3.spacesPerM.toFixed(2)} and ${s3.lanes}: six times the parking`);
}
// 2. round tubes: the straws problem's known optimum radii admit a configuration (feasibility)
{
  let worst = Infinity;
  for (const e of L.CIRCLES_IN_CIRCLE.filter((e) => e.k <= 9)) {
    const P = L.ringConfig(e.k);
    const fits = Math.max(...P.map((p) => Math.hypot(...p) + 1)) <= e.r + 1e-9;
    let gap = Infinity; for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) gap = Math.min(gap, Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]) - 2);
    if (P.length !== e.k || !fits) worst = -1; else worst = Math.min(worst, gap);
  }
  ok(worst >= -1e-9, `round tubes: k = 1…9 lanes fit at the published optimal radii (2.15, 2.41, 2.70, 3, 3, 3.30, 3.61 half-pitches for 3…9); circles touching at worst ${worst.toExponential(1)}; no regular pattern until the hexagonal 0.907`);
}
// 3. crossings: in a 2D city every pair of crossing lanes meets; in a 3D one a quarter of the core runs free on every axis
{
  const exact = [1, 2, 3, 4, 5].every((m) => L.bestFree(m) === Math.floor((m * m) / 4));
  let clean = true, counts = true;
  for (const m of [2, 3, 4, 6, 8]) {
    const P = L.freePlan(m);
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) if (L.conflicts(P[i], P[j])) clean = false;
    for (const ax of [0, 1, 2]) if (P.filter((l) => l.axis === ax).length !== Math.floor((m * m) / 4)) counts = false;
  }
  // all lanes of a full core, signals needed: every x-lane meets m of the y-lanes
  const m = 4, all = []; for (const ax of [0, 1, 2]) for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) all.push({ axis: ax, at: [a, b] });
  const meets = all.filter((l) => l.axis === 1 && L.conflicts({ axis: 0, at: [0, 0] }, l)).length;
  ok(exact && clean && counts && meets === m,
    `crossings: lanes on different axes meet only where they share a coordinate, so ⌊m²/4⌋ lanes a core m across can cross on all three axes without ever meeting (brute force for m ≤ 5, the plan checked to m = 8); a 2D city's crossing lanes always meet`);
}

// 4. car following: IDM on a ring road settles to its own equilibrium, the fundamental diagram
{
  let worst = 0, cap = 0;
  for (const gap of [4, 10, 20, 80]) {
    const N = 40, Lr = N * (gap + D.IDM.L), s = Array.from({ length: N }, (_, i) => i * (gap + D.IDM.L) + (i ? 0 : 0.5)), v = Array(N).fill(D.idmEquilibrium(gap).v);
    let passed = 0;
    for (let k = 0; k < 4000; k++) {
      const a = s.map((x, i) => { const j = (i + 1) % N; let g = s[j] - x - D.IDM.L; if (g < -Lr / 2) g += Lr; return D.idm(v[i], g, v[i] - v[j]); });
      for (let i = 0; i < N; i++) { const v1 = Math.max(0, v[i] + a[i] * 0.1), ds = ((v[i] + v1) / 2) * 0.1; if (k >= 2000) passed += ds; v[i] = v1; s[i] = (s[i] + ds) % Lr; }
    }
    const q = passed / Lr / 200, eq = D.idmEquilibrium(gap).q; worst = Math.max(worst, Math.abs(q / eq - 1)); cap = Math.max(cap, eq * 3600);
  }
  // a lane's capacity is the peak of the equilibrium flow over every gap (not the largest of the four tried above)
  let peak = 0, at = 0; for (let g = 2; g <= 60; g += 0.01) { const q = D.idmEquilibrium(g).q * 3600; if (q > peak) { peak = q; at = g; } }
  ok(worst < 0.01 && peak >= cap, `IDM (Treiber, Hennecke & Helbing): a ring road at gaps of 4–80 m carries its equilibrium flow to ${(worst * 100).toFixed(2)}%; a lane's equilibrium flow peaks at ${peak.toFixed(0)} cars an hour, at a gap of ${at.toFixed(1)} m and ${(D.idmEquilibrium(at).v * 3.6).toFixed(0)} km/h`);
}
// 5. signals: Webster's cycle formula, and waits at the line as his uniform delay with a few seconds' lost time
{
  const w = D.webster([0.25, 0.25], 12), ex = Math.abs(w.C0 - 46) < 1e-9;
  const at = (dim, demand) => {
    // several seeds pooled by passes: at low flow one city sees only a few dozen trips
    let waitSum = 0, passes = 0, C;
    for (const seed of [5, 6, 7, 8]) { C = D.makeCity({ dim, mode: 'signals', demand, seed }); for (let i = 0; i < 20 * 300; i++) D.step(C, 0.2); waitSum += C.stats.nodeWait; passes += C.stats.nodePass; }
    const cyc = C.signals.cycleGreen.reduce((a, b) => a + b, 0) + C.lost * dim;
    return { wait: waitSum / passes, web: D.websterUniformDelay(cyc, C.signals.cycleGreen[0], 0, 1), cyc };
  };
  const a = at(2, 60), b = at(3, 200), ra = a.wait / a.web, rb = b.wait / b.web, pen = b.wait / a.wait, wpen = b.web / a.web;
  ok(ex && ra > 0.8 && ra < 1.2 && rb > 0.8 && rb < 1.2 && Math.abs(pen / wpen - 1) < 0.1,
    `signals: Webster's optimal cycle (1.5L + 5)/(1 − Y) = 46 s at Y = 0.5, L = 12 s; at low flow the wait at the line is his uniform delay C(1 − g/C)²/2 to ${(Math.max(Math.abs(1 - ra), Math.abs(1 - rb)) * 100).toFixed(0)}% (2D ${a.wait.toFixed(1)} s against ${a.web.toFixed(1)}, 3D ${b.wait.toFixed(1)} s against ${b.web.toFixed(1)}; cars enter on amber, so the green runs a little late), and a third phase costs what he predicts: ×${pen.toFixed(2)} against ×${wpen.toFixed(2)}`);
}
// 6. the simulation is safe and consistent: no car runs into another on a lane or in a junction, none is lost,
//    every parked car is in its slot, and the same seed gives the same city
{
  const C = D.makeCity({ dim: 3, n: 5, mode: 'reserve', demand: 3000, seed: 9 }), N0 = C.cars.length;
  let overlap = 0, clash = 0, maxIn = 0;
  for (let i = 0; i < 8 * 300; i++) {
    D.step(C, 0.2);
    for (const lane of C.lanes) { const cs = lane.cars.filter((c) => c.s >= 0).sort((a, b) => b.s - a.s); for (let k = 1; k < cs.length; k++) if (cs[k - 1].s - cs[k].s < D.IDM.L - 0.05) overlap++; }
    const occ = new Map();
    for (const c of C.cars) if (c.state === 'node') { maxIn++; const st = c.inNode; for (const u of [st.u, st.u - D.IDM.L + 0.5]) { const k = Math.floor(Math.max(0, u) / 3); if (k >= st.path.length) continue; const key = st.node + ':' + st.path[k]; if (occ.has(key) && occ.get(key) !== c.id) clash++; occ.set(key, c.id); } }
  }
  const slotsOK = C.cars.filter((c) => c.state === 'parked').every((c) => C.links[c.link].slots[c.slot[0]].spots[c.slot[1]] === c.id);
  const sum = (seed) => { const X = D.makeCity({ dim: 3, n: 4, mode: 'signals', demand: 2000, seed }); for (let i = 0; i < 3 * 300; i++) D.step(X, 0.2); return JSON.stringify(D.summary(X)); };
  const det = sum(4) === sum(4);
  const conn = [2, 3].every((dim) => [3, 4, 5, 6, 8].every((n) => D.stronglyConnected(D.makeCity({ dim, n, fill: 0 }))));
  ok(overlap === 0 && clash === 0 && C.cars.length === N0 && slotsOK && det && conn && D.summary(C).trips > 100,
    `safe and consistent: 8 min of the 3D city (5 × 5 tubes, ${N0} cars, ${D.summary(C).trips} trips): no two cars closer than a car length in a lane (${overlap}) or in one junction voxel at once (${clash}), every parked car in its slot, same seed same city, every street plan from 3 to 8 lanes across connected both ways`);
}
// 7. two fronts: junctions without lights stop a 3D city far less than a 2D one, and the free plan helps
{
  // pooled over three seeds: a small city sees only some tens of trips
  const stopFrac = (o) => { let st = 0, dr = 0; for (const seed of [5, 6, 7]) { const C = D.makeCity({ seed, mode: 'reserve', ...o }); for (let i = 0; i < 12 * 300; i++) { D.step(C, 0.2); if (i > 1500) for (const c of C.active) if (c.state === 'drive' && !c.parking) { dr++; if (c.v < 0.5) st++; } } } return st / dr; };
  const f2 = stopFrac({ dim: 2, n: 4, demand: 600 }), f3 = stopFrac({ dim: 3, n: 4, demand: 1500 });
  const fp = stopFrac({ dim: 3, n: 8, demand: 4000, plan: true }), fn = stopFrac({ dim: 3, n: 8, demand: 4000, plan: false });
  ok(f3 < f2 && fp < fn,
    `two fronts, junctions run by reservation (no lights): cars stand ${(f2 * 100).toFixed(1)}% of the time in the 2D city and ${(f3 * 100).toFixed(1)}% in the 3D one, where crossing lanes can miss each other; on 8-lane tubes keeping through traffic to the free plan cuts it from ${(fn * 100).toFixed(1)}% to ${(fp * 100).toFixed(1)}%`);
}
// 8. four-way junctions by axing roads. Every junction keeps four of its six roads, so it loses both on one axis, and
//    a road joins two junctions, so the axed roads are whole lines, one through every junction. Brute force on a
//    4 × 4 × 4 torus (no city edge to hide behind): every way to choose each junction's axed axis consistently is a
//    woodpile, one axis kept everywhere and the layers across it each axing all their streets on one of the other two
//    axes: 3 × 2⁴ − 3 = 45 of them, and none mixes all three. DICE keeps ana and alternates north and east by layer.
{
  const m = 4, N3 = m ** 3, f = new Int8Array(N3).fill(-1), id = (x, y, z) => ((x + m) % m) * m * m + ((y + m) % m) * m + ((z + m) % m);
  const nb = (p, a, s) => { const c = [Math.floor(p / (m * m)), Math.floor(p / m) % m, p % m]; c[a] += s; return id(...c); };
  let count = 0, layered = 0;
  const okAt = (p) => { for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const q = nb(p, a, s); if (f[q] < 0) continue; if ((f[p] === a) !== (f[q] === a)) return false; } return true; };
  const isLayered = () => [0, 1, 2].some((k) => { if ([...f].includes(k)) return false; for (let l = 0; l < m; l++) { const vals = new Set(); for (let p = 0; p < N3; p++) if ([Math.floor(p / (m * m)), Math.floor(p / m) % m, p % m][k] === l) vals.add(f[p]); if (vals.size > 1) return false; } return true; });
  const go = (p) => { if (p === N3) { count++; if (isLayered()) layered++; return; } for (let a = 0; a < 3; a++) { f[p] = a; if (okAt(p)) go(p + 1); } f[p] = -1; };
  go(0);
  const city = (K, n) => D.makeCity({ dim: 3, K, n, fill: 0, junction: 'four' });
  let degOK = true, linesOK = true, conn = true;
  for (const K of [2, 3, 4]) for (const n of [4, 5, 6, 8]) {
    const C = city(K, n), deg = new Map(C.nodes.map((nd) => [nd.id, new Set()]));
    for (const L of C.links) { deg.get(L.from).add(`${L.axis}+`); deg.get(L.to).add(`${L.axis}-`); }
    for (const nd of C.nodes) { const ax = D.missingAxis(C, nd), d = deg.get(nd.id);
      if (nd.idx.every((v) => v > 0 && v < K) && d.size !== 4) degOK = false;
      if (d.has(`${ax}+`) || d.has(`${ax}-`)) linesOK = false;
      if (D.phaseAxes(C, nd).length !== 2 || !D.phaseAxes(C, nd).includes(2)) linesOK = false; }
    if (!D.stronglyConnected(C)) conn = false;
  }
  const fallback = !D.makeCity({ dim: 3, n: 3, fill: 0, junction: 'four' }).axed;
  const C = city(4, 4), share = C.links.length / D.makeCity({ dim: 3, K: 4, fill: 0 }).links.length;
  let uturns = 0, routes = 0, sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const a = Math.floor(r() * C.nodes.length), b = Math.floor(r() * C.nodes.length); if (a === b) continue; const p = D.routeOf(C, a, b); if (!p) { uturns += 1000; continue; } routes++;
    for (let k = 1; k + 1 < p.length; k++) if (p[k - 1] === p[k + 1]) uturns++; }
  // the trade, with lights, in a busy city (three seeds pooled): two phases instead of three, but a third of the road gone
  const waits = (junction) => { let w = 0, p = 0, tt = 0, tr = 0; for (const seed of [5, 6, 7]) { const X = D.makeCity({ dim: 3, K: 3, mode: 'signals', junction, seed }); X.demand = 0.3 * X.cars.length; for (let i = 0; i < 10 * 300; i++) D.step(X, 0.2); w += X.stats.nodeWait; p += X.stats.nodePass; tt += X.stats.tripDist; tr += X.stats.trips; } return { w: w / p, d: tt / tr }; };
  const w6 = waits('six'), w4 = waits('four');
  const X = D.makeCity({ dim: 3, n: 5, mode: 'reserve', demand: 3000, seed: 9, junction: 'four' }); let overlap = 0;
  for (let i = 0; i < 5 * 300; i++) { D.step(X, 0.2); for (const lane of X.lanes) { const cs = lane.cars.filter((c) => c.s >= 0).sort((a, b) => b.s - a.s); for (let k = 1; k < cs.length; k++) if (cs[k - 1].s - cs[k].s < D.IDM.L - 0.05) overlap++; } }
  ok(count === 45 && layered === 45 && degOK && linesOK && conn && fallback && Math.abs(share - 2 / 3) < 0.05 && uturns === 0 && routes > 300 && w4.w < 0.8 * w6.w && w4.d > w6.d && overlap === 0 && X.stats.trips > 100,
    `four-way junctions by axing roads: on a 4³ torus all ${count} consistent ways are woodpiles (${layered} layered; none uses all three axes), so the four-way city is ana everywhere and layers alternating north and east; every inner junction keeps four roads, the axed ones whole lines, ${(share * 100).toFixed(0)}% of the streets left, connected from every arrival (4 to 8 lanes across; one-way streets keep six-way), ${routes} routes with no U-turns, two phases; with lights the wait drops from ${w6.w.toFixed(1)} s to ${w4.w.toFixed(1)} s and a trip runs ${w4.d.toFixed(0)} m against ${w6.d.toFixed(0)}; safe (${X.stats.trips} trips, no overlaps)`);
}
// 8b. the pass-through variant (every road kept; one axis at each junction goes straight through, by (i + j + k) mod 3,
//     ordinary on the city's edge): still reaches everywhere, keeps its rules, and through traffic barely waits
{
  const conn = [2, 3, 4].every((K) => [4, 6].every((n) => D.stronglyConnected(D.makeCity({ dim: 3, K, n, fill: 0, junction: 'through' })))) && !D.makeCity({ dim: 3, n: 3, fill: 0, junction: 'through' }).through;
  const C = D.makeCity({ dim: 3, K: 4, fill: 0, junction: 'through' }); let broken = 0, routes = 0; let sd = 11; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const a = Math.floor(r() * C.nodes.length), b = Math.floor(r() * C.nodes.length); if (a === b) continue; const p = D.routeOf(C, a, b); routes++;
    for (let k = 1; k + 1 < p.length; k++) { const hu = D.edgeCode(C, p[k - 1], p[k]), hw = D.edgeCode(C, p[k], p[k + 1]); if (!D.canMove(C, p[k], hu, hw)) broken++; } }
  let tw = 0, tp = 0; for (const seed of [5, 6]) { const X = D.makeCity({ dim: 3, K: 3, mode: 'signals', junction: 'through', seed }); X.demand = 0.3 * X.cars.length; for (let i = 0; i < 8 * 300; i++) D.step(X, 0.2); tw += X.stats.thruWait; tp += X.stats.thruPass; }
  ok(conn && broken === 0 && routes > 300 && tp > 50 && tw / tp < 1,
    `pass-through junctions (all roads kept, one axis straight through each): connected from every arrival, ${routes} routes keep the rules, through traffic waits ${(tw / tp).toFixed(1)} s`);
}
// 9. the general network (net.js): the grid laid out as nodes, links with frames, and junction zones (grid.js) runs the
//    same city as dice.js to the last digit, seed for seed; built the general way (curve movements rasterised into
//    half-metre zones) it gives the same traffic within noise; and colouring the conflict table finds the grid's phases
{
  const keys = ['trips', 'tripTime', 'tripDist', 'stops', 'nodeWait', 'nodePass', 'conflictsDenied', 'thruPass', 'thruWait'];
  const cases = [{ dim: 3, mode: 'signals', seed: 1 }, { dim: 2, mode: 'signals', seed: 2 }, { dim: 3, mode: 'reserve', n: 5, demand: 3000, seed: 9 }, { dim: 2, mode: 'reserve', demand: 600, seed: 5 },
    { dim: 3, n: 3, seed: 3 }, { dim: 3, K: 3, junction: 'four', seed: 4 }, { dim: 3, K: 3, junction: 'through', seed: 4 }, { dim: 3, n: 8, plan: false, mode: 'reserve', demand: 4000, seed: 6 }, { dim: 3, n: 8, mode: 'reserve', demand: 4000, seed: 6 }];
  let same = 0, passes = 0;
  for (const o of cases) {
    const A = D.makeCity(o), { dim, K, n, plan, junction, ...sim } = o, B = N.makeSim(gridNetwork({ dim, K, n, plan, junction }), sim); let ok1 = true;
    for (let i = 0; i < 5 * 300; i++) { D.step(A, 0.2); N.step(B, 0.2); }
    for (const k of keys) if (A.stats[k] !== B.stats[k]) ok1 = false;
    if (ok1 && A.cars.every((c, i) => c.state === B.cars[i].state && (c.state !== 'drive' || (c.s === B.cars[i].s && A.lanes[c.lane].cell === B.lanes[B.cars[i].lane].cell)))) same++;
    passes += A.stats.nodePass;
  }
  const routes = (() => { const A = D.makeCity({ dim: 3, K: 4, fill: 0, junction: 'four' }), B = N.makeSim(gridNetwork({ dim: 3, K: 4, junction: 'four' }), { fill: 0 }); let eq = 0; for (let a = 0; a < A.nodes.length; a += 7) for (let b = 0; b < A.nodes.length; b += 5) if (JSON.stringify(D.routeOf(A, a, b)) === JSON.stringify(N.routeOf(B, a, b))) eq++; else eq -= 1e6; return eq; })();
  // phases from the conflict table, voxels and curves
  let phasesOK = true;
  for (const o of [{ dim: 2 }, { dim: 3 }, { dim: 3, junction: 'four', K: 3 }, { dim: 3, junction: 'through', K: 3 }]) for (const zones of ['voxels', 'curves']) {
    const X = N.makeSim(gridNetwork({ ...o, zones }), { fill: 0 }); if (zones === 'curves') planCurves(X);
    const nd = X.nodes.find((x) => x.free >= 0) || X.nodes[Math.floor(X.nodes.length / 2)]; if (o.junction === 'four' && nd.phases.length !== 2) phasesOK = false;
    if (JSON.stringify(N.phasesByColouring(X, nd)) !== JSON.stringify(nd.phases)) phasesOK = false;
  }
  const conn = [2, 3].every((dim) => N.stronglyConnected(N.makeSim(gridNetwork({ dim, zones: 'curves' }), { fill: 0 })));
  // the general junctions against the voxels: three seeds pooled, lights and reservation
  let minGap = Infinity;
  const stats = (o, zones) => { let w = 0, p = 0, tt = 0, tr = 0, st = 0, dr = 0, overlap = 0; for (const seed of [5, 6, 7]) { const X = N.makeSim(gridNetwork({ dim: o.dim, zones }), { mode: o.mode, demand: o.demand, seed }); if (zones === 'curves') planCurves(X);
    for (let i = 0; i < 10 * 300; i++) { N.step(X, 0.2); if (i > 1500) for (const c of X.active) if (c.state === 'drive' && !c.parking) { dr++; if (c.v < 0.5) st++; }
      for (const lane of X.lanes) { const cs = lane.cars.filter((c) => c.s >= 0).sort((a, b) => b.s - a.s); for (let k = 1; k < cs.length; k++) if (cs[k - 1].s - cs[k].s < D.IDM.L - 0.05) overlap++; }
      if (zones === 'curves') { const inn = [...X.active].filter((c) => c.state === 'node').map((c) => ({ nd: c.inNode.node, p: N.carPos(X, c).p }));
        for (let a = 0; a < inn.length; a++) for (let b = a + 1; b < inn.length; b++) if (inn[a].nd === inn[b].nd) { const d = Math.hypot(...inn[a].p.map((v, k) => v - inn[b].p[k])); minGap = Math.min(minGap, d); } } }
    w += X.stats.nodeWait; p += X.stats.nodePass; tt += X.stats.tripTime; tr += X.stats.trips; } return { wait: w / p, trip: tt / tr, stand: st / dr, overlap }; };
  const sv = stats({ dim: 3, mode: 'signals', demand: 1200 }, 'voxels'), sc = stats({ dim: 3, mode: 'signals', demand: 1200 }, 'curves');
  const rv = stats({ dim: 3, mode: 'reserve', demand: 1500 }, 'voxels'), rc = stats({ dim: 3, mode: 'reserve', demand: 1500 }, 'curves');
  ok(same === cases.length && routes > 0 && phasesOK && conn && Math.abs(sc.wait / sv.wait - 1) < 0.1 && Math.abs(sc.trip / sv.trip - 1) < 0.05 && Math.abs(rc.trip / rv.trip - 1) < 0.05 && rc.stand < 2 * rv.stand + 0.01 && sc.overlap + rc.overlap === 0 && minGap >= 2.4,
    `the general network: the grid run through net.js is dice.js's city to the last digit, seed for seed (${cases.length} cities, 2D and 3D, lights and reservation, one-way, four-way, pass-through, plan on and off; ${passes} junction passes; every car where it was; routes identical); with general junctions (curves from lane to lane, the swept car in half-metre zones) the wait at a light is ${sc.wait.toFixed(1)} s against ${sv.wait.toFixed(1)}, a trip ${sc.trip.toFixed(0)} s against ${sv.trip.toFixed(0)}, cars stand ${(rc.stand * 100).toFixed(1)}% against ${(rv.stand * 100).toFixed(1)}% without lights, and no two cars in a junction come closer than ${minGap.toFixed(2)} m (a car is 2.4 m wide); colouring the conflict table gives the grid's phases (2D two, 3D three, four-way and pass-through two)`);
}
// 10. roundabouts. The crown (3D six-way): a ring through the six mouths R·(±eᵢ), which alternate above and below the
//     plane across (1,1,1), so it rises and falls three times; it keeps clear of every road but at its own mouth.
//     Flat rings with the third axis through the hole: the through street passes R from the ring. Every roundabout
//     city reaches everywhere from every arrival (one-way streets too). Entering cars take gaps, checked the way a
//     roundabout is measured in the field: on a single-lane ring with a random circulating stream, the critical gap
//     t_c and follow-up t_f come from the entries per gap (Siegloch's regression, g = t₀ + n·t_f), and the entry
//     capacity must then follow gap-acceptance theory for bunched traffic (Cowan's M3, Troutbeck's formula, with the
//     stream's measured minimum headway Δ and free share α). And a busy roundabout city is safe.
{
  const R = 22, W = 12, cr = ringShape('crown', [0, 0, 0], R, [0, 1]);
  const heights = cr.mouths.map((m) => { const p = cr.p(m.theta); return [Math.hypot(...p.map((v, k) => v - (k === m.axis ? m.sign * R : 0))), (p[0] + p[1] + p[2]) / Math.sqrt(3)]; });
  const onMouths = heights.every(([d]) => d < 1e-9), alternate = heights.every(([, h], i) => Math.abs(Math.abs(h) - R / Math.sqrt(3)) < 1e-9 && Math.sign(h) === (i % 2 ? -1 : 1));
  // the ring stays inside the ball of radius R (touching it only at the mouths) and the roads start outside it; away
  // from a road's own mouth (more than a tube's width round the ring from it) the ring keeps this far from that road
  let inside = 0, clear = Infinity; const N0 = 3600, pts = Array.from({ length: N0 }, (_, i) => cr.p((2 * Math.PI * i) / N0)), arc = [0];
  for (let i = 1; i < N0; i++) arc.push(arc[i - 1] + Math.hypot(...pts[i].map((v, k) => v - pts[i - 1][k])));
  const total = arc[N0 - 1] + Math.hypot(...pts[0].map((v, k) => v - pts[N0 - 1][k]));
  for (const m of cr.mouths) { const im = Math.round((m.theta / (2 * Math.PI)) * N0) % N0;
    for (let i = 0; i < N0; i++) { const p = pts[i]; inside = Math.max(inside, Math.hypot(...p) - R); let ds = Math.abs(arc[i] - arc[im]); ds = Math.min(ds, total - ds); if (ds < W) continue;
      const t = Math.max(R + 4, m.sign * p[m.axis]), q = p.map((v, k) => v - (k === m.axis ? m.sign * t : 0)); clear = Math.min(clear, Math.hypot(...q)); } }
  const fl = ringShape('flat', [0, 0, 0], R, [0, 1]); let hole = Infinity; for (let i = 0; i < 360; i++) { const p = fl.p((2 * Math.PI * i) / 360); hole = Math.min(hole, Math.hypot(p[0], p[1])); }
  let conn = true;
  for (const K of [2, 3, 4]) for (const n of [3, 4, 6]) for (const kind of ['crown', 'gap']) if (!N.stronglyConnected(N.makeSim(ringNetwork({ dim: 3, K, n, kind }), { fill: 0 }))) conn = false;
  for (const n of [3, 4, 6]) if (!N.stronglyConnected(N.makeSim(ringNetwork({ dim: 2, K: 3, n }), { fill: 0 }))) conn = false;
  // the bench: one single-lane roundabout; the east entry always queued; ring cars fed onto the ring just upstream
  // of its mouth at random (shifted exponential headways, at least 1.6 s), bound for the west arm
  const bench = (qc, mins, seed) => {
    const net = singleRoundabout({ dim: 2, n: 4, ringLanes: 1 }), C = N.makeSim(net, { fill: 0, demand: 0, seed }), r = D.rng(seed + 100);
    const E = net.arms['0+'], Nn = net.arms['1+'], Wl = net.arms['0-'], mouth = E.to, laneOf = (L, d) => Object.values(L.lanes).find((l) => l.dir === d);
    const slotOn = (L) => { const o = laneOf(L, -1), row = L.slots.findIndex((sl) => Math.abs(C.cs.cells[sl.cell].c[0] - C.cs.cells[o.cell].c[0]) === 1);
      for (let k = 0; k < 50; k++) { const j = 5 + Math.floor(r() * (L.slots[row].spots.length - 6)); if (L.slots[row].spots[j] === null) return { link: L.id, slot: [row, j], lane: o.id }; } return null; };
    const eIn = laneOf(E, 1), rIn = laneOf(net.links.find((L) => L.ring && L.to === mouth), 1), last = (ln) => ln.cars.reduce((m, c) => (!m || c.s < m.s ? c : m), null);
    const seen = new Set(), heads = [], ents = [], T0 = 120; let next = 0;
    while (C.t < T0 + mins * 60) {
      const le = last(eIn); if (!le || le.s > 22) { const d = slotOn(Nn); if (d) N.addCar(C, eIn, 0, d).v = 9; }
      if (qc > 0 && C.t >= next) { const lr = last(rIn); if (!lr || lr.s > 14) { const d = slotOn(Wl); if (d) N.addCar(C, rIn, 0, d).v = 9; } next = C.t + 1.6 - Math.log(1 - r()) * (3600 / qc - 1.6); }
      N.step(C, 0.2);
      if (C.t > T0) for (const c of C.active) if (c.state === 'node' && c.inNode.node === mouth && !seen.has(c.id)) { seen.add(c.id); const f = C.lanes[c.inNode.from].link; if (f === E.id) ents.push(C.t); else if (C.links[f].ring) heads.push(C.t); }
      for (let k = C.cars.length - 1; k >= 0; k--) { const c = C.cars[k]; if (c.state === 'parked') { C.links[c.link].slots[c.slot[0]].spots[c.slot[1]] = null; C.cars.splice(k, 1); C.byId.delete(c.id); } }
    }
    const hw = heads.slice(1).map((t, i) => t - heads[i]), n = hw.map((_, i) => ents.filter((t) => t > heads[i] && t <= heads[i + 1]).length);
    return { hw, n, qe: (ents.length / mins) * 60, qc: (heads.length / mins) * 60 };
  };
  const runs = [200, 500, 800, 1100].map((q) => bench(q, 25, 1)), by = {};
  for (const b of runs) b.hw.forEach((g, i) => { if (b.n[i] >= 1 && b.n[i] <= 4) (by[b.n[i]] ??= []).push(g); });
  const gp = Object.entries(by).map(([k, gs]) => [+k, gs.reduce((x, y) => x + y, 0) / gs.length]), mx = gp.reduce((x, p) => x + p[0], 0) / gp.length, my = gp.reduce((x, p) => x + p[1], 0) / gp.length;
  const tf = gp.reduce((x, p) => x + (p[0] - mx) * (p[1] - my), 0) / gp.reduce((x, p) => x + (p[0] - mx) ** 2, 0), t0 = my - tf * mx, tc = t0 + tf / 2;
  const rows = runs.map((b) => { const hs = b.hw.slice().sort((x, y) => x - y), Dl = hs[Math.floor(hs.length * 0.02)], al = b.hw.filter((h) => h > Dl + 0.5).length / b.hw.length, qs = b.qc / 3600, lam = (al * qs) / (1 - Dl * qs);
    return { qc: b.qc, qe: b.qe, m3: (3600 * qs * al * Math.exp(-lam * (tc - Dl))) / (1 - Math.exp(-lam * tf)) }; });
  const worst = Math.max(...rows.map((x) => Math.abs(x.qe / x.m3 - 1)));
  // a busy city of each kind: safe
  let overlap = 0, minGap = Infinity, trips = 0;
  for (const kind of ['crown', 'gap']) { const X = N.makeSim(ringNetwork({ dim: 3, K: 3, kind }), { mode: 'reserve', seed: 9 }); X.demand = 0.6 * X.cars.length;
    for (let i = 0; i < 6 * 300; i++) { N.step(X, 0.2);
      for (const lane of X.lanes) { const cs = lane.cars.filter((c) => c.s >= 0).sort((a, b) => b.s - a.s); for (let k = 1; k < cs.length; k++) if (cs[k - 1].s - cs[k].s < D.IDM.L - 0.05) overlap++; }
      if (i % 3 === 0) { const inn = [...X.active].filter((c) => c.state === 'node').map((c) => ({ nd: c.inNode.node, p: N.carPos(X, c).p })); for (let a = 0; a < inn.length; a++) for (let b = a + 1; b < inn.length; b++) if (inn[a].nd === inn[b].nd) minGap = Math.min(minGap, Math.hypot(...inn[a].p.map((v, k) => v - inn[b].p[k]))); } }
    trips += X.stats.trips; }
  ok(onMouths && alternate && inside < 1e-9 && clear >= W && Math.abs(hole - R) < 1e-9 && conn && worst < 0.2 && tf > 2 && tf < 4 && tc > 3 && tc < 6 && overlap === 0 && minGap >= 2.4 && trips > 100,
    `roundabouts: the crown passes through all six mouths, alternately ${(R / Math.sqrt(3)).toFixed(1)} m above and below the plane across (1,1,1), stays inside the ball of radius R that the roads start outside, and away from a road's own mouth keeps ${clear.toFixed(1)} m between centre lines (round ${W} m tubes clear; square ones could graze at the corners, 8.5 m out); a flat ring's hole leaves ${hole.toFixed(0)} m round the through street; every roundabout city reaches everywhere from every arrival (2D, crown, gap; 3 to 6 lanes across, one-way included); gap acceptance on a single-lane ring, measured as in the field, gives t_c ${tc.toFixed(1)} s and t_f ${tf.toFixed(1)} s (the model's window is ${N.GAP.tc} s) and an entry capacity within ${(worst * 100).toFixed(0)}% of Cowan's M3 (${rows.map((x) => `${x.qc.toFixed(0)}/h round: ${x.qe.toFixed(0)} in against ${x.m3.toFixed(0)}`).join(', ')}); busy crown and gap cities safe (${trips} trips, no overlaps, no two cars in a junction closer than ${minGap.toFixed(1)} m)`);
}
// 12. the fast model (assign.js), for judging roads over many cities. Braess's paradox to the second: 4,000 trips
//     O→D, roads O→A and B→D taking q/100 min, O→B and A→D 45 min; equilibrium 65 min, and 80 once a free road A→B
//     is added. The gravity model meets its margins. On a real network (the crown city, 5× a realistic peak, homes and
//     jobs from a sampled city) MSA reaches equilibrium (gap under 1%). A low-flow signal delays by Webster's uniform
//     term, near what the micro simulation measures (six-way 16.3 s, woodpile 7.5 s at 0.3 trips a car an hour). The
//     land is the same under every design: a street's homes and jobs depend only on where it is.
{
  const od = new Float64Array(16); od[3] = 4000; const br = [];
  for (const extra of [false, true]) { const arcs = [[0, 1, 0, 0.01], [0, 2, 45, 0], [1, 3, 45, 0], [2, 3, 0, 0.01]]; if (extra) arcs.push([1, 2, 0, 0]); br.push(AS.equilibrium(AS.linearGraph(4, arcs), { od }, { iters: 400 }).meanTime); }
  const r = D.rng(3), n = 12, Pm = Array.from({ length: n }, () => r()), Am = Array.from({ length: n }, () => r()), sP = Pm.reduce((a, b) => a + b), sA = Am.reduce((a, b) => a + b);
  const cst = Float64Array.from({ length: n * n }, () => 60 + 300 * r()), T = AS.gravity(Pm, Am.map((v) => (v * sP) / sA), cst, 1 / 120, 200);
  let marg = 0; for (let i = 0; i < n; i++) { let ro = 0, co = 0; for (let j = 0; j < n; j++) { ro += T[i * n + j]; co += T[j * n + i]; } marg = Math.max(marg, Math.abs(ro - Pm[i]) / Pm[i], Math.abs(co - (Am[i] * sP) / sA) / ((Am[i] * sP) / sA)); }
  const G = AS.fromNet(ringNetwork({ dim: 3, K: 3, kind: 'crown' })), box = [[0, 0, 0], [228, 228, 228]];
  const land = AS.sampleLand(D.rng(11), box, 108), { H, J, mids } = AS.landOnZones(G, land.homes, land.jobs), Ht = H.reduce((a, b) => a + b), Jt = J.reduce((a, b) => a + b), trips = 5 * 4860;
  const eq = AS.equilibrium(G, { P: H.map((h) => (h / Ht) * trips), A: J.map((j) => (j / Jt) * trips), beta: 1 / 120 }, { iters: 80 });
  const w6 = AS.signalDelay(10, 2 * AS.SAT, 18 / 66, 66), w4 = AS.signalDelay(10, 2 * AS.SAT, 18 / 44, 44);
  const G4 = AS.fromNet(gridNetwork({ dim: 3, K: 3, n: 4, plan: false, junction: 'four' })), land2 = AS.sampleLand(D.rng(11), box, 108), l4 = AS.landOnZones(G4, land2.homes, land2.jobs);
  const key = (p) => p.map((v) => v.toFixed(3)).join(','), byPos = new Map(mids.map((p, i) => [key(p), H[i]])); let same = 0, shared = 0;
  l4.mids.forEach((p, i) => { if (byPos.has(key(p))) { shared++; if (Math.abs(byPos.get(key(p)) - l4.H[i]) < 1e-12) same++; } });
  ok(Math.abs(br[0] - 65) < 1e-6 && Math.abs(br[1] - 80) < 1e-6 && marg < 1e-6 && eq.gap < 0.01 && Math.abs(w6 - 16.3) / 16.3 < 0.1 && Math.abs(w4 - 7.5) / 7.5 < 0.1 && shared > 50 && same === shared,
    `the fast model: Braess's network takes ${br[0].toFixed(2)} min at equilibrium, ${br[1].toFixed(2)} with the free road added; the gravity model meets its margins (${marg.toExponential(0)}); a crown city at five times a realistic peak reaches equilibrium (gap ${(100 * eq.gap).toFixed(2)}%, ${eq.trips.toFixed(0)} trips an hour, mean ${eq.meanTime.toFixed(0)} s); a light delays ${w6.toFixed(1)} s on the six-way and ${w4.toFixed(1)} s on the woodpile at low flow (the micro simulation waits 16.3 and 7.5 s); the land is the same under every design (${same} of ${shared} shared streets identical)`);
}
// 13. patterns that are not cubes (patterns.js). Kelvin's foam: away from the city's faces every junction has four
//     streets, every street is a√2/4 long, and every pair meets at 90° or 120°. The diamond lattice: four streets a√3/4
//     long, every pair at the tetrahedral angle (cos = −1/3). A Voronoi junction is equally far from the four cells that meet there and farther from
//     every other. Lloyd's method evens the cells (their volumes' spread falls). Each pattern's network reaches
//     everywhere from every arrival, its streets have room for a car, and a busy one runs three minutes without overlaps.
{
  const a = 100, S = 400, tet = (sk, cosines) => { let deg4 = true, lenErr = 0, angErr = 0; const inc = sk.verts.map(() => []);
    for (const [i, j] of sk.edges) { const d = sk.verts[j].map((v, k) => v - sk.verts[i][k]), l = Math.hypot(...d); inc[i].push(d.map((x) => x / l)); inc[j].push(d.map((x) => -x / l)); lenErr = Math.max(lenErr, l); }
    const inner = sk.verts.map((p, i) => i).filter((i) => sk.verts[i].every((v) => v > a && v < S - a));
    for (const i of inner) { if (inc[i].length !== 4) deg4 = false; for (let x = 0; x < inc[i].length; x++) for (let y = x + 1; y < inc[i].length; y++) { const c = inc[i][x].reduce((t, v, k) => t + v * inc[i][y][k], 0); angErr = Math.max(angErr, Math.min(...cosines.map((q) => Math.abs(c - q)))); } }
    const lens = sk.edges.map(([i, j]) => Math.hypot(...sk.verts[j].map((v, k) => v - sk.verts[i][k])));
    return { deg4, inner: inner.length, lenSpread: Math.max(...lens) - Math.min(...lens), len: lens[0], angErr }; };
  const kv = tet(PT.kelvinSkeleton(a, S), [0, -1 / 2]), dm = tet(PT.diamondSkeleton(a, S), [-1 / 3]);
  const r = D.rng(7), sites = Array.from({ length: 60 }, () => [r() * S, r() * S, r() * S]), vor = PT.voronoiSkeleton(sites, S);
  let eqd = 0, other = Infinity;
  for (const v of vor.verts) { const d = sites.map((s) => Math.hypot(...s.map((x, k) => x - v[k]))).sort((x, y) => x - y); eqd = Math.max(eqd, d[3] - d[0]); other = Math.min(other, d[4] - d[3]); }
  const spread = (st) => { const cnt = st.map(() => 0), rr = D.rng(9); for (let i = 0; i < 20000; i++) { const p = [rr() * S, rr() * S, rr() * S]; let b = 0, bd = Infinity; st.forEach((q, j) => { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < bd) { bd = d; b = j; } }); cnt[b]++; } const m = 20000 / st.length; return Math.sqrt(cnt.reduce((t, c) => t + (c - m) ** 2, 0) / st.length) / m; };
  const s0 = spread(sites), relaxed = PT.lloyd(sites.map((x) => x.slice()), S, 10, D.rng(8)), s1 = spread(relaxed);
  let conn = true, roomy = true, overlap = 0, trips = 0;
  for (const sk of [PT.kelvinSkeleton(110, 300), PT.diamondSkeleton(90, 300), PT.voronoiCity(300, 72 ** 3, 6, D.rng(4))]) {
    const net = PT.patternNetwork(sk), X = N.makeSim(net, { mode: 'signals', seed: 2, demand: 6000 });
    if (!N.stronglyConnected(X)) conn = false; if (net.links.some((Lk) => Lk.len < 6 - 1e-9)) roomy = false;
    for (let i = 0; i < 900; i++) { N.step(X, 0.2); if (i % 5) continue; for (const lane of X.lanes) { const cs = lane.cars.filter((c) => c.s >= 0).sort((p, q) => q.s - p.s); for (let k = 1; k < cs.length; k++) if (cs[k - 1].s - cs[k].s < D.IDM.L - 0.05) overlap++; } }
    trips += X.stats.trips;
  }
  ok(kv.deg4 && kv.inner > 20 && kv.lenSpread < 1e-9 && Math.abs(kv.len - a * Math.SQRT2 / 4) < 1e-9 && kv.angErr < 1e-12 && dm.deg4 && dm.inner > 10 && dm.lenSpread < 1e-9 && Math.abs(dm.len - a * Math.sqrt(3) / 4) < 1e-9 && dm.angErr < 1e-12
    && vor.verts.length > 100 && eqd < 1e-6 && other > 0 && s1 < 0.6 * s0 && conn && roomy && overlap === 0 && trips > 50,
    `patterns: Kelvin's foam has four streets at every inner junction (${kv.inner}), all ${kv.len.toFixed(2)} m (a√2/4), at 90° or 120° to 1e-12; the diamond lattice's (${dm.inner}) all a√3/4 at the tetrahedral angle; ${vor.verts.length} Voronoi junctions each equidistant from four cells (to ${eqd.toExponential(0)} m) and nearer them than any fifth; Lloyd's method evens the cells (volume spread ${(100 * s0).toFixed(0)}% → ${(100 * s1).toFixed(0)}%); each network reaches everywhere from every arrival with room for a car on every street, and runs busy without overlaps (${trips} trips)`);
}
// 14. roundabouts in any pattern (patterns.js ringPlan, patternNetwork junction 'rings'). A ring's mouth i sits R out
//     along its street; every point of the ring is R from the centre; the ring closes; its tangent is continuous at the
//     mouths (the arcs' ends agree). Ring cities of each pattern reach everywhere, run busy without overlaps, give way
//     at every mouth, and the fast model reads each node for itself (yields at mouths, lights where no ring fit).
{
  let onSphere = 0, mouthErr = 0, kink = 0, closeErr = 0, plans = 0;
  const r = D.rng(11), c = [5, -3, 2], unit = (v) => { const l = Math.hypot(...v); return v.map((x) => x / l); };
  const cases = [[[1, 1, 1], [1, -1, -1], [-1, 1, -1], [-1, -1, 1]].map(unit), [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]];
  for (let t = 0; t < 30; t++) { const k = 3 + (t % 7); cases.push(Array.from({ length: k }, () => unit([r() - 0.5, r() - 0.5, r() - 0.5]))); }
  let regular = 0;
  for (const [ci, dirs] of cases.entries()) {
    const rp = PT.ringPlan(c, dirs); if (!rp) continue; plans++; if (ci < 2) regular++;
    const k = dirs.length, P = (th) => rp.p(th), d = (u, v) => Math.hypot(...u.map((x, i) => x - v[i]));
    rp.order.forEach((q, i) => { mouthErr = Math.max(mouthErr, d(P(rp.theta[i]), c.map((x, j) => x + rp.R * dirs[q][j]))); });
    for (let i = 0; i < 400; i++) onSphere = Math.max(onSphere, Math.abs(d(P((2 * Math.PI * i) / 400), c) - rp.R));
    closeErr = Math.max(closeErr, d(P(2 * Math.PI - 1e-9), P(0)));
    const h = 1e-5; for (const th of rp.theta) { const a1 = unit(P(th - h).map((x, j) => P(th - 2 * h)[j] - x).map((x) => -x)), a2 = unit(P(th + 2 * h).map((x, j) => x - P(th + h)[j])); kink = Math.max(kink, Math.hypot(...a1.map((x, j) => x - a2[j]))); }
  }
  let conn = true, overlap = 0, trips = 0, rings = 0, fallback = 0, yields = true, mixed = 0;
  for (const net of [PT.patternNetwork(PT.kelvinSkeleton(110, 300), { junction: 'rings' }), PT.patternNetwork(PT.diamondSkeleton(90, 300), { junction: 'rings' }), PT.patternNetwork(PT.voronoiCity(300, 72 ** 3, 6, D.rng(4)), { junction: 'rings' })]) {
    const X = N.makeSim(net, { mode: 'signals', seed: 2, demand: 6000 });
    if (!N.stronglyConnected(X)) conn = false; rings += net.rings; fallback += net.fallback;
    for (const nd of net.nodes) if (nd.mouth && !(nd.yields && nd.yields.size === 1)) yields = false;
    const G = AS.fromNet(net); mixed += new Set(G.arcs.filter((a) => a.delay).map((a) => a.delay.kind)).size;
    for (let i = 0; i < 900; i++) { N.step(X, 0.2); if (i % 5) continue; for (const lane of X.lanes) { const cs = lane.cars.filter((q) => q.s >= 0).sort((p, q) => q.s - p.s); for (let k = 1; k < cs.length; k++) if (cs[k - 1].s - cs[k].s < D.IDM.L - 0.05) overlap++; } }
    trips += X.stats.trips;
  }
  ok(regular === 2 && plans >= 8 && mouthErr < 1e-9 && onSphere < 1e-9 && closeErr < 1e-6 && kink < 1e-3 && conn && yields && overlap === 0 && trips > 50 && rings > 50 && mixed >= 4,
    `roundabouts in any pattern: rings planned through the tetrahedral and six-way junctions and ${plans - regular} of 30 random ones of 3 to 9 streets (the rest have two streets in a row nearly opposite, or so close the ring would be huge), each mouth R out along its street (to ${mouthErr.toExponential(0)} m), the whole ring on the sphere (to ${onSphere.toExponential(0)} m), closed, no kink at a mouth (${kink.toExponential(0)}); Kelvin, diamond and Voronoi cities of ${rings} rings (${fallback} junctions kept lights) reach everywhere, give way at every mouth, run busy without overlaps (${trips} trips), and the fast model reads yields and lights per node (${mixed} kinds of delay over three cities)`);
}
// 15. a highway layer (layers.js addHighways). Adding no line changes nothing (the same trips to the digit). No two
//     lines meet: parallel ones are a spacing apart, crossing ones half a spacing in the coordinate they share. At a ramp's
//     foot a move into a lane conflicts with the street's through move in that lane and not with the other way's. The
//     city with its highway reaches everywhere, runs busy without overlaps, and cars take the highway; a trip between
//     two ramps of one line far apart goes up it (routes by time).
{
  const sk = PT.diamondSkeleton(90, 300), runTrips = (net) => { const X = N.makeSim(net, { mode: 'signals', seed: 2, demand: 6000 }); for (let i = 0; i < 600; i++) N.step(X, 0.2); return X.stats.trips + X.stats.tripTime; };
  const same = runTrips(PT.patternNetwork(sk)) === runTrips(LY.addHighways(PT.patternNetwork(sk), { spacing: 1e5 }));
  const net = LY.addHighways(PT.patternNetwork(sk, { junction: 'rings' }), { spacing: 100 }), hw = net.links.filter((Lk) => Lk.highway);
  const mid = (Lk) => Lk.o.map((v, k) => v + (net.W / 2) * (Lk.e[0][k] + Lk.e[1][k])), axis = (Lk) => Lk.u.findIndex((v) => Math.abs(v) > 0.5);
  let apart = Infinity;
  for (const a of hw) for (const b of hw) { if (a.id >= b.id) continue; const ka = axis(a), kb = axis(b), pa = mid(a), pb = mid(b);
    if (ka === kb) { const d = Math.hypot(...[0, 1, 2].filter((k) => k !== ka).map((k) => pa[k] - pb[k])); if (d > 1e-6) apart = Math.min(apart, d / 100); }
    else { const c = 3 - ka - kb; apart = Math.min(apart, Math.abs(pa[c] - pb[c]) / 50); } }
  const X = N.makeSim(net, { mode: 'signals', seed: 2, demand: 6000 }), conn = N.stronglyConnected(X);
  const foot = X.nodes.find((nd) => nd.rampFoot), tab = N.conflictTable(X, foot), conf = (i, j) => tab.pairs.some(([a, b]) => (a === i && b === j) || (a === j && b === i));
  const streetIn = [...foot.line.keys()].filter((id) => !X.links[id].ramp), ramp = [...foot.line.keys()].find((id) => X.links[id].ramp);
  // a move's zones are the lane it leaves (odd id) and the lane it joins (even id): a ramp move and a through move must
  // conflict exactly when they join the same lane
  const joins = (m) => [...m.mv.zones.z].find((z) => z % 2 === 0);
  let mergeOK = true, merges = 0, apartMoves = 0;
  tab.moves.forEach((m, i) => { if (m.inCode >> 1 !== ramp) return;
    tab.moves.forEach((t, j) => { if (t.inCode >> 1 === ramp || t.outCode >> 1 === ramp) return;
      const same = joins(m) === joins(t); if (same) merges++; else apartMoves++; if (conf(i, j) !== same) mergeOK = false; }); });
  let overlap = 0, up = 0;
  for (let i = 0; i < 900; i++) { N.step(X, 0.2); if (i % 5) continue; for (const lane of X.lanes) { const cs = lane.cars.filter((q) => q.s >= 0).sort((p, q) => q.s - p.s); for (let k = 1; k < cs.length; k++) if (cs[k - 1].s - cs[k].s < D.IDM.L - 0.05) overlap++; if (X.links[lane.link].highway) up += lane.cars.length; } }
  const line = net.highway.lineNodes.reduce((a, b) => (b.length > a.length ? b : a)), footOf = (h) => X.links.find((Lk) => Lk.ramp && Lk.to === h).from;
  const r = N.routeOf(X, footOf(line[0]), footOf(line[line.length - 1])), goesUp = !!r && r.some((id) => X.nodes[id].highway);
  ok(same && apart >= 1 - 1e-9 && conn && mergeOK && merges > 0 && apartMoves > 0 && overlap === 0 && up > 0 && X.stats.trips > 50 && goesUp,
    `a highway layer: adding none changes nothing; ${net.highway.lines} lines, ${net.highway.ramps} ramps, no two meeting (parallel ones a spacing apart, crossing ones half a spacing); at a ramp's foot, moves conflict only where they merge into one lane (${merges} merging pairs conflict, ${apartMoves} others do not); the city reaches everywhere, runs busy without overlaps (${X.stats.trips} trips, cars up on the highway), and the trip from one end of a line to the other goes up it`);
}
// 16. bridges (patterns.js patternNetwork bridges). A fraction of nothing changes nothing (the same trips to the digit).
//     The count bridged is round(fraction × sites); every bend at a bridge site joins exactly two streets; the road is
//     the same; the 'even' arrangement keeps the city connected; it runs busy without overlaps.
{
  const sk = PT.diamondSkeleton(90, 300), runTrips = (net) => { const X = N.makeSim(net, { mode: 'signals', seed: 2, demand: 6000 }); for (let i = 0; i < 600; i++) N.step(X, 0.2); return X.stats.trips + X.stats.tripTime; };
  const same = runTrips(PT.patternNetwork(sk)) === runTrips(PT.patternNetwork(sk, { bridges: { fraction: 0, seed: 3 } }));
  const plain = PT.patternNetwork(sk), net = PT.patternNetwork(sk, { bridges: { fraction: 0.5, seed: 3, mode: 'even' } });
  const legs = new Map(); for (const Lk of net.links) for (const id of [Lk.from, Lk.to]) legs.set(id, (legs.get(id) || 0) + 1);
  const bends = net.nodes.filter((nd) => nd.bridge), twoLegs = bends.every((nd) => legs.get(nd.id) === 2);
  const road = (n) => n.links.reduce((a, Lk) => a + Lk.len, 0), sameRoad = Math.abs(road(net) - road(plain)) < 1e-6;
  const X = N.makeSim(net, { mode: 'signals', seed: 2, demand: 6000 }), conn = N.stronglyConnected(X);
  let overlap = 0;
  for (let i = 0; i < 900; i++) { N.step(X, 0.2); if (i % 5) continue; for (const lane of X.lanes) { const cs = lane.cars.filter((q) => q.s >= 0).sort((p, q) => q.s - p.s); for (let k = 1; k < cs.length; k++) if (cs[k - 1].s - cs[k].s < D.IDM.L - 0.05) overlap++; } }
  ok(same && net.bridged === Math.round(0.5 * net.bridgeSites) && net.bridged > 0 && bends.length >= net.bridged && twoLegs && sameRoad && conn && overlap === 0 && X.stats.trips > 15,
    `bridges: a fraction of none changes nothing; ${net.bridged} of ${net.bridgeSites} junctions of four or more bridged (${bends.length} bends, each joining two streets), the same road; spread evenly the city still reaches everywhere and runs busy without overlaps (${X.stats.trips} trips in 3 min; 49 unbridged: the detours are longer)`);
}
console.log(`${fails ? '✗' : '✓'} dice: ${passes} passed, ${fails} failed`);
if (fails) process.exit(1);
