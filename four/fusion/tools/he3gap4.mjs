/* Helium-3 against the triton-like 1-3, computed instead of scaled (the helium-3 audit, 2026-12-13).
   nuc4.mjs puts helium-3 below 1-3 by ours' measured ³H − ³He difference, 0.764 MeV, × the 4D nucleus's size against ours
   (helium-4's rms radii). Whether 4D helium-3 captures a plasma electron turns on that number being above m_n − m_H
   (0.782 MeV), so here the protons' Coulomb energy in helium-3 is computed in each world from the same Monte Carlo the
   book's mass-3 binding comes from (atom/js/nuclear.js fixedNode: Minnesota × s, no three-nucleon force, like-pairs
   "same", the he4 command's settings), with ours as the check:
     E_C = ⟨e²/r_pp⟩ in helium-3 (two protons and a neutron; the force is charge-symmetric, so without Coulomb it is the
           mirror of 1-3 and its energy is the triton's), first order in the Coulomb energy. Two estimates:
             mixed     ⟨Ψ_T|V_C|Ψ₀⟩/⟨Ψ_T|Ψ₀⟩ along the diffusion Monte Carlo (two seeds, 30 000 steps of 10⁻⁴)
             trial     ⟨Ψ_T|V_C|Ψ_T⟩ by Metropolis on the same trial function
           and the extrapolated 2·mixed − trial, which cancels the trial function's error to first order (the standard
           correction). In 4D the pinned law is e²/r with ours' α, as the book's nuclear code uses (E2/r in any d).
   The gap in 4D, two ways of carrying ours' non-Coulomb part (charge-symmetry breaking, magnetic terms, ~0.1 MeV in ours):
     ratio      gap₄ = 0.764 × E_C,4 / E_C,3           (everything scales as the Coulomb energy)
     additive   gap₄ = 0.764 − E_C,3 + E_C,4           (the non-Coulomb part carried unscaled)
   and helium-3's atomic capture energy Q = gap₄ − (m_n − m_H): open where positive.
     node four/fusion/tools/he3gap4.mjs run <d> <s> <seed> out=<f.json>     (~5 min)
     node four/fusion/tools/he3gap4.mjs merge <files…>                      → four/papers/p3/data/he3gap4.json */
import { writeFileSync, readFileSync } from "node:fs";
import { fixedNode, MN, E2, mtPot } from "../../atom/js/nuclear.js";
import { ME, Q_NP } from "../../atom/js/weak.js";

const [cmd, ...rest] = process.argv.slice(2), kv = Object.fromEntries(rest.filter((a) => a.includes("=")).map((a) => a.split("="))), pos = rest.filter((a) => !a.includes("="));
const OURS_GAP = 0.764, MNH = Q_NP - ME; // B(³H) − B(³He) measured (AME2020: 8.4818 − 7.7180), and m_n − m_H in MeV (the hydrogen atom's 13.6 eV left out)
const COUNTS = [1, 1, 1, 0]; // p↑ p↓ n↑: helium-3
const vc = (d) => (x) => { let r2 = 0; for (let k = 0; k < d; k++) { const u = x[k] - x[d + k]; r2 += u * u; } return E2 / Math.sqrt(r2); }; // the protons are walkers 0 and 1
const SET = (d, s) => ({ d, counts: COUNTS, V: { v: (x, ss) => mtPot(MN.v, ss)(x) }, s, like: "same", tau: 1e-4, omega: 0.5, three: null, coulomb: false });

/* ⟨V_C⟩ on the trial function: Metropolis on |Ψ_T|², the same trial function fixedNode guides with */
function trial(d, s, seed, n = 2000000, burn = 50000) {
  const T = fixedNode({ ...SET(d, s), steps: 0 }), N = T.n; let st = (seed * 2654435761) >>> 0;
  const rnd = () => { st ^= st << 13; st >>>= 0; st ^= st >>> 17; st ^= st << 5; st >>>= 0; return st / 4294967296; };
  const g = () => Math.sqrt(-2 * Math.log(rnd() || 1e-300)) * Math.cos(2 * Math.PI * rnd());
  let x = new Float64Array(N), lp = null; while (lp == null || !isFinite(lp)) { for (let k = 0; k < N; k++) x[k] = 1.2 * g(); lp = T.lnpsi(x); }
  let step = 0.6, acc = 0, sum = 0, sum2 = 0, cnt = 0; const f = vc(d), B = 20000, blocks = []; let bs = 0, bn = 0;
  for (let i = 0; i < n + burn; i++) { const y = Float64Array.from(x, (v) => v + step * g()), ly = T.lnpsi(y);
    if (ly != null && isFinite(ly) && rnd() < Math.exp(2 * (ly - lp))) { x = y; lp = ly; acc++; }
    if (i < burn) { if (i % 500 === 499) { step *= acc / 500 > 0.5 ? 1.1 : 0.9; acc = 0; } continue; }
    const v = f(x); sum += v; sum2 += v * v; cnt++; bs += v; bn++; if (bn === B) { blocks.push(bs / B); bs = 0; bn = 0; } }
  const mu = sum / cnt, bm = blocks.reduce((a, b) => a + b, 0) / blocks.length;
  return { mean: mu, err: Math.sqrt(blocks.reduce((a, b) => a + (b - bm) ** 2, 0) / (blocks.length * (blocks.length - 1))), samples: cnt };
}

