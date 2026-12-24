/* The ending model, rung 4 (2026-12-11): neutrinos in the collapse, ours and 4D, with the 4D weak force a dial.
   Rungs 1–3 end a 4D core past its cold limit in a collapse to a stable remnant, releasing ~97 MeV a nucleon against 42.5
   to take the infalling band apart (ours 64 against 8.75). Whether anything is thrown off rests on the neutrinos; this
   is the first estimate, the same recipe in both worlds, ours as the check and the yardstick.
   Cross sections in d dimensions (weak.js's G, |M|² = V_ud²(1 + 3g_A²), dΓ = 2πG²|M|²δ(E)d^dp/(2π)^d …):
     absorption ν_e n → p e: σ = G²|M|²Ω_d p_e^(d−2)E_e/(2π)^(d−1) (ours: G²|M|²pE/π, the textbook);
     scattering on a free nucleon (1 + 3g_A²)/4 × G²Ω_d E^(d−1)/(2π)^(d−1); coherent on a nucleus N²/4 of that, weighted
     (1 + cos θ)(1 − cos θ) for transport, form factor exp(−q²R²/(d + 2)), R = r0 A^(1/d) (r0 1.2 fm ours, 1.0 4D).
   Trapping: matter falls in along the cold catalysed composition (remnant4.json's nuclei rows); the inner core
     m_lim(2Y)^((d+1)/(d−1)) uniform at the current density, t_dyn = √(R³/GM), t_diff = dR²κ/(c j_d²) (j_d the first
     zero of the ball's lowest mode: π, 3.8317), E_ν = fE(μ_e + m_e); trapped where t_diff > t_dyn, and Y_L is Y_e there.
     The outer core's dissociation share as remnant4 (release vs toNucleons at that inner core). Catalysed matter
     deleptonizes faster than real infall (captures held at equilibrium), so ours' Y_L 0.33 sits under the textbook ~0.35.
   After the bounce: the neutrinosphere at fhot × the cold remnant's radius at m_lim; accretion Ṁ = fM × (outer core)/t_ff
     at a tenth of the onset density (4D 3 × 10²⁶ kg/m⁴, ours 10¹³ kg/m³), fM fixed once so that ours accretes mdot3 M☉/s
     (default 0.3, the textbook's few hundred ms after bounce) and carried to 4D; L_νe = ¼GMṀ/R_ν (accretion only; the
     core's diffusion luminosity left out in both); T_ν from the d-dimensional Fermi–Dirac flux of one helicity; gain layer
     rg–rs × R_ν (1.5–3), post-shock speed v_ff/β, β = (γ + 1)/(γ − 1), γ = (d + 1)/d; optical depth τ on the layer's
     nucleons. **The layer's free nucleons:** post-shock matter at e = GMm_u/r (cold infall) in equilibrium among nucleons,
     helium-4 and the infalling heavy nucleus (B/A = toNucleons; Y_e 0.5, n and p lumped, ions + light carry the heat);
     only the free nucleons absorb. Ours comes out free nucleons at ~2 MeV (the textbook); 4D a third (the band costs
     1.9× the infall energy at the shock to take apart, ours 0.6×). The heating figure X = absorbed power (1 − e^(−τX_N)
     of L) per nucleon × advection time / binding GMm_u/r_g, i.e. Janka's t_adv/t_heat in this recipe, quoted as X/X_ours:
     a 4D core with X/X_ours ≥ 1 is as near an explosion as ours, on the same recipe. Not modelled: hydrodynamics,
     convection and SASI, the core's own luminosity, ν̄_e and heavy flavours, absorption on nuclei, the trapped lepton
     fraction's evolution, general relativity (neither world has it here).
     node four/fusion/tools/neutrino4.mjs [gx=4,4.5,…] [fE=0.6 fhot=3 rg=1.5 rs=3 mdot3=0.3 r04=1.0 sat=1 free=1]
     node four/fusion/tools/neutrino4.mjs scan [out=four/papers/p2/data/neutrino4.json]
   scan: the base table over G4X 4–7, the crossing G4X (X/X_ours = 1) with each choice moved alone, and the crossing over
   the strong force (remnant4.json's 4D worlds: s 1.4002, 1.5152, 1.8909) × gravity G 10⁻¹¹–10⁻²³. Gravity moves only the
   collapse here: energies per nucleon at the cold limit don't depend on G (M_Ch ∝ G^(−4/3), R ∝ G^(−1/3) at fixed
   density), the column of matter does (∝ G^(−1/3)), so the crossing sits at c + log₁₀(G/10⁻¹⁷)/6 (weaker gravity, weaker force).
   **Two corrections, 2026-12-24.** (1) Units: `G` is now times ours, as everywhere else in the programme (gravity-runs.json,
   the ladders). Until then it was read as SI, so "G 10⁻¹⁷" was gravity 1.5 × 10¹⁰ too strong and every crossing sat
   10.18/6 = 1.70 too high in G4X (5.665 was really 3.97). remnant4.json's own G is SI; only its radii and kilograms carry it.
   (2) The neutrinosphere: at the right gravity the gain layer at 3 × the cold radius is often opaque (τ 64 at the default),
   which the thin-layer picture can't have. `settle(gx, p, cap)` moves R_ν out until the layer's depth is `cap` (never inside
   fhot × cold); farther out the infall is too gentle to free nucleons from the band, and the heating dies. So heating as
   ours is a **window** in G4X, not a half-plane: `scan` writes its edges per strength for cap 0.25 / 0.5 / 1. */
