// DICE: the page. The city's ground drawn from up (east x, north y, ana z: ana is the screen's vertical) by the shared
// map tools (../../maptools/: an orbit camera about a pivot, picking, sections, and a WebGL box renderer that cuts and
// caps), the selection's card (a road's cross-section), the facts, and the two fronts run side by side. Six-way and
// four-way junctions run on dice.js, roundabouts (crown, gap) and the other patterns (Kelvin's foam, diamond, Voronoi:
// patterns.js) on net.js: `E` is the engine in use.
import * as D from './dice.js';
import * as N from './net.js';
import { ringNetwork } from './rings.js';
import * as T from './patterns.js';
import * as LY from './layers.js';
import { PITCH } from './lanes.js';
import * as M from '../../maptools/js/maptools.js';
import { createBoxes, boxList } from '../../maptools/js/boxes.js';

const $ = (id) => document.getElementById(id);
const view = $('view'), over = $('over'), ox = over.getContext('2d'), xs = $('xs'), xx = xs.getContext('2d');
const hex = (h, a = 1) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, a]; };
const GOLD = '#ffd27a', ICE = '#6fe0ff', GREEN = '#3ee08f', RED = '#ff4a3a', PARK = '#6c7280';
const C_BLOCK = hex('#3c4250', 0.42), C_SOLID = hex('#4a5162'), C_PARK = hex(PARK), C_GREEN = hex(GREEN), C_RED = hex(RED, 0.8), C_ICE = hex(ICE, 0.35), C_GOLD = hex(GOLD), C_THRU = hex('#e8e2d4');
const S = { pattern: 'cube', relax: 12, pjunction: 'lights', hw: 0, show: 'both', junction: 'six', dim: 3, K: 2, mode: 'signals', n: 4, B: 60, rate: 0.5, green: 18, webster: false, plan: true, speed: 4, paused: false, seed: 1,
  sel: null, secMode: 'off', secAxis: 2, secSign: 1, secAt: 0, thick: 14, measuring: false, meas: [], acc: 0, last: 0, rate10: 0, C: null };
const cam = M.camera();
let glider = null, W = 0, H = 0, DPR = 1;

// ---- the renderer ---------------------------------------------------------------------------------------------------
const R = createBoxes(view);
if (!R) { $('cap').textContent = 'This page needs WebGL2, which this browser does not offer.'; throw new Error('no webgl2'); }
const L = {
  blocks: R.layer({ alpha: true, clip: true, edge: 1.2 }),
  solid: R.layer({ cap: true, edge: 1.2 }),
  parked: R.layer({}),
  cars: R.layer({ edge: 0 }),
  signals: R.layer({}),
  voxels: R.layer({ alpha: true }),
  marks: R.layer({ clip: false }),
};
const lists = { blocks: boxList(), parked: boxList(), cars: boxList(), signals: boxList(), voxels: boxList(), marks: boxList() };
function fit() {
  DPR = Math.min(2, devicePixelRatio || 1);
  for (const c of [view, over, xs]) { const r = c.getBoundingClientRect(); c.width = Math.max(1, Math.round(r.width * DPR)); c.height = Math.max(1, Math.round(r.height * DPR)); }
  W = view.width; H = view.height;
}
addEventListener('resize', fit);

// the engine: the grid's own (dice.js) for six-way and four-way junctions, the general one (net.js) for roundabouts
const patterned = () => S.dim === 3 && S.pattern !== 'cube';
const ringy = () => S.dim === 3 && !patterned() && (S.junction === 'crown' || S.junction === 'gap');
const slanted = () => S.C?.net?.kind === 'pattern';
const PATTERN_K = 5;     // the other patterns have 2–3 times the grid's junctions: they stop at 5 a side
let E = D;
// ---- geometry: where things are, in the 3D picture (the 2D city lies flat at z ≈ 0) ----------------------------------
const flatZ = (lo, hi, z0, z1) => (S.dim === 2 ? [[lo[0], lo[1], z0], [hi[0], hi[1], z1]] : [lo, hi]);
const pad3 = (p, z = 0.8) => [p[0], p[1], p[2] ?? z];
const mainAxis = (d) => { let a = 0; for (let k = 1; k < d.length; k++) if (Math.abs(d[k]) > Math.abs(d[a])) a = k; return a; };
function blockBox(idx) { const C = S.C, lo = idx.map((i) => i * C.P + C.W), hi = lo.map((v) => v + C.B); return flatZ(lo, hi, 0, 1); }
function nodeBox(nd) { const C = S.C; if (C.net) return [M.sub(nd.pos, [2.5, 2.5, 2.5]), M.add(nd.pos, [2.5, 2.5, 2.5])]; return flatZ(nd.lo, nd.lo.map((v) => v + C.W), 0, 1.6); }
function linkBox(Lk) { const C = S.C, lo = [], hi = [];
  if (C.net) { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], h = Lk.ring ? 1.5 : C.W / 2;
    for (let i = 0; i <= 8; i++) { const q = Lk.frameAt ? Lk.frameAt((i / 8) * Lk.len).o : Lk.o.map((v, k) => v + Lk.u[k] * (i / 8) * Lk.len + (Lk.ring ? 0 : (C.W / 2) * (Lk.e[0][k] + Lk.e[1][k])));
      for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], q[k] - h); hi[k] = Math.max(hi[k], q[k] + h); } }
    return [lo, hi]; } for (let a = 0; a < C.dim; a++) { const base = Lk.idx[a] * C.P; lo.push(a === Lk.axis ? base + C.W : base); hi.push(a === Lk.axis ? base + C.W + C.B : base + C.W); } return flatZ(lo, hi, 0, 1.6); }
const centre = ([lo, hi]) => M.mul(M.add(lo, hi), 0.5);
function cityBox() { const C = S.C, e = C.K * C.P + C.W; return S.dim === 3 ? [[0, 0, 0], [e, e, e]] : [[0, 0, 0], [e, e, 2]]; }
function cart(dims) { let out = [[]]; for (const d of dims) out = out.flatMap((p) => Array.from({ length: d }, (_, i) => [...p, i])); return out; }

