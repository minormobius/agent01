// RING: a closed street for the macroscopic fundamental diagram (mfd.js). No DOM. One street of the cube city's
// (a 12 m tube, two lanes each way), bent into a regular polygon of N blocks so that it closes on itself; every corner a
// junction with the city's two-phase lights (the street's own phase, then an empty one: the red a cross street would
// have), or none. The bend at each corner is 360°/N, under net.js's 10° for a turn, so no car slows to turn.
// Cars all run one way and never park: each is always bound for a space just behind where it is (the C.trips hook),
// so it laps for ever. Nothing enters or leaves: the density is fixed, as on the paper's ring.
import { patternNetwork } from './patterns.js';
import { makeSim, addCar, signalAt, step } from './net.js';

/** The ring as a network: N blocks, `span` m centre to centre (the grid's 72 m), lights at every junction (`signals`
 *  true), at none (false), or at those listed (an array of node ids). */
export function ringNetwork({ N = 48, span = 72, n = 4, signals = true, oneLane = false } = {}) {
  const R = span / (2 * Math.sin(Math.PI / N));
  const verts = Array.from({ length: N }, (_, i) => [R * Math.cos((2 * Math.PI * i) / N), R * Math.sin((2 * Math.PI * i) / N), 0]);
  const edges = Array.from({ length: N }, (_, i) => [i, (i + 1) % N]);
  const net = patternNetwork({ kind: 'ring', verts, edges }, { n });
  if (net.nodes.length !== N || net.links.length !== N) throw new Error(`ring: ${net.nodes.length} nodes, ${net.links.length} links`);
  // oneLane: one lane each way (the paper's single-lane street): the other lane of each way is left unused
  if (oneLane) for (const L of net.links) { const seen = new Set(); L.roles = L.roles.map((r) => (r === 1 || r === -1 ? (seen.has(r) ? null : (seen.add(r), r)) : r)); }
  const lit = signals === true ? net.nodes.map((nd) => nd.id) : signals === false ? [] : signals;
  for (const nd of net.nodes) {
    // patternNetwork gives each street its own line; the street's phase holds both, then the empty phase
    const lines = [...new Set(nd.line.values())];
    if (lines.length !== 2) throw new Error(`ring: node ${nd.id} has ${lines.length} lines`);
    nd.free = -1; nd.phases = lit.includes(nd.id) ? [lines, []] : [];
  }
  // the order of links round the ring, each with the way along it that goes round (+1: from → to)
  const order = []; let at = 0, prev = -1;
  for (let i = 0; i < N; i++) { const L = net.links.find((x) => x.id !== prev && (x.from === at || x.to === at)); order.push({ link: L.id, dir: L.from === at ? 1 : -1 }); prev = L.id; at = L.from === at ? L.to : L.from; }
  net.ring = { N, span, order, lit };
  return net;
}

/** Traffic on the ring: `cars` cars spread evenly over the lanes that go round, none parked, none to come. */
export function ringSim(net, cars, { seed = 1, green = 18, lost = 4 } = {}) {
  const C = makeSim(net, { demand: 0, fill: 0, seed, green, lost }), { order, N } = net.ring;
  const pos = new Map(order.map((o, i) => [o.link, i]));
  const lanesOf = (o) => Object.values(C.links[o.link].lanes).filter((ln) => ln.dir === o.dir);
  // a space on the street behind `link`, on its side of the road, for a car that must never arrive
  const behind = (link) => {
    const o = order[(pos.get(link) - 1 + N) % N], L = C.links[o.link], lane = lanesOf(o)[0];
    for (let si = 0; si < L.slots.length; si++) for (let j = 0; j < L.slots[si].spots.length; j++) if (L.slots[si].spots[j] === null) return { link: L.id, slot: [si, j], lane: lane.id };
    throw new Error('ring: no space');
  };
  C.trips = { start: () => null, slotFor: (C2, car, onLink) => behind(onLink >= 0 ? onLink : C.lanes[car.lane].link) };
  // before a car reaches the street its space is on, move the space back behind it: it never arrives
  const release = (d) => { const sl = C.links[d.link].slots[d.slot[0]]; if (sl.spots[d.slot[1]] === 'held') sl.spots[d.slot[1]] = null; };
  C.ringStep = (dt) => {
    for (const car of C.active) {
      if (!car.dest || car.state !== 'drive') continue;
      const at = C.lanes[car.lane].link, ahead = (pos.get(car.dest.link) - pos.get(at) + N) % N;   // (car.link is where it was made)
      if (ahead <= 2) { const d = behind(at); release(car.dest); car.dest = d; }
    }
    step(C, dt);
  };
  const lanes = order.flatMap((o) => lanesOf(o).map((ln) => ({ ln, i: pos.get(o.link) })));
  const per = lanes.length / N, len = C.links[order[0].link].len;
  for (let c = 0; c < cars; c++) {
    // car c at an even spacing along the whole ring, on the lanes in turn
    const x = (c / cars) * N * len, blk = Math.min(N - 1, Math.floor(x / len)), s = Math.min(len - 0.5, x - blk * len);
    const { ln } = lanes[blk * per + (c % per)];
    addCar(C, ln, s, behind(ln.link));
  }
  return C;
}

/** Run the ring: `warm` s, then measure over `run` s. Flow per lane at the junctions (each car crossing one, over
 *  junctions × lanes × time), density per lane (cars over the ring's length centre to centre, times its lanes). */
export function measureRing(C, { warm = 600, run = 1800, dt = 0.2 } = {}) {
  const step = (C2, d) => C2.ringStep(d);
  const { N, span } = C.net.ring, lanes = Object.values(C.links[0].lanes).filter((ln) => ln.dir === 1).length;
  if (!(Number.isFinite(warm) && Number.isFinite(run) && Number.isFinite(dt) && dt > 0)) throw new Error(`measureRing: warm ${warm}, run ${run}, dt ${dt} must be finite`);
  let warmTicks = 0, runTicks = 0;
  for (let t = 0; t < warm; t += dt) { step(C, dt); warmTicks++; }
  const p0 = C.stats.nodePass;
  for (let t = 0; t < run; t += dt) { step(C, dt); runTicks++; }
  const T = run, passes = C.stats.nodePass - p0;
  return { warmTicks, runTicks, k: C.cars.length / (N * span * lanes), q: passes / (N * lanes * T), lanes, cars: C.cars.length, cycle: signalAt(C, C.nodes[C.net.ring.lit[0] ?? 0]).cycle };
}