import * as BU from "../../atom/js/burning.js";
import * as W from "../../atom/js/weak.js";
import { readFileSync, writeFileSync } from "node:fs";
const ROOT = new URL("../../", import.meta.url).pathname;
const REM = JSON.parse(readFileSync(ROOT + "papers/p2/data/remnant4.json", "utf8"));
const G_OURS = 6.6743e-11; // p.G is times this
const HBC = 197.327, C = 2.99792458e8, MU = 1.66053906660e-27, MEV = 1.602176634e-13, FM = 1e-15, MSUN = 1.98892e30, MUC2 = 931.494;
const ME = W.ME, QNP = W.Q_NP, VD = { 3: (4 * Math.PI) / 3, 4: Math.PI ** 2 / 2 }, JD = { 3: Math.PI, 4: 3.831706 };
const ZETA = { 4: 1.0823232, 5: 1.0369278 }, GAMMA = { 1: 1, 1.5: Math.sqrt(Math.PI) / 2, 2: 1, 2.5: (3 * Math.sqrt(Math.PI)) / 4, 3: 2, 4: 6, 5: 24 };
export const BASE = { fE: 0.6, fhot: 3, rg: 1.5, rs: 3, mdot3: 0.3, r04: 1.0, sat: true, free: true, s: 1.5152, G: 1e-17 };
const lse = (a) => { const m = Math.max(...a); return m + Math.log(a.reduce((s, x) => s + Math.exp(x - m), 0)); };

// equilibrium among free nucleons (g 4), helium-4 and one heavy nucleus at baryon density nb (fm^-d), T (MeV)
export function nse(d, nb, T, Bal, AH, BH) {
  const lq = (d / 2) * Math.log((MUC2 * T) / (2 * Math.PI * HBC * HBC));
  const parts = (lz) => [Math.log(4) + lq + lz, Math.log(4) + (d / 2) * Math.log(4) + lq + 4 * lz + Bal / T, Math.log(AH) + (d / 2) * Math.log(AH) + lq + AH * lz + BH / T];
  let lo = -5000, hi = 50; for (let k = 0; k < 200; k++) { const m = (lo + hi) / 2; if (lse(parts(m)) > Math.log(nb)) hi = m; else lo = m; }
  const p = parts((lo + hi) / 2), tot = lse(p), X = p.map((x) => Math.exp(x - tot)), nPart = nb * (X[0] + X[1] / 4 + X[2] / AH);
  const uRad = (((d - 1) * W.omega(d)) / (2 * Math.PI) ** d) * GAMMA[d + 1] * ZETA[d + 1] * T ** (d + 1) / HBC ** d; // d − 1 polarizations
  const eBind = -((X[1] * Bal) / 4 + (X[2] * BH) / AH), eTh = ((d / 2) * T * nPart + uRad) / nb;
  return { X, eBind, eTh, e: eBind + eTh };
}
// shocked matter: energy per nucleon above the cold heavy nucleus = eAvail
export function shocked(d, nb, eAvail, Bal, AH, BH) {
  let lo = 0.01, hi = 200; for (let k = 0; k < 100; k++) { const T = Math.sqrt(lo * hi); if (nse(d, nb, T, Bal, AH, BH).e + BH / AH > eAvail) hi = T; else lo = T; }
  const T = Math.sqrt(lo * hi); return { T, ...nse(d, nb, T, Bal, AH, BH) };
}