if (cmd === "run") {
  const [d, s, seed] = pos.map(Number), t = Date.now();
  const r = fixedNode({ ...SET(d, s), steps: 30000, equil: 5000, seed, observe: vc(d) }), v = trial(d, s, seed);
  const out = { d, s, seed, E: r.E, Eerr: r.err, r2: r.r2, mixed: r.obs, trial: v, seconds: Math.round((Date.now() - t) / 1000) };
  writeFileSync(kv.out, JSON.stringify(out));
  console.log(`d ${d} s ${s} seed ${seed}: E ${r.E.toFixed(3)} ± ${r.err.toFixed(3)} MeV; E_C mixed ${r.obs.mean.toFixed(4)} ± ${r.obs.err.toFixed(4)}, trial ${v.mean.toFixed(4)} ± ${v.err.toFixed(4)} (${out.seconds} s)`);
} else if (cmd === "merge") {
  const runs = pos.map((f) => JSON.parse(readFileSync(f, "utf8"))), key = (r) => `${r.d}/${r.s}`, by = {};
  for (const r of runs) (by[key(r)] ??= []).push(r);
  const wmean = (xs) => { const w = xs.map((x) => 1 / x.err ** 2), m = xs.reduce((t, x, i) => t + x.mean * w[i], 0) / w.reduce((a, b) => a + b, 0); return { mean: m, err: Math.max(1 / Math.sqrt(w.reduce((a, b) => a + b, 0)), xs.length > 1 ? Math.abs(xs[0].mean - xs[1].mean) / 2 : 0) }; };
  const rows = Object.values(by).map((rs) => { const mixed = wmean(rs.map((r) => r.mixed)), tr = wmean(rs.map((r) => r.trial)), E = wmean(rs.map((r) => ({ mean: r.E, err: r.Eerr })));
    return { d: rs[0].d, s: rs[0].s, seeds: rs.map((r) => r.seed), E, mixed, trial: tr, extrap: { mean: 2 * mixed.mean - tr.mean, err: Math.hypot(2 * mixed.err, tr.err) } }; }).sort((a, b) => a.d - b.d || a.s - b.s);
  const ours = rows.find((r) => r.d === 3); if (!ours) throw new Error("no d = 3 run: ours is the check and the reference");
  const NET = (await import("../data4.js")).NET4, net = (s) => NET[String(s)];
  const four = rows.filter((r) => r.d === 4).map((r) => { const ec = r.extrap.mean, e3 = ours.extrap.mean, ratio = (OURS_GAP * ec) / e3, add = OURS_GAP - e3 + ec;
    const n = net(r.s), B = (k) => n?.species.find((x) => x.key === k)?.B, nucGap = n ? B("1-3") - B("2-3") : null;
    const est = (est) => ({ gap: +est.toFixed(4), Q: +(est - MNH).toFixed(4), open: est > MNH });
    return { s: r.s, Btriton: n ? B("1-3") : null, Emc: r.E, EC: r.extrap, ECmixed: r.mixed, ECtrial: r.trial, overOurs: +(ec / e3).toFixed(4), ratio: est(ratio), additive: est(add), nuc4: nucGap == null ? null : est(nucGap),
      // the error on the gap from the Monte Carlo alone (both worlds' E_C), for the ratio estimate
      gapErr: +(OURS_GAP * (ec / e3) * Math.hypot(r.extrap.err / ec, ours.extrap.err / e3)).toFixed(4) }; });
  const J = { generated: "four/fusion/tools/he3gap4.mjs", about: "helium-3's Coulomb energy in each world from the mass-3 Monte Carlo, and the 4D ³He–1-3 gap it gives against m_n − m_H (helium-3 captures a plasma electron where Q > 0)", oursGap: OURS_GAP, mnH: +MNH.toFixed(6), ours, four };
  writeFileSync(new URL("../../papers/p3/data/he3gap4.json", import.meta.url), JSON.stringify(J, null, 1) + "\n");
  console.log(`ours: E ${ours.E.mean.toFixed(3)} MeV (the triton; measured 8.482 with every force, Minnesota alone ~8.4), E_C ${ours.extrap.mean.toFixed(4)} ± ${ours.extrap.err.toFixed(4)} (mixed ${ours.mixed.mean.toFixed(4)}, trial ${ours.trial.mean.toFixed(4)})`);
  for (const r of four) console.log(`4D s ${r.s}: E ${r.Emc.mean.toFixed(3)} (network's 1-3 ${r.Btriton}), E_C ${r.EC.mean.toFixed(4)} ± ${r.EC.err.toFixed(4)} (×${r.overOurs} ours): gap ratio ${r.ratio.gap} ± ${r.gapErr} (Q ${r.ratio.Q}), additive ${r.additive.gap} (Q ${r.additive.Q}), nuc4 ${r.nuc4?.gap.toFixed(3)} (Q ${r.nuc4?.Q})`);
} else console.log("usage: he3gap4.mjs run <d> <s> <seed> out=<f> | merge <files…>");