// ---- building ---------------------------------------------------------------------------------------------------------
let blockIdx = [], pickStatic = [];
function build(keepView = false) {
  E = D;
  if (patterned()) {
    // on the grid's road budget, in the cube the grid of this size fills (patterns.js patternCity)
    const K = Math.min(S.K, PATTERN_K);
    try { const net = T.patternCity({ kind: S.pattern, K, B: S.B, n: S.n, relax: S.relax, seed: S.seed, junction: S.pjunction }); if (S.hw) LY.addHighways(net, { spacing: net.S / S.hw, rampGap: Math.min(100, net.S / 3) }); S.C = N.makeSim(net, { mode: S.mode, green: S.green, webster: S.webster, seed: S.seed }); Object.assign(S.C, { P: net.P, W: net.W, K, B: S.B }); E = N; } catch (e) { console.warn(e); }
  } else if (ringy()) {
    // the ring as big as the block lets it be (22 m, or less on small blocks), and at least a street across
    const W = S.n * PITCH, P = S.B + W, Rr = Math.min(22, P / 2 - 12);
    if (Rr >= W) try { const net = ringNetwork({ dim: 3, K: S.K, B: S.B, n: S.n, R: Rr, kind: S.junction }); S.C = N.makeSim(net, { mode: 'reserve', seed: S.seed }); Object.assign(S.C, { P: net.P, W: net.W, K: net.K, B: net.B, R: Rr }); E = N; } catch (e) { E = D; }
  }
  if (E === D) S.C = D.makeCity({ dim: S.dim, K: S.K, B: S.B, n: S.n, mode: S.mode, green: S.green, webster: S.webster, plan: S.plan, seed: S.seed, junction: ringy() ? 'six' : S.junction });
  netBeads = null; netLights = null; $('modeRow').hidden = E === N && !slanted(); $('jRow').hidden = S.dim !== 3 || patterned(); $('lloydRow').hidden = !(patterned() && S.pattern === 'voronoi'); $('pjRow').hidden = !patterned(); $('hwRow').hidden = !patterned(); $('showRow').hidden = !(patterned() && S.hw);
  S.C.demand = S.rate * S.C.cars.length;
  blockIdx = slanted() ? [] : cart(Array(S.dim).fill(S.K));
  pickStatic = [
    ...blockIdx.map((idx) => { const [lo, hi] = blockBox(idx); return { kind: 'block', idx, lo, hi, prio: 0 }; }),
    ...S.C.nodes.map((nd) => { const [lo, hi] = nodeBox(nd); return { kind: 'node', ref: nd.id, lo, hi, prio: 2 }; }),
    ...S.C.links.map((Lk) => { const [lo, hi] = linkBox(Lk); return { kind: 'link', ref: Lk.id, lo, hi, prio: 1 }; }),
  ];
  S.sel = { kind: 'link', ref: 0 }; S.meas = []; $('measOut').textContent = '';
  parkedDirty = true;
  if (!keepView) home(false);
  secRange(); cityNote();
}
function cityNote() {
  const C = S.C, cs = C.cs, lanesWay = cs.travel / (cs.travel > 1 ? 2 : 1);
  if (slanted()) { const net = C.net, streets = net.links.filter((Lk) => !Lk.ring && !Lk.highway && !Lk.ramp), lens = streets.map((Lk) => Lk.len).sort((a, b) => a - b), lit = net.nodes.filter((nd) => nd.phases.length >= 2).length;
    const dg = new Map(); for (const Lk of streets) for (const x of [Lk.from, Lk.to]) { if (net.nodes[x].rampFoot) continue; const v = net.nodes[x].junction ?? x; dg.set(v, (dg.get(v) || 0) + 1); } const deg = [...dg.values()], junctions = dg.size;
    const what = { kelvin: 'Kelvin’s foam: the blocks are truncated octahedra (the cells of the body-centred cubic lattice) and the streets their edges, where three blocks meet; every junction four-way, its streets at 90° and 120°', diamond: 'the diamond lattice: every junction four-way at the tetrahedral angle (109.5°), and the space between the streets one connected sponge rather than separate blocks', voronoi: `a Voronoi city: random block centres${S.relax ? `, evened by ${S.relax} steps of Lloyd’s method` : ''}, the streets where three cells meet; junctions closer than a street’s width plus a car are merged, so some have many streets` }[S.pattern];
    $('cityNote').textContent = `${what[0].toUpperCase() + what.slice(1)}. Scaled so its streets add up to the road of the grid of ${C.K} dice a side (${(net.road / 1000).toFixed(1)} km against ${(net.target / 1000).toFixed(1)}), in the same cube${S.K > PATTERN_K ? ` (patterns stop at ${PATTERN_K} a side)` : ''}: ${junctions} junctions (${net.rings ? `${net.rings} roundabouts, ` : ''}${lit} with lights), ${streets.length} streets, ${lens[lens.length >> 1].toFixed(0)} m of street between junctions (the grid has ${C.B}), ${(deg.reduce((a, b) => a + b, 0) / deg.length).toFixed(1)} streets a junction${net.clamped ? `; ${net.clamped} streets meet a neighbour so sharply they graze inside the junction` : ''}. Tubes ${C.W} m square, ${lanesWay} lanes each way, ${C.cars.length.toLocaleString()} cars. ${net.rings ? `Roundabouts: each ring runs through its streets’ mouths in the shortest tour round the junction, bending on a sphere about it; junctions too tangled for one ring are merged into a bigger one (a gyratory)${net.fallback ? `, and ${net.fallback} where no ring fits keep lights` : ''}. Cars entering give way to the ring.` : ''}${net.highway ? ` A highway layer one slice up (gold): ${net.highway.lines} straight lines every ${net.highway.spacing.toFixed(0)} m along the three axes, none meeting another, ${(net.highway.road / 1000).toFixed(1)} km with ${net.highway.ramps} ramps (${(net.highway.rampRoad / 1000).toFixed(1)} km) to the streets; routes go by time, at ${net.highway.v0} m/s up there.` : ''} Short streets hold few cars: in DICE's tests these lock at the realistic peak where the grid keeps up (README, Other patterns).`; return; }
  if (C.net) { const J = C.net.junctions, flat = J.filter((j) => j.shape === 'flat').length;
    $('cityNote').textContent = `Tubes ${C.W} m square, ${cs.travel > 1 ? `${lanesWay} lanes each way` : 'one way'}. ${C.K ** 3} dice, ${J.length} roundabouts of radius ${C.R.toFixed(0)} m, ${S.junction === 'crown' ? 'each a crown: one ring through all six mouths, rising and falling three times round the junction' : `${flat} of them flat rings with the third street straight through the hole (inside the city; on its surface, crowns)`}. Cars entering give way to the ring and take gaps; nothing has lights. The rings cut the blocks’ corners (a real city would chamfer them). ${C.links.length} streets and ring arcs, ${C.cars.length.toLocaleString()} cars.`; return; }
  $('cityNote').textContent = S.dim === 3
    ? `Tubes ${C.W} m square: ${cs.n} × ${cs.n} cells, ${cs.park} parking rows round ${cs.travel} lane${cs.travel > 1 ? 's' : ''} (${cs.travel > 1 ? `${lanesWay} each way` : 'one way'}). ${C.K ** 3} dice, ${C.nodes.length} junctions ${C.axed ? 'of four roads (fewer on the edge): ana everywhere, and the layers alternating north and east streets' : S.junction === 'four' ? 'of up to six roads (four-way needs two-way streets: 4 lanes across or more)' : 'of up to six roads'}, ${C.links.length} blocks of street, ${C.cars.length.toLocaleString()} cars.`
    : `Streets ${C.W} m wide: ${cs.n} cells across, ${cs.park} parking rows beside ${cs.travel} lane${cs.travel > 1 ? 's' : ''}. ${C.K ** 2} blocks, ${C.nodes.length} junctions of up to four roads, ${C.links.length} blocks of street, ${C.cars.length.toLocaleString()} cars.`;
}
function home(animate = true) {
  const [lo, hi] = cityBox(), c = centre([lo, hi]), ext = M.len(M.sub(hi, lo)) / 2;
  // far enough that a ball round the city fits the narrower side of the view
  const asp = W && H ? Math.min(1, W / H) : 1, fitD = ext / Math.tan(cam.fov / 2) / asp;
  const to = { target: c, d: fitD * (S.dim === 3 ? 1.05 : 1.15), az: -2.2, el: S.dim === 3 ? 0.55 : 0.95 };
  if (animate) glider = M.glide(cam, to); else Object.assign(cam, to, { target: to.target.slice() });
}
const ext = () => { const [lo, hi] = cityBox(); return M.len(M.sub(hi, lo)) / 2; };