export function world(d, Gw, p = BASE) {
  const w = REM.worlds.find((q) => q.d === d && (d === 3 || q.s === p.s)), G = d === 4 ? p.G * G_OURS : 6.674e-11, sR = d === 4 ? (G / w.eos.G) ** (-1 / 3) : 1, Mest = BU.chandraMass(d, { G, mue: 2 }), mlim = w.mlim, q = (d + 1) / (d - 1);
  const seq = w.eos.seq.filter((r) => r.conv < 1e-6), i = seq.findIndex((r) => r.m >= mlim), f = (mlim - seq[i - 1].m) / (seq[i].m - seq[i - 1].m), Rcold = sR * (seq[i - 1].R + f * (seq[i].R - seq[i - 1].R)); // pinned 4D: R ∝ G^(−1/3) at fixed density
  const L = (FM * HBC) ** (d - 1), OM = W.omega(d); // MeV^-(d−1) → m^(d−1)
  const base = (E) => ((Gw * Gw * OM * E ** (d - 1)) / (2 * Math.PI) ** (d - 1)) * L;
  const sAbs = (E) => { const Ee = E + QNP, pe = Math.sqrt(Ee * Ee - ME * ME); return ((Gw * Gw * W.M2_NEUTRON * OM * pe ** (d - 2) * Ee) / (2 * Math.PI) ** (d - 1)) * L; };
  const sN = (E) => (base(E) * (1 + 3 * W.GA ** 2)) / 4, r0 = d === 4 ? p.r04 : 1.2;
  const sCoh = (E, A, N) => { const R = r0 * A ** (1 / d), n = 200; let s = 0, nrm = 0;
    for (let k = 0; k < n; k++) { const th = (Math.PI * (k + 0.5)) / n, c = Math.cos(th), wgt = Math.sin(th) ** (d - 2), qq = (2 * E * Math.sin(th / 2)) / HBC; s += wgt * (1 + c) * (1 - c) * Math.exp(-(qq * qq * R * R) / (d + 2)); nrm += wgt; }
    return ((N * N) / 4) * base(E) * (s / nrm); };
  const uT = (T) => (((OM / (2 * Math.PI) ** d) * (1 - 2 ** -d) * GAMMA[d + 1] * ZETA[d + 1] * T ** (d + 1)) / (FM * HBC) ** d) * MEV; // J/m^d, one helicity
  const phi = GAMMA[d / 2] / (2 * Math.sqrt(Math.PI) * GAMMA[(d + 1) / 2]); // flux = c φ u
  const avgSig = (T) => { let a = 0, b = 0; for (let k = 0; k < 400; k++) { const E = ((k + 0.5) / 400) * 40 * T, wgt = E ** d / (Math.exp(E / T) + 1); a += wgt * sAbs(E); b += wgt; } return a / b; };
  const meanE = (T) => { let a = 0, b = 0; for (let k = 0; k < 400; k++) { const E = ((k + 0.5) / 400) * 40 * T, wgt = E ** (d - 1) / (Math.exp(E / T) + 1); a += wgt * E; b += wgt; } return a / b; };
  return { d, G, Gw, Mest, mlim, q, Rcold, w, sAbs, sN, sCoh, uT, phi, avgSig, meanE, onset: d === 4 ? 3e26 : 1e13, gamma: (d + 1) / d };
}

