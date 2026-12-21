// LAYERS: a city in more than one slice along the fourth direction (LAYERS.md). No DOM. The ground is any net.js
// network (a grid, a pattern, with lights or rings); a highway layer is added to it, one slice up from the ground (up is the 4D world's direction off its 3D ground;
// DICE's ground axes are east, north and ana).
//
// The highway layer is straight express tubes along the three axes, the lines of each family on a square lattice of
// `spacing`, the families offset from each other by half a spacing in the coordinate they share. So no two lines ever
// meet: in a 3D layer, lines pass each other (they are skew), and the highway needs no junction at all. Along each line,
// every `rampGap`, a ramp joins it to the nearest ground street, split there by a T. The ramp comes in along up, square
// to the street's whole cross-section (it comes in along up), so at a T a move books only the lanes it leaves and joins: cars meet only where
// they merge into one lane, never crossing another's path, at the foot of the ramp and on the highway alike.
//
// Geometry: every node and link keeps 3D coordinates, the ones the simulation crosses junctions in; `layer` (0 ground,
// 1 highway, ½ a ramp) says which slice they are in. Junction zones belong to each node (net.js books them per node),
// so a highway passing over a ground junction in 3D shares nothing with it. A ramp is a curve from the street's side to
// the highway's side: in the 4D city it climbs the slice between them, and in 3D it stands in for that climb.
import { IDM } from './dice.js';
import { curveMovement, packZones } from './net.js';