// ---- controls ---------------------------------------------------------------------------------------------------------
const seg = (ids, on) => ids.forEach((id) => $(id).classList.toggle('on', id === on));
$('d3B').onclick = () => { S.dim = 3; seg(['d3B', 'd2B'], 'd3B'); $('ax2').hidden = false; $('pRow').hidden = false; build(); };
$('d2B').onclick = () => { S.dim = 2; seg(['d3B', 'd2B'], 'd2B'); $('ax2').hidden = true; $('pRow').hidden = true; if (S.secAxis === 2) setAxis(1, false); build(); };
$('sigB').onclick = () => { S.mode = 'signals'; seg(['sigB', 'resB'], 'sigB'); S.C.mode = 'signals'; };
$('resB').onclick = () => { S.mode = 'reserve'; seg(['sigB', 'resB'], 'resB'); S.C.mode = 'reserve'; };
for (const [id, v] of [['x1B', 1], ['x4B', 4], ['x16B', 16]]) $(id).onclick = () => { S.speed = v; seg(['x1B', 'x4B', 'x16B'], id); };
$('pauseB').onclick = () => { S.paused = !S.paused; $('pauseB').classList.toggle('on', S.paused); $('pauseB').textContent = S.paused ? 'play' : 'pause'; };
$('kR').oninput = () => { S.K = +$('kR').value; $('kV').textContent = S.K; build(); };
$('nR').oninput = () => { S.n = +$('nR').value; $('nV').textContent = S.n; build(true); };
$('bR').oninput = () => { S.B = +$('bR').value; $('bV').textContent = `${S.B} m`; build(); };
$('rR').oninput = () => { S.rate = +$('rR').value; $('rV').textContent = `${S.rate} /car/h`; S.C.demand = S.rate * S.C.cars.length; };
$('gR').oninput = () => { S.green = +$('gR').value; $('gV').textContent = `${S.green} s`; S.C.green = S.green; if (!S.webster) { S.C.signals.cycleGreen = Array(S.dim).fill(S.green); delete S.C.signals.pairGreens; } };
$('webB').onclick = () => { S.webster = !S.webster; $('webB').classList.toggle('on', S.webster); S.C.webster = S.webster; if (!S.webster) { S.C.signals.cycleGreen = Array(S.dim).fill(S.green); delete S.C.signals.pairGreens; } };
const JB = { six: 'j6', four: 'j4', crown: 'jC', gap: 'jG' };
for (const [j, id] of Object.entries(JB)) $(id).onclick = () => { S.junction = j; seg(Object.values(JB), id); build(true); };
const PB = { cube: 'pCube', kelvin: 'pK', diamond: 'pD', voronoi: 'pV' };
for (const [p, id] of Object.entries(PB)) $(id).onclick = () => { S.pattern = p; seg(Object.values(PB), id); build(); };
const HW = { 0: 'hw0', 2: 'hw2', 3: 'hw3' };   // lines every half or every third of the city's side
for (const [sp, id] of Object.entries(HW)) $(id).onclick = () => { S.hw = +sp; seg(Object.values(HW), id); build(true); };
const SH = { ground: 'shG', highway: 'shH', both: 'shB' };
for (const [v, id] of Object.entries(SH)) $(id).onclick = () => { S.show = v; seg(Object.values(SH), id); parkedDirty = true; };
const PJ = { lights: 'pjL', rings: 'pjR' };
for (const [j, id] of Object.entries(PJ)) $(id).onclick = () => { S.pjunction = j; seg(Object.values(PJ), id); build(true); };
$('lR').oninput = () => { S.relax = +$('lR').value; $('lV').textContent = S.relax ? `${S.relax} steps` : 'random'; build(true); };
$('planB').onclick = () => { S.plan = !S.plan; $('planB').classList.toggle('on', S.plan); build(true); };
$('restartB').onclick = () => { S.seed++; build(true); };
$('nextB').onclick = () => { const n = S.C.links.length, r = S.sel?.kind === 'link' ? S.sel.ref : -1; select({ kind: 'link', ref: (r + 1) % n }); };
$('centreB').onclick = () => centreOnSel();
$('cap').onclick = () => $('cap').classList.toggle('min');
if (innerWidth < 560) $('cap').classList.add('min');
$('homeB').onclick = () => home();
$('pivB').onclick = () => centreOnSel();
$('measB').onclick = () => toggleMeasure();

// sections
function setSecMode(m) {
  S.secMode = m; seg(['sOff', 'sPlane', 'sSlab'], { off: 'sOff', plane: 'sPlane', slab: 'sSlab' }[m]);
  if (m !== 'off') { aimSign(); S.secAt = M.dot(axisVec(), cam.target); secRange(); }
}
function axisVec() { const n = [0, 0, 0]; n[S.secAxis] = S.secSign; return n; }
function aimSign() { const e = M.frame(cam).eye; S.secSign = e[S.secAxis] >= cam.target[S.secAxis] ? 1 : -1; }   // cut away the side you look from
function setAxis(a, refresh = true) {
  S.secAxis = a; seg(['ax0', 'ax1', 'ax2'], `ax${a}`);
  if (refresh && S.secMode !== 'off') { aimSign(); S.secAt = M.dot(axisVec(), cam.target); secRange(); }
}
$('sOff').onclick = () => setSecMode('off'); $('sPlane').onclick = () => setSecMode('plane'); $('sSlab').onclick = () => setSecMode('slab');
for (const a of [0, 1, 2]) $(`ax${a}`).onclick = () => setAxis(a);
$('flipB').onclick = () => { S.secSign *= -1; S.secAt *= -1; secRange(); };
$('faceB').onclick = () => faceIt();
$('secR').oninput = () => { const [lo, hi] = secSpan(); S.secAt = lo + (hi - lo) * (+$('secR').value / 1000); secLabel(); };
$('thR').oninput = () => { S.thick = +$('thR').value; $('thV').textContent = `${S.thick} m`; };
$('stepD').onclick = () => stepSec(-1); $('stepU').onclick = () => stepSec(1);
$('snapB').onclick = () => snapSec();
function secSpan() { const [lo, hi] = cityBox(), a = S.secAxis, s = S.secSign; return s > 0 ? [lo[a], hi[a]] : [-hi[a], -lo[a]]; }
function secRange() { const [lo, hi] = secSpan(); S.secAt = Math.max(lo, Math.min(hi, S.secAt)); $('secR').value = Math.round(((S.secAt - lo) / (hi - lo || 1)) * 1000); secLabel(); }
function secLabel() { const at = S.secAt * S.secSign; $('secV').textContent = S.secMode === 'off' ? '—' : `${['east', 'north', 'ana'][S.secAxis]} ${at.toFixed(0)} m`; }
function stepSec(k) { if (S.secMode === 'off') setSecMode('slab'); S.secAt += k * S.C.P; secRange(); }
/** Put the cut on the middle of the nearest street sheet across the axis (a slab there is one layer of streets). */
function snapSec() {
  if (S.secMode === 'off') setSecMode('slab');
  const C = S.C, at = S.secAt * S.secSign, i = Math.max(0, Math.min(C.K, Math.round((at - C.W / 2) / C.P)));
  S.secAt = (i * C.P + C.W / 2) * S.secSign; if (S.secMode === 'slab') { S.thick = Math.max(2, Math.round(C.W / 2 + 1)); $('thR').value = S.thick; $('thV').textContent = `${S.thick} m`; }
  secRange();
}
function sec() { return S.secMode === 'off' ? null : { mode: S.secMode, n: axisVec(), c: S.secAt, h: S.thick }; }
function faceIt() {
  if (S.secMode === 'off') setSecMode('plane');
  const n = axisVec(), t = cam.target.slice(); t[S.secAxis] = S.secAt * S.secSign;
  const look = M.lookAlong(n);
  glider = M.glide(cam, { target: t, az: look.az, el: Math.max(-1.5, Math.min(1.5, look.el)), d: Math.max(cam.d, ext() * 2.2) });
}

