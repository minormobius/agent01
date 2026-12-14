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
     node four/fusion/tools/he3gap4.mjs svm <d> <s> [n=150] [seed=] out=<f.json>   (the check below; ~1–2 s)
     node four/fusion/tools/he3gap4.mjs merge <files…> [net=<data4.js>] [out=<f>]  → four/papers/p3/data/he3gap4.json
       (nuc4 is the size estimate's gap: from net=, the network before the computed gap, else carried from the file there) */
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

/* The check (added 2026-12-13, after the runs): the same three-body problem by the stochastic variational method, a basis of
   correlated Gaussians exp(−xᵀAx) in the two Jacobi vectors (x₁ = r₁ − r₂, x₂ = r₃ − (r₁ + r₂)/2), every matrix element
   analytic in d dimensions: overlap (π²/det C)^(d/2), C = A + B; kinetic 2d tr(A C⁻¹ B Λ), Λ = diag(ħ²/m_N, ¾ħ²/m_N); a
   Gaussian e^(−m r²) on the pair r = wᵀx, (1 + m wᵀC⁻¹w)^(−d/2); e²/r, e² Γ((d−1)/2)/Γ(d/2) / √(wᵀC⁻¹w). Each function is
   the best of 12 random candidates (pair widths log-uniform on 0.005–3 fm⁻²) by the energy it gives with the ones kept.
   Variational: E is an upper bound, and ⟨e²/r₁₂⟩ in its eigenvector has no mixed-estimate bias. Checked on the deuteron
   (one Jacobi vector; MN's triplet: 2.2020 MeV). */
const HB = 41.47106, WJ = [[1, 0], [0.5, -1], [-0.5, -1]], lgam = (x) => { // ln Γ, Lanczos
  const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgam(1 - x); x -= 1; let a = c[0]; const tt = x + g + 0.5; for (let i = 1; i < 9; i++) a += c[i] / (x + i); return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(tt) - tt + Math.log(a); };
function elem(A, B, d, s) { const C = [A[0] + B[0], A[1] + B[1], A[2] + B[2]], det = C[0] * C[2] - C[1] * C[1], Ci = [C[2] / det, -C[1] / det, C[0] / det]; // [a11, a12, a22]
  const o = (Math.PI ** 2 / det) ** (d / 2), mul = (P, Q) => [P[0] * Q[0] + P[1] * Q[1], P[0] * Q[1] + P[1] * Q[2], P[1] * Q[0] + P[2] * Q[1], P[1] * Q[1] + P[2] * Q[2]]; // full 2×2 of sym × sym
  const ACi = mul(A, Ci), ACiB = [ACi[0] * B[0] + ACi[1] * B[1], ACi[0] * B[1] + ACi[1] * B[2], ACi[2] * B[0] + ACi[3] * B[1], ACi[2] * B[1] + ACi[3] * B[2]];
  const T = 2 * d * (ACiB[0] * HB + ACiB[3] * 0.75 * HB); let V = 0; const q = (w) => w[0] * w[0] * Ci[0] + 2 * w[0] * w[1] * Ci[1] + w[1] * w[1] * Ci[2];
  for (const w of WJ) { const qw = q(w); for (const tm of MN.v.terms) V += (tm.att ? s : 1) * tm.V * (1 + tm.m * qw) ** (-d / 2); }
  const c12 = (E2 * Math.exp(lgam((d - 1) / 2) - lgam(d / 2))) / Math.sqrt(q(WJ[0]));
  return { S: o, H: o * (T + V), C: o * c12 }; }
/* lowest eigenpair of H c = E S c: Cholesky S = LLᵀ, then Jacobi on L⁻¹HL⁻ᵀ; null if S isn't safely positive */
function lowest(S, H, Cm, n) {
  const L = Array.from({ length: n }, () => new Float64Array(n));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let v = S[i][j] / Math.sqrt(S[i][i] * S[j][j]); for (let k = 0; k < j; k++) v -= L[i][k] * L[j][k]; if (i === j) { if (!(v > 1e-11)) return null; L[i][i] = Math.sqrt(v); } else L[i][j] = v / L[j][j]; }
  const sc = (i) => Math.sqrt(S[i][i]), M = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => H[i][j] / (sc(i) * sc(j))));
  const solveL = (Mt) => { for (let c = 0; c < n; c++) for (let i = 0; i < n; i++) { let v = Mt[i][c]; for (let k = 0; k < i; k++) v -= L[i][k] * Mt[k][c]; Mt[i][c] = v / L[i][i]; } };
  solveL(M); const Mt = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => M[j][i])); solveL(Mt); // L⁻¹ H L⁻ᵀ
  const a = Mt, V = Array.from({ length: n }, (_, i) => Float64Array.from({ length: n }, (_, j) => +(i === j)));
  for (let sw = 0; sw < 60; sw++) { let off = 0; for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) off += a[p][q] ** 2; if (off < 1e-22) break;
    for (let p = 0; p < n; p++) for (let q = p + 1; q < n; q++) { if (Math.abs(a[p][q]) < 1e-300) continue; const th = (a[q][q] - a[p][p]) / (2 * a[p][q]), tn = Math.sign(th || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), cs = 1 / Math.sqrt(tn * tn + 1), sn = tn * cs;
      for (let k = 0; k < n; k++) { const x = a[k][p], y = a[k][q]; a[k][p] = cs * x - sn * y; a[k][q] = sn * x + cs * y; }
      for (let k = 0; k < n; k++) { const x = a[p][k], y = a[q][k]; a[p][k] = cs * x - sn * y; a[q][k] = sn * x + cs * y; }
      for (let k = 0; k < n; k++) { const x = V[k][p], y = V[k][q]; V[k][p] = cs * x - sn * y; V[k][q] = sn * x + cs * y; } } }
  let m = 0; for (let i = 1; i < n; i++) if (a[i][i] < a[m][m]) m = i;
  const y = Float64Array.from({ length: n }, (_, i) => V[i][m]); for (let i = n - 1; i >= 0; i--) { let v = y[i]; for (let k = i + 1; k < n; k++) v -= L[k][i] * y[k]; y[i] = v / L[i][i]; } // c = L⁻ᵀ y, in scaled units
  const c = Float64Array.from(y, (v, i) => v / sc(i)); let num = 0, den = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { num += c[i] * Cm[i][j] * c[j]; den += c[i] * S[i][j] * c[j]; }
  return { E: a[m][m], EC: num / den };
}
function svm(d, s, nmax = 80, seed = 1) {
  let st = (seed * 2654435761) >>> 0; const rnd = () => { st ^= st << 13; st >>>= 0; st ^= st >>> 17; st ^= st << 5; st >>>= 0; return st / 4294967296; };
  const cand = () => { const a = WJ.map(() => Math.exp(Math.log(0.005) + rnd() * Math.log(3 / 0.005))); const A = [0, 0, 0]; WJ.forEach((w, k) => { A[0] += a[k] * w[0] * w[0]; A[1] += a[k] * w[0] * w[1]; A[2] += a[k] * w[1] * w[1]; }); return A; };
  const As = [], S = [], H = [], C = [], hist = []; let best = null;
  for (let k = 0; k < nmax; k++) { let pick = null;
    for (let t = 0; t < 12; t++) { const A = cand(), row = As.map((B) => elem(A, B, d, s)), dg = elem(A, A, d, s), n = As.length + 1;
      const Sx = [...S.map((r, i) => [...r, row[i].S]), [...row.map((e) => e.S), dg.S]], Hx = [...H.map((r, i) => [...r, row[i].H]), [...row.map((e) => e.H), dg.H]], Cx = [...C.map((r, i) => [...r, row[i].C]), [...row.map((e) => e.C), dg.C]];
      const r = lowest(Sx, Hx, Cx, n); if (r && (!pick || r.E < pick.r.E)) pick = { A, r, Sx, Hx, Cx }; }
    if (!pick) continue; As.push(pick.A); S.splice(0, S.length, ...pick.Sx); H.splice(0, H.length, ...pick.Hx); C.splice(0, C.length, ...pick.Cx); best = pick.r;
    if ((k + 1) % 10 === 0) hist.push({ n: k + 1, E: +best.E.toFixed(5), EC: +best.EC.toFixed(6) }); }
  return { E: best.E, EC: best.EC, n: As.length, hist };
}

