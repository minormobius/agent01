/* The 4D CNO loop and the deuteron's window (2026-12-11; PI: "If we have two windows that nearly overlap, my bet is
   there's a small choice we could make to crack it together"). The network (data4.js) has every step of a CNO-shaped
   loop: 6-12 (p,γ) 7-13 (β⁺) 6-13 (p,γ) 7-14 (p,γ) 8-15 (β⁺) 7-15, ours' ¹²C → ¹³N → ¹³C → ¹⁴N → ¹⁵O → ¹⁵N. It closes
   only if 7-15 + p → 6-12 + ⁴He releases energy: Q = B(6-12) + B_α − B(7-15), which is negative at every network strength
   (s ≥ 1.5152). Q rises as s falls, so the loop opens below the network; hydrogen burning, in turn, needs a deuteron:
   p + p → d e⁺ν needs B_d > m_n − m_p + m_e, but the deuteron is stable, and p + e⁻ + p → d ν (pep) makes it, from
   B_d > m_n − m_p − m_e. This tool sets the two edges side by side, over s and the neutron–proton mass difference Δm.
   Q below the network: the ladder mass model extrapolated from the lowest three strengths (linear from the lowest two, and a
   quadratic through three; they agree to ~1.5 MeV at s 1.44), and less ours' measured offset: the same model puts ours'
   ¹⁵N(p,α)¹²C at B_α − S_t(¹²C core) = 28.54 − 18.47 = 10.07 MeV against 4.97 measured (masscheck.json), 5.1 too open
   (at the ceryllium step one helium-4 lower it was 6.9). The free-cluster bound that closed the ceryllium cycle (nuclei.mjs
   qbound, now `k=3` for this step) fails ours' check one helium-4 up: Q ≤ −19.4 MeV against +4.97, since the central-force
   model with no spin–orbit underbinds ¹²C by 9–14 MeV and binds compact four-cluster shapes (¹⁵N, ¹⁶O) too well. So it
   decides nothing here; 4D's −102 is the same failure.
     node four/fusion/tools/cno4.mjs [dm=1.29333] [out=four/papers/p3/data/cno4.json] */
import { NET4 } from "../data4.js";
import * as NU from "../../atom/js/nuclear.js";
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
import * as W from "../../atom/js/weak.js";
const kv = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes("=")).map((a) => a.split("=")));
const MC = JSON.parse(readFileSync(new URL("../../papers/p2/data/masscheck.json", import.meta.url), "utf8"));
const St3 = MC.separations.find((r) => r.k === 3 && r.c === "t");
// ours' check, written plainly: Q_ladder = B_α(model) − S_t(ladder); measured Q = B_α − S_t(real) = 28.296 − 23.33 = 4.966
const Qours = { ladder: MC.BaMC - St3.ladder, real: 28.296 - St3.real }, offset = Qours.ladder - Qours.real;
const pts = Object.values(NET4).map((N) => { const B = Object.fromEntries(N.species.map((x) => [x.key, x.B])); return B["7-15"] == null ? null : { s: N.s, Q: B["6-12"] + B["2-4"] - B["7-15"] }; }).filter(Boolean).sort((a, b) => a.s - b.s);
const [p0, p1, p2] = pts, lin = (x) => p0.Q + ((p1.Q - p0.Q) * (x - p0.s)) / (p1.s - p0.s);
const quad = (x) => p0.Q * ((x - p1.s) * (x - p2.s)) / ((p0.s - p1.s) * (p0.s - p2.s)) + p1.Q * ((x - p0.s) * (x - p2.s)) / ((p1.s - p0.s) * (p1.s - p2.s)) + p2.Q * ((x - p0.s) * (x - p1.s)) / ((p2.s - p0.s) * (p2.s - p1.s));
const root = (f, a, b) => { for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return +((a + b) / 2).toFixed(4); };
const Bd = (s) => NU.deuteron(4, NU.MN, s).B, ME = W.ME;
const dmOurs = W.Q_NP, dms = (kv.dm ? kv.dm.split(",").map(Number) : [dmOurs, 1.2, 1.1, 1.0, 0.9, 0.8]);
const loop = { lin: root(lin, 1.38, 1.52), quad: root(quad, 1.38, 1.52), linLessOffset: root((x) => lin(x) - offset, 1.38, 1.52), quadLessOffset: root((x) => quad(x) - offset, 1.38, 1.52) };
const edges = dms.map((dm) => ({ dm: +dm.toFixed(5), pep: root((s) => Bd(s) - (dm - ME), 1.401, 1.6), pp: root((s) => Bd(s) - (dm + ME), 1.401, 1.6) }));
console.log(`ours' ¹⁵N(p,α)¹²C: ladder ${Qours.ladder.toFixed(2)}, measured ${Qours.real.toFixed(2)} → offset ${offset.toFixed(2)} MeV`);
for (const p of pts.slice(0, 3)) console.log(`  network s ${p.s}: Q(7-15 + p → 6-12 + ⁴He) ${p.Q.toFixed(2)} (less offset ${(p.Q - offset).toFixed(2)})`);
console.log(`the loop opens (Q = 0) below s ${loop.lin} (linear) / ${loop.quad} (quadratic); less ours' offset ${loop.linLessOffset} / ${loop.quadLessOffset}`);
for (const e of edges) console.log(`  Δm ${e.dm}: the deuteron stable and made by pep from s ${e.pep}; by p + p from s ${e.pp}`);
const out = kv.out ?? new URL("../../papers/p3/data/cno4.json", import.meta.url).pathname; mkdirSync(out.replace(/\/[^/]*$/, ""), { recursive: true });
writeFileSync(out, JSON.stringify({ generated: "fusion/tools/cno4.mjs", oursQ: { ladder: +Qours.ladder.toFixed(3), measured: +Qours.real.toFixed(3), offset: +offset.toFixed(3) }, network: pts.map((p) => ({ s: p.s, Q: +p.Q.toFixed(3) })), loop, edges, qboundCheck: { d3: { K: 240, Qupper: -19.42, measured: 4.966 }, d4: { s: 1.5152, K: 240, Qupper: -102.42 }, verdict: "fails ours' check: decides nothing" } }) + "\n");
console.log(`→ ${out}`);