// selection and measuring
function select(s) { S.sel = s; S.follow = null; }
function selBox(s) {
  if (!s) return null; const C = S.C;
  if (s.kind === 'link') return linkBox(C.links[s.ref]);
  if (s.kind === 'node') return nodeBox(C.nodes[s.ref]);
  if (s.kind === 'block') return blockBox(s.idx);
  if (s.kind === 'car') { const car = C.cars[s.ref - 1]; if (!car) return null; const p = pad3(E.carPos(C, car).p); return [M.sub(p, [3, 3, 3]), M.add(p, [3, 3, 3])]; }
  return null;
}
function centreOnSel(point) {
  const b = selBox(S.sel), t = point || (b ? centre(b) : null); if (!t) return;
  glider = M.glide(cam, { target: t, d: Math.min(cam.d, Math.max(ext() * 0.5, M.len(M.sub(b ? b[1] : t, b ? b[0] : t)) * 3)) });
  S.follow = S.sel?.kind === 'car' && !point ? S.sel.ref : null;
}
function toggleMeasure() { S.measuring = !S.measuring; $('measB').classList.toggle('on', S.measuring); document.body.classList.toggle('measuring', S.measuring); S.meas = []; $('measOut').textContent = S.measuring ? 'Tap a junction to measure from, then another.' : ''; }
function nearestNode(p) { let best = null; for (const nd of S.C.nodes) { const d = M.len(M.sub(centre(nodeBox(nd)), p)); if (!best || d < best.d) best = { d, id: nd.id }; } return best.id; }
function measure() {
  const C = S.C, [a, b] = S.meas, r = E.routeOf(C, a, b);
  if (!r) { $('measOut').textContent = 'No way by road from the first to the second.'; return; }
  const pts = r.map((id) => centre(nodeBox(C.nodes[id]))), st = M.pathStats(pts), straight = M.len(M.sub(pts[pts.length - 1], pts[0]));
  S.measRoute = pts;
  $('measOut').innerHTML = `As the crow flies <b>${straight.toFixed(0)} m</b>; by road <b>${st.length.toFixed(0)} m</b> (${r.length - 1} ${slanted() ? 'streets' : 'blocks'}, ${st.turns} turn${st.turns === 1 ? '' : 's'}), ${straight ? `<b>${(st.length / straight).toFixed(2)}×</b> as far` : ''}. About ${Math.round(st.length / D.IDM.v0 + st.turns * 4)} s at the speed limit, slowing for each turn.${slanted() ? '' : ` On a grid the road distance is the sum of the moves along each axis, so the detour depends only on the direction: ${S.dim === 3 ? 'up to √3 = 1.73× on the diagonal of the dice' : 'up to √2 = 1.41× on the diagonal'}.`}`;
}

// pointer: drag turns about the pivot, shift/right-drag or two fingers pan (or move the section), wheel/pinch zoom,
// tap selects, double-tap turns about the point tapped
{
  const ptrs = new Map(); let p = null, moved = 0, pinch = null, mid = null, panMode = false, lastTap = 0;
  view.addEventListener('contextmenu', (e) => e.preventDefault());
  view.addEventListener('pointerdown', (e) => { ptrs.set(e.pointerId, [e.clientX, e.clientY]); p = [e.clientX, e.clientY]; moved = 0; panMode = e.shiftKey || e.button === 2; view.setPointerCapture(e.pointerId); glider = null; });
  view.addEventListener('pointermove', (e) => {
    if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY]);
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      if (pinch) M.zoom(cam, pinch / d, ext() * 0.05, ext() * 8);
      if (mid) drag2(m[0] - mid[0], m[1] - mid[1]);
      pinch = d; mid = m; moved += 10; return;
    }
    if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; moved += Math.abs(dx) + Math.abs(dy); p = [e.clientX, e.clientY];
    if (panMode) drag2(dx, dy); else { M.orbit(cam, dx, dy); }
  });
  const up = (e) => {
    ptrs.delete(e.pointerId); if (ptrs.size < 2) { pinch = null; mid = null; }
    if (p && moved < 6 && ptrs.size === 0) { const now = performance.now(); if (now - lastTap < 320) doubleTap(e); else tap(e); lastTap = now; }
    if (ptrs.size === 0) p = null;
  };
  view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
  view.addEventListener('wheel', (e) => { M.zoom(cam, 1 + e.deltaY * 0.001, ext() * 0.05, ext() * 8); e.preventDefault(); }, { passive: false });
  /** two-finger or shift drag: move the section along its normal if there is one, else pan */
  function drag2(dx, dy) {
    if (S.secMode !== 'off') {
      // how far the plane's normal runs across the screen per metre, and the drag's share along it
      const t = cam.target, a = M.project(cam, t, W, H), n = axisVec(), b = M.project(cam, M.add(t, n), W, H);
      let sx = (b[0] - a[0]) / DPR, sy = (b[1] - a[1]) / DPR; const l2 = sx * sx + sy * sy;
      const k = l2 > 4 ? (dx * sx + dy * sy) / l2 : -dy * cam.d * 0.002;
      S.secAt += k; secRange();
    } else M.pan(cam, dx * DPR, dy * DPR, H);
    S.follow = null;
  }
}
function hitAt(e) {
  const r = view.getBoundingClientRect(), x = (e.clientX - r.left) * DPR, y = (e.clientY - r.top) * DPR, ry = M.ray(cam, x, y, W, H), sc = sec();
  const pxm = (2 * cam.d * Math.tan(cam.fov / 2)) / H;
  const cars = []; for (const car of S.C.active) { if (car.state === 'leaving') continue; const p = pad3(E.carPos(S.C, car).p); cars.push({ kind: 'car', ref: car.id, lo: M.sub(p, [1.5, 1.5, 1.5]), hi: M.add(p, [1.5, 1.5, 1.5]), prio: 3 }); }
  const hc = M.pick(ry, cars, sc, pxm * 6), hs = M.pick(ry, pickStatic, sc, pxm * 2), blk = M.pick(ry, pickStatic.filter((i) => i.kind === 'block'), sc);
  if (hc && (!blk || hc.t < blk.t)) return hc;
  return hs;
}
function tap(e) {
  const h = hitAt(e);
  if (S.measuring) {
    if (!h) return; const id = nearestNode(h.p); if (S.meas.length >= 2) { S.meas = []; S.measRoute = null; }
    S.meas.push(id); if (S.meas.length === 2) measure(); else $('measOut').textContent = 'Now tap the junction to measure to.';
    return;
  }
  if (!h) { S.sel = null; return; }
  const it = h.item; S.sel = it.kind === 'block' ? { kind: 'block', idx: it.idx } : { kind: it.kind, ref: it.ref };
  S.follow = null;
}
function doubleTap(e) { const h = hitAt(e); if (h) { tap(e); centreOnSel(h.item.kind === 'car' ? null : h.p); } }

addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  const k = e.key.toLowerCase();
  if (k === 's') setSecMode({ off: 'plane', plane: 'slab', slab: 'off' }[S.secMode]);
  else if (k === '1' || k === '2' || k === '3') { if (+k - 1 < S.dim) setAxis(+k - 1); }
  else if (k === '[') stepSec(-1); else if (k === ']') stepSec(1);
  else if (k === 'f') faceIt(); else if (k === 'c') centreOnSel(); else if (k === 'h') home(); else if (k === 'm') toggleMeasure();
  else if (k === ' ') { $('pauseB').click(); e.preventDefault(); }
});

