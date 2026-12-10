// GRID: the square (2D) and cubic (3D) cities of dice.js laid out as a general network for net.js. No DOM. With
// `zones: 'voxels'` a junction's zones are dice.js's lane voxels, so the same seed gives the same city in both engines,
// to the last digit (the selftest's check that the generalisation is right). With `zones: 'curves'` the junctions are
// built the way any other network's are (net.js `curveMovement`), which tests that machinery on a known city.
import { crossSection, PITCH } from './lanes.js';
import { cellRoles, oneWayDir, movementPath, throughAxis, keepsLink, phaseAxes } from './dice.js';
import { curveMovement, packZones } from './net.js';

function cart(dims) { let out = [[]]; for (const d of dims) out = out.flatMap((p) => Array.from({ length: d }, (_, i) => [...p, i])); return out; }
const unit = (dim, a) => Array.from({ length: dim }, (_, k) => (k === a ? 1 : 0));

/** The grid as a network. Options as dice.js's makeCity's geometry: dim, K, B, n, plan, junction. */
export function gridNetwork({ dim = 3, K = 2, B = 60, n = 4, plan = true, junction = 'six', zones = 'voxels' } = {}) {
  const W = n * PITCH, P = B + W, cs = crossSection(n, dim), m = n - 2;
  const axed = junction === 'four' && dim === 3 && n >= 4, through = junction === 'through' && dim === 3 && n >= 4, geo = { dim, n, cs, K, axed, through };
  const net = { kind: 'grid', dim, n, cs, K, B, W, P, plan: plan && dim === 3, axed, through, unit: P, nodes: [], links: [] };
  const idxs = cart(Array(dim).fill(K + 1));
  for (const idx of idxs) {
    const lo = idx.map((i) => i * P);
    net.nodes.push({ id: net.nodes.length, idx, lo, pos: lo.map((v) => v + W / 2), zo: lo, line: new Map() });
  }
  const nodeAt = (idx) => net.nodes[idx.reduce((s, v) => s * (K + 1) + v, 0)];
  const roles = []; for (let ax = 0; ax < dim; ax++) roles.push(cellRoles(dim, n, m, ax, plan));
  for (let ax = 0; ax < dim; ax++) for (const idx of idxs) {
    if (idx[ax] === K || !keepsLink(geo, ax, idx)) continue;
    const to = idx.slice(); to[ax]++;
    const A = nodeAt(idx), Bn = nodeAt(to), oneWay = oneWayDir(dim, K, ax, idx), o = A.lo.slice(); o[ax] += W;
    const L = { id: net.links.length, axis: ax, idx, from: A.id, to: Bn.id, len: B, span: P, o, u: unit(dim, ax),
      e: [...Array(dim).keys()].filter((a) => a !== ax).map((a) => unit(dim, a)),
      roles: roles[ax].map((r) => (r === 2 ? oneWay : r)), plan: roles[ax].plan };
    net.links.push(L); A.line.set(L.id, ax); Bn.line.set(L.id, ax);
  }
  // lines are the axes; a through junction's through axis runs free, the others take turns
  for (const nd of net.nodes) { nd.free = throughAxis(geo, nd); nd.phases = phaseAxes(geo, nd).map((a) => [a]); }
  const axisOf = (code) => net.links[code >> 1].axis, sgn = (code) => (code & 1 ? 1 : -1);
  if (zones === 'voxels') {
    // dice.js's chain of lane voxels: along the arriving axis, across, then out along the leaving one
    net.movement = (C, nd, ic, ci, oc, ce) => {
      const path = movementPath(geo, axisOf(ic), sgn(ic), ci, axisOf(oc), sgn(oc), ce);
      const vox = (v) => { const c = []; for (let a = dim - 1; a >= 0; a--) { c[a] = v % n; v = Math.floor(v / n); } return c; };
      const centres = path.map((v) => vox(v).map((x, k) => nd.lo[k] + (x + 0.5) * PITCH));
      const d0 = unit(dim, axisOf(ic)).map((x) => x * sgn(ic) * PITCH / 2), d1 = unit(dim, axisOf(oc)).map((x) => x * sgn(oc) * PITCH / 2);
      const pts = [centres[0].map((v, k) => v - d0[k]), ...centres, centres[centres.length - 1].map((v, k) => v + d1[k])];
      return { zones: packZones(path.map((z, k) => ({ z, a: k * PITCH, b: (k + 1) * PITCH }))), len: path.length * PITCH, pts };
    };
    // the free plan's through voxels, per axis (the same in every junction)
    const planZones = new Map();
    if (net.plan) for (let ax = 0; ax < 3; ax++) { const s = new Set(); for (const ci of roles[ax].plan) for (const sg of [1, -1]) for (const v of movementPath(geo, ax, sg, ci, ax, sg, ci)) s.add(v); planZones.set(ax, s); }
    for (const nd of net.nodes) nd.planZones = planZones;
  } else {
    net.movement = (C, nd, ic, ci, oc, ce) => curveMovement(C, nd, ic, ci, oc, ce);
    net.preview = (C, nd, ic, ci, oc, ce) => curveMovement(C, nd, ic, ci, oc, ce, { r: 0, h: 1.5, step: 0.5 });
    net.planZonesFor = true;     // filled by planCurves once the simulation exists (it needs the lanes)
  }
  return net;
}
/** For curve junctions: each node's free-plan zones, from the straight movements of plan lanes through it. */
export function planCurves(C) {
  if (!C.net.plan) return;
  for (const nd of C.nodes) {
    nd.planZones = new Map();
    for (const [ic] of nd.st) {
      const L = C.links[ic >> 1], d = ic & 1 ? 1 : -1, ax = L.axis;
      const on = C.links.find((M) => M.axis === ax && M !== L && (M.from === nd.id || M.to === nd.id)); if (!on) continue;
      const oc = 2 * on.id + (on.from === nd.id ? 1 : 0);
      if (!nd.planZones.has(ax)) nd.planZones.set(ax, new Set());
      for (const ci in L.lanes) if (L.lanes[ci].dir === d && L.lanes[ci].plan) for (const z of C.net.movement(C, nd, ic, +ci, oc, +ci).zones.z) nd.planZones.get(ax).add(z);
    }
  }
}