export function run(W0, fM = 1, p = BASE) {
  const { d, G, Mest, mlim, q } = W0, rows = W0.w.eos.nuclei.filter((r) => r.n > 1e-9 && r.A < (d === 4 ? 1600 : 400));
  let trap = null;
  for (const r of rows) { const n = r.n * FM ** -d, rho = n * MU, Y = r.Ye, M = mlim * (2 * Y) ** q * Mest, R = (M / (VD[d] * rho)) ** (1 / d), tdyn = Math.sqrt(R ** 3 / (G * M));
    const E = p.fE * (r.muE + ME), nN = (n * (1 - r.gas)) / r.A, kap = nN * W0.sCoh(E, r.A, r.A - r.Z) + n * r.gas * W0.sN(E), tdiff = (d * R * R * kap) / (C * JD[d] ** 2);
    if (tdiff > tdyn) { trap = { n: r.n, rho, Y, E, A: r.A, Z: r.Z }; break; } }
  const YL = trap ? trap.Y : null, mhc = trap ? Math.min(mlim, mlim * (2 * YL) ** q) : 0, share = (W0.w.toNucleons * (mlim - mhc)) / (W0.w.release * mlim);
  const M = mlim * Mest, Rn = p.fhot * W0.Rcold, Rc = (M / (VD[d] * (W0.onset / 10))) ** (1 / d), tff = Math.sqrt(Rc ** 3 / (G * M)), Mdot = (fM * (mlim - mhc) * Mest) / tff;
  const OM = W.omega(d), Lnu = (0.25 * G * M * Mdot) / Rn, flux = Lnu / (OM * Rn ** (d - 1));
  let lo = 0.01, hi = 1000; for (let k = 0; k < 100; k++) { const T = Math.sqrt(lo * hi); if (C * W0.phi * W0.uT(T) < flux) lo = T; else hi = T; }
  const Tn = Math.sqrt(lo * hi), sig = W0.avgSig(Tn), r1 = p.rg * Rn, r2 = p.rs * Rn, eg = (G * M * MU) / r1 / MEV, eS = (G * M * MU) / r2 / MEV;
  const beta = (W0.gamma + 1) / (W0.gamma - 1), vps = Math.sqrt((2 * G * M) / r2) / beta;
  const nGain = Mdot / (OM * r1 ** (d - 1) * vps * MU), tau = nGain * sig * (r2 - r1);
  const Bal = 4 * (W0.w.toNucleons - W0.w.toHe4), AH = d === 4 ? W0.w.pre.A : 56, BH = AH * W0.w.toNucleons, nk = 8; let XN = 0, Tps = 0;
  for (let k = 0; k < nk; k++) { const r = r1 + ((k + 0.5) / nk) * (r2 - r1), v = Math.sqrt((2 * G * M) / r) / beta, nb = (Mdot / (OM * r ** (d - 1) * v * MU)) * FM ** d, s = shocked(d, nb, (G * M * MU) / r / MEV, Bal, AH, BH);
    XN += s.X[0] / nk; Tps += s.T / nk; }
  const tauN = p.free ? tau * XN : tau, absorbed = p.sat ? 1 - Math.exp(-tauN) : tauN, X = (Lnu * absorbed * MU) / (Mdot * eg * MEV);
  return { trap, YL, innerM: mhc, share, Rnu: Rn, Mdot, Lnu, Tnu: Tn, Emean: W0.meanE(Tn), rhoGain: nGain * MU, tau, XN, Tps, eGain: eg, eShock: eS, burden: W0.w.toNucleons / eS, X };
}