// ---- drawing ----------------------------------------------------------------------------------------------------------
let parkedDirty = true, parkedAt = 0;
const speedCol = (v) => { const f = Math.max(0, Math.min(1, v / D.IDM.v0)), a = hex(RED), b = hex(GOLD); return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * f).concat(1); };
function outline(box, w, c) {
  const [lo, hi] = box, V = (i, j, k) => [i ? hi[0] : lo[0], j ? hi[1] : lo[1], k ? hi[2] : lo[2]];
  for (const [a, b] of [[[0, 0, 0], [1, 0, 0]], [[0, 1, 0], [1, 1, 0]], [[0, 0, 1], [1, 0, 1]], [[0, 1, 1], [1, 1, 1]], [[0, 0, 0], [0, 1, 0]], [[1, 0, 0], [1, 1, 0]], [[0, 0, 1], [0, 1, 1]], [[1, 0, 1], [1, 1, 1]], [[0, 0, 0], [0, 0, 1]], [[1, 0, 0], [1, 0, 1]], [[0, 1, 0], [0, 1, 1]], [[1, 1, 0], [1, 1, 1]]]) lists.marks.beam(V(...a), V(...b), w, c);
}
function drawCity() {
  const C = S.C, sc = sec(), cut = !!sc, pxm = (2 * cam.d * Math.tan(cam.fov / 2)) / H;
  // blocks: see-through when whole, solid and capped when cut
  const bl = lists.blocks; bl.clear();
  for (const idx of blockIdx) { const [lo, hi] = blockBox(idx); bl.box(lo, hi, cut ? C_SOLID : S.dim === 3 ? C_BLOCK : hex('#3c4250')); }
  (cut ? L.solid : L.blocks).set(bl.data, bl.n); (cut ? L.blocks : L.solid).set(bl.data, 0);
  // parked cars: rebuilt a few times a second (there can be hundreds of thousands)
  const now = performance.now();
  if (parkedDirty || now - parkedAt > 400) {
    const pl = lists.parked; pl.clear();
    const sl = slanted(); if (S.show !== 'highway') for (const car of C.cars) if (car.state === 'parked') { const cp = E.carPos(C, car), p = cp.p, axis = cp.d ? mainAxis(cp.d) : cp.axis, q = pad3(p, 0.6), h = [0.8, 0.8, 0.8]; if (sl) h[0] = h[1] = h[2] = 0.55; else h[axis] = 2.1; if (S.dim === 2) h[2] = 0.6; pl.cbox(q[0], q[1], q[2], h[0], h[1], h[2], C_PARK); }
    L.parked.set(pl.data, pl.n); parkedDirty = false; parkedAt = now;
  }
  // moving cars
  const cl = lists.cars; cl.clear();
  for (const car of C.active) {
    if (car.state === 'parked' || (C.net?.highway && !seen(carLayer(C, car)))) continue;
    const cp = E.carPos(C, car), p = cp.p, axis = cp.d ? (C.links[C.lanes[car.lane]?.link]?.ring || car.state === 'node' || C.net?.kind === 'pattern' ? -1 : mainAxis(cp.d)) : cp.axis, q = pad3(p, 0.9), h = [0.95, 0.95, S.dim === 3 ? 0.95 : 0.75]; if (axis >= 0) h[axis] = 2.25; else { h[0] = h[1] = h[2] = 1.25; }
    cl.cbox(q[0], q[1], q[2], h[0], h[1], h[2], car.state === 'leaving' ? C_PARK : speedCol(car.v));
  }
  L.cars.set(cl.data, cl.n);
  // junctions: the green axis, or the voxels booked now
  const sg = lists.signals, vx = lists.voxels; sg.clear(); vx.clear();
  if (C.net) drawRings(C, sg, vx);
  else for (const nd of C.nodes) {
    const [lo, hi] = nodeBox(nd), c = centre([lo, hi]), ex = D.throughAxis(C, nd);
    // a four-way junction's through axis: a thin pale bar, no light
    if (ex >= 0) { const d = [0, 0, 0]; d[ex] = C.W * 0.62; sg.beam(M.sub(c, d), M.add(c, d), 0.3, C_THRU); }
    if (C.mode === 'signals') { const g = D.signalAt(C, nd).axis; for (const ax of D.phaseAxes(C, nd)) { const d = [0, 0, 0]; d[ax] = C.W * 0.62; sg.beam(M.sub(c, d), M.add(c, d), ax === g ? 0.9 : 0.4, ax === g ? C_GREEN : C_RED); } }
    else for (const [v, list] of nd.res) if (list.some((r) => r[0] <= C.t && r[1] >= C.t)) {
      const q = []; let x = v; for (let k = C.dim - 1; k >= 0; k--) { q[k] = x % C.n; x = Math.floor(x / C.n); }
      const pc = pad3(q.map((t, k) => nd.lo[k] + (t + 0.5) * PITCH), 0.8); vx.cbox(pc[0], pc[1], pc[2], PITCH * 0.42, PITCH * 0.42, S.dim === 3 ? PITCH * 0.42 : 0.4, C_ICE);
    }
  }
  L.signals.set(sg.data, sg.n); L.voxels.set(vx.data, vx.n);
  // the selection
  const mk = lists.marks; mk.clear();
  const sb = selBox(S.sel); if (sb) outline(sb, Math.max(0.3, pxm * 2.2), C_GOLD);
  for (const id of S.meas) outline(nodeBox(C.nodes[id]), Math.max(0.3, pxm * 2.2), hex(ICE));
  L.marks.set(mk.data, mk.n);
  R.draw(cam, [L.solid, L.blocks, L.parked, L.cars, L.signals, L.voxels, L.marks], ext(), sc, undefined, pxm);
}

/** Networks on net.js. The renderer draws boxes square to the axes, so anything slanted is drawn as beads: each ring
 *  lane of a roundabout, and the four edges of every street tube of the other patterns. Then the zones booked now in
 *  each junction, and (patterns, with lights) a short bar at each street's end, green while its phase runs. */
let netBeads = null, netLights = null;
// the highway layer: drawn in gold one slice up (its ramps paler), and the view can show the ground, the highway or both
const C_HW = hex('#e8b04a'), C_RAMP = hex('#e8b04a', 0.55);
const seen = (layer) => S.show === 'both' || (S.show === 'ground' ? !(layer > 0) : layer > 0);
const carLayer = (C, car) => (car.state === 'node' ? C.nodes[car.inNode.node].layer : C.links[C.lanes[car.lane]?.link]?.layer) || 0;
const C_TUBE = hex('#8a93a6');
function drawRings(C, sg, vx) {
  const pat = C.net.kind === 'pattern';
  if (!netBeads) { netBeads = [];
    for (const Lk of C.links) {
      if (Lk.ring) for (const ci in Lk.lanes) for (let a = 0; a < Lk.len; a += 1.6) { const q = N.linkPoint(C, Lk, a, +ci); q.ring = true; netBeads.push(q); }
      if (pat && !Lk.ring) for (const [i, j] of [[0, 0], [1, 0], [0, 1], [1, 1]]) for (let a = 0; a <= Lk.len; a += 1.2) { const F = Lk.frameAt ? Lk.frameAt(a) : { o: Lk.o.map((v, k) => v + Lk.u[k] * a), e: Lk.e }, q = F.o.map((v, k) => v + C.W * (i * F.e[0][k] + j * F.e[1][k])); q.layer = Lk.layer || 0; q.col = Lk.highway ? C_HW : Lk.ramp ? C_RAMP : C_TUBE; netBeads.push(q); }
    }
    if (pat) { netLights = [];
      for (const nd of C.nodes) if (nd.phases.length >= 2) for (const id of nd.line.keys()) {
        const Lk = C.links[id], atEnd = Lk.to === nd.id, mid = (a) => Lk.o.map((v, k) => v + Lk.u[k] * (atEnd ? Lk.len - a : a) + (C.W / 2) * (Lk.e[0][k] + Lk.e[1][k]));
        netLights.push({ nd, line: nd.line.get(id), pts: [mid(0.6), mid(1.8), mid(3)] });
      } }
  }
  for (const q of netBeads) { if (!seen(q.layer)) continue; const r = q.ring ? 0.32 : 0.34; sg.cbox(q[0], q[1], q[2], r, r, r, q.ring ? C_THRU : q.col || C_TUBE); }
  if (pat && C.mode === 'signals' && seen(0)) { const now = new Map();
    for (const l of netLights) { if (!now.has(l.nd)) now.set(l.nd, N.signalAt(C, l.nd).lines); const g = now.get(l.nd).includes(l.line), r = g ? 0.6 : 0.4;
      for (const q of l.pts) sg.cbox(q[0], q[1], q[2], r, r, r, g ? C_GREEN : C_RED); } }
  const B = 512;
  for (const nd of C.nodes) for (const [z, list] of nd.res) if (list.some((r) => r[0] <= C.t && r[1] >= C.t)) {
    const i2 = (z % B) - B / 2, i1 = (Math.floor(z / B) % B) - B / 2, i0 = Math.floor(z / (B * B)) - B / 2;
    vx.cbox(nd.zo[0] + (i0 + 0.5) * 0.5, nd.zo[1] + (i1 + 0.5) * 0.5, nd.zo[2] + (i2 + 0.5) * 0.5, 0.22, 0.22, 0.22, C_ICE);
  }
}

