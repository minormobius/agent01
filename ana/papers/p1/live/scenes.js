// The paper's junction maps, built from DICE's own engine (no DOM). Every line drawn is the engine's geometry: tube
// walls from each street's frame (o, u, e), lanes from net.js linkPoint, and the ways through a junction from
// conflictTable, the movements cars actually take (their `pts`). The live viewer (index.html), the still pictures
// (../figures/shoot.cjs) and the paper's build (FIGURES, for the captions) all read this file.
import { gridNetwork } from '../../../dice/js/grid.js';
import { ringNetwork } from '../../../dice/js/rings.js';
import { patternCity } from '../../../dice/js/patterns.js';
import { addHighways } from '../../../dice/js/layers.js';
import { makeSim, conflictTable, linkPoint } from '../../../dice/js/net.js';
import { PITCH } from '../../../dice/js/lanes.js';
import { physarumCity } from '../../../dice/js/physarum.js';
import { sampleLand } from '../../../dice/js/assign.js';
import { rng } from '../../../dice/js/dice.js';

/** Colours: the three ground axes (east, north, ana), signal phases, and the parts of a roundabout. */
export const COL = {
  axis: ['#d0652b', '#7c4dbd', '#16928d'], phase: ['#2f6fb3', '#d0652b', '#2a9d74', '#b0367a'], tube: '#8d939c', mouth: '#4b5563',
  lane: '#c2c6cc', merge: '#16928d', diverge: '#d0652b', ring: '#c9961a', free: '#111827', up: '#16928d', faint: '#d6d9de',
};
export const AXES = ['east', 'north', 'ana'];
const UP_M = 26;                       // a layer drawn this far along the up axis (up is the fourth direction: shown slanted)

/** The paper's figures: each a list of panels; a panel is one scene. Captions live in text/paper.md. */
export const FIGURES = [
  { n: 1, id: 'six', panels: [['six-plan', 'the free plan, six lanes across: four straight lanes per axis, none meeting'], ['six-phase', 'every movement, coloured by its signal phase']] },
  { n: 3, id: 'four', panels: [['four', 'a four-way junction: two phases'], ['woodpile', 'the woodpile: ana kept everywhere, layers alternating'], ['through', 'pass-through: one axis straight through, free']] },
  { n: 4, id: 'rings', panels: [['crown', 'the crown: one ring through all six mouths'], ['gap', 'the gap: a flat ring, the third street through its hole']] },
  { n: 5, id: 'patterns', panels: [['kelvin', "Kelvin's foam: four-way, 90° and 120°"], ['diamond', 'diamond: four-way, tetrahedral'], ['voronoi', 'Voronoi: an irregular junction'], ['diamond-rings', 'a ring on a diamond junction']] },
  { n: 6, id: 'ramp', panels: [['ramp', 'a ramp foot: the street split by a T, the ramp rising along up']] },
  { n: 7, id: 'bridge', panels: [['cube-lit', 'a cube junction with lights'], ['cube-bridged', 'the same junction bridged: streets pass in pairs']] },
  { n: 9, id: 'grown', panels: [['cube-city', 'the cubic grid, four dice a side'], ['phys-48', 'grown by Physarum on a 48 m lattice'], ['phys-72d', 'grown on a 72 m lattice with face diagonals']] },
];

const mean = (ps) => ps[0].map((_, k) => ps.reduce((s, p) => s + p[k], 0) / ps.length);
const dist = (a, b) => Math.hypot(...a.map((v, k) => v - b[k]));
/** A movement's polyline thinned to points about 0.8 m apart (curves come at 0.1 m), ends kept. */
const thin = (pts) => { const out = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) if (dist(pts[i], out[out.length - 1]) >= 0.8) out.push(pts[i]); out.push(pts[pts.length - 1]); return out; };
const net0n = () => 4;   // the city's tube, n × n cells (patterns.js's default)
const nearest = (nodes, c, ok = () => true) => nodes.filter(ok).sort((a, b) => dist(a.pos, c) - dist(b.pos, c))[0];

