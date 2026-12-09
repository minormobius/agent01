/* The ending, rung 1 (2026-12-09; audit F01 left it open): what a four-dimensional core past the Chandrasekhar mass does.
   Below the limit no hydrostatic core gets hot enough to light its ash (burning.js maxCoreT, ~1.2–1.4 GK at most). Past
   it there is no hottest state: a core of m × M_Ch (m > 1) contracting on burning.js's hot track (the gas polytrope, the
   central temperature from P_c = n_i kT + P_e(n_e, T)) heats without limit, so it reaches every ash's ignition. Where,
   how degenerate, how bound, and whether the burning is stable: along the family of hydrostatic cores of one mass the
   ions' entropy per ion changes by (d/2 − 1/σ) d ln T, σ = d ln T / d ln ρ along the family, so for 0 < σ < 2/d adding
   heat cools the core (negative gravothermal heat capacity: the burning is thermostatted, as in our massive stars'
   cores) and for σ < 0 (a degenerate core cooling as it contracts, the branch below the limit) it heats it (a flash, as
   our helium flash and white-dwarf ignitions). The electrons' entropy, small when degenerate, is left out of the sign.
   Ignition is heavy's convention (each ash element with itself, barrier-only, at our O + O pace at 2 GK; the scratch
   alpha scan's f = 1 values). Also: the census of cores (processed core × growth g, from a yields4-format file), and the
   electron-capture thresholds the network's masses give (odd-odd N = Z nuclei only; m_n − m_p − m_e = 0.782 MeV).
     node four/fusion/tools/collapse4.mjs track Z=<list> [m=<list>] out=<file>     (minutes a Z; run Zs in parallel)
     node four/fusion/tools/collapse4.mjs merge <track files…> [yields=<yields4-format json>]   → papers/p2/data/collapse4.json */