/** The 2D overlay: the section's outline, routes, the pivot, the axes in the corner, labels. */
function drawOver(moving) {
  ox.clearRect(0, 0, W, H);
  const C = S.C, P = (p) => M.project(cam, p, W, H), sc = sec();
  const poly = (pts, stroke, w, dash = []) => { const Q = pts.map(P); if (Q.some((q) => q[2] <= 0)) return; ox.setLineDash(dash.map((x) => x * DPR)); ox.strokeStyle = stroke; ox.lineWidth = w * DPR; ox.beginPath(); Q.forEach((q, i) => (i ? ox.lineTo(q[0], q[1]) : ox.moveTo(q[0], q[1]))); ox.stroke(); ox.setLineDash([]); };
  if (sc) {
    const [lo, hi] = cityBox(), b = [M.sub(lo, [2, 2, 2]), M.add(hi, [2, 2, 2])];
    for (const off of sc.mode === 'slab' ? [-sc.h, sc.h] : [0]) { const pts = M.planeInBox(sc, b[0], b[1], off); if (pts.length) poly([...pts, pts[0]], 'rgba(255,210,122,0.75)', 1.2, [6, 4]); }
  }
  // a selected car's way to its parking space
  if (S.sel?.kind === 'car') {
    const car = C.cars[S.sel.ref - 1];
    if (car && car.dest && car.next) {
      const dl = C.lanes[car.dest.lane], DL = C.links[dl.link], entry = dl.dir > 0 ? DL.from : DL.to, r = E.routeOf(C, car.next.node, entry);
      if (r) { const pts = [pad3(E.carPos(C, car).p), ...r.map((id) => centre(nodeBox(C.nodes[id]))), pad3(E.lanePoint(C, dl, (car.dest.slot[1] + 0.5) * D.SLOT))]; poly(pts, 'rgba(255,210,122,0.85)', 2); }
    }
  }
  if (S.measRoute && S.meas.length === 2) { const r = S.measRoute; poly(r, '#6fe0ff', 2.5); poly([r[0], r[r.length - 1]], 'rgba(255,255,255,0.7)', 1.2, [5, 5]); }
  // the pivot, while turning
  if (moving) { const q = P(cam.target); if (q[2] > 0) { ox.strokeStyle = 'rgba(255,210,122,0.9)'; ox.lineWidth = 1.5 * DPR; ox.beginPath(); ox.arc(q[0], q[1], 7 * DPR, 0, 7); ox.moveTo(q[0] - 12 * DPR, q[1]); ox.lineTo(q[0] + 12 * DPR, q[1]); ox.moveTo(q[0], q[1] - 12 * DPR); ox.lineTo(q[0], q[1] + 12 * DPR); ox.stroke(); } }
  // the axes, in the bottom left corner, turned with the camera
  const { r, u } = M.frame(cam), cx = 44 * DPR, cy = H - 44 * DPR, len = 28 * DPR;
  ox.font = `${10.5 * DPR}px ui-monospace, monospace`; ox.textAlign = 'center'; ox.textBaseline = 'middle';
  for (const [ax, name, col] of [[0, 'east', '#c8c2b6'], [1, 'north', '#c8c2b6'], [2, 'ana', '#38f2e0']].slice(0, S.dim === 3 ? 3 : 2)) {
    const e = [0, 0, 0]; e[ax] = 1; const x = M.dot(e, r), y = -M.dot(e, u);
    ox.strokeStyle = col; ox.lineWidth = 1.6 * DPR; ox.beginPath(); ox.moveTo(cx, cy); ox.lineTo(cx + x * len, cy + y * len); ox.stroke();
    ox.fillStyle = col; ox.fillText(name, cx + x * (len + 14 * DPR), cy + y * (len + 10 * DPR));
  }
}

