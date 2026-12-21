/* The abundance question's nuclear runs (js/nuclear.js), each cached as JSON in $TMPDIR/atom4-nuclei so the runner can
   carry the long ones and `bake` can gather them. Every command takes the force as a last word: MT (Malfliet–Tjon, the
   default) or MN (Minnesota, the second force that checks nothing hangs on the first's shape):
     node four/atom/tools/nuclei.mjs fit [MN]                    our nuclear matter (3D), and the three-nucleon strength
                                                                 that saturates it at −16 MeV
     node four/atom/tools/nuclei.mjs matter <d> <s> <kind> [MN]  nuclear matter over a range of densities (kind:
                                                                 symmetric | neutron), the force's attraction × s
     node four/atom/tools/nuclei.mjs he4 <d> <s> <b|none> [A] [MN]  helium-4 (or A = 2, 3) by diffusion Monte Carlo, with
                                                                 the three-nucleon force of range b fm, or without; and
                                                                 its mean-square radius (the mixed estimate)
     node four/atom/tools/nuclei.mjs cluster [MN]                light nuclei as helium-4 clusters: the folding factors
                                                                 calibrated on our ⁸Be and ⁵He, then 4D's across the
                                                                 window (needs he4's radii without the three-nucleon force)
     node four/atom/tools/nuclei.mjs ladder <d> <s> <N> [MN]     N helium-4s (the ladder: carbon is 3, pxygen 5) by Monte
                                                                 Carlo on the supersymmetric pair potential (needs he4's radii)
     node four/atom/tools/nuclei.mjs capture [MN]                the first capture, two helium-4s → beryllium-8 + light
                                                                 (E2), across 4D's window: its nuclear factor against our
                                                                 ¹²C(α,γ)¹⁶O's, and the temperature that matches its rate
     node four/atom/tools/nuclei.mjs brink <d> <s> <b> <N>        N helium-4s microscopically (js/brink.js: Brink's clusters,
                                                                 antisymmetrized, Minnesota plus the three-nucleon force of
                                                                 range b, its exchange mixture u set on our ⁸Be), bases of
                                                                 240 and 480 placements; N = 2 also gives the 2⁺
     node four/atom/tools/nuclei.mjs mass5 <d> <s> <b>            a nucleon on a helium-4 microscopically (Brink, antisymmetrized,
                                                                 Minnesota + the three-nucleon force of range b, u set on our
                                                                 ⁸Be): mass 5's lowest s-, p- and d-states, neutron and proton
     node four/atom/tools/nuclei.mjs burning                      how far stars build: the smallest core (× its Chandrasekhar
                                                                 mass) that lights each stage, ours as the check, then 4D's
                                                                 hydrogen, helium (the first capture) and each helium-4 rung
     node four/atom/tools/nuclei.mjs rungcap [MN]                 the ladder's rungs past the first: helium-4 onto 2–5 helium-4s
                                                                 by E2 (folded potential, one depth per rung set on its capture
                                                                 energy from the ladder and from Brink), ours' ¹²C(α,γ) the check
     node four/atom/tools/nuclei.mjs plusone <d> <s> <k> <Z> [dirs]  a nucleon on k helium-4s microscopically (Brink, two-body
                                                                 Minnesota, u set on our ⁸Be): its separation energy, so whether
                                                                 element 2k + 1 at mass 4k + 1 holds together (Z 1 proton, 0 neutron)
     node four/atom/tools/nuclei.mjs qbound <d> <s> [K]   the upper bound on Q(5-11 + p → ⁴He + 2-⁴He core), every cluster free
     node four/atom/tools/nuclei.mjs qbound <d> <s> [K] k=3 [k3=K]   one helium-4 up: Q(7-15 + p → ⁴He + 3-⁴He core), the 4D CNO loop's close
     node four/atom/tools/nuclei.mjs plusmore <d> <s> <k> <nn|np|pp|t|h> [dirs] [split] [compact]  two or three nucleons
                                                                 on k helium-4s on plusone's basis: neutron-rich nuclei and
                                                                 the deuteron, triton and helium-3 clusters, computed
     node four/atom/tools/nuclei.mjs protonflow [compact] MN      where hydrogen and helium burn together, does a ladder nucleus
                                                                 catch a proton (toward odd elements) or a helium-4 (on up the
                                                                 ladder)? E1 against E2, both computed, on 2–4 helium-4 cores
     node four/atom/tools/nuclei.mjs restore                      writes the cache back from js/nucleidata.js (what was computed
                                                                 here rather than on the runner lives only there and in the cache)
     node four/atom/tools/nuclei.mjs hburn                        hydrogen and helium burning together: a zone's network at each
                                                                 temperature, against its own proton–proton clock (sandbox, minutes)
     node four/atom/tools/nuclei.mjs giveback                     what stars give back: hburn's zones averaged over the lifetimes
                                                                 of stars that finish before a Sun-like one forms (seconds)
     node four/atom/tools/nuclei.mjs heavy                        after hydrogen and helium: the ash fusing pairwise, its temperature,
                                                                 core and products, and where equilibrium ends it (minutes)
     node four/atom/tools/nuclei.mjs runaway                      what lighting the ash does: degeneracy and binding at ignition,
                                                                 ours (carbon) the check; each stage's energy per nucleon (minute)
     node four/atom/tools/nuclei.mjs explode                      how far an exploding core burns: iron, rock row and unburnt shares,
                                                                 our white dwarfs the check and the expansion's calibration (minutes)
     node four/atom/tools/nuclei.mjs starmix                      steps 2–3 from the computed main sequence: what each G's stars
                                                                 give back, and a Sun-long star's core (seconds; reads mainseqdata.js)
     node four/atom/tools/nuclei.mjs cores                        the heavy cores from the main sequence: which stars explode, when,
                                                                 and the iron / rock row / ash shares of what comes back (seconds)
     node four/atom/tools/nuclei.mjs bake                        → js/nucleidata.js
   The three-nucleon force is W Σ_cyclic e^(−(r_ij² + r_ik²)/b²); fit gives c = W π³ b⁶/2 (its Hartree energy per nucleon
   in our matter is c ρ²), so W = 2c/(π³ b⁶) for each b, and in 4D the same W and b give c₄ = c π b². */