/** The networks, small cities (two dice a side) built exactly as the experiments build them. */
function build(id) {
  const grid = (o) => { const net = gridNetwork({ K: 2, zones: 'curves', ...o }); return { net, c: mean(net.nodes.map((n) => n.pos)) }; };
  const pat = (kind, o = {}, maxDeg = 99) => {
    const net = patternCity({ kind, K: 2, ...o }), cc = mean(net.nodes.map((n) => n.pos));
    // the junction nearest the middle with the most streets, and every node standing for it (ring mouths, bridge pairs)
    const deg = (v) => net.nodes.filter((n) => n.junction === v).reduce((s, n) => s + n.line.size, 0);
    const vs = [...new Set(net.nodes.map((n) => n.junction))].filter((v) => v !== undefined);
    const at = (v) => mean(net.nodes.filter((n) => n.junction === v).map((n) => n.pos));
    const best = vs.filter((v) => deg(v) >= 4 && deg(v) <= maxDeg).sort((a, b) => dist(at(a), cc) - dist(at(b), cc))[0];
    return { net, c: at(best), junction: best };
  };
  switch (id) {
    case 'six-plan': return { ...grid({ n: 6 }), R: 22 };
    case 'six-phase': return { ...grid(), R: 20 };
    case 'four': return { ...grid({ junction: 'four' }), R: 20 };
    case 'woodpile': { const g = grid({ junction: 'four' }); return { ...g, R: 1e9, city: true }; }
    case 'through': return { ...grid({ junction: 'through' }), R: 20 };
    case 'crown': case 'gap': { const net = ringNetwork({ K: 2, kind: id }); return { net, c: mean(net.nodes.map((n) => n.pos)), R: 44 }; }
    case 'kelvin': case 'diamond': return { ...pat(id), R: 24 };
    case 'voronoi': return { ...pat('voronoi', { relax: 4 }, 5), R: 20 };
    case 'diamond-rings': return { ...pat('diamond', { junction: 'rings' }), R: 34 };
    case 'cube-lit': return { ...pat('cube'), R: 20 };
    case 'cube-city': { const net = patternCity({ kind: 'cube', K: 4 }); return { net, c: [0, 0, 0], R: 1e9, city: true }; }
    // as tools/capacity.mjs builds them: land seed 1, the cube's road, mu 1
    case 'phys-48': case 'phys-72d': {
      const K = 4, P = 60 + net0n() * PITCH, S = K * P + net0n() * PITCH, land = sampleLand(rng(1), [[0, 0, 0], [S, S, S]], 1.5 * P);
      const net = physarumCity({ K, mu: 1, a: id === 'phys-48' ? 48 : 72, diag: id === 'phys-72d', land, seed: 1 });
      return { net, c: [0, 0, 0], R: 1e9, city: true };
    }
    case 'cube-bridged': return { ...pat('cube', { bridges: { fraction: 1, seed: 1 } }), R: 20 };
    case 'ramp': {
      const net = gridNetwork({ K: 3, zones: 'curves' }); addHighways(net, { spacing: 100, rampGap: 70 });
      const foot = nearest(net.nodes, mean(net.nodes.map((n) => n.pos)), (n) => n.rampFoot);
      return { net, c: foot.pos, R: 30, ramp: true, only: new Set([foot.id, ...net.links.filter((L) => L.ramp && L.from === foot.id).map((L) => L.to)]) };
    }
  }
  throw new Error(`no scene ${id}`);
}