export function compare(gxs, p = BASE) {
  const fM = p.mdot3 > 0 ? (p.mdot3 * MSUN) / run(world(3, W.GF, p), 1, p).Mdot : 1, ours = run(world(3, W.GF, p), fM, p);
  return { fM, ours, four: gxs.map((gx) => { const o = run(world(4, W.G4_REF * 10 ** gx, p), fM, p); return { gx, ...o, ratio: o.X / ours.X }; }) };
}
// the same with the neutrinosphere moved out to where the gain layer's depth is cap (never inside p.fhot × the cold radius)
export function settle(gx, p, cap, fM) {
  const at = (f) => { const q = { ...p, fhot: f }; return run(world(4, W.G4_REF * 10 ** gx, q), fM, q); };
  let r = at(p.fhot), f = p.fhot; if (r.tau <= cap) return { ...r, fhot: f };
  let lo = p.fhot, hi = 300; for (let k = 0; k < 18; k++) { const m = Math.sqrt(lo * hi); if (at(m).tau > cap) lo = m; else hi = m; }
  f = hi; r = at(f); return { ...r, fhot: f };
}
// the G4X window where the settled heating is at least ours (null if its peak is under), and the peak
export function heatWindow(p, cap, { lo = 3.4, hi = 5.4, step = 0.1 } = {}) {
  const { fM, ours } = compare([], p), h = (gx) => settle(gx, p, cap, fM).X / ours.X, g = []; for (let x = lo; x <= hi + 1e-9; x += step) g.push([+x.toFixed(3), h(x)]);
  let k = 0; g.forEach((q, i) => { if (q[1] > g[k][1]) k = i; });
  let a = g[Math.max(0, k - 1)][0], b = g[Math.min(g.length - 1, k + 1)][0]; for (let i = 0; i < 9; i++) { const u = a + (b - a) / 3, v = b - (b - a) / 3; if (h(u) < h(v)) a = u; else b = v; }
  const top = (a + b) / 2, peak = h(top), edge = (x0, x1) => { for (let i = 0; i < 10; i++) { const m = (x0 + x1) / 2; if (h(m) >= 1) x0 = m; else x1 = m; } return +((x0 + x1) / 2).toFixed(2); };
  return { cap, peak: +peak.toPrecision(3), at: +top.toFixed(2), window: peak >= 1 ? [edge(top, lo), edge(top, hi)] : null };
}
// the G4X where X/X_ours = 1 (log-linear between grid points)
export function crossing(p = BASE, lo = 3, hi = 6, step = 0.05) {
  const gxs = []; for (let x = lo; x <= hi + 1e-9; x += step) gxs.push(+x.toFixed(3));
  const c = compare(gxs, p).four; for (let i = 1; i < c.length; i++) if (c[i - 1].ratio < 1 && c[i].ratio >= 1) { const a = Math.log(c[i - 1].ratio), b = Math.log(c[i].ratio); return +(c[i - 1].gx + (step * -a) / (b - a)).toFixed(3); }
  return c[0].ratio >= 1 ? -Infinity : Infinity;
}