import { mkdirSync, readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";
import os from "node:os";
import { matter, fixedNode, window as nucWindow, MT, MN, mtPot, coulombFactor, THREE_C, THREE_C_MN, threeForce, alphaWidth, alphaPair, alphaNucleon, calibrate, alphaLocal, alphaDMC, calibrateLocal, alphaCapture, deepNuclear, nucleonCapture, nucleonPot, levels, HB2M, foldCore, rungFactor, rungCapture, coreNucleonFactor, coreNucleonCapture, coulombAvg, E2 } from "../js/nuclear.js";
import { criticalZ } from "../js/dirac.js";
import * as BR from "../js/brink.js";
import * as BB from "../js/bbn.js";
import { logRate, gamow, KB_MEV, matchingTemperature } from "../js/stars.js";
import * as BU from "../js/burning.js";

const DIR = path.join(process.env.TMPDIR || os.tmpdir(), "atom4-nuclei"); mkdirSync(DIR, { recursive: true });
const save = (name, obj) => { writeFileSync(path.join(DIR, name), JSON.stringify(obj)); console.log("wrote", name); };
const load = (name) => (existsSync(path.join(DIR, name)) ? JSON.parse(readFileSync(path.join(DIR, name), "utf8")) : null);
const KF = { 3: [0.6, 0.8, 0.9, 1.0, 1.1, 1.2, 1.3, 1.36, 1.45, 1.55, 1.7, 1.85, 2.0], 4: [0.6, 0.8, 1.0, 1.2, 1.4, 1.6, 1.7, 1.8, 1.9, 2.0, 2.1, 2.2, 2.35, 2.5, 2.7] };
export const B_RANGE = [0.7, 1.0, 1.4];
/* each force: its terms, its fitted three-nucleon strength, and 4D's window (the deuteron binds; binds as ours; the
   diproton binds), from nuclear.js's window(4, force) */
export const FORCES = { MT: { F: MT, c: THREE_C, s4: [1.2292, 1.2986, 1.4993], pre: "" }, MN: { F: MN, c: THREE_C_MN, s4: [1.4002, 1.5152, 1.8909], pre: "MN-" } };
export const LAMBDA_FACTORS = [0.8, 1, 1.25];
const tag = (x) => String(x).replace(".", "p");
const R2_OURS = 2.13; // our helium-4's mean-square point-nucleon radius, fm² (1.46 fm)

function scan(d, s, kind, F) {
  const rows = [];
  for (const kF of KF[d]) { const t = Date.now(), r = matter({ d, s, kF, kind, force: F }); rows.push({ kF, rho: r.rho, E2: r.E2, A: r.U.A, B: r.U.B }); console.log(`d=${d} s=${s} ${kind} kF=${kF} ρ=${r.rho.toPrecision(4)} E2/A=${r.E2.toFixed(3)} (${Date.now() - t} ms)`); }
  return rows;
}
/* along a scan (E2 per nucleon against ρ), the minimum of E2 + c ρ², interpolated in ln ρ */
export function saturation(rows, c) {
  const r = [...rows].sort((a, b) => a.rho - b.rho), at = (rho) => { for (let i = 0; i + 1 < r.length; i++) if (rho >= r[i].rho && rho <= r[i + 1].rho) { const f = (Math.log(rho) - Math.log(r[i].rho)) / (Math.log(r[i + 1].rho) - Math.log(r[i].rho)); return r[i].E2 + f * (r[i + 1].E2 - r[i].E2); } return null; };
  let best = { E: Infinity, rho: null, edge: false }; const lo = Math.log(r[0].rho), hi = Math.log(r[r.length - 1].rho);
  for (let x = lo; x <= hi; x += 0.002) { const rho = Math.exp(x), E = at(rho) + c * rho * rho; if (E < best.E) best = { E, rho, edge: hi - x < 0.01 }; }
  return { ...best, at: (rho) => at(rho) + c * rho * rho };
}

/* the well's bottom, from the scan: a parabola in ρ through the three points round the minimum gives ρ₀ and E/A, and the
   bulk modulus K = d² ρ₀² ∂²(E/A)/∂ρ² (9ρ₀² … in ours). With them the signs of a model leaving its domain: the free kinetic
   energy (d/(d + 2)) ε_F and the rest as potential, the Fermi speed ħk_F/mc, the sound speed √(K/d²m) and the binding over
   the nucleon's rest mass. Trusted: the minimum resolved inside the scan and sound slower than c/2 */
const MNUC = 938.92, HBC = 197.327, BALLV = { 3: (4 * Math.PI) / 3, 4: (Math.PI * Math.PI) / 2 };
export function wellOf(d, rows, c) {
  const r = [...rows].sort((a, b) => a.rho - b.rho).map((x) => ({ rho: x.rho, E: x.E2 + c * x.rho * x.rho }));
  let i = r.reduce((b, x, k) => (x.E < r[b].E ? k : b), 0); const edge = i === 0 || i === r.length - 1; i = Math.min(Math.max(i, 1), r.length - 2);
  const [p, q, t] = [r[i - 1], r[i], r[i + 1]], den = (p.rho - q.rho) * (p.rho - t.rho) * (q.rho - t.rho);
  const A = (t.rho * (q.E - p.E) + q.rho * (p.E - t.E) + p.rho * (t.E - q.E)) / den, B = (t.rho ** 2 * (p.E - q.E) + q.rho ** 2 * (t.E - p.E) + p.rho ** 2 * (q.E - t.E)) / den, C0 = q.E - A * q.rho ** 2 - B * q.rho;
  const rho0 = -B / (2 * A), E = A * rho0 * rho0 + B * rho0 + C0, kF = Math.pow((rho0 * (2 * Math.PI) ** d) / (4 * BALLV[d]), 1 / d), T = (d / (d + 2)) * (41.47106 / 2) * kF * kF, K = d * d * rho0 * rho0 * 2 * A;
  const cs = Math.sqrt(Math.max(0, K) / (d * d * MNUC)), vF = (HBC * kF) / MNUC;
  return { rho0, E, T, V: E - T, K, kF, cs, vF, bind: -E / MNUC, spacing: Math.pow(rho0, -1 / d), edge, trusted: !edge && cs < 0.5 };
}

let [cmd, ...args] = process.argv.slice(2);
// `slist=1.55,1.6,…` (anywhere before the force): capture, rungcap and protonflow at these strengths instead of the window's
// three, written as <name>-scan.json so the baked files stay as they were; hburn reads both (the strong-force dial's scan)
const SLIST = args.find((x) => x.startsWith("slist="))?.slice(6).split(",").map(Number), SCAN = SLIST ? "-scan" : "";
if (SLIST) args = args.filter((x) => !x.startsWith("slist="));
const fname = args[args.length - 1] === "MN" ? "MN" : "MT"; if (args[args.length - 1] === "MN" || args[args.length - 1] === "MT") args = args.slice(0, -1);
const FC = SLIST ? { ...FORCES[fname], s4: SLIST } : FORCES[fname];
if (cmd === "fit") {
  const name = `${FC.pre}matter-3-1-symmetric.json`, rows = load(name)?.rows ?? scan(3, 1, "symmetric", FC.F); save(name, { force: fname, d: 3, s: 1, kind: "symmetric", rows });
  let lo = 50, hi = 3000; for (let i = 0; i < 60; i++) { const c = (lo + hi) / 2; if (saturation(rows, c).E < -16) lo = c; else hi = c; }
  const c = (lo + hi) / 2, sat = saturation(rows, c); save(`${FC.pre}fit.json`, { force: fname, c, rho0: sat.rho, E0: sat.E });
  console.log(`${fname}: c = ${c.toFixed(1)} MeV fm⁶: our matter saturates at ${sat.rho.toFixed(4)} fm⁻³, ${sat.E.toFixed(2)} MeV`);
} else if (cmd === "matter") {
  const [d, s, kind] = [+args[0], +args[1], args[2]]; save(`${FC.pre}matter-${d}-${tag(s)}-${kind}.json`, { force: fname, d, s, kind, rows: scan(d, s, kind, FC.F) });
} else if (cmd === "he4") {
  const [d, s, bArg, A = 4] = [+args[0], +args[1], args[2], +(args[3] ?? 4)], three = bArg === "none" ? null : threeForce(+bArg, FC.c);
  const counts = A === 4 ? [1, 1, 1, 1] : A === 3 ? [1, 0, 1, 1] : [0, 0, 1, 1], runs = [];
  for (const seed of [1, 2]) { const t = Date.now(), r = fixedNode({ d, counts, V: { v: (x, ss) => mtPot(FC.F.v, ss)(x) }, s, like: "same", steps: 30000, tau: 1e-4, seed, equil: 5000, omega: 0.5, three, coulomb: false }); runs.push({ E: r.E, err: r.err, r2: r.r2 }); console.log(`${fname} d=${d} A=${A} s=${s} b=${bArg} seed ${seed}: ${r.E.toFixed(3)} ± ${r.err.toFixed(3)} MeV, r² ${r.r2.toFixed(3)} (${((Date.now() - t) / 1000).toFixed(0)} s)`); }
  const w = runs.map((r) => 1 / r.err ** 2), E = runs.reduce((t, r, i) => t + r.E * w[i], 0) / w.reduce((a, b) => a + b, 0), err = 1 / Math.sqrt(w.reduce((a, b) => a + b, 0)), r2 = runs.reduce((t, r) => t + r.r2, 0) / runs.length;
  save(`${FC.pre}he-${d}-${tag(s)}-${bArg}-${A}.json`, { force: fname, d, s, b: bArg, A, three, E, err, r2, runs });
} else if (cmd === "cluster") {
  // helium-4's size in each world from the Monte Carlo's mean-square radii (mixed estimates, biased alike), ours scaled to its
  // measured 2.13 fm²; the folding factors calibrated on ours, then two helium-4s and a neutron on one in 4D
  const he = (d, s) => load(`${FC.pre}he-${d}-${tag(s)}-none-4.json`), h3 = he(3, 1); if (!h3?.r2) throw new Error("run he4 3 1 none first (with radii)");
  const a3 = alphaWidth(3, R2_OURS), lamPair = calibrate("pair", FC.F, a3), lamN = calibrate("nucleon", FC.F, a3), rows = [];
  console.log(`${fname}: folding factors calibrated on ours: two helium-4s ${lamPair.toFixed(3)}, a nucleon on one ${lamN.toFixed(3)}`);
  for (const s of FC.s4) {
    const h4 = he(4, s); if (!h4?.r2) { console.log(`  no radius for 4D s ${s}: run he4 4 ${s} none ${fname}`); continue; }
    const r2 = (R2_OURS * h4.r2) / h3.r2, a4 = alphaWidth(4, r2);
    for (const f of LAMBDA_FACTORS) { const pair = alphaPair(4, FC.F, s, a4, lamPair * f), nuc = alphaNucleon(4, FC.F, s, a4, lamN * f) ?? null; rows.push({ s, f, r2, pair, nucleon: nuc }); console.log(`  4D s ${s} λ×${f}: two helium-4s ${pair.toFixed(2)} MeV, a neutron on one ${nuc === null ? "unbound" : nuc.toFixed(2) + " MeV"}`); }
  }
  save(`${FC.pre}cluster.json`, { force: fname, R2_OURS, a3, lamPair, lamN, rows });
} else if (cmd === "ladder") {
  const [d, s, N] = [+args[0], +args[1], +args[2]], he = (dd, ss) => load(`${FC.pre}he-${dd}-${tag(ss)}-none-4.json`), h3 = he(3, 1);
  const r2 = d === 3 ? R2_OURS : (R2_OURS * he(4, s).r2) / h3.r2, a = alphaWidth(d, r2), lam = calibrateLocal(FC.F), V = alphaLocal(d, FC.F, s, a, lam).V, runs = [];
  for (const seed of [1, 2]) { const t = Date.now(), r = alphaDMC({ d, N, V, steps: 16000, equil: 4000, seed }); runs.push(r); console.log(`${fname} d=${d} s=${s} N=${N} seed ${seed}: ${r.E.toFixed(3)} ± ${r.err.toFixed(3)} MeV (${((Date.now() - t) / 1000).toFixed(0)} s)`); }
  const w = runs.map((r) => 1 / Math.max(r.err, 1e-3) ** 2), E = runs.reduce((t, r, i) => t + r.E * w[i], 0) / w.reduce((x, y) => x + y, 0), err = Math.max(1 / Math.sqrt(w.reduce((x, y) => x + y, 0)), Math.abs(runs[0].E - runs[1].E) / 2);
  save(`${FC.pre}ladder-${d}-${tag(s)}-${N}.json`, { force: fname, d, s, N, lam, r2, E, err, runs: runs.map((r) => ({ E: r.E, err: r.err })) });
} else if (cmd === "capture") {
  // the barrier the stars chapter's tunnelling counts (nuclei of radius r₀ A^(1/d): 1.2 fm ours, 1.0 fm 4D), and our
  // yardstick, ¹²C(α,γ)¹⁶O at 300 keV: like for like, its E2 capture to the ground state, S = 45 keV b (deBoer et al. 2017)
  // to 70 ± 7 (Shen et al. 2020); for the matched temperature the whole reaction (E1 too), 140 to 162 keV b, since that's
  // what the stars chapter's 0.2 billion K is. S̃ = σ k^(d−1) e^G is what's left once the barrier is taken off,
  // dimensionless in any d
  const AMU = 931.494, op4 = { Z1: 2, Z2: 2, mu: 2 * AMU, rn: 2 * Math.pow(4, 0.25), d: 4 }, op3 = { Z1: 2, Z2: 6, mu: 3 * AMU, rn: 1.2 * (Math.cbrt(4) + Math.cbrt(12)), d: 3 };
  const E3 = 0.3, eta3 = (12 / 137.035999) * Math.sqrt(op3.mu / (2 * E3)), k3sq = (2 * op3.mu * E3) / HBC ** 2;
  const St3 = (S) => ((S / 1000) * 100 / E3) * Math.exp(-2 * Math.PI * eta3) * k3sq * Math.exp(gamow(E3, op3)), ours = [45, 70].map(St3), total = [140, 162].map(St3);
  const tgt = total.map((x) => logRate(2e8, op3) + Math.log(x)), Tmatch = (lnS, t) => { let lo = 1e6, hi = 1e10; for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (logRate(m, op4) + lnS < t) lo = m; else hi = m; } return Math.sqrt(lo * hi); };
  const peak = (T) => { const kT = KB_MEV * T; let best = 0, bv = -Infinity; for (let E = kT / 4; E < 80 * kT; E *= 1.01) { const v = -E / kT - gamow(E, op4); if (v > bv) { bv = v; best = E; } } return best; };
  const he = (dd, ss) => load(`${FC.pre}he-${dd}-${tag(ss)}-none-4.json`), h3 = he(3, 1), lam = calibrateLocal(FC.F), rows = [];
  for (const s of FC.s4) {
    const a = alphaWidth(4, (R2_OURS * he(4, s).r2) / h3.r2), deep = deepNuclear(4, FC.F, s, a, lam), pts = [];
    for (const T of [3e7, 1e8]) { const E = peak(T), R = alphaCapture({ d: 4, F: FC.F, s, a, lam, E, deep }), St = R.sigma * R.k ** 3 * Math.exp(gamow(E, op4)); pts.push({ T, E, S: St, sigma: R.sigma, parts: R.parts }); }
    // the first minutes' tables: σv against relative energy for two helium-4s (E2), and a proton or a neutron on one (E1)
    // mass 5's binding from the microscopic calculation (Minnesota's, mass5, range 1.0 fm, at the same place in the window;
    // Malfliet–Tjon has none of its own): unbound, no nucleon capture; bound, the folded potential's factor reset so its
    // p-state sits there, and the capture computed with it
    const iw = FC.s4.indexOf(s), m5 = load(`mass5-4-${tag(SLIST ? s : FORCES.MN.s4[iw])}-1.json`), E5 = m5 ? m5.states["1n"] : null, Eg = Array.from({ length: 24 }, (_, i) => 0.002 * Math.pow(1500, i / 23));
    let lam5 = null; if (E5 !== null && E5 < 0) { const pE = (lm) => levels(nucleonPot(4, FC.F, s, a, lm), { d: 4, l: 1, c: (HB2M * 5) / 8, rmax: 60, h: 0.01 })[0] ?? 0; let lo = 0.5, hi = 8; for (let it = 0; it < 40; it++) { const m = (lo + hi) / 2; if (pE(m) < E5) hi = m; else lo = m; } lam5 = (lo + hi) / 2; }
    const Vn = lam5 ? nucleonPot(4, FC.F, s, a, lam5) : null, zero = Eg.map(() => 0);
    const table = { E: Eg, aa: Eg.map((E) => alphaCapture({ d: 4, F: FC.F, s, a, lam, E, deep }).sv), p: Vn ? Eg.map((E) => nucleonCapture({ d: 4, F: FC.F, s, a, lam: lam5, E, Z: 1, Vn }).sv) : zero, n: Vn ? Eg.map((E) => nucleonCapture({ d: 4, F: FC.F, s, a, lam: lam5, E, Z: 0, Vn }).sv) : zero, mass5: E5, lam5 };
    const B = -(levels(mtPot(FC.F.triplet, s), { d: 4, rmax: 80, h: 0.01 })[0] ?? 0);
    const S = pts[0].S, row = { s, a, S, ratio: ours.map((x) => S / x), T: tgt.map((t) => Tmatch(Math.log(S), t)), pts, table, deuteronB: B };
    rows.push(row); console.log(`${fname} s=${s}: S̃ ${S.toExponential(2)} (${row.ratio.map((x) => x.toPrecision(2)).join("–")}× ours), rate-matched at ${row.T.map((t) => (t / 1e9).toFixed(4)).join("–")} GK`);
  }
  save(`${FC.pre}capture${SCAN}.json`, { force: fname, ours, total, barrierT: Tmatch(Math.log(total[0]), tgt[0]), rows });
} else if (cmd === "brink") {
  // the exchange mixture u that puts our ⁸Be at its measured +0.092 MeV with this range of three-nucleon force, then the
  // N helium-4s in d dimensions, relative to N free ones in the same model
  const [d, s, b, N] = [+args[0], +args[1], +args[2], +args[3]], th = threeForce(b, THREE_C_MN), nu3 = BR.bestNu(3, 1, th), Ea3 = BR.alphaEnergy(3, nu3, 1, 1, th);
  let lo = 0.85, hi = 1.6; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (BR.twoAlpha({ d: 3, nu: nu3, s: 1, u: m, three: th })[0] - 2 * Ea3 > 0.092) lo = m; else hi = m; }
  const u = (lo + hi) / 2, nu = BR.bestNu(d, s, th), Ea = BR.alphaEnergy(d, nu, s, 1, th), out = { d, s, b, N, u, nu, Ea };
  if (N === 2) { out.E0 = BR.twoAlpha({ d, nu, s, u, three: th })[0] - 2 * Ea; out.E2 = BR.twoAlpha({ d, nu, s, u, three: th, J: 2 })[0] - 2 * Ea; console.log(`d=${d} s=${s} b=${b}: u ${u.toFixed(4)}, ⁸Be 0⁺ ${out.E0.toFixed(2)}, 2⁺ ${out.E2.toFixed(2)} MeV`); }
  else { out.E = {}; for (const K of [240, 480]) { const t = Date.now(); out.E[K] = BR.clusterGCM({ d, N, nu, s, u, K, seed: 1, three: th })[0] - N * Ea; console.log(`d=${d} s=${s} b=${b} N=${N} K=${K}: ${out.E[K].toFixed(2)} MeV (${((Date.now() - t) / 1000).toFixed(0)} s)`); } }
  save(`brink-${d}-${tag(s)}-${tag(b)}-${N}.json`, out);
} else if (cmd === "mass5") {
  // a nucleon on a helium-4, the Pauli principle exact, no factor set on mass 5: u comes from our ⁸Be (as brink), and below
  // zero means bound. Without a spin–orbit force the p-state is its doublet's centre
  const [d, s, b] = [+args[0], +args[1], +args[2]], th = threeForce(b, THREE_C_MN), nu3 = BR.bestNu(3, 1, th), Ea3 = BR.alphaEnergy(3, nu3, 1, 1, th);
  let lo = 0.85, hi = 1.6; for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (BR.twoAlpha({ d: 3, nu: nu3, s: 1, u: m, three: th })[0] - 2 * Ea3 > 0.092) lo = m; else hi = m; }
  const u = (lo + hi) / 2, nu = BR.bestNu(d, s, th), Ds = Array.from({ length: 20 }, (_, i) => 0.4 + (i * 10.6) / 19), out = { d, s, b, u, states: {} };
  for (const l of [0, 1, 2]) for (const Z of [0, 1]) { const e = BR.nucleonAlpha({ d, nu, s, u, l, Z, Ds, three: th })[0]; out.states[`${l}${Z ? "p" : "n"}`] = e; }
  console.log(`d=${d} s=${s} b=${b}: ${Object.entries(out.states).map(([k, v]) => `${k} ${v.toFixed(2)}`).join("  ")} MeV`);
  save(`mass5-${d}-${tag(s)}-${tag(b)}.json`, out);
} else if (cmd === "burning") {
  // each stage's temperature, then the smallest core whose highest central temperature reaches it (js/burning.js). Ours:
  // hydrogen at 3 × 10⁶ K for the whole star (X = 0.75), helium at 10⁸ K for a helium core, carbon at 6 × 10⁸ K for a
  // carbon core. 4D: hydrogen at our 3 × 10⁶ K matched through 4D's barrier (proton radii 1, 2, 4 fm, as the stars chapter
  // does), helium at the first capture's temperatures, and each helium-4 rung at its barrier temperature (bake's rungs)
  const H = { mue: 1.17, mui: 1 / 0.775 }, comp = (A) => ({ mue: 2, mui: A }), mass = (d, T, c) => BU.massFor(d, T, { ...c, G: d === 3 ? 6.6743e-11 : 1e-20 });
  const ours = { H: mass(3, 3e6, H), He: mass(3, 1e8, comp(4)), C: mass(3, 6e8, comp(12)), MchSun: BU.chandraMass(3, { G: 6.6743e-11, mue: 2 }) / 1.98847e30 };
  console.log(`ours: H ${ours.H.toFixed(3)}, He ${ours.He.toFixed(3)}, C ${ours.C.toFixed(3)} × M_Ch (${ours.MchSun.toFixed(3)} M☉ here)`);
  const TH = [1, 2, 4].map((rn) => matchingTemperature(3e6, { mu: 469.459, rn })), caps = ["", "MN-"].map((p) => load(`${p}capture.json`)).filter(Boolean), THe = caps.flatMap((c) => c.rows.flatMap((r) => r.T));
  const AMU = 931.494, op = (k) => { const A2 = 4 * k; return { Z1: 2, Z2: 2 * k, mu: ((4 * A2) / (4 + A2)) * AMU, rn: Math.pow(4, 1 / 4) + Math.pow(A2, 1 / 4), d: 4 }; }, op3 = { Z1: 2, Z2: 6, mu: 3 * AMU, rn: 1.2 * (Math.cbrt(4) + Math.cbrt(12)), d: 3 }, target = logRate(2e8, op3);
  const Trung = (k) => { let lo = 1e6, hi = 1e12; for (let i = 0; i < 70; i++) { const m = Math.sqrt(lo * hi); if (logRate(m, op(k)) < target) lo = m; else hi = m; } return Math.sqrt(lo * hi); };
  const stages = [{ stage: "H", T: [Math.min(...TH), Math.max(...TH)], m: [mass(4, Math.min(...TH), H), mass(4, Math.max(...TH), H)] }, { stage: "He", T: [Math.min(...THe), Math.max(...THe)], m: [mass(4, Math.min(...THe), comp(4)), mass(4, Math.max(...THe), comp(4))] }];
  console.log(`4D H at ${stages[0].T.map((t) => (t / 1e9).toFixed(4)).join("–")} GK: cores from ${stages[0].m.map((x) => x.toFixed(3)).join("–")} × M_Ch; He at ${stages[1].T.map((t) => (t / 1e9).toFixed(3)).join("–")} GK: ${stages[1].m.map((x) => x.toFixed(3)).join("–")}`);
  // rungs with their own computed capture (rungcap, both forces, ladder and Brink energies) take its temperature range;
  // the rest stay barrier-only
  const rc = ["", "MN-"].flatMap((p) => load(`${p}rungcap.json`)?.rows ?? []);
  for (let k = 2; k <= 12; k++) { const own = rc.filter((r) => r.k === k), T = own.length ? [Math.min(...own.map((r) => r.T[0])), Math.max(...own.map((r) => r.T[1]))] : [Trung(k), Trung(k)];
    const m = [mass(4, T[0], comp(4 * k)), mass(4, T[1], comp(4 * k))]; stages.push({ stage: `Z${2 * k}`, Zfrom: 2 * k, T, m, computed: own.length > 0 });
    console.log(`4D rung ${2 * k} → ${2 * k + 2} at ${T.map((t) => (t / 1e9).toFixed(3)).join("–")} GK${own.length ? " (computed)" : ""}: core ${m.map((x) => x.toFixed(3)).join("–")} × M_Ch`); if (Math.min(...m) > 0.995) break; }
  save("burning.json", { ours, stages });
} else if (cmd === "rungcap") {
  // each rung's helium-4–core potential: the pair's deep potential folded over the core's helium-4 centres, whose mean-
  // square radius is the core's (a uniform ball, r₀ A^(1/d): 1.2 fm ours, 1.0 fm 4D) less a helium-4's, and that ×1.65
  // (ours' measured carbon-12 is 1.65× the formula's): the spread is part of the uncertainty. One depth factor per rung
  // puts the product's ground state at the rung's capture energy. The nuclear factor S̃ at the barrier-only temperature's
  // Gamow peak, ground-state capture only and all of it, then the temperature matched to our ¹²C(α,γ) (140–162 keV b at
  // 0.2 billion K), as for the first capture
  const AMU = 931.494, he = (dd, ss) => load(`${FC.pre}he-${dd}-${tag(ss)}-none-4.json`), h3 = he(3, 1), lam = calibrateLocal(FC.F);
  const op = (d, k, r0) => { const A2 = 4 * k; return { Z1: 2, Z2: 2 * k, mu: ((4 * A2) / (4 + A2)) * AMU, rn: r0 * (Math.pow(4, 1 / d) + Math.pow(A2, 1 / d)), d }; }, op3 = op(3, 3, 1.2);
  const E3 = 0.3, eta3 = (12 / 137.035999) * Math.sqrt(op3.mu / (2 * E3)), k3sq = (2 * op3.mu * E3) / HBC ** 2, St3 = (S) => ((S / 1000) * 100 / E3) * Math.exp(-2 * Math.PI * eta3) * k3sq * Math.exp(gamow(E3, op3));
  const total = [140, 162].map(St3), tgt = total.map((x) => logRate(2e8, op3) + Math.log(x)), base = logRate(2e8, op3);
  const Tmatch = (o, lnS, t) => { let lo = 1e6, hi = 1e11; for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (logRate(m, o) + lnS < t) lo = m; else hi = m; } return Math.sqrt(lo * hi); };
  const peak = (T, o) => { const kT = KB_MEV * T; let best = 0, bv = -Infinity; for (let E = kT / 4; E < 80 * kT; E *= 1.01) { const v = -E / kT - gamow(E, o); if (v > bv) { bv = v; best = E; } } return best; };
  const ms = (d, A, r0) => (d / (d + 2)) * (r0 * Math.pow(A, 1 / d)) ** 2, quanta = (d, A) => (A <= (d === 3 ? 16 : 20) ? 4 : 8);
  const one = (d, s, k, Q, r2a, r0) => { const a = alphaWidth(d, r2a), Vaa = deepNuclear(d, FC.F, s, a, lam), o = op(d, k, r0), Tb = Tmatch(o, Math.log(total[0]), tgt[0]), E = peak(Tb, o), out = [];
    for (const sc of [1, 1.65]) { const rc2 = Math.max(0.3, sc * (ms(d, 4 * k, r0) - r2a)), Vf = foldCore(d, Vaa, k, rc2), qn = quanta(d, 4 * k + 4), f = rungFactor(d, Vf, k, Q, { quanta: qn }), r = rungCapture({ d, Vfold: Vf, k, f, E, quanta: qn });
      const S = (x) => x * r.k ** (d - 1) * Math.exp(gamow(E, o)) / r.v, gs = r.parts.filter((p) => p.to === 0).reduce((t, p) => t + p.sv, 0);
      out.push({ rc2, f, states: r.parts.map((p) => [p.from, p.to, p.Ef]), Sgs: S(gs), Sall: S(r.sv) }); }
    const Ss = out.flatMap((x) => [x.Sgs, x.Sall]).filter((x) => x > 0), T = Ss.map((x) => Tmatch(o, Math.log(x), tgt[0])).concat(Ss.map((x) => Tmatch(o, Math.log(x), tgt[1])));
    return { k, Q, Tbarrier: Tb, E, fits: out, T: [Math.min(...T), Math.max(...T)] }; };
  // ours: carbon-12 + helium-4 → oxygen-16, the check (E2 to the ground state measured 45–70 keV b)
  const r2o = R2_OURS, chk = one(3, 1, 3, 7.162, r2o, 1.2), eta = (12 / 137.035999) * Math.sqrt(op3.mu / (2 * 0.3));
  const chkS = chk.fits.map((x) => ({ rc2: x.rc2, gs: (x.Sgs / (k3sq * Math.exp(gamow(0.3, op3)))) * 0.3 * Math.exp(2 * Math.PI * eta) * 1000 / 100, f: x.f, states: x.states }));
  console.log(`ours ¹²C(α,γ): E2 to the ground state ${chkS.map((x) => x.gs.toFixed(1)).join(", ")} keV b at 300 keV (measured 45–70)`);
  const rows = [];
  for (const s of FC.s4) { const r2a = (R2_OURS * he(4, s).r2) / h3.r2, lad = (N) => load(`${FC.pre}ladder-4-${tag(s)}-${N}.json`)?.E, bri = (N) => { const x = load(`brink-4-${tag(s)}-1-${N}.json`); return x ? (N === 2 ? x.E0 : x.E["480"]) : null; };
    for (let k = 2; k <= 4; k++) { const Qs = []; if (lad(k) != null && lad(k + 1) != null) Qs.push(["ladder", lad(k) - lad(k + 1)]); if (FC === FORCES.MN && bri(k) != null && bri(k + 1) != null) Qs.push(["brink", bri(k) - bri(k + 1)]);
      for (const [src, Q] of Qs) { const r = one(4, s, k, Q, r2a, 1.0); rows.push({ s, src, ...r }); console.log(`${fname} s=${s} ${src} ${2 * k} → ${2 * k + 2}: Q ${Q.toFixed(0)} MeV, barrier-only ${(r.Tbarrier / 1e9).toFixed(3)} GK, matched ${r.T.map((t) => (t / 1e9).toFixed(3)).join("–")} GK`); } } }
  save(`${FC.pre}rungcap${SCAN}.json`, { force: fname, check: chkS, rows });
} else if (cmd === "plusone") {
  // the odd-against-even question's first piece: does a nucleon hold on to a ladder nucleus? Four compact core placements,
  // each with the nucleon on a grid of radii and directions, against the core alone on the same placements (brink.js
  // nucleonOnCoreGrid). Two-body Minnesota with Minnesota's own u (0.938, our ⁸Be at threshold without the three-nucleon
  // force), since the three-nucleon force over this many orbitals is out of reach here; the check is ours
  // "compact" draws the core's helium-4s close (the closed-shell limit, the lowest core energy for a closed shell): on our
  // oxygen-16 it gives fluorine-17 0.46 MeV and oxygen-17 4.76 against the measured 0.60 and 4.14, where the loose draw
  // overbinds them by 6–7. For open-shell cores the two draws differ, and the spread between them is the uncertainty
  const compact = args.includes("compact"), rest = args.filter((x) => x !== "compact");
  const [d, s, k, Z] = [+rest[0], +rest[1], +rest[2], +rest[3]], ndir = +(rest[4] ?? (d === 3 ? 12 : 24)), nu = BR.bestNu(d, s), t = Date.now();
  const r = BR.nucleonOnCoreGrid({ d, k, Z, nu, s, u: 0.938, M: 4, ndir, ...(compact ? { spread: [0.15, 0.45], minD: 0.4 } : {}) });
  console.log(`d=${d} s=${s} k=${k} ${Z ? "proton" : "neutron"}${compact ? " compact" : ""} (${r.n} states): separation ${r.S.toFixed(2)} MeV, core ${r.Ec.toFixed(1)} (${((Date.now() - t) / 1000).toFixed(0)} s)`);
  save(`plusone-${d}-${tag(s)}-${k}-${Z}-${ndir}${compact ? "-c" : ""}.json`, { d, s, k, Z, ndir, compact, ...r });
} else if (cmd === "plusmore") {
  // neutron-rich and the clusters between (PI, 2026-11-12: "what governs them going 1:1?"): two or three nucleons on k
  // helium-4s on plusone's own basis (brink.js clusterOnCoreGrid; the same cores, radii and directions), so with plusone's
  // separation energies the pair's own binding on the core, S_2n − 2S_n, is measured, not assumed. nn: k helium-4s + 2
  // neutrons (ours: beryllium-10, carbon-14, oxygen-18); np, pp, t (p n n), h (p p n). Ours as the check
  const compact = args.includes("compact"), rest = args.filter((x) => x !== "compact");
  const [d, s, k, spec] = [+rest[0], +rest[1], +rest[2], rest[3]], ndir = +(rest[4] ?? (d === 3 ? 12 : 24)), split = +(rest[5] ?? 0), nu = BR.bestNu(d, s), t = Date.now();
  const SP = { nn: [2, 3], np: [0, 2], pp: [0, 1], t: [0, 2, 3], h: [0, 1, 2], a: [0, 1, 2, 3] }[spec]; if (!SP) throw new Error(`plusmore: ${spec}? (nn, np, pp, t, h, a)`);
  const r = BR.clusterOnCoreGrid({ d, k, sp: SP, nu, s, u: 0.938, M: 4, ndir, split, ...(compact ? { spread: [0.15, 0.45], minD: 0.4 } : {}) });
  console.log(`d=${d} s=${s} k=${k} + ${spec}${compact ? " compact" : ""} (${r.n} states): separation ${r.S.toFixed(2)} MeV, core ${r.Ec.toFixed(1)} (${((Date.now() - t) / 1000).toFixed(0)} s)`);
  save(`plusmore-${d}-${tag(s)}-${k}-${spec}-${ndir}${split ? `-x${split}` : ""}${compact ? "-c" : ""}.json`, { d, s, k, spec, ndir, split, compact, ...r });
} else if (cmd === "qbound") {
  // the ceryllium cycle's step decided (paper 2): 5-11 + p → helium-4 + the 2-helium-4 core, Q = E(2α + t) − E(2α) − E(α)
  // with helium-4 one determinant (exact in the model), the 2-helium-4 core converged by twoAlpha (J = 0, projected; two
  // grids agree), and 5-11 by brink.js freeClusterGCM, every cluster free, variational in K: so Q(K) is an upper bound on
  // the model's Q, falling as K grows. Ours as the check: ¹¹B + p → 3α, 8.59 MeV measured.
  const [d, s] = [+args[0], +args[1]], K = +(args[2] ?? 480), u = 0.938, nu = BR.bestNu(d, s), t = Date.now();
  const Ea = BR.alphaEnergy(d, nu, s, u), E2 = Math.min(BR.twoAlpha({ d, nu, s, u, J: 0, Ds: Array.from({ length: 28 }, (_, i) => 0.3 + i * 0.4), M: 40 })[0], BR.twoAlpha({ d, nu, s, u, J: 0, Ds: Array.from({ length: 36 }, (_, i) => 0.2 + i * 0.32), M: 56 })[0]);
  const AL = [0, 1, 2, 3], TR = [0, 2, 3], kc = +(args.find((x) => x.startsWith("k="))?.slice(2) ?? 2);
  if (kc === 3) { // one helium-4 up: 7-15 + p → helium-4 + the 3-helium-4 core (ours ¹⁵N + p → ¹²C + α, 4.97 MeV measured), the 4D CNO
    // loop's closing step. The 3-helium-4 core has no converged one-coordinate solver: free clusters at K and 2K, the lower kept
    // (the bound holds only as far as the core is converged; its K → 2K drift is reported)
    const K3 = +(args.find((x) => x.startsWith("k3="))?.slice(3) ?? K), E3a = BR.freeClusterGCM({ d, clusters: [AL, AL, AL], nu, s, u, K: K3 }), E3b = BR.freeClusterGCM({ d, clusters: [AL, AL, AL], nu, s, u, K: 2 * K3, seed: 2 }), E3 = Math.min(E3a, E3b);
    const E3t = BR.freeClusterGCM({ d, clusters: [AL, AL, AL, TR], nu, s, u, K }), Q3 = E3t - E3 - Ea;
    console.log(`d=${d} s=${s} K=${K}: E(α) ${Ea.toFixed(3)}, E(3α) ${E3.toFixed(3)} (K ${K3}: ${E3a.toFixed(3)}, ${2 * K3}: ${E3b.toFixed(3)}), E(3α + t) ≤ ${E3t.toFixed(3)} MeV → Q(p,α) ≤ ${Q3.toFixed(2)} MeV (${((Date.now() - t) / 1000).toFixed(0)} s)`);
    save(`qbound3-${d}-${tag(s)}-${K}.json`, { d, s, K, K3, u, nu, Ea, E3a, E3b, E3, E3t, Qupper: Q3 }); process.exit(0); }
  const E2t = BR.freeClusterGCM({ d, clusters: [AL, AL, TR], nu, s, u, K }), Q = E2t - E2 - Ea;
  console.log(`d=${d} s=${s} K=${K}: E(α) ${Ea.toFixed(3)}, E(2α) ${E2.toFixed(3)}, E(2α + t) ≤ ${E2t.toFixed(3)} MeV → Q(p,α) ≤ ${Q.toFixed(2)} MeV (${((Date.now() - t) / 1000).toFixed(0)} s)`);
  save(`qbound-${d}-${tag(s)}-${K}.json`, { d, s, K, u, nu, Ea, E2, E2t, Qupper: Q });
} else if (cmd === "protonflow") {
  // ours as the check: ¹²C + p → ¹³N, the proton bound by 1.944 MeV, against the measured direct capture ~1.3–1.5 keV b.
  // Then 4D on cores of k = 2, 3, 4 helium-4s: the nucleon–core potential set to the microscopic neutron separation
  // (plusone), the proton's own binding following from it with Coulomb; the helium-4–core potential set to the rung's
  // capture energy (Brink's), as rungcap. Both captures tabulated over energy and averaged at the burning temperatures.
  // In unburnt gas (hydrogen 70% by mass, helium 30%) protons outnumber helium-4s 9.3 to 1
  // "compact": the nucleon's binding from plusone's close-drawn cores instead (the other end of the stated spread)
  const pcx = args.includes("compact") ? "-c" : "";
  const tbl = (fn) => { const E = Array.from({ length: 22 }, (_, i) => 0.003 * Math.pow(1000, i / 21)); return { E, sv: E.map(fn) }; };
  const a3 = alphaWidth(3, R2_OURS), cl = load(`${FC.pre}cluster.json`), V3 = foldCore(3, nucleonPot(3, FC.F, 1, a3, cl.lamN), 3, 2.40), f3 = coreNucleonFactor(3, V3, 3, 1.944, { Z: 1 });
  const S3 = [0.025, 0.1].map((E) => { const r = coreNucleonCapture({ d: 3, Vfold: V3, k: 3, f: f3, E, Z: 1 }), eta = (6 / 137.035999) * Math.sqrt(((12 / 13) * 938.92) / (2 * E)); return (r.sigma / 100) * E * Math.exp(2 * Math.PI * eta) * 1000; });
  console.log(`ours ¹²C(p,γ)¹³N: S(25 keV) ${S3[0].toFixed(2)} keV b (measured direct capture ~1.3–1.5)`);
  const he = (dd, ss) => load(`${FC.pre}he-${dd}-${tag(ss)}-none-4.json`), h3 = he(3, 1), lam = calibrateLocal(FC.F), ms = (d, A, r0) => (d / (d + 2)) * (r0 * Math.pow(A, 1 / d)) ** 2, Ts = [0.02e9, 0.05e9, 0.1e9, 0.2e9, 0.3e9], rows = [];
  for (const s of FC.s4) { const r2a = (R2_OURS * he(4, s).r2) / h3.r2, a = alphaWidth(4, r2a), Vaa = deepNuclear(4, FC.F, s, a, lam), Vna = nucleonPot(4, FC.F, s, a, cl.lamN);
    for (let k = 2; k <= 4; k++) { const p1 = (Z) => { const xs = [24, 40].map((nd) => load(`plusone-4-${tag(s)}-${k}-${Z}-${nd}${pcx}.json`)).filter(Boolean); return xs.length ? xs[xs.length - 1].S : null; };
      const Sn = p1(0), Sp = p1(1), bri = (N) => { const x = load(`brink-4-${tag(s)}-1-${N}.json`); return x ? (N === 2 ? x.E0 : x.E["480"]) : null; }; if (Sn == null || bri(k) == null || bri(k + 1) == null) continue;
      const Qa = bri(k) - bri(k + 1), rc2 = Math.max(0.3, ms(4, 4 * k, 1.0) - r2a), Vn = foldCore(4, Vna, k, rc2), fn = coreNucleonFactor(4, Vn, k, Sn, { Z: 0 });
      const pBind = levels(((r) => fn * Vn(r) + 2 * k * E2 * coulombAvg(4, 0.3, r)), { d: 4, l: 1, c: (HB2M * (1 + 4 * k)) / (8 * k), rmax: 30, h: 0.01, emax: 1e4 })[0];
      const Va = foldCore(4, Vaa, k, rc2), fa = rungFactor(4, Va, k, Qa, { quanta: 4 });
      const tp = tbl((E) => coreNucleonCapture({ d: 4, Vfold: Vn, k, f: fn, E, Z: 1 }).sv), ta = tbl((E) => rungCapture({ d: 4, Vfold: Va, k, f: fa, E, quanta: 4 }).sv);
      const at = Ts.map((T) => { const kT = KB_MEV * T, p = BB.thermal(4, kT, tp), al = BB.thermal(4, kT, ta); return { T, p, a: al, ratio: al > 0 ? (9.3 * p) / al : Infinity }; });
      rows.push({ s, k, Sn, Sp, pBind, Qa, at, tp, ta });
      console.log(`${fname} s=${s} core of ${k}: proton bound ${(-pBind).toFixed(1)} MeV (microscopic ${Sp?.toFixed(1)}), helium-4 capture ${Qa.toFixed(0)} MeV; proton ÷ helium-4 capture per nucleus: ${at.map((x) => `${(x.T / 1e9).toFixed(2)} GK ${x.ratio.toExponential(1)}`).join(", ")}`); } }
  save(`${FC.pre}protonflow${pcx}${SCAN}.json`, { force: fname, compact: !!pcx, check: S3, rows });
} else if (cmd === "restore") {
  // the runner's results come back from atom4-data; what was computed in a sandbox (capture, mass5, burning, rungcap,
  // protonflow, local ladder points) lives only in the cache and in the baked js/nucleidata.js, so a lost cache is rebuilt
  // from the bake. Files already present are left alone; a bake from the result reproduces js/nucleidata.js
  const N = (await import("../js/nucleidata.js")).NUCLEI; let n = 0; const w = (f, o) => { if (!o || existsSync(path.join(DIR, f))) return; writeFileSync(path.join(DIR, f), JSON.stringify(o)); n++; };
  for (const [F, pre] of [["MT", ""], ["MN", "MN-"]]) { const fc = N.forces[F]; w(`${pre}fit.json`, fc.fit); w(`${pre}cluster.json`, fc.cluster); w(`${pre}capture.json`, fc.capture);
    for (const x of fc.matter ?? []) w(`${pre}matter-${x.d}-${tag(x.s)}-${x.kind}.json`, x); for (const x of fc.he ?? []) w(`${pre}he-${x.d}-${tag(x.s)}-${x.b}-${x.A}.json`, x); for (const x of fc.ladder ?? []) w(`${pre}ladder-${x.d}-${tag(x.s)}-${x.N}.json`, x); }
  w("burning.json", N.burning); w("rungcap.json", N.rungcap?.MT); w("MN-rungcap.json", N.rungcap?.MN); w("MN-protonflow.json", N.protonflow); w("MN-protonflow-c.json", N.protonflowc); w("hburn.json", N.hburn); w("giveback.json", N.giveback); w("heavy.json", N.heavy); w("runaway.json", N.runaway); w("explode.json", N.explode); w("starmix.json", N.starmix); w("cores.json", N.cores);
  for (const x of N.mass5 ?? []) w(`mass5-${x.d}-${tag(x.s)}-${tag(x.b)}.json`, x); for (const x of N.brink ?? []) w(`brink-${x.d}-${tag(x.s)}-${tag(x.b)}-${x.N}.json`, x); for (const x of N.plusone ?? []) w(`plusone-${x.d}-${tag(x.s)}-${x.k}-${x.Z}-${x.ndir}${x.compact ? "-c" : ""}.json`, x);
  console.log(`restored ${n} files into ${DIR}`);
} else if (cmd === "hburn") {
  // `hburn pp=3.73 s=1.5152`: the same zones at a given proton + proton radius and strength only (tools/ppfusion.mjs
  // computes the radius that reproduces p + p from the strong force: 3.68–3.73 fm where the deuteron binds as ours);
  // written to hburn-pp<r>.json, leaving the baked hburn.json as it was
  const argv = (k) => process.argv.find((x) => x.startsWith(`${k}=`))?.slice(k.length + 1).split(",").map(Number);
  var PP_RN = argv("pp"), PP_S = argv("s"), PP_X = argv("ppx")?.[0] ?? 1, TRACE = process.argv.includes("trace"), traces = [], HE = process.argv.includes("he");
  // `he`: the helium core after hydrogen burning, from each strength's Sun-paced ash (ppfusion.json sunPace, the same draw),
  // burnt until its helium-4s are gone; the time unit stays proton + proton's, so only the make-up and T are meaningful
  const ASH = HE ? JSON.parse(readFileSync(new URL("./ppfusion.json", import.meta.url), "utf8")).sunPace : null; // ppx: proton + proton's rate × this at the given radius (where no radius reaches the computed rate)
  // hydrogen and helium burning together, measured against the zone's own hydrogen burning rather than our stars' clock.
  // Proton + proton takes the weak force, ours (S = 4.01 × 10⁻²² keV b, the stated choice), through 4D's barrier (the
  // protons' nuclear radius 1 to 4 fm); helium-4 + helium-4 from the first capture's table; a proton or a helium-4 onto
  // beryllium-8, carbon and oxygen from protonflow's tables (both draws of the core); onto every other nucleus the
  // barrier with our nuclear factor (¹⁴N(p,γ)'s 1.6 keV b, ¹²C(α,γ)'s 151) times the geometric mean of how far the
  // computed ones exceed it (4D captures land tens of MeV deep, and dipole light grows as the photon energy cubed).
  // All are ratios at the Gamow peak, S̃ = σ k^(d−1) e^G, so ⟨σv⟩_X/⟨σv⟩_pp = (S̃_X/S̃_pp)(μ_pp/μ_X)² e^(ln I_X − ln I_pp)
  // in 4D, and density drops out (js/burning.js burnNetwork). Ours as the check: what a carbon-12, nitrogen-14 and
  // oxygen-16 go through while the Sun's centre burns half its hydrogen (R ln 2 captures each).
  const AMU = 931.494, al = 1 / 137.035999, D = (Z) => (Z % 2 ? 2 * Z + 1 : 2 * Z), Zmax = 30;
  const op = (d, Z1, A1, Z2, A2, r0) => ({ Z1, Z2, mu: ((A1 * A2) / (A1 + A2)) * AMU, rn: r0 * (Math.pow(A1, 1 / d) + Math.pow(A2, 1 / d)), d });
  const St3 = (S, E, o) => { const eta = o.Z1 * o.Z2 * al * Math.sqrt(o.mu / (2 * E)), k2 = (2 * o.mu * E) / HBC ** 2; return ((S / 1000) * 100 / E) * Math.exp(-2 * Math.PI * eta) * k2 * Math.exp(gamow(E, o)); };
  const pp3 = op(3, 1, 1, 1, 1, 1.2), Spp = St3(4.01e-22, 0.01, pp3), Sbp = St3(1.6, 0.03, op(3, 1, 1, 7, 14, 1.2)), Sba = St3(151, 0.3, op(3, 2, 4, 6, 12, 1.2));
  const peak = (T, o) => { const kT = KB_MEV * T; let best = 0, bv = -Infinity; for (let E = kT / 4; E < 80 * kT; E *= 1.02) { const v = -E / kT - gamow(E, o); if (v > bv) { bv = v; best = E; } } return best; };
  const interp = (Es, sv, E) => { let i = 0; while (i < Es.length - 2 && Es[i + 1] < E) i++; const f = Math.log(E / Es[i]) / Math.log(Es[i + 1] / Es[i]); return Math.exp(Math.log(sv[i]) * (1 - f) + Math.log(sv[i + 1]) * f); };
  const Stab = (Es, sv, T, o) => { const E = peak(T, o), k = Math.sqrt((2 * o.mu * E) / HBC ** 2), v = (HBC * k) / o.mu; return (interp(Es, sv, E) / v) * k ** 3 * Math.exp(gamow(E, o)); };
  const T3 = 1.57e7, l3 = logRate(T3, pp3), check = [["carbon-12", 6, 12, 1.34], ["nitrogen-14", 7, 14, 1.6], ["oxygen-16", 8, 16, 10]].map(([name, Z, A, S]) => { const o = op(3, 1, 1, Z, A, 1.2); return { name, N: (St3(S, 0.03, o) / Spp) * Math.pow(pp3.mu / o.mu, 1.5) * Math.exp(logRate(T3, o) - l3) * Math.LN2 }; });
  console.log(`ours, the Sun's centre burning half its hydrogen: ${check.map((c) => `${c.name} ${c.N.toPrecision(2)} captures`).join(", ")}`);
  // our Sun's pace in the book's cross-dimension convention (the barrier integral and S̃; ½ of its centre's hydrogen in 4.6 billion years)
  const sun = l3 + Math.log(Spp) - Math.log(1 / 0.35 - 1 / 0.7);
  const both = (f) => { const a = load(f), b = load(f.replace(".json", "-scan.json")); return a && b ? { ...a, rows: [...a.rows, ...b.rows] } : a ?? b; }; // the window's three and the scan's strengths
  const caps = both("MN-capture.json").rows, pfs = ["MN-protonflow.json", "MN-protonflow-c.json"].map(both).filter(Boolean), oaa = { Z1: 2, Z2: 2, mu: 2 * AMU, rn: 2 * Math.pow(4, 0.25), d: 4 };
  const Ts = argv("T")?.map((t) => t * 1e6) ?? [5e6, 7e6, 1e7, 1.2e7, 1.3e7, 1.4e7, 1.5e7, 1.6e7, 1.7e7, 1.8e7, 1.9e7, 2e7, 2.2e7, 2.5e7, 2.8e7, 3e7, 3.5e7, 4e7, 5e7], rows = [], aa = []; // T=<MK,…> overrides
  for (const T of Ts) { const ratios = [];
    for (const pf of pfs) for (const s of PP_S ?? FORCES.MN.s4) for (const rnp of PP_RN ?? [1, 4]) {
      const opp = { ...op(4, 1, 1, 1, 1, 1.0), rn: rnp }, lpp = logRate(T, opp) + Math.log(PP_X), R = (o, S) => (S / Spp) * Math.pow(opp.mu / o.mu, 2) * Math.exp(logRate(T, o) - lpp);
      const own = pf.rows.filter((r) => r.s === s), cap = caps.find((r) => r.s === s), gm = (a) => Math.exp(a.reduce((x, y) => x + Math.log(y), 0) / a.length);
      const Fp = gm(own.map((r) => Stab(r.tp.E, r.tp.sv, T, op(4, 1, 1, 2 * r.k, 4 * r.k, 1.0)) / Sbp)), Fa = gm(own.map((r) => Stab(r.ta.E, r.ta.sv, T, op(4, 2, 4, 2 * r.k, 4 * r.k, 1.0)) / Sba));
      const rp = [], ra = []; for (let Z = 4; Z < Zmax; Z++) { const c = own.find((r) => 2 * r.k === Z), oP = op(4, 1, 1, Z, D(Z), 1.0), oA = op(4, 2, 4, Z, D(Z), 1.0); rp[Z] = R(oP, c ? Stab(c.tp.E, c.tp.sv, T, oP) : Fp * Sbp); ra[Z] = R(oA, c ? Stab(c.ta.E, c.ta.sv, T, oA) : Fa * Sba); }
      const raa = R(oaa, Stab(cap.table.E, cap.table.aa, T, oaa)); ratios.push(raa);
      let net = {}; if (HE) { const a = ASH[String(s)]?.rows.find((r) => r.draw === (pf.compact ? "close" : "loose")); if (!a) throw new Error(`no hydrogen-burning ash at s = ${s}: run ppfusion.mjs sunpace first`);
        const seeds = {}; let Ya = (a.mix.He ?? 0) / 4; for (const [z, x] of Object.entries(a.mix)) if (z !== "He") seeds[z] = x / D(+z); net = { Yp: 0, Ya, seeds, fuel: 1 }; }
      const tr = TRACE ? [] : null, res = BU.burnNetwork({ rp, ra, raa, Zmax, trace: tr, ...net }), mass = {};
      if (tr) { // the climb as it happens: mass fractions when 10, 25, 50, 75, 90 and 99% of the hydrogen is gone
        const mf = (Y) => { let t = Y[0] + 4 * Y[1]; for (let Z = 4; Z <= Zmax; Z++) t += Y[Z - 2] * D(Z); const o = { H: Y[0] / t, He: (4 * Y[1]) / t }; for (let Z = 4; Z <= Zmax; Z++) o[Z] = (Y[Z - 2] * D(Z)) / t; return o; };
        const snaps = [0.1, 0.25, 0.5, 0.75, 0.9, 0.99].map((g) => { const k = tr.findIndex((x) => x.Y[0] <= (1 - g) * 0.75); const m = mf(tr[k].Y); return { burned: g, mass: Object.fromEntries(Object.entries(m).filter(([, v]) => v > 1e-3).map(([z, v]) => [z, +v.toPrecision(3)])) }; });
        traces.push({ T, compact: !!pf.compact, s, rnp, snaps });
        console.log(`  trace ${(T / 1e6).toFixed(2)} MK ${pf.compact ? "close" : "loose"}:\n${snaps.map((x) => `    ${(100 * x.burned).toFixed(0)}% burned: ${Object.entries(x.mass).filter(([, v]) => v > 0.005).map(([z, v]) => `${z} ${(100 * v).toFixed(1)}%`).join(", ")}`).join("\n")}`); } let tot = res.Yp + 4 * res.Ya; for (let Z = 4; Z <= Zmax; Z++) tot += res.Z[Z] * D(Z);
      for (let Z = 4; Z <= Zmax; Z++) if ((res.Z[Z] * D(Z)) / tot > 1e-3) mass[Z] = (res.Z[Z] * D(Z)) / tot;
      rows.push({ T, compact: !!pf.compact, s, rnp, Fp, Fa, shalf: res.shalf, life: lpp + Math.log(Spp) - Math.log(res.shalf), he: (4 * res.Ya) / tot, mass });
      console.log(`${(T / 1e6).toFixed(0)} MK ${pf.compact ? "close" : "loose"} s=${s} p–p ${rnp} fm: helium left ${((400 * res.Ya) / tot).toFixed(0)}%, ${Object.entries(mass).filter(([, v]) => v > 0.01).map(([Z, v]) => `element ${Z} ${(100 * v).toFixed(0)}%`).join(", ")}; pace ${(rows.at(-1).life - sun).toFixed(1)} against the Sun's`); }
    aa.push({ T, lo: Math.min(...ratios), hi: Math.max(...ratios) }); }
  if (HE) { const ig = caps.filter((c) => (PP_S ?? FORCES.MN.s4).includes(c.s)).map((c) => ({ s: c.s, T: c.T, core: c.T.map((t) => BU.massFor(4, t, { mue: 2, mui: 4, G: 1e-20 })) }));
    for (const g of ig) console.log(`s ${g.s}: helium ignites at ${g.T.map((t) => (t / 1e6).toFixed(1)).join("–")} MK, in helium cores from ${g.core.map((m) => m.toFixed(3)).join("–")} × M_Ch`);
    save(`heburn${PP_S ? `-s${PP_S.join("_")}` : ""}.json`, { ignite: ig, rows: rows.map(({ T, compact, s, he, mass }) => ({ T, compact, s, he, mass })) }); process.exit(0); }
  if (TRACE) { save(`hburn-trace${PP_RN ? `-pp${PP_RN.join("_")}` : ""}${PP_X !== 1 ? `x${PP_X}` : ""}${PP_S ? `-s${PP_S.join("_")}` : ""}.json`, { traces }); process.exit(0); } // a trace run leaves the zones' files alone
  save(PP_RN ? `hburn-pp${PP_RN.join("_")}${PP_X !== 1 ? `x${PP_X}` : ""}${PP_S ? `-s${PP_S.join("_")}` : ""}.json` : "hburn.json", { check, sun, aa, rows });
} else if (cmd === "giveback") {
  // what stars give back, from hburn: a star's lifetime sets its core's temperature (the pace against our Sun's centre,
  // x = ln of how many times faster it burns), and its core's make-up follows. Stars give back if they finish before a
  // Sun-like star forms (x ≥ 0, about as old as our galaxy was when ours did) and live no shorter than 1/R of that (R =
  // 10³ or 10⁴: ours run from about 3 million years to 10 billion). Each gives back a fixed share of its mass as core ash,
  // so per interval of ln(lifetime) the weight is M^(2 − α) with M ∝ t^(−1/β): e^(−γx), γ = (α − 2)/β, α the mass
  // function's slope (ours, 2.35, or a top-heavy 1.9) and β the lifetime's (2 or 3; ours about 2.5). All declared.
  const hb = load("hburn.json"), cfg = new Map();
  for (const r of hb.rows) { const k = `${r.compact}|${r.s}|${r.rnp}`; if (!cfg.has(k)) cfg.set(k, []); cfg.get(k).push(r); }
  const choices = []; for (const R of [1e3, 1e4]) for (const [a, b] of [[2.35, 2], [2.35, 3], [1.9, 2], [1.9, 3]]) choices.push({ R, alpha: a, beta: b, gamma: (a - 2) / b });
  const rows = [];
  for (const [k, rs0] of cfg) { const rs = rs0.slice().sort((p, q) => p.life - q.life), [compact, s, rnp] = k.split("|");
    for (const c of choices) { const x1 = Math.log(c.R), mix = {}; let W = 0, cover = 0;
      for (let x = 0; x <= x1 + 1e-9; x += x1 / 400) { const L = hb.sun + x, i = rs.findIndex((r) => r.life >= L); if (i <= 0) continue; const a = rs[i - 1], b = rs[i], f = (L - a.life) / (b.life - a.life), w = Math.exp(-c.gamma * x);
        const zs = new Set([...Object.keys(a.mass), ...Object.keys(b.mass)]), m = {}; let t = 0; for (const z of zs) { m[z] = (a.mass[z] ?? 0) * (1 - f) + (b.mass[z] ?? 0) * f; t += m[z]; }
        if (t <= 0) continue; for (const z of zs) mix[z] = (mix[z] ?? 0) + (w * m[z]) / t; W += w; cover = x; }
      for (const z in mix) mix[z] /= W; rows.push({ compact: compact === "true", s: +s, rnp: +rnp, ...c, cover, mix }); }
    const ex = rows.at(-1); console.log(`${compact === "true" ? "close" : "loose"} s=${s} p–p ${rnp} fm: ${Object.entries(ex.mix).filter(([, v]) => v > 0.02).map(([z, v]) => `${z} ${(100 * v).toFixed(0)}%`).join(", ")} (R ${ex.R}, α ${ex.alpha}, β ${ex.beta}${ex.cover < Math.log(ex.R) - 0.1 ? `, covered to x = ${ex.cover.toFixed(1)}` : ""})`); }
  save("giveback.json", { rows });
} else if (cmd === "heavy") {
  // after hydrogen and helium: the ash's nuclei fusing pairwise. Each element with itself, barrier-only at our oxygen +
  // oxygen's pace (2 billion K, its nuclear factor taken as ours, as the rungs past element 10 are), checked by scaling
  // the same way to our carbon + carbon (burns at 0.6–0.9 billion K); the smallest core that gets that hot; the energy
  // released and what the hot product sheds, from the trusted liquid drops (the cheapest of proton, neutron or helium-4,
  // helium-4 at its exact binding, each costing its separation energy plus 2 kT_nuc, kT_nuc = √(E*/a), a = A/8 per MeV,
  // until it can't). And where the burning ends: once kT reaches about a thirtieth of the binding per nucleon (our
  // silicon burning: 8.8 MeV, 3.4 billion K) light rearranges nuclei into equilibrium, which with equal protons and
  // neutrons ends at the drop's N = Z binding peak, mass 4a_s/(3a_c)
  const AMU = 931.494, op = (d, Z, A, r0) => ({ Z1: Z, Z2: Z, mu: (A / 2) * AMU, rn: 2 * r0 * Math.pow(A, 1 / d), d }), tgt = logRate(2e9, op(3, 8, 16, 1.2));
  const Tfor = (o) => { let lo = 1e7, hi = 1e12; for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (logRate(m, o) < tgt) lo = m; else hi = m; } return Math.sqrt(lo * hi); };
  const check = Tfor(op(3, 6, 12, 1.2)), N = (await import("../js/nucleidata.js")).NUCLEI, drops = Object.keys(FORCES).flatMap((f) => N.forces[f].drops.filter((x) => x.well.trusted).map((x) => ({ f, ...x })));
  const HE = Object.fromEntries(Object.keys(FORCES).flatMap((f) => (N.forces[f].he ?? []).filter((h) => h.d === 4 && h.A === 4).map((h) => [`${f}|${h.s}|${h.b}`, -h.E])));
  const B = (x, A, Z) => (A <= 0 || Z < 0 || Z > A ? -Infinity : x.av * A - x.as * A ** 0.75 - (x.ac * Z * (Z - 1)) / A ** 0.25 - (x.aa * (A - 2 * Z) ** 2) / A);
  const shed = (x, Z, A, E) => { const out = { p: 0, n: 0, a: 0 }, Ba = HE[`${x.f}|${x.s}|${x.b}`];
    for (;;) { const kt = Math.sqrt(Math.max(E, 0) / (A / 8)), c = [["p", B(x, A, Z) - B(x, A - 1, Z - 1), 1, 1], ["n", B(x, A, Z) - B(x, A - 1, Z), 1, 0], ["a", B(x, A, Z) - B(x, A - 4, Z - 2) - Ba, 4, 2]].map(([k, S, dA, dZ]) => [k, S + 2 * kt, dA, dZ]).sort((p, q) => p[1] - q[1]);
      const [k, cost, dA, dZ] = c[0]; if (cost > E) return { Z, A, ...out }; E -= cost; A -= dA; Z -= dZ; out[k]++; } };
  const rows = [];
  for (const Z of [8, 9, 10, 11, 12, 13, 14, 16, 20]) { const A = Z % 2 ? 2 * Z + 1 : 2 * Z, T = Tfor(op(4, Z, A, 1.0)), m = BU.massFor(4, T, { mue: 2, mui: A, G: 1e-20 });
    const per = drops.map((x) => { const Q = B(x, 2 * A, 2 * Z) - 2 * B(x, A, Z); return { s: x.s, b: x.b, Q, end: shed(x, 2 * Z, 2 * A, Q) }; });
    rows.push({ Z, A, T, m, per }); console.log(`element ${Z} + itself: ${(T / 1e9).toFixed(2)} billion K, core ${m.toFixed(3)} M_Ch, Q ${Math.min(...per.map((p) => p.Q)).toFixed(0)}–${Math.max(...per.map((p) => p.Q)).toFixed(0)} MeV, ends as element ${[...new Set(per.map((p) => p.end.Z))].join("/")}`); }
  const peaks = drops.map((x) => { const A = Math.round((4 * x.as) / (3 * x.ac)), Z = Math.round(A / 2), ba = B(x, A, Z) / A; return { f: x.f, s: x.s, b: x.b, A, Z, ba, Tnse: (ba / 30) / KB_MEV }; });
  console.log(`ours, carbon + carbon scaled: ${(check / 1e9).toFixed(2)} billion K; the end: ${peaks.map((p) => `element ${p.Z} (mass ${p.A}, ${p.ba.toFixed(1)} MeV, equilibrium from ${(p.Tnse / 1e9).toFixed(0)} billion K)`).join("; ")}`);
  save("heavy.json", { check, rows, peaks });
} else if (cmd === "runaway") {
  // what lighting the ash does to a core: at the first radius where a contracting core of m × M_Ch reaches the ash's
  // temperature (heavy), how degenerate its electrons are (Fermi energy over kT: well above 1, pressure ignores
  // temperature and burning runs away, as in our white dwarfs that explode) and how tightly it's bound, per nucleon
  // (|W̃| G M m_u/(M̃² R) from the gas polytrope burning.js uses; G drops out). Ours as the check: carbon at 0.6 billion K.
  // And the energy each stage releases per nucleon, ours against 4D's: the ash's binding (trusted drops at elements
  // 10–12, Brink's pxygen-20), the ash fusing (heavy's Q over its nucleons), equilibrium's end (heavy's peaks)
  const SIc = { hbar: 1.054571817e-34, c: 2.99792458e8, me: 9.1093837015e-31, mu: 1.66053906660e-27, k: 1.380649e-23 }, MEV = 1.602176634e-13, VD = { 3: (4 * Math.PI) / 3, 4: Math.PI ** 2 / 2 };
  const { polytrope } = await import("../js/stars.js"), PL = { 3: polytrope("newton", 1.5, { N: 300 }), 4: polytrope("pinned4", 2, { N: 300 }) };
  const ignite = (d, m, T, { mue = 2, mui, G }) => { const M = m * BU.chandraMass(d, { G, mue }), Mt = PL[d].M, Rc = Math.pow(M / (Mt * mue * SIc.mu * (SIc.me * SIc.c / SIc.hbar) ** d), 1 / d);
    for (let i = 30; i >= -12; i -= 0.05) { const R = Rc * Math.pow(10, i / 6); if (BU.coreT(d, M, R, { G, mue, mui }) < T) continue;
      const ne = M / (Mt * R ** d) / (mue * SIc.mu), pF = 2 * Math.PI * SIc.hbar * Math.pow(ne / (2 * VD[d]), 1 / d), EF = Math.sqrt((pF * SIc.c) ** 2 + (SIc.me * SIc.c ** 2) ** 2) - SIc.me * SIc.c ** 2;
      return { m, psi: EF / (SIc.k * T), bind: (Math.abs(PL[d].W) * G * M * SIc.mu) / (Mt * Mt * R) / MEV }; } return { m, psi: null, bind: null }; };
  const ms = [0.9999, 1.01, 1.1, 1.5, 2], ours = [0.75, 0.9, 1.1, 1.5, 2].map((m) => ignite(3, m, 6e8, { mui: 12, G: 6.6743e-11 })), hv = load("heavy.json");
  const d4 = hv.rows.filter((r) => r.Z <= 12).map((r) => ({ Z: r.Z, A: r.A, T: r.T, Qn: r.per.map((p) => p.Q / (2 * r.A)), cores: ms.map((m) => ignite(4, m, r.T, { mui: r.A, G: 1e-20 })) }));
  for (const r of d4) console.log(`element ${r.Z} ash at ${(r.T / 1e9).toFixed(1)} billion K, ${Math.min(...r.Qn).toFixed(1)}–${Math.max(...r.Qn).toFixed(1)} MeV per nucleon: ${r.cores.map((c) => `${c.m}: Fermi/kT ${c.psi?.toFixed(1)}, bound ${c.bind?.toFixed(2)}`).join("; ")}`);
  console.log(`ours, carbon: ${ours.map((c) => `${c.m}: ${c.psi?.toFixed(1)}, ${c.bind?.toFixed(3)}`).join("; ")}`);
  const N = (await import("../js/nucleidata.js")).NUCLEI, drops = Object.keys(FORCES).flatMap((f) => N.forces[f].drops.filter((x) => x.well.trusted)), Bd = (x, A, Z) => x.av * A - x.as * A ** 0.75 - (x.ac * Z * (Z - 1)) / A ** 0.25 - (x.aa * (A - 2 * Z) ** 2) / A;
  const ashDrop = drops.flatMap((x) => [[10, 20], [11, 23], [12, 24]].map(([Z, A]) => Bd(x, A, Z) / A));
  const br = ["1p4002", "1p5152", "1p8909"].map((t) => load(`brink-4-${t}-1p4-5.json`)).filter(Boolean).map((x) => ({ s: x.s, ba: -x.E["480"] / 20 }));
  const hb = load("hburn.json"), cfg = {}; for (const r of hb.rows) (cfg[`${r.compact}${r.s}${r.rnp}`] ??= []).push(r);
  const nu = Object.values(cfg).map((rs) => { const a = rs.find((r) => r.T === 1.5e7), b = rs.find((r) => r.T === 2e7); return a && b ? (b.life - a.life) / Math.log(b.T / a.T) : null; }).filter((x) => x !== null);
  const energy = { ours: { H: 6.7, He: [0.61, 0.91], late: 0.8, total: 8.79 }, ash: [Math.min(...ashDrop), Math.max(...ashDrop)], brink: br, rock: [Math.min(...d4.flatMap((r) => r.Qn)), Math.max(...d4.flatMap((r) => r.Qn))], peak: hv.peaks.map((p) => p.ba), nu: [Math.min(...nu), Math.max(...nu)] };
  console.log(`energy per nucleon: ash ${energy.ash.map((x) => x.toFixed(1)).join("–")} (Brink pxygen-20 ${br.map((b) => `${b.s}: ${b.ba.toFixed(1)}`).join(", ")}), ash fusing ${energy.rock.map((x) => x.toFixed(1)).join("–")}, peak ${Math.min(...energy.peak).toFixed(1)}–${Math.max(...energy.peak).toFixed(1)}; burning ∝ T^${energy.nu.map((x) => x.toFixed(0)).join("–")}`);
  save("runaway.json", { ours, ms, d4, energy });
} else if (cmd === "cerburn") {
  // ceryllium burning, where the strong force leaves helium cores that burn to ceryllium-8 (hburn he): ceryllium with
  // itself at heavy's convention (barrier-only at our oxygen + oxygen's pace), then, as runaway does, how degenerate a
  // contracting core is when it first gets that hot and how tightly it is bound per nucleon, against the energy the
  // fusion releases (Q = 2E₂ − E₄ from the ladder). Ours as the check: helium cores lighting at 10⁸ K, which flash near the
  // smallest core that lights (about 0.45 M☉, 0.31 M_Ch) and burn calmly well above it
  const SIc = { hbar: 1.054571817e-34, c: 2.99792458e8, me: 9.1093837015e-31, mu: 1.66053906660e-27, k: 1.380649e-23 }, MEV = 1.602176634e-13, VD = { 3: (4 * Math.PI) / 3, 4: Math.PI ** 2 / 2 };
  const { polytrope } = await import("../js/stars.js"), PL = { 3: polytrope("newton", 1.5, { N: 300 }), 4: polytrope("pinned4", 2, { N: 300 }) };
  const ignite = (d, m, T, { mue = 2, mui, G }) => { const M = m * BU.chandraMass(d, { G, mue }), Mt = PL[d].M, Rc = Math.pow(M / (Mt * mue * SIc.mu * (SIc.me * SIc.c / SIc.hbar) ** d), 1 / d);
    for (let i = 30; i >= -12; i -= 0.02) { const R = Rc * Math.pow(10, i / 6); if (BU.coreT(d, M, R, { G, mue, mui }) < T) continue;
      const ne = M / (Mt * R ** d) / (mue * SIc.mu), pF = 2 * Math.PI * SIc.hbar * Math.pow(ne / (2 * VD[d]), 1 / d), EF = Math.sqrt((pF * SIc.c) ** 2 + (SIc.me * SIc.c ** 2) ** 2) - SIc.me * SIc.c ** 2;
      return { m, psi: EF / (SIc.k * T), bind: (Math.abs(PL[d].W) * G * M * SIc.mu) / (Mt * Mt * R) / MEV }; } return { m, psi: null, bind: null }; };
  const AMU = 931.494, op = (d, Z, A, r0) => ({ Z1: Z, Z2: Z, mu: (A / 2) * AMU, rn: 2 * r0 * Math.pow(A, 1 / d), d }), tgt = logRate(2e9, op(3, 8, 16, 1.2));
  const Tfor = (o) => { let lo = 1e7, hi = 1e12; for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (logRate(m, o) < tgt) lo = m; else hi = m; } return Math.sqrt(lo * hi); };
  const T = Tfor(op(4, 4, 8, 1.0)), mmin = BU.massFor(4, T, { mue: 2, mui: 8, G: 1e-20 }), mHe = BU.massFor(3, 1e8, { mue: 2, mui: 4, G: 6.6743e-11 });
  const ours = [mHe * 1.02, mHe * 1.2, mHe * 1.5, 0.75, 1.1, 2].map((m) => ignite(3, m, 1e8, { mui: 4, G: 6.6743e-11 }));
  console.log(`ours, helium cores at 10⁸ K (smallest ${mHe.toFixed(3)} M_Ch): ${ours.map((c) => `${c.m.toFixed(2)}: Fermi/kT ${c.psi?.toFixed(1)}, bound ${c.bind?.toFixed(3)} MeV`).join("; ")}`);
  const ms = [mmin * 1.02, 0.65, 0.75, 0.9, 0.99, 1.1, 1.5, 2], d4 = ms.map((m) => ignite(4, m, T, { mui: 8, G: 1e-20 }));
  console.log(`4D ceryllium + itself at ${(T / 1e9).toFixed(3)} billion K (smallest core ${mmin.toFixed(3)} M_Ch): ${d4.map((c) => `${c.m.toFixed(2)}: Fermi/kT ${c.psi?.toFixed(1)}, bound ${c.bind?.toFixed(3)} MeV`).join("; ")}`);
  const Q = []; for (const sv of [1.5152, 1.55, 1.6, 1.65, 1.7, 1.75, 1.8, 1.85, 1.8909]) { const E = (N) => load(`MN-ladder-4-${tag(sv)}-${N}.json`)?.E; if (E(2) == null || E(4) == null) continue;
    const q = 2 * E(2) - E(4), Sa16 = E(3) - E(4), Sa12 = E(2) - E(3); Q.push({ s: sv, Q: q, perNucleon: q / 16, Sa16, Sa12, left: q - Sa16 });
    console.log(`s ${sv}: Q ${q.toFixed(0)} MeV (${(q / 16).toFixed(1)} a nucleon); a helium-4 out of the mass-16 costs ${Sa16.toFixed(0)}, leaving ${(q - Sa16).toFixed(0)} in element 6, whose next helium-4 costs ${Sa12.toFixed(0)}`); }
  save("cerburn.json", { T, mmin, ours, oursMin: mHe, ms, d4, Q });
} else if (cmd === "explode") {
  // how far an exploding core burns. Each shell of the core at ignition (runaway's state: the gas polytrope where a
  // contracting core first reaches its ash's temperature) takes the ash's fusing energy as heat, shared by the electrons
  // (Fermi–Dirac), the ions and the light (∝ T^(d+1)); above equilibrium's temperature (heavy's) it ends as this world's
  // iron, above the ash's ignition as the rock row, else unburnt. Every density divided by f first: the expansion before
  // the burning reaches it. Ours as the check and the calibration: a carbon–oxygen white dwarf at the Chandrasekhar mass,
  // 2–3 × 10⁹ g/cm³, 0.8 MeV per nucleon, nickel above 5 billion K, the silicon group above 3.5. Burnt at full density it
  // goes almost wholly to nickel (Arnett 1969); real ones make about 0.6 M☉ of nickel of 1.4, which f ≈ 30–100 brackets,
  // the pre-expansion delayed-detonation models find. The same f is taken for 4D (declared)
  const SI = { hbar: 1.054571817e-34, c: 2.99792458e8, me: 9.1093837015e-31, mu: 1.66053906660e-27, k: 1.380649e-23 }, MEV = 1.602176634e-13;
  const { polytrope } = await import("../js/stars.js");
const SD = { 3: 4 * Math.PI, 4: 2 * Math.PI ** 2 }, VD = { 3: (4 * Math.PI) / 3, 4: Math.PI ** 2 / 2 }, ZETA = { 4: Math.PI ** 4 / 90, 5: 1.0369277551 }, GAM = { 4: 6, 5: 24 };
const PLd = { 3: polytrope("newton", 1.5, { N: 300 }), 4: polytrope("pinned4", 2, { N: 300 }) };
// the electrons' kinetic energy density at n_e and T (Fermi–Dirac, relativistic), as burning.js's pressure
const EC = (d) => ((2 * SD[d]) / (2 * Math.PI * SI.hbar) ** d) * (SI.me * SI.c) ** d;
function eEnergy(d, ne, T) { const th = (SI.k * T) / (SI.me * SI.c ** 2), A = EC(d), N = 160;
  const integ = (mu, wantE) => { const emax = Math.max(mu, 0) + 60 * th, xmax = Math.sqrt((emax + 1) ** 2 - 1); let s = 0;
    for (let i = 0; i < N; i++) { const x = (xmax * (i + 0.5)) / N, e = Math.sqrt(1 + x * x) - 1, z = (e - mu) / th, f = z > 700 ? 0 : 1 / (Math.exp(z) + 1); s += (wantE ? e : 1) * x ** (d - 1) * f; } return s * (xmax / N); };
  const t = ne / A; let lo = -200 * th - 1, hi = 200; for (let it = 0; it < 60; it++) { const m = (lo + hi) / 2; if (integ(m, false) < t) lo = m; else hi = m; }
  return A * SI.me * SI.c ** 2 * integ((lo + hi) / 2, true); }
const uRad = (d, T) => (((d - 1) * SD[d] * GAM[d + 1] * ZETA[d + 1]) / (2 * Math.PI * SI.hbar * SI.c) ** d) * (SI.k * T) ** (d + 1);
// energy per nucleon (J) at nucleon density n
const Eper = (d, n, T, mue, A) => (eEnergy(d, n / mue, T) + uRad(d, T)) / n + ((d / 2) * SI.k * T) / A;
const Tburnt = (d, n, T0, Q, mue, A) => { const tgt = Eper(d, n, T0, mue, A) + Q * MEV; let lo = T0, hi = 1e13; for (let i = 0; i < 60; i++) { const m = Math.sqrt(lo * hi); if (Eper(d, n, m, mue, A) < tgt) lo = m; else hi = m; } return Math.sqrt(lo * hi); };
// the core at ignition: first radius at which a contracting core of m × M_Ch reaches Tign
function core(d, m, Tign, { mue = 2, mui, G }) { const M = m * BU.chandraMass(d, { G, mue }), Mt = PLd[d].M, Rc = Math.pow(M / (Mt * mue * SI.mu * (SI.me * SI.c / SI.hbar) ** d), 1 / d);
  for (let i = 30; i >= -12; i -= 0.05) { const R = Rc * Math.pow(10, i / 6); if (BU.coreT(d, M, R, { G, mue, mui }) >= Tign) return { M, R, rhoc: M / (Mt * R ** d) }; } return null; }
// shells: mass share in each class, with every density divided by f (the expansion before the burning reaches it)
function layers(d, c, { Q, A, mue = 2, Tign, cuts, f = 1 }) { const P = PLd[d], n = P.r.length, w = P.rho.map((rho, i) => rho * P.r[i] ** (d - 1)), W = w.reduce((a, b) => a + b, 0), out = cuts.map(() => 0);
  for (let i = 0; i < n; i++) { if (P.rho[i] <= 0) continue; const nn = (c.rhoc * P.rho[i]) / f / SI.mu, T0 = Tign * Math.pow(P.rho[i], 1 / P.n), Tb = Tburnt(d, nn, T0, Q, mue, A); let k = cuts.findIndex((t) => Tb >= t); if (k < 0) k = cuts.length - 1; out[k] += w[i] / W; }
  return out; }
  const M3 = 0.9999 * BU.chandraMass(3, { G: 6.6743e-11, mue: 2 }), fs = [1, 30, 100], ours = [];
  for (const rc of [2e12, 3e12]) for (const f of fs) { const L = layers(3, { M: M3, rhoc: rc }, { Q: 0.8, A: 14, Tign: 6e8, cuts: [5e9, 3.5e9, 0], f }); ours.push({ rhoc: rc, f, nickel: L[0], si: L[1], unburnt: L[2] }); }
  console.log(`ours: ${ours.map((o) => `${o.rhoc / 1e12}e9 ÷${o.f}: nickel ${(100 * o.nickel).toFixed(0)}%, silicon ${(100 * o.si).toFixed(0)}%`).join("; ")}`);
  const hv = load("heavy.json"), Tn = hv.peaks.map((p) => p.Tnse), rows = [];
  for (const r of hv.rows.filter((r) => r.Z >= 9 && r.Z <= 12)) { const Qs = r.per.map((p) => p.Q / (2 * r.A));
    for (const m of [0.9999, 1.01, 1.05, 1.1]) { const c = core(4, m, r.T, { mui: r.A, G: 1e-20 });
      for (const f of [30, 100]) { const lo = layers(4, c, { Q: Math.min(...Qs), A: r.A, Tign: r.T, cuts: [Math.max(...Tn), r.T, 0], f }), hi = layers(4, c, { Q: Math.max(...Qs), A: r.A, Tign: r.T, cuts: [Math.min(...Tn), r.T, 0], f });
        rows.push({ Z: r.Z, m, f, iron: [lo[0], hi[0]], rock: [hi[1], lo[1]], unburnt: [hi[2], lo[2]] });
        console.log(`element ${r.Z} ash, core ${m}, ÷${f}: iron ${(100 * lo[0]).toFixed(0)}–${(100 * hi[0]).toFixed(0)}%, rock row ${(100 * Math.min(hi[1], lo[1])).toFixed(0)}–${(100 * Math.max(hi[1], lo[1])).toFixed(0)}%`); } } }
  save("explode.json", { ours, rows });
} else if (cmd === "starmix") {
  // steps 2–3 from the computed main sequence (js/mainseqdata.js) instead of a declared lifetime slope: each star of each
  // mass has its core temperature and lifetime at gravity G; its core becomes what hburn's zone makes at that temperature
  // (the zone's make-up log-interpolated in T, with hburn's own proton + proton size matched to the star's); the gas gets
  // back the cores of every star that finishes before a Sun-like one forms (life ≤ t_gal: 5, 10 or 20 billion years,
  // declared), each giving back a fixed share of its mass, as many of each mass as ours (2.35) or top-heavy (1.9).
  // Also what the core of a star as long-lived as our Sun turns into, now from its computed core temperature
  const MSQ = (await import("../js/mainseqdata.js")).MAINSEQ, sigmaLensF = (await import("../js/mainseq.js")).sigmaLens, hb = load("hburn.json"), cfgs = new Map();
  for (const r of hb.rows) { const k = `${r.compact}|${r.s}|${r.rnp}`; if (!cfgs.has(k)) cfgs.set(k, []); cfgs.get(k).push(r); }
  for (const v of cfgs.values()) v.sort((a, b) => a.T - b.T);
  const mixAt = (rs, T) => { const Tc = Math.min(Math.max(T, rs[0].T), rs.at(-1).T); let i = rs.findIndex((r) => r.T >= Tc); if (i <= 0) i = 1; const a = rs[i - 1], b = rs[i], f = Math.log(Tc / a.T) / Math.log(b.T / a.T), out = { he: a.he * (1 - f) + b.he * f };
    for (const z of new Set([...Object.keys(a.mass), ...Object.keys(b.mass)])) out[z] = (a.mass[z] ?? 0) * (1 - f) + (b.mass[z] ?? 0) * f; return out; };
  const lerpLog = (rows, key, val, want) => { for (let i = 1; i < rows.length; i++) { const a = rows[i - 1], b = rows[i]; if ((Math.log(a[key]) - Math.log(val)) * (Math.log(b[key]) - Math.log(val)) <= 0) { const f = (Math.log(val) - Math.log(a[key])) / (Math.log(b[key]) - Math.log(a[key])); return Math.exp(Math.log(a[want]) * (1 - f) + Math.log(b[want]) * f); } } return null; };
  const out = [];
  for (const run of MSQ.runs.filter((r) => (r.ff ?? 0) === 1)) { const rows = run.rows.slice().sort((a, b) => a.m - b.m), mine = [...cfgs.entries()].filter(([k]) => k.endsWith(`|${run.rnp}`));
    const sunT = lerpLog(rows, "life", 1e10, "Tc"), sun = sunT ? mine.map(([k, rs]) => ({ k, mix: mixAt(rs, sunT) })) : null;
    const choices = [];
    for (const tgal of [5e9, 1e10, 2e10]) for (const alpha of [2.35, 1.9]) {
      const back = rows.filter((r) => r.life <= tgal); if (back.length < 2) { choices.push({ tgal, alpha, none: true, first: Math.min(...rows.map((r) => r.life)) }); continue; }
      const mmin = lerpLog(rows, "life", tgal, "m") ?? back[0].m, pts = [{ m: mmin, Tc: lerpLog(rows, "m", mmin, "Tc") ?? back[0].Tc }, ...back.filter((r) => r.m > mmin).map((r) => ({ m: r.m, Tc: r.Tc }))];
      for (const [k, rs] of mine) { const mix = {}; let W = 0;
        for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = 8; for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, m = Math.exp(Math.log(a.m) * (1 - t) + Math.log(b.m) * t), T = Math.exp(Math.log(a.Tc) * (1 - t) + Math.log(b.Tc) * t), w = m ** (2 - alpha) * (Math.log(b.m / a.m) / n), x = mixAt(rs, T);
          const heavy = Object.entries(x).filter(([z]) => z !== "he"), tot = heavy.reduce((u, [, v]) => u + v, 0); if (tot <= 0) continue; for (const [z, v] of heavy) mix[z] = (mix[z] ?? 0) + (w * v) / tot; W += w; } }
        for (const z in mix) mix[z] /= W; choices.push({ tgal, alpha, k, mmin, Tlo: pts[0].Tc, Thi: pts.at(-1).Tc, mix }); } }
    // the heaviest star light can hold (4D Eddington: L_Edd = 2π² c G M R/κ, scattering at the surface, a floor on L/L_Edd),
    // extrapolated from the top of the sequence (L ∝ M^p against L_Edd ∝ M), and its life
    const top = rows.at(-1), lo3 = rows.at(-3), kap = sigmaLensF(top.Teff) * (1.75 / 2) / 1.66053906660e-27, LE = 2 * Math.PI ** 2 * 2.99792458e8 * 6.6743e-11 * run.Grel * top.M * top.R / kap;
    const p = Math.log(top.L / lo3.L) / Math.log(top.m / lo3.m), q = Math.log(top.life / lo3.life) / Math.log(top.m / lo3.m), mEdd = top.m * (LE / top.L) ** (1 / (p - 1)), edd = { ratio: top.L / LE, m: mEdd, life: top.life * (mEdd / top.m) ** q };
    out.push({ Grel: run.Grel, rnp: run.rnp, sunT, sun, choices, edd });
    const ex = choices.find((c) => c.tgal === 1e10 && c.alpha === 2.35 && !c.none);
    console.log(`G ${run.Grel} p–p ${run.rnp} fm: Sun-long core ${sunT ? (sunT / 1e6).toFixed(1) + " MK" : "none"}; given back by 10 Gyr ${ex ? `from ${ex.mmin.toFixed(2)} M_Ch (cores ${(ex.Tlo / 1e6).toFixed(0)}–${(ex.Thi / 1e6).toFixed(0)} MK): ${Object.entries(ex.mix).filter(([, v]) => v > 0.03).map(([z, v]) => `${z} ${(100 * v).toFixed(0)}%`).join(", ")}` : "nothing (the first stars finish after " + (choices.find((c) => c.none)?.first ?? 0).toExponential(1) + " years)"}`); }
  save("starmix.json", out);
} else if (cmd === "cores") {
  // the heavy cores, from the main sequence: a star's ash core is its stirred core (mainseqdata's qcc), grown by shell
  // burning afterwards by g = 1, 1.5 or 2 (declared). A core that reaches the Chandrasekhar mass lights its ash and
  // explodes (runaway), burning as explode found at the limit itself (its 0.9999 row): a 4D core reaches its ash's
  // ignition temperature only within 4 × 10⁻⁴ of the limit, so every core that grows to it ignites there. (Until
  // 2026-11-24 the nearest row by the core's paper mass, up to 1.1: cores that cannot stand above the limit, contracting
  // hot to ignition at lower density, which made "a tenth above it, mostly the rock row".) A lighter core stays a dead star, its ash coming back only through winds, a share w = 3% or 30% of it
  // (declared). Over the stars that finish within t_gal (10 billion years), weighted by our mass function or a top-heavy one:
  // what share of the heavy elements the gas gets back is this world's iron, the rock row, or unburnt hydrogen-and-helium
  // ash; which masses explode; and how soon the first explosion comes
  const MSQ = (await import("../js/mainseqdata.js")).MAINSEQ, ex = load("explode.json").rows, hb = load("hburn.json"), out = [];
  const ashZ = (Tc, rnp) => { const rs = hb.rows.filter((r) => r.rnp === rnp && !r.compact && r.s === 1.5152).sort((a, b) => a.T - b.T), r = rs.reduce((p, q) => (Math.abs(Math.log(q.T / Tc)) < Math.abs(Math.log(p.T / Tc)) ? q : p)); const [z] = Object.entries(r.mass).sort((a, b) => b[1] - a[1])[0] ?? ["10"]; return Math.max(9, Math.min(12, +z)); };
  const burn = (Z, mc, f) => { const m = 0.9999, r = ex.find((x) => x.Z === Z && x.m === m && x.f === f); return r ? { iron: (r.iron[0] + r.iron[1]) / 2, rock: (r.rock[0] + r.rock[1]) / 2, unburnt: (r.unburnt[0] + r.unburnt[1]) / 2 } : null; };
  for (const run of MSQ.runs.filter((r) => (r.ff ?? 0) === 1 && r.rows.every((x) => x.qcc !== undefined))) {
    const rows = run.rows.slice().sort((a, b) => a.m - b.m), choices = [];
    for (const g of [1, 1.5, 2]) for (const w of [0.03, 0.3]) for (const alpha of [2.35, 1.9]) for (const f of [30, 100]) {
      let iron = 0, rock = 0, ash = 0, first = Infinity, mExp = null;
      for (let i = 1; i < rows.length; i++) { const a = rows[i - 1], b = rows[i]; for (let k = 0; k < 6; k++) { const t = (k + 0.5) / 6, m = Math.exp(Math.log(a.m) * (1 - t) + Math.log(b.m) * t), lerp = (key) => Math.exp(Math.log(a[key]) * (1 - t) + Math.log(b[key]) * t);
        const life = lerp("life"), qcc = Math.max(1e-6, a.qcc * (1 - t) + b.qcc * t), Tc = lerp("Tc"), wgt = m ** (1 - alpha) * m * (Math.log(b.m / a.m) / 6), mc = g * qcc * m; // per ln m: N ∝ m^(1−α), mass m
        if (life > 1e10) continue;
        if (mc >= 1) { const x = burn(ashZ(Tc, run.rnp), mc, f); if (!x) continue; iron += wgt * qcc * g * x.iron; rock += wgt * qcc * g * x.rock; ash += wgt * qcc * g * x.unburnt; first = Math.min(first, life); mExp = mExp === null ? m : Math.min(mExp, m); }
        else ash += wgt * qcc * g * w; } }
      const tot = iron + rock + ash; choices.push({ g, w, alpha, f, mExp, first: isFinite(first) ? first : null, iron: tot ? iron / tot : 0, rock: tot ? rock / tot : 0, ash: tot ? ash / tot : 0, none: tot === 0 }); }
    const top = rows.at(-1); out.push({ Grel: run.Grel, rnp: run.rnp, qccTop: top.qcc, mTop: top.m, qcc: rows.map((r) => [r.m, r.qcc]), choices });
    const c = choices.find((x) => x.g === 1.5 && x.w === 0.03 && x.alpha === 2.35 && x.f === 100);
    console.log(`G ${run.Grel} p–p ${run.rnp} fm: stirred core ${rows.map((r) => (100 * r.qcc).toFixed(0)).join("/")}% (0.13→5 M_Ch); ${c && !c.none ? `explode from ${c.mExp ? c.mExp.toFixed(2) + " M_Ch" : "none"}${c.first ? ", the first after " + c.first.toExponential(1) + " years" : ""}; heavy elements back: iron ${(100 * c.iron).toFixed(0)}%, rock row ${(100 * c.rock).toFixed(0)}%, ash ${(100 * c.ash).toFixed(0)}%` : "nothing back"}`); }
  save("cores.json", out);
} else if (cmd === "bake") {
  const files = readdirSync(DIR), get = (re) => files.filter((f) => re.test(f)).map(load), cf4 = coulombFactor(4, 300), e2 = 1.43996;
  // the 4D liquid drop for each force, strength and range: bulk from the matter, Coulomb exact, the neutron excess from neutron
  // matter scaled as ours (23.7 of 32 MeV), the surface's effective thickness ours (σ = t a_v ρ₀, t from our a_s = 17.8)
  const T_SURF = (17.8 * Math.cbrt(3 / (4 * Math.PI * 0.16))) / (3 * 16), out = { T_SURF, forces: {} };
  for (const [name, FCx] of Object.entries(FORCES)) {
    const fit = load(`${FCx.pre}fit.json`), mats = get(new RegExp(`^${FCx.pre}matter-`)), hes = get(new RegExp(`^${FCx.pre}he-`)), drops = [];
    if (fit && Math.abs(fit.c / FCx.c - 1) > 0.002) throw new Error(`${name}: the fit (c = ${fit.c}) has moved from nuclear.js's (${FCx.c}): update it, and rerun the light nuclei`);
    for (const s of FCx.s4) for (const b of B_RANGE) {
      const sym = mats.find((m) => m.d === 4 && m.s === s && m.kind === "symmetric"), neu = mats.find((m) => m.d === 4 && m.s === s && m.kind === "neutron"); if (!sym || !fit) continue;
      const c4 = fit.c * Math.PI * b * b, sat = saturation(sym.rows, c4), av = -sat.E, rho0 = sat.rho, r0 = Math.pow(2 / (Math.PI * Math.PI * rho0), 0.25), ac = (cf4 * e2) / r0, as = (4 * T_SURF * av) / r0;
      const Enm = neu ? saturation(neu.rows, c4).at(rho0) : null, aa = Enm === null ? null : (23.7 / 32) * (Enm + av), drop = { s, b, av, rho0, edge: sat.edge, r0, as, ac, aa, Enm };
      if (aa !== null) { const B = (A, Z) => av * A - as * A ** 0.75 - (ac * Z * (Z - 1)) / A ** 0.25 - (aa * (A - 2 * Z) ** 2) / A; let pk = { ba: 0 }; for (let A = 4; A <= 4000; A++) { let bz = 1, bb = -Infinity; for (let Z = 1; Z < A; Z++) { const v = B(A, Z); if (v > bb) { bb = v; bz = Z; } } if (bb / A > pk.ba) pk = { A, Z: bz, ba: bb / A }; } drop.peak = pk; }
      drop.well = wellOf(4, sym.rows, c4); drops.push(drop);
    }
    const ours = mats.find((m) => m.d === 3 && m.kind === "symmetric");
    out.forces[name] = { oursWell: ours && fit ? wellOf(3, ours.rows, fit.c) : null, window: { 3: nucWindow(3, FCx.F), 4: nucWindow(4, FCx.F) }, fit, matter: mats, he: hes, drops, cluster: load(`${FCx.pre}cluster.json`), capture: load(`${FCx.pre}capture.json`), ladder: get(new RegExp(`^${FCx.pre}ladder-`)) };
  }
  // the temperature each helium-4 capture needs (tunnelling through Coulomb and 4D's barrier to one fixed rate, set by our
  // ¹²C(α,γ)¹⁶O burning near 0.2 billion K), onto charge 2k; nuclei of radius r₀ A^(1/d), r₀ 1.2 fm ours, 1.0 fm 4D (its
  // trusted matter's spacing gives 1.0–1.05)
  { const AMU = 931.494, op = (d, k, r0) => { const A2 = 4 * k; return { Z1: 2, Z2: 2 * k, mu: ((4 * A2) / (4 + A2)) * AMU, rn: r0 * (Math.pow(4, 1 / d) + Math.pow(A2, 1 / d)), d }; };
    const target = logRate(2e8, op(3, 3, 1.2)), Tfor = (d, k, r0) => { let lo = 1e6, hi = 1e12; for (let i = 0; i < 70; i++) { const m = Math.sqrt(lo * hi); if (logRate(m, op(d, k, r0)) < target) lo = m; else hi = m; } return Math.sqrt(lo * hi); };
    out.rungs = Array.from({ length: 20 }, (_, i) => ({ Z: 2 * (i + 1), ours: Tfor(3, i + 1, 1.2), d4: Tfor(4, i + 1, 1.0) })); }
  out.brink = get(/^brink-/); out.mass5 = get(/^mass5-/); out.burning = load("burning.json"); out.rungcap = { MT: load("rungcap.json"), MN: load("MN-rungcap.json") }; out.plusone = get(/^plusone-/); out.protonflow = load("MN-protonflow.json"); out.protonflowc = load("MN-protonflow-c.json"); out.hburn = load("hburn.json"); out.giveback = load("giveback.json"); out.heavy = load("heavy.json"); out.runaway = load("runaway.json"); out.explode = load("explode.json"); out.starmix = load("starmix.json"); out.cores = load("cores.json");
  // the first minutes: ours as the check (Y), and 4D at each strength over the baryons per photon and the clock
  out.bbn = { ours: BB.firstMinutes({ d: 3, B: 2.2246 }), etas: [1e-10, 6.1e-10, 1e-8, 1e-6], t1s: [0.01, 0.1, 1.32], grid: [] };
  for (const [name, FCx] of Object.entries(FORCES)) { const cap = load(`${FCx.pre}capture.json`); if (!cap?.rows?.[0]?.table) continue;
    for (const r of cap.rows) for (const eta of out.bbn.etas) for (const t1 of out.bbn.t1s) { const tb = r.table, res = BB.firstMinutes({ d: 4, B: r.deuteronB, eta, t1, aa: { E: tb.E, sv: tb.aa }, pa: { E: tb.E, sv: tb.p } }); out.bbn.grid.push({ force: name, s: r.s, B: r.deuteronB, eta, t1, ...res }); } }
  out.dirac = { 3: criticalZ(3), 4: criticalZ(4, { r0: 1.0, AperZ: 2.3 }), pointZ4: 1.5 / (1 / 137.035999) };
  writeFileSync(new URL("../js/nucleidata.js", import.meta.url), `/* Generated by tools/nuclei.mjs from js/nuclear.js and js/dirac.js; do not edit. Per force (MT: Malfliet–Tjon; MN: Minnesota):
   the strength window, nuclear matter by Brueckner–Hartree–Fock (E2: the two-nucleon part per nucleon, MeV, against ρ in
   fm⁻ᵈ), the three-nucleon fit, light nuclei by diffusion Monte Carlo (with mean-square radii), helium-4 clusters, and the 4D
   liquid drops built on the matter (estimates: the surface's thickness is ours); and where the innermost electron dives. */\nexport const NUCLEI = ${JSON.stringify(out)};\n`);
  console.log(`baked: ${Object.entries(out.forces).map(([k, v]) => `${k} ${v.matter.length} scans, ${v.he.length} light nuclei, ${v.drops.length} drops${v.cluster ? ", clusters" : ""}`).join("; ")}; dirac ${out.dirac[3].toFixed(1)} / ${out.dirac[4].toFixed(1)}`);
} else console.log("usage: nuclei.mjs fit | matter <d> <s> <kind> | he4 <d> <s> <b|none> [A] | cluster | bake   (each optionally ending MN)");
