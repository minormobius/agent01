// The structure of Physarum-grown street plans (js/physarum.js) against the cube grid on the same road, in the cube a
// grid of K blocks a side fills, on each seed's land: junctions (three or more streets), bends, streets a junction,
// the median street, and on the routes cars take (tools/capacity.mjs `routes`) metres per conflict, conflicts a trip
// and the detour over the straight line.
// node ana/dice/tools/physarum.mjs [K=4] [seeds=2]   DESIGNS='cube|physarum@0.8|physarum@1|physarum@1.5' (as capacity.mjs)
import * as N from '../js/net.js';
import * as A from '../js/assign.js';
import * as T from '../js/patterns.js';
import { rng } from '../js/dice.js';
import { routes, physarum } from './capacity.mjs';

const [K = 4, SEEDS = 2] = process.argv.slice(2, 4).map(Number), B = 60, n = 4, P = B + 3 * n, S = K * P + 3 * n;
const DESIGNS = (process.env.DESIGNS || 'cube|physarum@0.8|physarum@1|physarum@1.5').split('|');
const rows = [];
for (const d of DESIGNS) for (let seed = 1; seed <= SEEDS; seed++) {
  const land = A.sampleLand(rng(seed), [[0, 0, 0], [S, S, S]], 1.5 * P), t0 = Date.now();
  const net = d.startsWith('physarum') ? physarum(d, land, seed) : T.patternCity({ kind: d, K, B, n });
  const grown = (Date.now() - t0) / 1000, C = N.makeSim(net, { mode: 'signals', seed: 5 + seed, fill: 0.5 });
  const deg = {}; let junctions = 0, bends = 0, lines = 0;
  for (const nd of net.nodes) { const k = nd.line.size; deg[k] = (deg[k] || 0) + 1; if (k >= 3) { junctions++; lines += k; } else if (k === 2) bends++; }
  const streets = net.links.map((L) => L.span).sort((x, y) => x - y);
  rows.push({ d, seed, road: net.skRoad, junctions, bends, perJunction: lines / junctions, deg, median: streets[streets.length >> 1], connected: N.stronglyConnected(C), clamped: net.clamped, grown, iters: net.phys?.iters, ...routes(net, land, seed) });
  console.error(`${d} seed ${seed}: ${grown.toFixed(1)} s`);
}
console.log(`A cube ${S} m a side, the cube grid's road (${(3 * K * (K + 1) ** 2 * P / 1000).toFixed(1)} km); land by seed; ${process.env.PHYS_DEMAND === 'uniform' ? 'uniform demand' : 'grown from each seed\'s land'}.\n`);
console.log('| design | seed | road | junctions (≥3) | bends | streets a junction | degrees | median street | m per conflict | conflicts a trip | route | detour | connected |\n|---|---|---|---|---|---|---|---|---|---|---|---|---|');
for (const r of rows) console.log(`| ${r.d} | ${r.seed} | ${(r.road / 1000).toFixed(2)} km | ${r.junctions} | ${r.bends} | ${r.perJunction.toFixed(2)} | ${Object.entries(r.deg).map(([k, v]) => `${k}:${v}`).join(' ')} | ${r.median.toFixed(0)} m | ${r.perConflict.toFixed(0)} m | ${r.conflicts.toFixed(1)} | ${r.route.toFixed(0)} m | ${r.detour.toFixed(2)} | ${r.connected ? 'yes' : 'NO'} |`);