const r3 = (x) => (x == null ? null : +x.toPrecision(3));
const row = (o) => ({ trapRho: r3(o.trap?.rho), trapA: o.trap?.A ?? null, YL: r3(o.YL), innerM: r3(o.innerM), share: r3(o.share), Mdot: r3(o.Mdot), L: r3(o.Lnu), Tnu: r3(o.Tnu), Emean: r3(o.Emean), rhoGain: r3(o.rhoGain), tau: r3(o.tau), XN: r3(o.XN), Tps: r3(o.Tps), eGain: r3(o.eGain), eShock: r3(o.eShock), burden: r3(o.burden), X: r3(o.X) });
if (import.meta.url === `file://${process.argv[1]}`) {
  const a = process.argv.slice(2), kv = Object.fromEntries(a.filter((x) => x.includes("=")).map((x) => x.split("=")));
  const p = { ...BASE }; for (const k of Object.keys(BASE)) if (kv[k] != null) p[k] = typeof BASE[k] === "boolean" ? kv[k] !== "0" : +kv[k];
  const gxs = (kv.gx ?? "3,3.5,4,4.25,4.5,5,5.197,5.5,6").split(",").map(Number), res = compare(gxs, p), o = res.ours;
  console.log(`fM ${res.fM.toExponential(3)}; ours: trap ρ ${o.trap?.rho.toExponential(2)} kg/m³ (A ${o.trap?.A}), Y_L ${o.YL.toFixed(3)}, inner ${o.innerM.toFixed(3)}, dissociation ${(100 * o.share).toFixed(1)}%; L ${o.Lnu.toExponential(2)} W, T_ν ${o.Tnu.toFixed(2)} ⟨E⟩ ${o.Emean.toFixed(1)} MeV; ρ_gain ${o.rhoGain.toExponential(2)}, τ ${o.tau.toFixed(3)}, X_N ${o.XN.toFixed(2)} at ${o.Tps.toFixed(2)} MeV, burden ${o.burden.toFixed(2)}, X ${o.X.toExponential(3)}`);
  for (const f of res.four) console.log(`4D G4X ${f.gx}: trap ρ ${f.trap ? f.trap.rho.toExponential(2) : "—"} (A ${f.trap?.A}), Y_L ${f.YL?.toFixed(3)}, inner ${f.innerM.toFixed(3)}, dissociation ${(100 * f.share).toFixed(1)}%; L ${f.Lnu.toExponential(2)}, T_ν ${f.Tnu.toFixed(2)} ⟨E⟩ ${f.Emean.toFixed(1)}; τ ${f.tau.toExponential(2)}, X_N ${f.XN.toFixed(2)} at ${f.Tps.toFixed(2)} MeV, burden ${f.burden.toFixed(2)}; X/X_ours ${f.ratio.toFixed(3)}`);
  if (a[0] === "scan") {
    const base = crossing(p); console.log(`crossing G4X ${base}`);
    const moves = [["fE", 0.4], ["fE", 0.8], ["fhot", 2], ["fhot", 4], ["rg", 1.25], ["rg", 2], ["rs", 2.5], ["rs", 4], ["mdot3", 0.1], ["mdot3", 1], ["r04", 0.8], ["r04", 1.2], ["sat", false], ["free", false]];
    const scan = moves.map(([k, v]) => { const x = crossing({ ...p, [k]: v }); console.log(`  ${k}=${v}: ${x}`); return { [k]: v, crossing: x }; });
    // the crossing over the strong force (strengths with a matter scan and a drop) and gravity
    const grid = []; for (const sv of REM.worlds.filter((w) => w.d === 4).map((w) => w.s)) for (const Gv of [1e-11, 1e-14, 1e-17, 1e-20, 1e-23]) {
      const q = { ...p, s: sv, G: Gv }, x = crossing(q, 0.5, 8, 0.1), at = compare([5.197], q).four[0];
      grid.push({ s: sv, G: Gv, crossing: x, atDefault: r3(at.ratio), XN: r3(at.XN), burden: r3(at.burden), share: r3(at.share) }); console.log(`  s ${sv} G ${Gv}: crossing ${x}, default ×${at.ratio.toPrecision(3)}, X_N ${at.XN.toFixed(2)}, burden ${at.burden.toFixed(2)}`); }
    // the window with the neutrinosphere settled, at this G; at another G it shifts by +log₁₀(G/p.G)/6 (checked below)
    const windows = []; for (const sv of REM.worlds.filter((w) => w.d === 4).map((w) => w.s)) for (const cap of [0.25, 0.5, 1]) { const w = heatWindow({ ...p, s: sv }, cap); windows.push({ s: sv, ...w }); console.log(`  s ${sv}, depth ${cap}: peak ×${w.peak} at G4X ${w.at}, window ${w.window ?? "none"}`); }
    const chk = [settle(4.25, p, 0.5, res.fM).X, settle(3.75, { ...p, G: p.G * 1e-3 }, 0.5, res.fM).X]; if (Math.abs(chk[0] / chk[1] - 1) > 0.02) throw new Error(`the window does not shift by a sixth of a decade per decade of G: ${chk}`);
    const D = compare([5.1967], p).four[0], settled = [0.25, 0.5, 1].map((cap) => { const r = settle(5.1967, p, cap, res.fM); return { cap, fhot: r3(r.fhot), XN: r3(r.XN), ratio: r3(r.X / o.X) }; }); console.log(`default: thin-layer ×${D.ratio.toPrecision(3)} at τ ${D.tau.toPrecision(3)}; settled ${JSON.stringify(settled)}`);
    const out = kv.out ?? ROOT + "papers/p2/data/neutrino4.json";
    writeFileSync(out, JSON.stringify({ generated: "fusion/tools/neutrino4.mjs scan", base: p, fM: r3(res.fM), ours: row(o), four: res.four.map((f) => ({ gx: f.gx, ...row(f), ratio: r3(f.ratio) })), crossing: base, scan, grid, windows, default: { gx: 5.1967, tau: r3(D.tau), thin: r3(D.ratio), settled }, corrected: "2026-12-24: G is times ours (it had been read as SI); windows settle the neutrinosphere" }) + "\n");
    console.log(`→ ${out}`);
  }
}