if (cmd === "svm") {
  const [d, s] = pos.map(Number), n = +(kv.n ?? 80), seed = +(kv.seed ?? 1), t = Date.now(), r = svm(d, s, n, seed);
  writeFileSync(kv.out, JSON.stringify({ kind: "svm", d, s, seed, ...r, seconds: Math.round((Date.now() - t) / 1000) }));
  console.log(`svm d ${d} s ${s}: E ${r.E.toFixed(4)} MeV (upper bound), ⟨e²/r₁₂⟩ ${r.EC.toFixed(5)} MeV, ${r.n} functions; ${r.hist.map((h) => `${h.n}: ${h.E.toFixed(3)}/${h.EC.toFixed(4)}`).join(", ")}`);
} else if (cmd === "run") {
  const [d, s, seed] = pos.map(Number), t = Date.now();
  const r = fixedNode({ ...SET(d, s), steps: 30000, equil: 5000, seed, observe: vc(d) }), v = trial(d, s, seed);
  const out = { d, s, seed, E: r.E, Eerr: r.err, r2: r.r2, mixed: r.obs, trial: v, seconds: Math.round((Date.now() - t) / 1000) };
  writeFileSync(kv.out, JSON.stringify(out));
  console.log(`d ${d} s ${s} seed ${seed}: E ${r.E.toFixed(3)} ± ${r.err.toFixed(3)} MeV; E_C mixed ${r.obs.mean.toFixed(4)} ± ${r.obs.err.toFixed(4)}, trial ${v.mean.toFixed(4)} ± ${v.err.toFixed(4)} (${out.seconds} s)`);
} else if (cmd === "merge") {
  const all = pos.map((f) => JSON.parse(readFileSync(f, "utf8"))), runs = all.filter((r) => r.kind !== "svm"), svms = all.filter((r) => r.kind === "svm"), key = (r) => `${r.d}/${r.s}`, by = {};
  for (const r of runs) (by[key(r)] ??= []).push(r);
  const wmean = (xs) => { const w = xs.map((x) => 1 / x.err ** 2), m = xs.reduce((t, x, i) => t + x.mean * w[i], 0) / w.reduce((a, b) => a + b, 0); return { mean: m, err: Math.max(1 / Math.sqrt(w.reduce((a, b) => a + b, 0)), xs.length > 1 ? Math.abs(xs[0].mean - xs[1].mean) / 2 : 0) }; };
  const rows = Object.values(by).map((rs) => { const mixed = wmean(rs.map((r) => r.mixed)), tr = wmean(rs.map((r) => r.trial)), E = wmean(rs.map((r) => ({ mean: r.E, err: r.Eerr })));
    return { d: rs[0].d, s: rs[0].s, seeds: rs.map((r) => r.seed), E, mixed, trial: tr, extrap: { mean: 2 * mixed.mean - tr.mean, err: Math.hypot(2 * mixed.err, tr.err) } }; }).sort((a, b) => a.d - b.d || a.s - b.s);
  const ours = rows.find((r) => r.d === 3); if (!ours) throw new Error("no d = 3 run: ours is the check and the reference");
  /* nuc4 is the size estimate's gap, read from the network as it was before the computed gap (net=, the pre-audit data4.js).
     Without net= it is carried from the file already written, never read from the live network, which now holds the
     computed gap (Astra, 2026-12-14: the old default silently rewrote the historical column). out= writes elsewhere. */
  const OUTF = kv.out ? new URL(kv.out, `file://${process.cwd()}/`) : new URL("../../papers/p3/data/he3gap4.json", import.meta.url);
  const PREV = (() => { try { return JSON.parse(readFileSync(new URL("../../papers/p3/data/he3gap4.json", import.meta.url), "utf8")); } catch { return null; } })();
  const NET = kv.net ? (await import(new URL(kv.net, `file://${process.cwd()}/`).href)).NET4 : null, net = (s) => NET?.[String(s)];
  if (!NET && !PREV) throw new Error("merge: pass net=<the data4.js from before the computed gap> (no earlier he3gap4.json to carry nuc4 from)");
  const four = rows.filter((r) => r.d === 4).map((r) => { const ec = r.extrap.mean, e3 = ours.extrap.mean, ratio = (OURS_GAP * ec) / e3, add = OURS_GAP - e3 + ec;
    const n = net(r.s), B = (k) => n?.species.find((x) => x.key === k)?.B, nucGap = n ? B("1-3") - B("2-3") : null;
    const est = (est) => ({ gap: +est.toFixed(4), Q: +(est - MNH).toFixed(4), open: est > MNH });
    return { s: r.s, Btriton: n ? B("1-3") : (PREV?.four.find((x) => x.s === r.s)?.Btriton ?? null), Emc: r.E, EC: r.extrap, ECmixed: r.mixed, ECtrial: r.trial, overOurs: +(ec / e3).toFixed(4), ratio: est(ratio), additive: est(add), nuc4: nucGap == null ? (PREV?.four.find((x) => x.s === r.s)?.nuc4 ?? null) : est(nucGap),
      // the error on the gap from the Monte Carlo alone (both worlds' E_C), for the ratio estimate
      gapErr: +(OURS_GAP * (ec / e3) * Math.hypot(r.extrap.err / ec, ours.extrap.err / e3)).toFixed(4) }; });
  // the variational check: per world the lowest energy over its seeds (they agree to 10⁻⁴ MeV at 150 functions), its E_C; the
  // same two conventions on it, against the Monte Carlo
  const V = {}; for (const r of svms) { const k = key(r); if (!V[k] || r.E < V[k].E) V[k] = r; }
  const v3 = V["3/1"], check = v3 ? { about: "stochastic variational method (he3gap4.mjs svm): E an upper bound, E_C in its eigenvector; the Monte Carlo's mixed-estimate bias is absent", ours: { E: v3.E, EC: v3.EC, n: v3.n, seeds: svms.filter((r) => r.d === 3).map((r) => r.seed) },
    four: four.map((f) => { const v = V[`4/${f.s}`]; if (!v) return { s: f.s, missing: true }; const ratio = (OURS_GAP * v.EC) / v3.EC, add = OURS_GAP - v3.EC + v.EC;
      // full precision (the adopted gap since 2026-12-14; the threshold must not see rounding)
      return { s: f.s, E: v.E, EC: v.EC, dE: +(f.Emc.mean - v.E).toFixed(4), dEC: +(f.EC.mean / v.EC - 1).toFixed(4), ratio: { gap: ratio, Q: ratio - MNH, open: ratio > MNH }, additive: { gap: add, Q: add - MNH, open: add > MNH } }; }) } : null;
  if (check) check.oursDE = +(ours.E.mean - v3.E).toFixed(4), check.oursDEC = +(ours.extrap.mean / v3.EC - 1).toFixed(4);
  const J = { generated: "four/fusion/tools/he3gap4.mjs", about: "helium-3's Coulomb energy in each world from the mass-3 Monte Carlo, and the 4D ³He–1-3 gap it gives against m_n − m_H (helium-3 captures a plasma electron where Q > 0)", oursGap: OURS_GAP, mnH: +MNH.toFixed(6), ours, four, check };
  if (check) J.adopted = { method: "variational", since: "2026-12-14", why: "Astra's audit: the Monte Carlo's extrapolated E_C is biased in ours (+6.6%, its pair guide's squared overlap with the ground state 0.83), the ratio's denominator; the Monte Carlo's verdict (captures at all eight) stands as the pre-registered decision of 2026-12-13" };
  writeFileSync(OUTF, JSON.stringify(J, null, 1) + "\n");
  console.log(`ours: E ${ours.E.mean.toFixed(3)} MeV (the triton; measured 8.482 with every force, Minnesota alone ~8.4), E_C ${ours.extrap.mean.toFixed(4)} ± ${ours.extrap.err.toFixed(4)} (mixed ${ours.mixed.mean.toFixed(4)}, trial ${ours.trial.mean.toFixed(4)})`);
  for (const r of four) console.log(`4D s ${r.s}: E ${r.Emc.mean.toFixed(3)} (network's 1-3 ${r.Btriton}), E_C ${r.EC.mean.toFixed(4)} ± ${r.EC.err.toFixed(4)} (×${r.overOurs} ours): gap ratio ${r.ratio.gap} ± ${r.gapErr} (Q ${r.ratio.Q}), additive ${r.additive.gap} (Q ${r.additive.Q}), nuc4 ${r.nuc4?.gap.toFixed(3)} (Q ${r.nuc4?.Q})`);
  if (check) { console.log(`check (variational): ours E ${check.ours.E.toFixed(6)} (Monte Carlo ${ours.E.mean.toFixed(3)}), E_C ${check.ours.EC.toFixed(6)} (Monte Carlo's extrapolated ${(100 * check.oursDEC).toFixed(1)}% off)`);
    for (const c of check.four) console.log(`  s ${c.s}: E ${c.E.toFixed(4)} (MC − variational ${c.dE}), E_C ${c.EC.toFixed(5)} (MC ${(100 * c.dEC).toFixed(2)}%), gap ratio ${c.ratio.gap.toFixed(5)} (Q ${c.ratio.Q.toFixed(5)}), additive ${c.additive.gap.toFixed(5)} (Q ${c.additive.Q.toFixed(5)})`); }
} else console.log("usage: he3gap4.mjs run <d> <s> <seed> out=<f> | svm <d> <s> [n=80] [seed=1] out=<f> | merge <files…>");