// ---- the selection's card ---------------------------------------------------------------------------------------------
const AX = ['east', 'north', 'ana'], BACK = { east: 'WEST', north: 'SOUTH', ana: 'KATA' };
function drawCard() {
  const C = S.C, s = S.sel;
  $('nextB').hidden = !(s?.kind === 'link' || !s); $('centreB').hidden = !s;
  xs.hidden = !(s?.kind === 'link');
  if (!s) { $('xsT').textContent = 'NOTHING SELECTED'; $('xsNote').textContent = 'Tap a road, a junction, a car or a block.'; return; }
  if (s.kind === 'link') return drawXS(C.links[s.ref]);
  if (s.kind === 'node') {
    if (slanted() && (C.nodes[s.ref].rampFoot || C.nodes[s.ref].highway)) { const nd = C.nodes[s.ref];
      $('xsT').textContent = `${nd.highway ? 'HIGHWAY RAMP' : 'RAMP FOOT'} ${nd.id + 1}/${C.nodes.length}`;
      $('xsNote').textContent = `Where a ramp meets ${nd.highway ? 'the highway' : 'a street'}. No lights and no giving way: a car books only the lane it leaves and the lane it joins, so cars meet only where two merge into one lane. ${[...nd.res.values()].filter((l) => l.some((r) => r[0] <= C.t && r[1] >= C.t)).length} lane stretches booked right now.`;
      return; }
    if (slanted() && C.nodes[s.ref].mouth) { const nd = C.nodes[s.ref], mouths = C.nodes.filter((x) => x.junction === nd.junction && x.mouth).length, rl = C.links.find((Lk) => Lk.ring && Lk.to === nd.id);
      $('xsT').textContent = `ROUNDABOUT MOUTH ${nd.id + 1}/${C.nodes.length}`;
      $('xsNote').textContent = `Where a street meets a roundabout of ${mouths} streets, ${Math.round(rl ? rl.span : 0)} m of ring from the mouth before. The ring runs through the mouths in the shortest tour round the junction, bending on a sphere about its centre. Cars entering give way to the ring: they go only into a gap of ${N.GAP.tc} s. ${[...nd.res.values()].filter((l) => l.some((r) => r[0] <= C.t && r[1] >= C.t)).length} half-metre zones booked right now. Double-tap to turn about it; measure from it with M.`;
      return; }
    if (slanted()) { const nd = C.nodes[s.ref], k = nd.line.size, sg = nd.phases.length >= 2 ? N.signalAt(C, nd) : null, now = [...nd.res.values()].filter((l) => l.some((r) => r[0] <= C.t && r[1] >= C.t)).length;
      $('xsT').textContent = `JUNCTION ${nd.id + 1}/${C.nodes.length}`;
      $('xsNote').textContent = `${k} streets meet here${k === 2 ? ' (a bend: the city’s edge cut its others)' : ''}. ${C.mode === 'signals' && sg ? `Two phases, the most nearly opposite streets together: ${sg.phase >= 0 ? `${sg.lines.length} street${sg.lines.length === 1 ? '' : 's'} green, ${sg.left.toFixed(0)} s left` : 'all red between phases'}.` : sg ? 'No lights: cars book the junction’s space.' : 'No lights here.'} ${now} half-metre zones booked right now. Double-tap to turn about it; measure from it with M.`;
      return; }
    if (C.net) { const nd = C.nodes[s.ref], j = C.net.junctions.find((x) => x.idx.join(',') === nd.junction), sl = C.lanes.filter((l) => C.links[l.link].to === nd.id && !C.links[l.link].ring || C.links[l.link].from === nd.id && !C.links[l.link].ring);
      $('xsT').textContent = `${nd.through ? 'THROUGH STREET' : 'ROUNDABOUT MOUTH'} ${j.idx.join(', ')}`;
      $('xsNote').textContent = nd.through ? `The ${AX[j.through]} street passes straight through the hole of this flat ring, ${C.R.toFixed(0)} m from it: no conflict, no wait.` : `Where the ${AX[nd.pos.findIndex((v, k) => Math.abs(v - j.c[k]) > 1)]} street meets the ${j.shape === 'crown' ? 'crown (one ring through all six mouths)' : 'flat ring'}. Cars entering give way to the ring: they go only into a gap of ${N.GAP.tc} s. ${[...nd.res.values()].filter((l) => l.some((r) => r[0] <= C.t && r[1] >= C.t)).length} half-metre zones booked right now. Double-tap to turn about it; measure from it with M.`;
      return; }
    const nd = C.nodes[s.ref], roads = C.links.filter((Lk) => Lk.from === nd.id || Lk.to === nd.id).length, now = [...nd.res.values()].filter((l) => l.some((r) => r[0] <= C.t && r[1] >= C.t)).length;
    $('xsT').textContent = `JUNCTION ${nd.idx.join(', ')}`;
    const ex = D.throughAxis(C, nd), sg = D.signalAt(C, nd), pair = D.phaseAxes(C, nd);
    const kind = C.axed ? `A four-way junction: it joins ${AX[pair[0]]} and ${AX[pair[1]]}; this layer’s ${AX[D.missingAxis(C, nd)]} streets are axed. ` : ex >= 0 ? `It joins ${AX[pair[0]]} and ${AX[pair[1]]}, and ${AX[ex]} passes straight through. ` : C.through ? 'On the city’s edge, so it joins all its roads. ' : '';
    $('xsNote').textContent = `${roads} roads meet here. ${kind}${C.mode === 'signals' ? (sg.axis >= 0 ? `Green now along ${AX[sg.axis]}, ${sg.left.toFixed(0)} s left` : 'All red between phases') + ` (${sg.axes.length} phases).` : `${now} of its ${C.n ** C.dim} voxels booked right now.`} Double-tap to turn about it; measure from it with M.`;
    return;
  }
  if (s.kind === 'block') { $('xsT').textContent = `${S.dim === 3 ? 'DIE' : 'BLOCK'} ${s.idx.join(', ')}`; $('xsNote').textContent = `A ${C.B} m ${S.dim === 3 ? 'cube' : 'square'} of buildings, with ${S.dim === 3 ? 6 : 4} streets round it.`; return; }
  const car = C.cars[s.ref - 1]; if (!car) { S.sel = null; return; }
  const st = { parked: 'parked', leaving: 'pulling out', drive: 'driving', node: 'crossing a junction' }[car.state];
  $('xsT').textContent = `CAR ${car.id}`;
  $('xsNote').textContent = car.state === 'parked' ? `Parked for ${(C.t - car.since).toFixed(0)} s.` : `${st[0].toUpperCase() + st.slice(1)} at ${(car.v * 3.6).toFixed(0)} km/h, ${(C.t - car.tripStart).toFixed(0)} s into its trip and ${car.dist.toFixed(0)} m driven. Its way to its parking space is drawn in gold.${S.follow === car.id ? ' Following it.' : ' Double-tap it to follow.'}`;
}
function drawXS(Lk) {
  const C = S.C, n = C.n, w = xs.width, h = xs.height, sl = slanted(), other = Lk.ring || sl ? [] : [0, 1, 2].slice(0, C.dim).filter((a) => a !== Lk.axis);
  xx.fillStyle = '#0b0d12'; xx.fillRect(0, 0, w, h);
  const rows = C.dim === 3 ? n : 1, cell = Math.min((w - 20 * DPR) / n, (h - 20 * DPR) / (C.dim === 3 ? n : 3)), x0 = (w - cell * n) / 2, y0 = (h - cell * rows) / 2;
  const css = (c, a) => `rgba(${c.slice(0, 3).map((v) => Math.round(v * 255)).join(',')},${a})`;
  let occ = 0, tot = 0, lanes = 0;
  C.cs.cells.forEach((cc, ci) => {
    const c = cc.c, x = x0 + c[0] * cell, y = y0 + (C.dim === 3 ? (n - 1 - c[1]) * cell : 0);
    const lane = Lk.lanes[ci], sl = Lk.slots.find((q) => q.cell === ci);
    if (sl) { const f = sl.spots.filter((v) => v !== null).length / sl.spots.length; occ += f * sl.spots.length; tot += sl.spots.length; xx.fillStyle = css(hex(PARK), 0.35 + 0.65 * f); }
    else if (lane) { lanes++; xx.fillStyle = css(hex(lane.dir > 0 ? GOLD : ICE), 0.32); }
    else xx.fillStyle = '#14171e';
    xx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    if (lane && lane.plan) { xx.strokeStyle = GOLD; xx.lineWidth = 1.5 * DPR; xx.strokeRect(x + 2.5, y + 2.5, cell - 5, cell - 5); }
    if (lane) {
      xx.fillStyle = lane.dir > 0 ? GOLD : ICE; xx.font = `${Math.max(8, cell * 0.26)}px ui-monospace, monospace`; xx.textAlign = 'center'; xx.textBaseline = 'middle';
      xx.fillText(lane.dir > 0 ? '+' : '−', x + cell / 2, y + cell * 0.3);
      const k = lane.cars.length; for (let i = 0; i < Math.min(k, 9); i++) { xx.fillStyle = css(speedCol(lane.cars[i].v), 1); xx.fillRect(x + cell * (0.2 + (i % 3) * 0.22), y + cell * (0.5 + Math.floor(i / 3) * 0.15), cell * 0.14, cell * 0.11); }
    }
  });
  xx.textAlign = 'left'; xx.textBaseline = 'alphabetic'; xx.fillStyle = '#9a958c'; xx.font = `${9 * DPR}px ui-monospace, monospace`;
  if (Lk.ring) xx.fillText('outward →', x0, h - 4 * DPR); else if (sl) xx.fillText('across →', x0, h - 4 * DPR); else xx.fillText(`${AX[other[0]]} →`, x0, h - 4 * DPR);
  if (C.dim === 3 && !Lk.ring && !sl) { xx.save(); xx.translate(10 * DPR, y0 + cell * n); xx.rotate(-Math.PI / 2); xx.fillStyle = '#38f2e0'; xx.fillText(`${AX[other[1]]} →`, 0, 0); xx.restore(); }
  if (Lk.ring) { $('xsT').textContent = `RING ARC ${Lk.id + 1}/${C.links.length}`; $('xsNote').textContent = `${Math.round(Lk.len)} m of ring from one mouth to the next, ${lanes} lane${lanes === 1 ? '' : 's'}, all one way; no parking on a ring. Cars on it have the right of way.`; return; }
  if (sl) { const dir = Lk.u.map((v) => (v >= 0 ? '+' : '−') + Math.abs(v).toFixed(2)).join(', ');
    $('xsT').textContent = `${Lk.highway ? 'HIGHWAY' : Lk.ramp ? 'RAMP' : 'STREET'} ${Lk.id + 1}/${C.links.length}`;
    if (Lk.highway || Lk.ramp) { $('xsNote').textContent = Lk.highway ? `The highway, one slice up from the ground: ${Lk.len.toFixed(0)} m between ramps, ${lanes} lane${lanes === 1 ? '' : 's'}, limit ${Lk.v0} m/s, no parking. Its lines never meet: in a 3D slice, straight lines pass each other.` : `A ramp from the ground to the highway (${Lk.len.toFixed(0)} m, limit ${Lk.v0} m/s): it climbs the gap between the slices. It comes in square to the street's whole cross-section, so at its foot a car crosses no other lane; it only merges.`; return; }
    $('xsNote').textContent = `${Lk.len.toFixed(0)} m between junctions (${Lk.span.toFixed(0)} m centre to centre), heading (${dir}) in east, north, ana. ${lanes} lane${lanes === 1 ? '' : 's'}, ${tot} spaces (${tot ? Math.round((100 * occ) / tot) : 0}% full). + runs from junction ${Lk.from + 1} to ${Lk.to + 1}.`; return; }
  $('xsT').textContent = `ROAD ${Lk.id + 1}/${C.links.length}: ${AX[Lk.axis].toUpperCase()}–${BACK[AX[Lk.axis]]}`;
  $('xsNote').textContent = `${lanes} lane${lanes === 1 ? '' : 's'}, ${tot} spaces (${tot ? Math.round((100 * occ) / tot) : 0}% full). + runs ${AX[Lk.axis]}, − back.${C.dim === 3 && C.plan ? ' Gold rim: the free plan.' : ''}`;
}