import * as BU from "../../atom/js/burning.js";
import { polytrope, logRate } from "../../atom/js/stars.js";
import { readFileSync, writeFileSync } from "node:fs";
const SI = { hbar: 1.054571817e-34, c: 2.99792458e8, me: 9.1093837015e-31, mu: 1.66053906660e-27, k: 1.380649e-23 }, MEV = 1.602176634e-13, VD4 = Math.PI ** 2 / 2;
const [cmd, ...rest] = process.argv.slice(2), kv = Object.fromEntries(rest.filter((a) => a.includes("=")).map((a) => a.split("=")));
const d = 4, G = 1e-20, AMU = 931.494; // G drops out of every result here (masses in M_Ch); burning.js's convention
// heavy's ignition: element Z with itself, barrier-only, at the pace of our oxygen + oxygen at 2 GK
const op = (dd, Z, A, r0) => ({ Z1: Z, Z2: Z, mu: (A / 2) * AMU, rn: 2 * r0 * Math.pow(A, 1 / dd), d: dd }), tgt = logRate(2e9, op(3, 8, 16, 1.2));
const Tign = (Z, A) => { const o = op(4, Z, A, 1.0); let lo = 1e7, hi = 2e11; for (let i = 0; i < 34; i++) { const m = Math.sqrt(lo * hi); if (logRate(m, o) < tgt) lo = m; else hi = m; } return Math.sqrt(lo * hi); };
const MS = [1.0005, 1.002, 1.01, 1.03, 1.1, 1.3, 1.6, 2, 3];
if (cmd === "track") {
  const P = polytrope("pinned4", 2, { N: 300 }), rows = [];
  for (const Z of kv.Z.split(",").map(Number)) { const A = Z % 2 ? 2 * Z + 1 : 2 * Z, Ti = Tign(Z, A);
    for (const m of (kv.m ? kv.m.split(",").map(Number) : MS)) { const M = m * BU.chandraMass(d, { G, mue: 2 }), Rc = Math.pow(M / (P.M * 2 * SI.mu * (SI.me * SI.c / SI.hbar) ** d), 1 / d);
      const T = (R) => BU.coreT(d, M, R, { G, mue: 2, mui: A });
      let prev = null, hit = null, fell = false;
      for (let i = 36; i >= -24; i -= 0.02) { const R = Rc * Math.pow(10, i / 6), t = T(R); if (prev && t < prev.t) fell = true;
        if (t >= Ti && prev) { let lo = R, hi = prev.R; for (let k = 0; k < 40; k++) { const mid = Math.sqrt(lo * hi); if (T(mid) >= Ti) lo = mid; else hi = mid; }
          const Ri = Math.sqrt(lo * hi), rho = M / (P.M * Ri ** d), ne = rho / (2 * SI.mu), pF = 2 * Math.PI * SI.hbar * Math.pow(ne / (2 * VD4), 1 / d), EF = Math.sqrt((pF * SI.c) ** 2 + (SI.me * SI.c ** 2) ** 2) - SI.me * SI.c ** 2;
          const Pc = (P.K * G * M * M) / (P.M * P.M * Ri ** (d + 1)), e = 1e-3, sigma = (Math.log(T(Ri * (1 - e))) - Math.log(T(Ri * (1 + e)))) / Math.log(((1 + e) / (1 - e)) ** d);
          hit = { rhoc: +rho.toPrecision(4), pF: +(pF / (SI.me * SI.c)).toPrecision(4), EF: +(EF / MEV).toPrecision(4), psi: +(EF / (SI.k * Ti)).toPrecision(4), thermal: +(((rho / (A * SI.mu)) * SI.k * Ti) / Pc).toPrecision(3),
            bind: +((Math.abs(P.W) * G * M * SI.mu) / (P.M * P.M * Ri) / MEV).toPrecision(4), sigma: +sigma.toPrecision(3), stable: sigma > 0 && sigma < 2 / d, dipBefore: fell };
          break; }
        prev = { R, t }; }
      rows.push({ Z, A, Tign: +Ti.toPrecision(5), m, ...hit });
      console.log(`Z ${Z} (${(Ti / 1e9).toFixed(2)} GK) m ${m}: ρc ${hit.rhoc.toExponential(2)}, p_F ${hit.pF} m_ec, E_F/kT ${hit.psi}, thermal ${(100 * hit.thermal).toFixed(1)}%, bound ${hit.bind} MeV/n, σ ${hit.sigma}`); } }
  writeFileSync(kv.out, JSON.stringify({ rows }));
} else if (cmd === "merge") {
  const files = rest.filter((a) => !a.includes("=")), rows = files.flatMap((f) => JSON.parse(readFileSync(f, "utf8")).rows).sort((a, b) => a.Z - b.Z || a.m - b.m);
  const lim = { m: [0.9999], T: [8, 16, 24, 40].map((mui) => ({ mui, T: +BU.maxCoreT(d, 0.9999, { mue: 2, mui, G }).toPrecision(4) })) };
  // the census: each ladder star's processed core (yields4's qcore × m), grown by g
  let census = null; if (kv.yields) { const Y = JSON.parse(readFileSync(kv.yields, "utf8"));
    census = Y.stars.map((x) => ({ s: x.s, m: x.m, core: +(x.qcore * x.m).toPrecision(4), lead: x.lead, ash: x.ashCore, past: [1, 1.25, 1.5].map((g) => +(g * x.qcore * x.m).toPrecision(4)) })); }
  // electron-capture thresholds from the network's masses (data4.js), odd-odd N = Z nuclei, which have a Z − 1 isobar there
  const NET = (await import("../data4.js")).NET4, capture = {};
  for (const s of Object.keys(NET)) { const B = {}; for (const x of NET[s].species) B[`${x.Z}-${x.A}`] = x.B;
    capture[s] = NET[s].species.filter((x) => x.Z >= 6 && B[`${x.Z - 1}-${x.A}`] != null).map((x) => ({ Z: x.Z, A: x.A, MeV: +(x.B - B[`${x.Z - 1}-${x.A}`] + 0.782).toFixed(2) })); }
  const stable = rows.every((r) => r.stable);
  writeFileSync(new URL("../../papers/p2/data/collapse4.json", import.meta.url), JSON.stringify({ about: "generated by fusion/tools/collapse4.mjs: rung 1 of the ending model (sandbox; not yet in the paper). rows: a core of m × M_Ch at the first radius its centre reaches each ash's ignition on the hot track (ρc kg/m⁴, p_F in m_ec, E_F MeV, ψ = E_F/kT, the ions' share of the central pressure, the binding per nucleon MeV, σ = d ln T/d ln ρ along the family; stable when 0 < σ < 2/d). limit: the hottest a core at 0.9999 M_Ch gets, by ion mass. census: each ladder star's processed core (× M_Ch) at growth g 1 / 1.25 / 1.5. capture: electron-capture thresholds (MeV, the electron's kinetic energy) from the network's masses.", G: "drops out", rows, limit: lim, allStable: stable, census, censusFrom: kv.yields ?? null, capture }, null, 1) + "\n");
  console.log(`${rows.length} rows, ${stable ? "every ignition on the rising branch (stable)" : "SOME IGNITION UNSTABLE"}; census ${census?.length ?? 0} stars`);
} else console.log("usage: collapse4.mjs track Z=<list> [m=<list>] out=<file> | merge <files…> [yields=<file>]");
