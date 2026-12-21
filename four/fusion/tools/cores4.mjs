/* Which four-dimensional stars' cores could reach the cold limit (paper 4 section 5, figure 4b): from the aged mass
   ladders, each star's processed core at the end of its run, by yields4.mjs's rule (everything burning has touched: out to
   where the hydrogen is still within 0.05 of its start and elements past helium are under 1%, or the stirred core's edge
   if that lies further), its mass in the Chandrasekhar estimate's units (burning.js chandraMass, the programme's unit), and
   whether the run reached central hydrogen 10⁻³ or stopped short (then the core is a lower bound). No choices, no returns:
   yields4.mjs's explosion chain is frozen (supplement S6); this is the census only. The comparison with the cold limit
   (hottest4.json) and the declared growth g after the hydrogen (1–1.5, carried from yields4) are made where it is read.
   Resolution (Astra's stars audit, 2026-12-21): the kept profiles hold 41 of the run's 401 composition shells, and the
   processed edge can fall anywhere in one of their intervals; three stars' classifications at g 1.25 turned on that. So
   the edge is taken from the run's last accepted state (its checkpoint, all 401 shells on q = (j/400)^1.5, species in
   shell4's order, X = A·Y) with the last profile's stirred edge kept; `mcore41` and `mnext41` keep the profile's edge and
   the next profile node beyond it, `qlast`/`qnext` the full grid's. Masses are at Y_e = 1/2's cold limit (read elsewhere).
     node four/fusion/tools/cores4.mjs <dir of evolve-four-*.json> [G=1e-17] [criterion=ledoux] [stuck=G/s/m,…]
       → papers/p2/data/cores4.json */
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { runSet } from "./runset.mjs";
import { shell4 } from "../js/shell4.js";

const args = process.argv.slice(2), dir = args.find((a) => !a.includes("=")), kv = Object.fromEntries(args.filter((a) => a.includes("=")).map((a) => a.split("=")));
if (!dir) throw new Error("usage: cores4.mjs <dir> [G=1e-17] [criterion=] [stuck=]");
const GSEL = +(kv.G ?? 1e-17), RUNS = runSet(dir, { criterion: kv.criterion ?? null, stuck: kv.stuck ? kv.stuck.split(",") : [] });
const byZ = (row) => { const o = {}; for (const [k, v] of Object.entries(row)) { const m = k.match(/^(\d+)-\d+$/); if (m) o[m[1]] = (o[m[1]] ?? 0) + v; } return o; };
const heavyOf = (o) => Object.entries(o).filter(([z]) => +z >= 3).reduce((t, [, v]) => t + v, 0);
const stars = [];
for (const { f, j, G, s, m, cut } of RUNS) {
  if (G !== GSEL) continue;
  const T = j.track, P = j.profiles?.at(-1); if (!T?.length || !P) continue;
  const rows = P.rows, X0 = T[0].Xc;
  const touched = rows.filter((r) => X0 - (r["1-1"] ?? r.H ?? X0) > 0.05 || heavyOf(byZ(r)) > 0.01), stirred = rows.filter((r) => r.stir === 1 && r.q < 0.6);
  const qstir = stirred.length ? stirred.at(-1).q : 0, ip = rows.indexOf(touched.at(-1));
  const q41 = Math.max(touched.length ? touched.at(-1).q : 0, qstir), qn41 = Math.max(touched.length ? rows[Math.min(ip + 1, rows.length - 1)].q : 0, qstir);
  // the last accepted state at full resolution
  const ckf = `${dir}/${f.split("/").at(-1)}`.replace(/(\.ckpt)?\.json$/, ".ckpt.json"); if (!existsSync(ckf)) throw new Error(`cores4: no checkpoint beside ${f}`);
  const ck = JSON.parse(readFileSync(ckf, "utf8")), SP = shell4(s, "ladder", { screen: true }).SPEC, ZA = SP.map((k) => k.split("-").map(Number));
  if (ck.S.length !== 401 || ck.S[0].length !== SP.length || ZA[0][0] !== 1 || ZA[0][1] !== 1) throw new Error(`cores4: ${ckf} is not 401 shells of shell4's species`);
  const qg = ck.S.map((_, j) => (j / 400) ** 1.5), Xa = ck.S.map((Y) => Y.map((y, i) => y * ZA[i][1]));
  for (const X of Xa) { const tot = X.reduce((a, b) => a + b, 0); if (Math.abs(tot - 1) > 1e-4) throw new Error(`cores4: ${ckf} a shell sums to ${tot}`); }
  const hit = Xa.map((X) => X0 - X[0] > 0.05 || X.reduce((t, x, i) => t + (ZA[i][0] >= 3 ? x : 0), 0) > 0.01), jl = hit.lastIndexOf(true);
  const qcore = Math.max(jl >= 0 ? qg[jl] : 0, qstir), qnext = Math.max(jl >= 0 ? qg[Math.min(jl + 1, 400)] : 0, qstir);
  const XcEnd = T.at(-1).Xc, reached = XcEnd <= 1e-3, tmax = !reached && T.at(-1).tGyr >= 199.9;
  stars.push({ s, m: +m, qcore: +qcore.toFixed(5), mcore: +(qcore * m).toFixed(4), mnext: +(qnext * m).toFixed(4), mcore41: +(q41 * m).toFixed(4), mnext41: +(qn41 * m).toFixed(4), mstir: +(qstir * m).toFixed(4),
    XcEnd: +XcEnd.toPrecision(3), tGyr: +T.at(-1).tGyr.toPrecision(5), stateGyr: +(ck.t / 3.15576e16).toPrecision(6), stateXc: +Xa[0][0].toPrecision(3), profileGyr: +P.tGyr.toPrecision(5),
    reached, tmax, stopped: !reached && !tmax && !cut, cut: !!cut, file: f.split("/").at(-1) });
}
stars.sort((a, b) => a.s - b.s || a.m - b.m);
if (!stars.length) throw new Error(`no G ${GSEL} star in ${dir}`);
writeFileSync(new URL("../../papers/p2/data/cores4.json", import.meta.url), JSON.stringify({ about: "fusion/tools/cores4.mjs: at G " + GSEL + ", each aged 4D ladder star's processed core at its run's end (yields4.mjs's rule) on the last accepted state's 401 shells (mnext: the next shell out; mcore41/mnext41: the same on the last kept 41-node profile; mstir: the profile's stirred edge, kept), masses in burning.js chandraMass units (the estimate); reached: central hydrogen 10⁻³; tmax: still burning at the 200 Gyr limit; stopped: ended short of it (the core a lower bound).", G: GSEL, stars }, null, 1));
console.log(`cores4.json: ${stars.length} stars at G ${GSEL}`);
for (const x of stars) console.log(x.s, x.m, x.mcore41, "→", x.mcore, x.reached ? "" : x.tmax ? "tmax" : x.stopped ? "stopped" : "cut");