/** A scene: { segs: [{ a, b, col, w, alpha }] in 4D (x, y, z, up m), centre, radius, legend, upAxis }. */
export function scene(id) {
  const { net, c, R, city, ramp, only } = build(id), C = makeSim(net, { fill: 0 }), segs = [], W = net.n * PITCH;
  const inBall = (p) => dist(p, c) <= R;
  const upOfLink = (L, s) => (L.ramp ? s / L.len : (L.layer ?? 0));
  const P4 = (p, up = 0) => [p[0], p[1], p[2] ?? 0, up * UP_M];
  const seg = (a, b, col, w = 1, alpha = 1) => segs.push({ a, b, col, w, alpha });
  // which links: those with any stretch inside the ball (the whole city for the woodpile)
  const frame = (L, s) => (L.frameAt ? L.frameAt(s) : { o: L.o.map((v, k) => v + L.u[k] * s), u: L.u, e: L.e });
  // a street's axis: the grid's own, or for a pattern the axis it lies along (diagonals grey)
  const axisCol = (L) => { if (L.axis !== undefined) return COL.axis[L.axis]; const k = L.u.findIndex((v) => Math.abs(v) > 0.99); return k >= 0 ? COL.axis[k] : COL.tube; };
  for (const L of net.links) {
    const N = city ? 1 : Math.max(2, Math.ceil(L.len / (L.frameAt ? 1.5 : 3)));
    const corners = [[0, 0], [W, 0], [W, W], [0, W]];
    const at = (s, [a, b]) => { const F = frame(L, s); return F.o.map((v, k) => v + F.e[0][k] * a + (F.e[1] ? F.e[1][k] * b : 0)); };
    const mid = (s) => at(s, [W / 2, W / 2]);
    let any = false;
    for (let i = 0; i < N; i++) {
      const s0 = (i / N) * L.len, s1 = ((i + 1) / N) * L.len;
      if (!inBall(mid((s0 + s1) / 2))) continue; any = true;
      const u0 = upOfLink(L, s0), u1 = upOfLink(L, s1), col = city ? axisCol(L) : L.ring ? COL.ring : L.ramp ? COL.merge : L.highway ? COL.phase[0] : COL.tube;
      if (city) { seg(P4(mid(s0), u0), P4(mid(s1), u1), col, 2.6, 0.95); continue; }
      for (const k of corners) seg(P4(at(s0, k), u0), P4(at(s1, k), u1), col, L.ring || L.ramp || L.highway ? 1.3 : 0.9, 0.75);
      // driving lanes, faint (the plan figure draws its own)
      if (id !== 'six-plan') for (const ci in L.lanes) seg(P4(linkPoint(C, L, s0, +ci), u0), P4(linkPoint(C, L, s1, +ci), u1), L.ring ? COL.ring : COL.lane, 0.8, L.ring ? 0.55 : 0.8);
    }
    if (!any || city) continue;
    // hoops every 6 m so a street reads as a tube
    for (let s = 6; s < L.len - 1; s += 6) if (inBall(mid(s))) for (let k = 0; k < 4; k++) seg(P4(at(s, corners[k]), upOfLink(L, s)), P4(at(s, corners[(k + 1) % 4]), upOfLink(L, s)), L.ring ? COL.ring : COL.tube, 0.7, 0.35);
    // the street's mouth: the square where it meets a junction
    for (const s of [0, L.len]) if (inBall(mid(s))) for (let k = 0; k < 4; k++) seg(P4(at(s, corners[k]), upOfLink(L, s)), P4(at(s, corners[(k + 1) % 4]), upOfLink(L, s)), COL.mouth, 1.1, 0.9);
  }
  const legend = [];
  if (city) { AXES.forEach((a, k) => legend.push([COL.axis[k], `streets along ${a}`])); if (net.links.some((L) => L.axis === undefined && !L.u.some((v) => Math.abs(v) > 0.99))) legend.push([COL.tube, 'diagonal streets']); return finish(); }
  // the ways through: every movement at every node in the ball
  const nodes = net.nodes.filter((nd) => (only ? only.has(nd.id) : inBall(nd.pos)));
  const upOfNode = (nd) => nd.layer ?? 0;
  for (const nd of nodes) {
    const { moves } = conflictTable(C, nd);
    for (const m of moves) {
      const Li = C.links[m.inCode >> 1], Lo = C.links[m.outCode >> 1];
      let col = COL.phase[0], w = 1.6;
      if (id === 'six-plan') { if (Li.axis !== Lo.axis || !Li.lanes[m.ci].plan) continue; col = COL.axis[Li.axis]; w = 2.6; }
      else if (net.kind === 'grid' && !ramp) {
        if (nd.free === Li.axis && Lo.axis === Li.axis) { col = COL.free; w = 2.2; }
        else { const ph = nd.phases.findIndex((p) => p.includes(Li.axis)); col = COL.phase[ph < 0 ? 3 : ph]; }
      } else if (Li.ring || Lo.ring) { col = Li.ring && Lo.ring ? COL.ring : Lo.ring ? COL.merge : COL.diverge; w = 1.8; }
      else if (nd.bridge) { col = COL.phase[(nd.id) % 4]; w = 2.2; }
      else if (ramp && (Li.ramp || Lo.ramp)) { col = Li.ramp ? COL.merge : COL.diverge; w = 2.2; }
      else if (ramp) { col = COL.free; w = 1.4; }
      else { const ph = nd.phases ? nd.phases.findIndex((p) => p.includes(nd.line.get(Li.id))) : -1; col = ph < 0 ? COL.free : COL.phase[ph]; }
      const pts = thin(m.mv.pts), u = upOfNode(nd);
      for (let i = 1; i < pts.length; i++) seg(P4(pts[i - 1], u), P4(pts[i], u), col, w, 1);
    }
  }
  if (id === 'six-plan') AXES.forEach((a, k) => legend.push([COL.axis[k], `through lanes along ${a}`]));
  else if (net.kind === 'grid' && !ramp) {
    const nd = nearest(net.nodes, c);
    nd.phases.forEach((p, k) => legend.push([COL.phase[k], `phase ${k + 1}: arriving along ${AXES[p[0]]}`]));
    if (nd.free >= 0) legend.push([COL.free, `${AXES[nd.free]}: straight through, no light`]);
  } else if (net.kind === 'rings' || id === 'diamond-rings') legend.push([COL.merge, 'entries (give way)'], [COL.ring, 'the ring'], [COL.diverge, 'exits']);
  else if (id === 'cube-bridged') legend.push([COL.phase[0], 'each colour one pair of streets passing through']);
  else if (ramp) legend.push([COL.tube, 'the street (ground)'], [COL.merge, 'the ramp, and cars leaving it'], [COL.phase[0], 'the highway, one slice up'], [COL.diverge, 'cars taking the ramp'], [COL.free, 'along the street']);
  else legend.push([COL.phase[0], 'phase 1'], [COL.phase[1], 'phase 2'], ...(nodes.some((n) => n.phases && n.phases.length > 2) ? [[COL.phase[2], 'phase 3']] : []));
  return finish();
  function finish() {
    const pts = segs.flatMap((s) => [s.a, s.b]), cen = city ? mean(pts) : [...c.slice(0, 3), ramp ? UP_M / 2 : 0];
    const rad = Math.max(...pts.map((p) => dist(p, cen)));
    return { id, segs, centre: cen, radius: rad, legend, upAxis: !!ramp, counts: { segs: segs.length, nodes: city ? net.nodes.length : nodes.length } };
  }
}