const sub = (a, b) => a.map((v, i) => v - b[i]), add = (a, b) => a.map((v, i) => v + b[i]), mul = (a, s) => a.map((v) => v * s);
const dot = (a, b) => a.reduce((s, v, i) => s + v * b[i], 0), norm = (a) => Math.sqrt(dot(a, a)), unitv = (a) => mul(a, 1 / norm(a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const axisUnit = (k) => [0, 1, 2].map((j) => (j === k ? 1 : 0));

/** A link along a curve p(t), t ∈ [0, 1], trimmed by `trim` at each end: its length, and the frame `along` m in
 *  (the tangent, and two directions across it carried along without twisting: a rotation-minimising frame). The tube's
 *  corner o is W/2 back along both across directions, as on a straight street. */
export function curveFrames(p, trim, W, N = 160) {
  const pts = [], arc = [0];
  for (let i = 0; i <= N; i++) { pts.push(p(i / N)); if (i) arc.push(arc[i - 1] + norm(sub(pts[i], pts[i - 1]))); }
  const tan = pts.map((q, i) => unitv(sub(pts[Math.min(N, i + 1)], pts[Math.max(0, i - 1)])));
  const ref = [0, 1, 2].reduce((b, k) => (Math.abs(tan[0][k]) < Math.abs(tan[0][b]) ? k : b), 0);
  let e1 = unitv(sub(axisUnit(ref), mul(tan[0], tan[0][ref]))); const E1 = [e1];
  for (let i = 1; i <= N; i++) { e1 = unitv(sub(e1, mul(tan[i], dot(e1, tan[i])))); E1.push(e1); }
  const total = arc[N], len = total - 2 * trim;
  const frameAt = (along) => {
    const s = Math.min(total, Math.max(0, trim + along)); let lo = 0, hi = N;
    while (hi - lo > 1) { const m = (lo + hi) >> 1; if (arc[m] <= s) lo = m; else hi = m; }
    const f = (s - arc[lo]) / (arc[hi] - arc[lo] || 1), q = add(mul(pts[lo], 1 - f), mul(pts[hi], f));
    const u = unitv(add(mul(tan[lo], 1 - f), mul(tan[hi], f))), a = unitv(add(mul(E1[lo], 1 - f), mul(E1[hi], f))), e1 = unitv(sub(a, mul(u, dot(a, u)))), e = [e1, cross(u, e1)];
    return { o: sub(q, mul(add(e[0], e[1]), W / 2)), u, e };
  };
  return { len, total, frameAt };
}

/** Add a highway layer to a net.js network (before makeSim). Options: spacing (m between parallel lines), v0 (its
 *  speed limit), rampGap (m between ramps along a line), reach (a ramp goes to a street at most this far, in 3D),
 *  rampV0, axes (which families). Returns the network, with `highway` = { lines, ramps, road (m of highway), rampRoad }.
 *  Routes then cost time, not distance (`timeCost`), or no one would take the faster road. */
export function addHighways(net, { spacing = 150, v0 = 25, rampV0 = 15, rampGap = 100, reach = 60, axes = [0, 1, 2], minStreet = 6 } = {}) {
  const W = net.W, trim = W / 2 + 1, cut = 1, minPart = cut + minStreet;   // a ramp's tube meets the street's from the side: the street stands back only `cut` at the T, the ramp W/2 + 1
  const lo = [0, 1, 2].map((k) => Math.min(...net.nodes.map((nd) => nd.pos[k]))), hi = [0, 1, 2].map((k) => Math.max(...net.nodes.map((nd) => nd.pos[k])));
  for (const nd of net.nodes) nd.layer ??= 0;
  for (const L of net.links) L.layer ??= 0;
  const hwRoles = net.links.find((L) => !L.ring && !L.frameAt).roles.map((r) => (r === 0 ? null : r));
  // where a ramp may join the ground: a point on a straight street's centre line, both pieces left with room for a car
  const streets = net.links.filter((L) => !L.ring && !L.frameAt && L.len >= 2 * minPart && L.roles.some((r) => r === 0));
  const centre = (L, a) => add(L.o, add(mul(L.u, a), mul(add(L.e[0], L.e[1]), W / 2)));
  const used = new Set();
  const nearest = (p) => {
    let best = null;
    for (const L of streets) { if (used.has(L.id)) continue;
      const a = Math.min(L.len - minPart, Math.max(minPart, dot(sub(p, centre(L, 0)), L.u))), d = norm(sub(p, centre(L, a)));
      if (d <= reach && (!best || d < best.d)) best = { L, a, d }; }
    return best;
  };
  // the lines: family k runs along axis k; in a shared coordinate c, family k sits a quarter or three quarters of the
  // way between lattice planes, the other family the other, so two lines of different families are spacing/2 apart there
  const lines = [];
  for (const k of axes) {
    const [b, c] = [0, 1, 2].filter((j) => j !== k), off = (cc) => spacing * (k < 3 - k - cc ? 0.25 : 0.75);
    for (let yb = lo[b] + off(b); yb < hi[b]; yb += spacing) for (let yc = lo[c] + off(c); yc < hi[c]; yc += spacing) {
      const ramps = [];
      for (let x = lo[k] + rampGap / 2; x < hi[k]; x += rampGap) {
        const p = [0, 0, 0]; p[k] = x; p[b] = yb; p[c] = yc;
        const g = nearest(p); if (!g) continue; used.add(g.L.id); ramps.push({ p, ...g });
      }
      if (ramps.length >= 2) lines.push({ k, ramps }); else for (const r of ramps) used.delete(r.L.id);
    }
  }
  const newNode = (pos, extra) => { const nd = { id: net.nodes.length, pos, zo: pos.map((v) => Math.floor(v) - 64), line: new Map(), free: -1, phases: [], ...extra }; net.nodes.push(nd); return nd; };
  const recode = (nd, from, to) => {           // a link's arrivals at node nd now come by another link
    if (!nd.yields) return; const m = new Map();
    for (const [k, v] of nd.yields) m.set(k === from ? to : k, v.map((x) => (x === from ? to : x)));
    nd.yields = m;
  };
  let road = 0, rampRoad = 0, nRamps = 0; const lineNodes = [];
  for (const ln of lines) {
    const u = axisUnit(ln.k), [b, c] = [0, 1, 2].filter((j) => j !== ln.k), e = [axisUnit(b), axisUnit(c)];
    const H = ln.ramps.map((r) => newNode(r.p, { layer: 1, highway: true }));
    lineNodes.push(H.map((h) => h.id));
    // the line, node to node
    const hl = [];
    for (let i = 0; i + 1 < H.length; i++) {
      const A = H[i].pos, span = norm(sub(H[i + 1].pos, A));
      const L = { id: net.links.length, layer: 1, highway: true, from: H[i].id, to: H[i + 1].id, len: span - 2 * cut, span, o: sub(add(A, mul(u, cut)), mul(add(e[0], e[1]), W / 2)), u, e, roles: hwRoles.slice(), plan: new Set(), v0 };
      net.links.push(L); H[i].line.set(L.id, 'h'); H[i + 1].line.set(L.id, 'h'); hl.push(L); road += span;
    }
    ln.ramps.forEach((r, i) => {
      // split the street at the ramp: L keeps its id and its from end; L2 takes the rest to L's old to end
      const L = r.L, old = net.nodes[L.to], G = newNode(centre(L, r.a), { layer: 0, rampFoot: true });
      const half = (L.span - L.len) / 2;
      const L2 = { ...L, id: net.links.length, from: G.id, to: old.id, o: add(L.o, mul(L.u, r.a + cut)), len: L.len - r.a - cut, span: half + L.len - r.a, roles: L.roles.slice(), plan: new Set(L.plan) };
      net.links.push(L2);
      const label = old.line.get(L.id); old.line.delete(L.id); old.line.set(L2.id, label); recode(old, 2 * L.id + 1, 2 * L2.id + 1);
      L.to = G.id; L.len = r.a - cut; L.span = half + r.a;
      G.line.set(L.id, 's'); G.line.set(L2.id, 's');
      // the ramp: leaving the street sideways, toward the highway, and arriving at the highway sideways
      const toward = (dirs, v) => dirs.flatMap((d) => [d, mul(d, -1)]).reduce((best, d) => (dot(d, v) > dot(best, v) ? d : best));
      const P0 = G.pos, P1 = H[i].pos, chord = norm(sub(P1, P0)), d0 = toward(L.e, sub(P1, P0)), d1 = mul(toward(e, sub(P0, P1)), -1), M = Math.max(30, 1.2 * chord);
      const p = (t) => { const t2 = t * t, t3 = t2 * t; return [0, 1, 2].map((k) => (2 * t3 - 3 * t2 + 1) * P0[k] + (t3 - 2 * t2 + t) * M * d0[k] + (-2 * t3 + 3 * t2) * P1[k] + (t3 - t2) * M * d1[k]); };
      const cf = curveFrames(p, trim, W);
      const R = { id: net.links.length, layer: 0.5, ramp: true, from: G.id, to: H[i].id, len: cf.len, span: cf.total, frameAt: cf.frameAt, u: cf.frameAt(0).u, roles: hwRoles.slice(), plan: new Set(), v0: rampV0 };
      net.links.push(R); G.line.set(R.id, 'r'); H[i].line.set(R.id, 'r'); rampRoad += cf.total; nRamps++;
    });
  }
  // the new junctions are crossed on curves (whatever the ground's own junctions use: the grid's are voxel paths), but
  // they book only lanes: a move holds the last stretch of the lane it leaves and the first of the lane it joins, so two
  // moves conflict only where they share a lane (a merge). That is the 4D geometry: a ramp comes in along up, square to
  // the whole of the street's cross-section, and reaches any of its lanes without crossing another.
  const base = net.movement, basePreview = net.preview, mine = (nd) => nd.rampFoot || nd.highway;
  const laneZones = (C, ic, ci, oc, ce, len) => { const hold = Math.min(len, IDM.L + IDM.s0 + 1);
    return packZones([{ z: 2 * (64 * (ic >> 1) + ci) + 1, a: 0, b: hold }, { z: 2 * (64 * (oc >> 1) + ce), a: len - hold, b: len }]); };
  net.movement = (C, nd, ic, ci, oc, ce) => { if (!mine(nd)) return base(C, nd, ic, ci, oc, ce); const mv = curveMovement(C, nd, ic, ci, oc, ce, { r: 0, h: 1.5, step: 0.25 }); mv.zones = laneZones(C, ic, ci, oc, ce, mv.len); return mv; };
  if (basePreview) net.preview = (C, nd, ic, ci, oc, ce) => (mine(nd) ? net.movement(C, nd, ic, ci, oc, ce) : basePreview(C, nd, ic, ci, oc, ce));
  net.timeCost = true; net.unit = net.links.reduce((t, L) => t + L.span, 0) / net.links.length;
  net.highway = { lines: lines.length, ramps: nRamps, road, rampRoad, spacing, v0, lineNodes };
  return net;
}

/** Route cost of a link: its time at the speed limit, in units of `unit` m at IDM's v0 (net.timeCost), else its length. */
export const timeFactor = (L) => IDM.v0 / (L.v0 || IDM.v0);