// ---- facts ------------------------------------------------------------------------------------------------------------
function facts() {
  const C = S.C, s = E.summary(C), mm = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const sig = slanted() ? (C.mode === 'signals' ? 'two phases at each junction of three or more streets, the most nearly opposite together' : 'none: cars book the junction’s space') : C.net ? `none: entries give way to the ring (${C.stats.gapsRefused.toLocaleString()} gaps refused)` : C.mode === 'signals' ? (() => { const nd = C.nodes.find((x) => D.throughAxis(C, x) >= 0) || C.nodes[0], sg = D.signalAt(C, nd); return `${sg.axes.length} phases, ${sg.cycle.toFixed(0)} s cycle (${sg.greens.map((x) => x.toFixed(0)).join(' / ')} s green)${C.through ? '; the through axis has none' : ''}`; })() : 'none: cars book the junction’s voxels';
  const behind = !S.paused && S.rate10 < S.speed * 0.9;
  const rows = [
    ['time', `${mm(s.t)}${S.paused ? ' (paused)' : behind ? ` (×${S.rate10.toFixed(1)}: as fast as this machine goes)` : ''}`], ['moving', `${s.moving.toLocaleString()} cars`], ['parked', `${s.parked.toLocaleString()} of ${s.slots.toLocaleString()} spaces`],
    ['trips', `${s.tripsPerHour.toFixed(0)} an hour (last 5 min)`], ['a trip takes', s.trips ? `${s.meanTrip.toFixed(0)} s on average` : '—'],
    ['average speed', s.trips ? `${(s.meanSpeed * 3.6).toFixed(1)} km/h` : '—'], ['wait at a junction', s.passes ? `${s.meanWait.toFixed(1)} s` : '—'],
    ['lights', sig], ['refused bookings', `${C.stats.conflictsDenied.toLocaleString()}`],
  ];
  $('facts').innerHTML = rows.map(([a, b]) => `<i>${a}</i><span>${b}</span>`).join('');
}

// ---- two fronts -------------------------------------------------------------------------------------------------------
$('battleB').onclick = async () => {
  const btn = $('battleB'); if (btn.disabled) return; btn.disabled = true; btn.textContent = 'running…';
  const cols = [];
  for (const dim of [2, 3]) for (const mode of ['signals', 'reserve']) {
    const C = D.makeCity({ dim, K: S.K, B: S.B, n: S.n, mode, green: S.green, webster: S.webster, plan: S.plan, seed: 7, junction: ringy() ? 'six' : S.junction }); C.demand = S.rate * C.cars.length;
    let st = 0, dr = 0, t0 = performance.now();
    for (let i = 0; i < 15 * 300; i++) {
      D.step(C, 0.2); if (i > 1500) for (const c of C.active) if (c.state === 'drive' && !c.parking) { dr++; if (c.v < 0.5) st++; }
      if (performance.now() - t0 > 30) { btn.textContent = `running… ${cols.length + 1}/4, ${Math.round((100 * i) / 4500)}%`; await new Promise((r) => setTimeout(r, 0)); t0 = performance.now(); }
    }
    const s = D.summary(C); cols.push({ name: `${dim}D ${mode === 'signals' ? 'lights' : 'no lights'}`, cars: C.cars.length, tph: s.tripsPerHour, trip: s.meanTrip, speed: s.meanSpeed * 3.6, wait: s.meanWait, stand: (100 * st) / Math.max(1, dr) });
  }
  const row = (label, f) => `<tr><td>${label}</td>${cols.map((c) => `<td>${f(c)}</td>`).join('')}</tr>`;
  $('battle').innerHTML = `<tr><th></th>${cols.map((c) => `<th>${c.name}</th>`).join('')}</tr>` + row('cars', (c) => c.cars.toLocaleString()) + row('trips / h', (c) => c.tph.toFixed(0)) + row('trip, s', (c) => c.trip.toFixed(0)) + row('speed, km/h', (c) => c.speed.toFixed(1)) + row('junction wait, s', (c) => c.wait.toFixed(1)) + row('standing, %', (c) => c.stand.toFixed(1));
  btn.disabled = false; btn.textContent = 'run the battle';
};

// ---- loop -------------------------------------------------------------------------------------------------------------
let fc = 0, simAcc = 0, wallAcc = 0;
function frame(t) {
  const dt = Math.min(0.1, (t - (S.last || t)) / 1000); S.last = t;
  // the simulation gets at most ~12 ms a frame; if it can't keep up it runs slower, and the facts say so
  if (!S.paused) {
    S.acc += dt * S.speed; const t0 = performance.now(); let sim = 0;
    while (S.acc >= 0.2 && performance.now() - t0 < 12) { E.step(S.C, 0.2); S.acc -= 0.2; sim += 0.2; }
    if (S.acc > 1) S.acc = 0;
    simAcc += sim; wallAcc += dt; if (wallAcc > 1) { S.rate10 = simAcc / wallAcc; simAcc = 0; wallAcc = 0; }
  }
  const gliding = glider && M.glideAt(cam, glider, dt); if (glider && !gliding) glider = null;
  if (S.follow) { const car = S.C.cars[S.follow - 1]; if (car && car.state !== 'parked') cam.target = M.lerp(cam.target, pad3(E.carPos(S.C, car).p), Math.min(1, dt * 6)); else S.follow = null; }
  if (W) { drawCity(); drawOver(!!gliding); if (fc % 3 === 0) drawCard(); if (fc % 15 === 0) facts(); }
  fc++; requestAnimationFrame(frame);
}
fit(); build(); requestAnimationFrame(frame);
window.__dice = { S, cam, M, D, N, get E() { return E; }, measure, select, centreOnSel, setSecMode };
