// RINGS: the grid city with roundabouts for junctions, as a network for net.js. No DOM.
//
// A roundabout is a one-way ring of radius R about the junction's centre. Each road meets it at a mouth, R out
// along the road, where its arriving lanes merge onto the ring (giving way to the ring: net.js gap acceptance) and
// the ring's lanes peel off onto its leaving lanes. The ring is a curved street (a tube like any other: its core
// carries lanes, all one way, and its sheath is left empty: no parking on a ring).
//
// - 2D: the ordinary roundabout, a circle through the four mouths.
// - 3D six-way, the crown: a flat ring meets only the roads in its plane, so a ring that meets all six must bend.
//   The six mouths, R·(±e₁, ±e₂, ±e₃), lie alternately above and below the plane across the diagonal w = (1,1,1)/√3
//   (heights ±R/√3, radius R√(2/3) about it), and in angle about w they come every 60°. So the ring is
//   p(θ) = c + R√(2/3)(cos θ u + sin θ v) + (R/√3) cos 3θ w, a crown rising and falling three times. Nothing runs along
//   w, so its middle is empty. (The 3D city is the ground of a 4D world, so a steep ring is no climb.)
// - 3D four-way through the gap: a flat ring in the plane of two axes, and the third axis passes through its hole,
//   meeting nothing (it needs no light and gives way to nothing). Which axis passes is (i + j + k) mod 3, at junctions
//   inside the city; those on its surface are crowns (a through street there would run along an edge of the city
//   from corner to corner, and the corners would be cut off).
//
// The ring takes the corners of the blocks round the junction, as roundabouts do.
import { crossSection, PITCH } from './lanes.js';
import { cellRoles, oneWayDir } from './dice.js';
import { curveMovement } from './net.js';

const add = (a, b) => a.map((v, k) => v + b[k]), sub = (a, b) => a.map((v, k) => v - b[k]), mul = (a, s) => a.map((v) => v * s);
const dot = (a, b) => a.reduce((s, v, k) => s + v * b[k], 0), norm = (a) => Math.hypot(...a), unitv = (a) => mul(a, 1 / norm(a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (dim, a, s = 1) => Array.from({ length: dim }, (_, k) => (k === a ? s : 0));
function cart(dims) { let out = [[]]; for (const d of dims) out = out.flatMap((p) => Array.from({ length: d }, (_, i) => [...p, i])); return out; }

/** A ring about centre c: its curve p(θ), and the mouths on it, in the order θ increases: [{ axis, sign, theta }]. */
export function ringShape(kind, c, R, axes) {
  const dim = c.length;
  if (kind === 'crown') {
    const w = unitv([1, 1, 1]), u = unitv(sub([1, 0, 0], mul(w, 1 / Math.sqrt(3)))), v = cross(w, u), rho = R * Math.sqrt(2 / 3), h = R / Math.sqrt(3);
    const p = (t) => add(c, add(mul(add(mul(u, Math.cos(t)), mul(v, Math.sin(t))), rho), mul(w, h * Math.cos(3 * t))));
    const mouths = [];
    for (let a = 0; a < 3; a++) for (const s of [1, -1]) { const d = unit(3, a, s); let t = Math.atan2(dot(d, v), dot(d, u)); if (t < -1e-9) t += 2 * Math.PI; mouths.push({ axis: a, sign: s, theta: t }); }
    mouths.sort((x, y) => x.theta - y.theta);
    return { p, mouths };
  }
  // flat: a circle in the plane of axes[0], axes[1]
  const [a, b] = axes, ea = unit(dim, a), eb = unit(dim, b);
  const p = (t) => add(c, mul(add(mul(ea, Math.cos(t)), mul(eb, Math.sin(t))), R));
  return { p, mouths: [{ axis: a, sign: 1, theta: 0 }, { axis: b, sign: 1, theta: Math.PI / 2 }, { axis: a, sign: -1, theta: Math.PI }, { axis: b, sign: -1, theta: 1.5 * Math.PI }] };
}

/** A curved street along p(θ) for θ from t0 to t1, trimmed by `trim` m at each end: arc length tables, and frameAt
 *  (corner of the cross-section, tangent, and the axes across: outward from `c`, and in 3D the third). */
export function curvedLink(p, t0, t1, trim, c, W, dim, N = 600) {
  const th = [], arc = [0];
  for (let i = 0; i <= N; i++) { th.push(t0 + ((t1 - t0) * i) / N); if (i) arc.push(arc[i - 1] + norm(sub(p(th[i]), p(th[i - 1])))); }
  const total = arc[N], len = total - 2 * trim;
  const thetaAt = (s) => { let lo = 0, hi = N; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (arc[m] <= s) lo = m; else hi = m; } const f = (s - arc[lo]) / (arc[hi] - arc[lo] || 1); return th[lo] + f * (th[hi] - th[lo]); };
  const frameAt = (along) => {
    const t = thetaAt(Math.min(total, Math.max(0, trim + along))), q = p(t), eps = 1e-4;
    const u = unitv(sub(p(t + eps), p(t - eps))), r = sub(q, c), out = unitv(sub(r, mul(u, dot(r, u))));
    const e = dim === 3 ? [out, cross(u, out)] : [out];
    return { o: sub(q, mul(e.reduce((s, x) => add(s, x), Array(dim).fill(0)), W / 2)), u, e };
  };
  return { len, total, frameAt };
}

/** The roundabout city. kind (3D): 'crown' everywhere, or 'gap' (flat rings with the third axis through the hole). */
export function ringNetwork({ dim = 3, K = 2, B = 60, n = 4, R = 22, kind = 'crown', trim = 4, v0 = 9 } = {}) {
  const W = n * PITCH, P = B + W, cs = crossSection(n, dim), m = n - 2;
  if (P / 2 - R - trim < 8) throw new Error('ring too big for the block');
  const net = { kind: 'rings', accelerate: true, ring: kind, dim, n, cs, K, B, W, P, R, plan: false, unit: P, nodes: [], links: [], junctions: [] };
  const ringRoles = cs.cells.map((c) => (c.park ? null : 1));
  if (ringRoles.every((r) => r === null)) throw new Error('a ring needs a lane');
  const idxs = cart(Array(dim).fill(K + 1)), key = (idx) => idx.join(',');
  const newNode = (pos, extra = {}) => { const nd = { id: net.nodes.length, pos, zo: pos.map((v) => Math.floor(v) - 64), line: new Map(), free: -1, phases: [], ...extra }; net.nodes.push(nd); return nd; };
  // each junction: its ring (or a through node) and the node each road ends at
  const J = new Map();
  for (const idx of idxs) {
    const c = idx.map((i) => i * P + W / 2), j = { idx, c, end: new Map() };
    let through = -1, axes = [0, 1];
    if (dim === 3) {
      if (kind === 'gap') {
        // only inside the city: on its surface a through street would run along an edge from corner to corner, and the
        // corners would have roads only to each other
        if (idx.every((v) => v > 0 && v < K)) through = idx.reduce((s, v) => s + v, 0) % 3;
      }
      j.shape = through >= 0 ? 'flat' : 'crown';
      axes = [0, 1, 2].filter((a) => a !== through);
    } else j.shape = 'flat';
    j.through = through;
    const S = ringShape(j.shape, c, R, axes);
    j.mouths = S.mouths.map((mo) => ({ ...mo, node: newNode(S.p(mo.theta), { junction: key(idx), mouth: true }) }));
    for (const mo of j.mouths) j.end.set(`${mo.axis}${mo.sign}`, mo.node);
    // the ring: one curved street from each mouth to the next
    j.ring = [];
    for (let i = 0; i < j.mouths.length; i++) {
      const a = j.mouths[i], b = j.mouths[(i + 1) % j.mouths.length], t1 = b.theta + (i + 1 === j.mouths.length ? 2 * Math.PI : 0);
      const cl = curvedLink(S.p, a.theta, t1, trim, c, W, dim);
      const L = { id: net.links.length, ring: true, junction: key(idx), from: a.node.id, to: b.node.id, len: cl.len, span: cl.total, frameAt: cl.frameAt, u: cl.frameAt(0).u, roles: ringRoles, plan: new Set(), v0 };
      net.links.push(L); j.ring.push(L);
      a.node.line.set(L.id, 'ring'); b.node.line.set(L.id, 'ring');
    }
    if (through >= 0) { const tn = newNode(c, { junction: key(idx), through: true }); j.end.set(`${through}1`, tn); j.end.set(`${through}-1`, tn); j.throughNode = tn; }
    net.junctions.push(j); J.set(key(idx), j);
  }
  // the roads between junctions: straight, from the mouth (or through node) of one to that of the next
  const roles = []; for (let ax = 0; ax < dim; ax++) roles.push(cellRoles(dim, n, m, ax, false));
  for (let ax = 0; ax < dim; ax++) for (const idx of idxs) {
    if (idx[ax] === K) continue;
    const to = idx.slice(); to[ax]++;
    const A = J.get(key(idx)), Bj = J.get(key(to)), na = A.end.get(`${ax}1`), nb = Bj.end.get(`${ax}-1`);
    const sa = A.through === ax ? trim : R + trim, sb = Bj.through === ax ? trim : R + trim;
    const o = A.c.slice(); o[ax] += sa; for (let a = 0; a < dim; a++) if (a !== ax) o[a] -= W / 2;
    const oneWay = oneWayDir(dim, K, ax, idx);
    const L = { id: net.links.length, axis: ax, idx, from: na.id, to: nb.id, len: P - sa - sb, span: P - (sa - trim) - (sb - trim), o, u: unit(dim, ax),
      e: [...Array(dim).keys()].filter((a) => a !== ax).map((a) => unit(dim, a)), roles: roles[ax].map((r) => (r === 2 ? oneWay : r)), plan: new Set() };
    net.links.push(L);
    na.line.set(L.id, `road${ax}`); nb.line.set(L.id, `road${ax}`);
  }
  // giving way: at a mouth, the road's arriving code yields to the ring's
  for (const nd of net.nodes) if (nd.mouth) {
    const ringIn = net.links.find((L) => L.ring && L.to === nd.id), road = net.links.find((L) => !L.ring && (L.from === nd.id || L.to === nd.id));
    if (!road) continue;
    nd.yields = new Map([[2 * road.id + (road.to === nd.id ? 1 : 0), [2 * ringIn.id + 1]]]);
  }
  net.movement = (C, nd, ic, ci, oc, ce) => curveMovement(C, nd, ic, ci, oc, ce);
  net.preview = (C, nd, ic, ci, oc, ce) => curveMovement(C, nd, ic, ci, oc, ce, { r: 0, h: 1.5, step: 0.5 });
  return net;
}

/** One roundabout and its roads, `arm` m long, ending in dead ends: a bench for measuring a roundabout on its own
 *  (the selftest's gap-acceptance check). `ringLanes` limits the ring to that many lanes (1: a single-lane ring). */
export function singleRoundabout({ dim = 2, n = 4, R = 22, arm = 200, trim = 4, v0 = 9, ringLanes = 0 } = {}) {
  const W = n * PITCH, cs = crossSection(n, dim), c = Array(dim).fill(0);
  const net = { kind: 'single', accelerate: true, dim, n, cs, W, R, plan: false, unit: 72, nodes: [], links: [] };
  let used = 0; const ringRoles = cs.cells.map((cl) => (cl.park || (ringLanes && used++ >= ringLanes) ? null : 1));
  const newNode = (pos, extra = {}) => { const nd = { id: net.nodes.length, pos, zo: pos.map((v) => Math.floor(v) - 64), line: new Map(), free: -1, phases: [], ...extra }; net.nodes.push(nd); return nd; };
  const S = ringShape(dim === 3 ? 'crown' : 'flat', c, R, [0, 1]);
  const mouths = S.mouths.map((mo) => ({ ...mo, node: newNode(S.p(mo.theta), { mouth: true }) }));
  for (let i = 0; i < mouths.length; i++) {
    const a = mouths[i], b = mouths[(i + 1) % mouths.length], t1 = b.theta + (i + 1 === mouths.length ? 2 * Math.PI : 0), cl = curvedLink(S.p, a.theta, t1, trim, c, W, dim);
    const L = { id: net.links.length, ring: true, from: a.node.id, to: b.node.id, len: cl.len, span: cl.total, frameAt: cl.frameAt, u: cl.frameAt(0).u, roles: ringRoles, plan: new Set(), v0 };
    net.links.push(L); a.node.line.set(L.id, 'ring'); b.node.line.set(L.id, 'ring');
  }
  net.arms = {};
  for (const mo of mouths) {
    const d = unit(dim, mo.axis, mo.sign), far = newNode(mul(d, R + trim + arm + trim), { end: true });
    // the road runs from the far end in to the mouth: + is inbound, − is outbound
    const o = mul(d, R + trim + arm), u = mul(d, -1), others = [...Array(dim).keys()].filter((a) => a !== mo.axis);
    const e = others.map((a) => unit(dim, a)); for (const ex of e) for (let k = 0; k < dim; k++) o[k] -= ex[k] * W / 2;
    const roles = cs.cells.map((cl, i) => (cl.park ? 0 : cl.c[0] < (n - 1) / 2 ? 1 : -1));
    const L = { id: net.links.length, axis: mo.axis, from: far.id, to: mo.node.id, len: arm, span: arm + 2 * trim, o, u, e, roles, plan: new Set() };
    net.links.push(L); far.line.set(L.id, 'road'); mo.node.line.set(L.id, 'road');
    mo.node.yields = new Map([[2 * L.id + 1, [2 * net.links.find((x) => x.ring && x.to === mo.node.id).id + 1]]]);
    net.arms[`${mo.axis}${mo.sign > 0 ? '+' : '-'}`] = L;
  }
  net.movement = (C, nd, ic, ci, oc, ce) => curveMovement(C, nd, ic, ci, oc, ce);
  net.preview = (C, nd, ic, ci, oc, ce) => curveMovement(C, nd, ic, ci, oc, ce, { r: 0, h: 1.5, step: 0.5 });
  return net;
}
