/* The ending model, rung 3 (2026-12-10): what a collapsed core leaves, and what the collapse releases, in d dimensions.
   Cold catalysed matter at baryon density n: below, nuclei on the drop (the trusted MN s 1.5152 b 1.4 drop in 4D, the
   textbook drop ours; for each n the most bound A, its charge in β-equilibrium with cold relativistic electrons, and past
   drip a neutron gas, the nuclei's own volume excluded); above, uniform β-matter from the book's Minnesota matter scans
   (nucleidata.js MN matter: E2 per nucleon, symmetric and neutron, plus the fitted c ρ², c = fit.c π b² in 4D),
   E(ρ, δ) = E_s + δ² S, S = E_n − E_s, the neutron gas below the scan as a Fermi gas scaled to its first row. The two
   joined at n_t = nt × ρ0 (default 0.5, our textbook's ~0.08/0.16 fm⁻³; the drop has no pressure balance with the gas
   near saturation, so the inner crust's join is declared; nt 0.3–0.7 moves ours' remnants ≤ 8% in mass at fixed h_c).
   The remnant: Newtonian (ours) or pinned (4D) hydrostatics on that EOS by Hachisu's SCF, 200 shells; W = ½∫Φ dm and
   U = Σ e(n) per nucleon (e relative to hydrogen atoms at rest, so E = W + U is the binding against dispersed hydrogen).
   No relativity in either world (the book has no 4D gravity beyond pinned Newton): no maximum mass, and ours' remnants
   are Newtonian (their binding ~half of the textbook's ~3 × 10⁵³ erg). Densities past the matter scans (4D symmetric
   3.4 ρ0, neutron 1.7 ρ0; ours neutron 1.4 ρ0) are the scans' cubic extrapolation.
     node four/fusion/tools/remnant4.mjs <d> [G=1e-17] [nt=0.5] [s=1.5152] [amax=1600] [hc=<MeV/n,…>] [out=<f.json>]
   **G here is SI** (everywhere else in the programme G is times ours, 6.67e-11 smaller): only MchKg and the radii R carry
   it (checked 2026-12-24, 855 numbers); at the default world's 10⁻¹⁷ × ours multiply R by (6.67e-11)^(−1/3) = 2466: ~3.8 km, not 1.5 m.
   s: a strength with a Minnesota matter scan and a b 1.4 drop (1.4002, 1.5152, 1.8909; only 1.5152's drop is trusted);
   helium-4 from the same strength's computed binding. amax caps the crust's nuclei (a scan limit).
     node four/fusion/tools/remnant4.mjs merge <ours.json> <4d.json> [out=four/papers/p2/data/remnant4.json]
   merge: the energetics at each world's cold limit (hottest4: 1.505 / 1.52 of burning.js's M_Ch), the remnant of that mass
   against the pre-collapse matter (the drop's most bound nucleus at low density), the cost of taking that matter apart
   (to nucleons; to helium-4, ours' measured 28.30 MeV, 4D's computed 73.06), and the inner core M_Ch(Y_e) =
   m_lim (2Y_e)^((d+1)/(d−1)) at trapped Y_e 0.41–0.18: the share of the release the shock spends dissociating the rest. */
import * as BU from "../../atom/js/burning.js";
import { LAWS } from "../../atom/js/stars.js";
const { NUCLEI: N } = await import("../../atom/js/nucleidata.js");
if (process.argv[2] === "merge") { const { readFileSync, writeFileSync } = await import("node:fs"), a = process.argv.slice(3), out = (a.find((x) => x.startsWith("out=")) ?? "out=four/papers/p2/data/remnant4.json").slice(4);
  const worlds = a.filter((x) => !x.includes("=")).map((f) => JSON.parse(readFileSync(f, "utf8"))).map((w) => {
    const mlim = w.d === 4 ? 1.52 : 1.505, s = w.seq.filter((r) => r.conv < 1e-6 && r.rhoc < (w.d === 4 ? 3.4 : 2.5)), i = s.findIndex((r) => r.m >= mlim), f = (mlim - s[i - 1].m) / (s[i].m - s[i - 1].m), Erem = s[i - 1].E + f * (s[i].E - s[i - 1].E);
    const pre = w.nuclei[0], BA = (1 - pre.Ye) * 0.782 - pre.e, toHe = BA - (w.he4 ?? (w.d === 4 ? 73.06 : 28.296)) / 4, release = pre.e - Erem, q = (w.d + 1) / (w.d - 1);
    const inner = [0.41, 0.35, 0.3, 0.25, 0.18].map((Ye) => { const mhc = Math.min(mlim, mlim * (2 * Ye) ** q); return { Ye, innerM: +mhc.toFixed(3), dissShare: +((BA * (mlim - mhc)) / (release * mlim)).toFixed(4) }; });
    return { d: w.d, s: w.s ?? (w.d === 4 ? 1.5152 : 1), he4: w.he4 ?? (w.d === 4 ? 73.06 : 28.296), mlim, pre: { A: pre.A, Z: pre.Z, e: pre.e }, remnantE: +Erem.toFixed(1), release: +release.toFixed(1), toNucleons: +BA.toFixed(2), toHe4: +toHe.toFixed(2), ratioN: +(release / BA).toFixed(2), ratioHe: +(release / toHe).toFixed(2), inner, eos: w }; });
  writeFileSync(out, JSON.stringify({ generated: "fusion/tools/remnant4.mjs merge", worlds }) + "\n");
  for (const w of worlds) console.log(`d ${w.d}: from A ${w.pre.A} (e ${w.pre.e}) to the remnant at ${w.mlim}: ${w.remnantE} MeV/n, release ${w.release}; take apart ${w.toNucleons} (nucleons) / ${w.toHe4} (helium-4): ×${w.ratioN} / ×${w.ratioHe}; outer core's dissociation share ${w.inner.map((x) => `Ye ${x.Ye}: M_hc ${x.innerM}, ${(100 * x.dissShare).toFixed(1)}%`).join("; ")}`);
  console.log(`→ ${out}`); process.exit(0); }
const kv = Object.fromEntries(process.argv.slice(3).map((a) => a.split("=")));
const d = +(process.argv[2] ?? 4), F = N.forces.MN, HBC = 197.327, ME = 0.51099895, DM = 0.782, MU = 931.494;
const SI = { hbar: 1.054571817e-34, c: 2.99792458e8, mu: 1.66053906660e-27 }, MEV = 1.602176634e-13, FM = 1e-15;
// ---- nuclear matter
const s = d === 4 ? +(kv.s ?? 1.5152) : 1, cc = d === 4 ? F.fit.c * Math.PI * 1.4 * 1.4 : F.fit.c;
const mat = (kind) => F.matter.find((m) => m.d === d && m.s === s && m.kind === kind).rows.slice().sort((p, q) => p.rho - q.rho);
const interp = (rows) => (rho) => { const x = Math.log(rho), xs = rows.map((r) => Math.log(r.rho)); let i = xs.findIndex((v) => v > x); if (i < 0) i = xs.length - 1; i = Math.min(Math.max(i - 2, 0), xs.length - 4);
  let v = 0; for (let j = i; j < i + 4; j++) { let w = 1; for (let k = i; k < i + 4; k++) if (k !== j) w *= (x - xs[k]) / (xs[j] - xs[k]); v += w * rows[j].E2; } return v + cc * rho * rho; };
const SYM = mat("symmetric"), NEU = mat("neutron"), Es = interp(SYM), En0 = interp(NEU);
const En = (r) => r >= NEU[0].rho ? En0(r) : NEU[0].E2 * (r / NEU[0].rho) ** (2 / d) + cc * r * r;
let rho0 = 0; { let b = Infinity; for (let r = SYM[2].rho; r < SYM.at(-3).rho; r *= 1.001) { const e = Es(r); if (e < b) { b = e; rho0 = r; } } }
// ---- the drop (4D: the trusted MN s 1.5152 b 1.4; ours: the textbook drop)
const x = d === 4 ? F.drops.find((q) => q.s === s && q.b === 1.4) : { av: 15.8, as: 18.3, ac: 0.714, aa: 23.2 }, pw = d === 4 ? [0.75, 0.25] : [2 / 3, 1 / 3];
const B = (A, Z) => x.av * A - x.as * A ** pw[0] - (x.ac * Z * (Z - 1)) / A ** pw[1] - (x.aa * (A - 2 * Z) ** 2) / A;
// ---- electrons, cold, relativistic: per electron kinetic energy and pressure at n_e (fm^-d)
const VD = { 3: (4 * Math.PI) / 3, 4: Math.PI ** 2 / 2 }[d], SD = { 3: 4 * Math.PI, 4: 2 * Math.PI ** 2 }[d];
const pFe = (ne) => 2 * Math.PI * HBC * Math.pow(ne / (2 * VD), 1 / d);
const eint = (pF, f) => { const n = 300; let s = 0; for (let i = 0; i < n; i++) { const p = (pF * (i + 0.5)) / n; s += f(p) * p ** (d - 1); } return ((2 * SD) / (2 * Math.PI * HBC) ** d) * s * (pF / n); };
const EL0 = (ne) => { const pF = pFe(ne), u = eint(pF, (p) => Math.sqrt(p * p + ME * ME) - ME), P = eint(pF, (p) => (p * p) / (d * Math.sqrt(p * p + ME * ME))); return { e: u / ne, P, mu: Math.sqrt(pF * pF + ME * ME) - ME }; };
const ELT = []; for (let lg = -16; lg <= 1; lg += 0.01) ELT.push({ lg, ...EL0(10 ** lg) });
const EL = (ne) => { if (ne <= 0) return { e: 0, P: 0, mu: 0 }; const x = (Math.log10(ne) + 16) / 0.01, i = Math.min(Math.max(Math.floor(x), 0), ELT.length - 2), f = x - i, a = ELT[i], b = ELT[i + 1];
  return { e: Math.exp(Math.log(a.e) * (1 - f) + Math.log(b.e) * f), P: Math.exp(Math.log(a.P) * (1 - f) + Math.log(b.P) * f), mu: a.mu * (1 - f) + b.mu * f }; };
// ---- phases: energy per nucleon (MeV, relative to hydrogen atoms at rest) and pressure (MeV fm^-d) at baryon density n
// nuclei in a sea of electrons and, past drip, of free neutrons (volume the nuclei fill neglected): xg the share of the
// nucleons in the neutron gas
const Pg = (ng) => { if (ng <= 0) return 0; const h = 1e-4; return ng * ng * (En(ng * (1 + h)) - En(ng * (1 - h))) / (2 * h * ng); };
function nucleiAt(n, xg) { let best = { e: Infinity }; const f = 1 - xg, u = (f * n) / rho0; if (u >= 1) return { e: Infinity }; const ng = (xg * n) / (1 - u), eg = xg > 0 ? xg * (En(ng) + DM) : 0;
  const ef = (A, Z) => { const y = Z / A, el = EL(f * y * n); return { e: f * (-B(A, Z) / A + (1 - y) * DM + y * el.e) + eg, A, Z, y: f * y, P: el.P + Pg(ng), mu: el.mu, xg }; };
  let Z = 2; for (let A = 4; A <= (d === 4 ? +(kv.amax ?? 1600) : 400); A += A < 100 ? 1 : 2) { Z = Math.max(1, Math.min(Z, A)); let cur = ef(A, Z);
    for (;;) { const up = Z < A ? ef(A, Z + 1) : { e: Infinity }, dn = Z > 1 ? ef(A, Z - 1) : { e: Infinity }; if (up.e < cur.e) { Z++; cur = up; } else if (dn.e < cur.e) { Z--; cur = dn; } else break; }
    if (cur.e < best.e) best = cur; }
  return best; }
function nucleiPhase(n) { let best = nucleiAt(n, 0); let lo = Math.max(0, 1 - rho0 / n), hi = 0.999; const g = (x) => nucleiAt(n, x).e;
  if (g(lo + 1e-4) < best.e) { for (let i = 0; i < 40; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (g(a) < g(b)) hi = b; else lo = a; } const r = nucleiAt(n, (lo + hi) / 2); if (r.e < best.e) best = r; }
  return best; }
function uniformPhase(n) { const S = En(n) - Es(n); let lo = 0.001, hi = 0.5, f = (y) => { const el = EL(y * n); return Es(n) + (1 - 2 * y) ** 2 * S + (1 - y) * DM + y * el.e; };
  for (let i = 0; i < 80; i++) { const a = lo + (hi - lo) / 3, b = hi - (hi - lo) / 3; if (f(a) < f(b)) hi = b; else lo = a; } const y = (lo + hi) / 2;
  return { e: f(y), y }; }
// pressure of the uniform phase: n² d e/dn at β-equilibrium (the envelope theorem lets y stay fixed)
function uniformP(n, y) { const h = 1e-4, f = (r) => { const el = EL(y * r); return Es(r) + (1 - 2 * y) ** 2 * (En(r) - Es(r)) + (1 - y) * DM + y * el.e; }; return (n * n * (f(n * (1 + h)) - f(n * (1 - h)))) / (2 * h * n); }
// ---- the table
const ns = []; for (let lg = -10; lg <= Math.log10(4 * rho0); lg += 0.025) ns.push(10 ** lg);
const nuc = ns.map((n) => ({ n, ...nucleiPhase(n) })).map((r) => ({ ...r, g: r.e + r.P / r.n }));
const uni = ns.filter((n) => n > 0.2 * rho0).map((n) => { const u = uniformPhase(n), P = uniformP(n, u.y); return { n, e: u.e, y: u.y, P, g: u.e + P / n }; }).filter((r) => r.P > 0);
// the phase at each pressure: the lower Gibbs energy per nucleon g(P) (cold), each table monotone in P
const mono = (tab) => { const o = []; for (const r of tab) if (!o.length || r.P > o.at(-1).P) o.push(r); return o; };
const NUC = mono(nuc), UNI = mono(uni);
const gAtP = (tab, P) => { if (P < tab[0].P || P > tab.at(-1).P) return null; let i = tab.findIndex((q) => q.P >= P); if (i === 0) i = 1; const a = tab[i - 1], b = tab[i], f = Math.log(P / a.P) / Math.log(b.P / a.P); return { g: a.g + f * (b.g - a.g), n: Math.exp(Math.log(a.n) + f * Math.log(b.n / a.n)) }; };
// the crust–core join: the drop's nuclei lack the pressure balance with the gas near saturation (the inner crust's
// hard part), so the join is declared at n_t = nt × ρ0 (default 0.5, our textbook's ~0.08/0.16): uniform matter from
// n_t up, nuclei below at pressures under the uniform phase's there (a first-order jump in density)
const ntF = +(kv.nt ?? 0.5), uT = UNI.find((r) => r.n >= ntF * rho0), Pt = uT.P;
const nT1 = NUC.filter((r) => r.P < Pt).at(-1)?.n, nT2 = uT.n;
const eos = [...NUC.filter((r) => r.P < Pt && r.n < uT.n), ...UNI.filter((r) => r.n >= uT.n)].sort((p, q) => p.P - q.P);
console.log(`d ${d}: ρ0 ${rho0.toFixed(4)}; nuclei → uniform at P ${Pt?.toExponential(3)} MeV fm^-${d}: n ${nT1?.toExponential(3)} → ${nT2?.toFixed(4)} (${(nT2 / rho0).toFixed(2)} ρ0)`);
for (const r of [nuc[0], nuc[Math.floor(nuc.length / 3)], nuc[Math.floor((2 * nuc.length) / 3)], nuc.find((q) => q.n > 0.1 * rho0)]) console.log(`  nuclei at n ${r.n.toExponential(2)}: A ${r.A} Z ${r.Z} (Y ${r.y.toFixed(3)}, gas ${r.xg.toFixed(3)}), e ${r.e.toFixed(2)} MeV, μ_e ${r.mu.toFixed(2)}`);
for (const f of [0.6, 1, 1.5, 2]) { const r = uni.find((q) => q.n >= f * rho0); if (r) console.log(`  uniform at ${f} ρ0: Y ${r.y.toFixed(3)}, e ${r.e.toFixed(2)} MeV, P ${r.P.toFixed(3)}`); }
// ---- the remnant: SCF in r̂ ∈ [0, 1]; h per unit mass (J/kg) = (g(n) − g_surface)/m_u
const gs = eos[0].g, H = eos.map((r) => ({ h: ((r.g - gs) * MEV) / SI.mu, rho: r.n * FM ** -d * SI.mu, n: r.n, e: r.e, P: r.P }));
const rhoOfH = (h) => { if (h <= 0) return 0; let i = H.findIndex((q) => q.h > h); if (i < 0) return H.at(-1).rho; if (i === 0) return H[0].rho; const f = (h - H[i - 1].h) / (H[i].h - H[i - 1].h); return Math.exp(Math.log(H[i - 1].rho) + f * (Math.log(H[i].rho) - Math.log(H[i - 1].rho))); };
const eOfRho = (rho) => { const n = rho / SI.mu * FM ** d; let i = H.findIndex((q) => q.n > n); if (i <= 0) return H[Math.max(i, 0)].e; const f = (n - H[i - 1].n) / (H[i].n - H[i - 1].n); return H[i - 1].e + f * (H[i].e - H[i - 1].e); };
const law = LAWS[d === 4 ? "pinned4" : "newton"], NR = 200, dr = 1 / NR, rr = Float64Array.from({ length: NR }, (_, i) => (i + 0.5) * dr), AREA = d === 4 ? 2 * Math.PI ** 2 : 4 * Math.PI;
const shellV = rr.map((q) => AREA * q ** (d - 1) * dr), Km = new Float64Array(NR * NR); for (let i = 0; i < NR; i++) for (let j = 0; j < NR; j++) Km[i * NR + j] = law.kernel(rr[i], rr[j]);
const Gs = d === 4 ? +(kv.G ?? 1e-17) : 6.674e-11, Mch = BU.chandraMass(d, { G: Gs, mue: 2 }), MSUN = 1.98847e30;
function remnant(hc) { let rho = rr.map((q) => rhoOfH(hc * (1 - q * q))), R = 0, ch = 1;
  for (let it = 0; it < 500 && ch > 1e-9; it++) { const Phi = rr.map((_, i) => { let s = 0; for (let j = 0; j < NR; j++) s += Km[i * NR + j] * rho[j] * shellV[j]; return s; });
    let s1 = 0; for (let j = 0; j < NR; j++) s1 += law.kernel(1, rr[j]) * rho[j] * shellV[j]; const P0 = Phi[0] + (Phi[0] - Phi[1]) / 2;
    const Rdm1 = hc / (Gs * (P0 - s1)); R = Rdm1 ** (1 / (d - 1)); ch = 0;
    const nr = rr.map((_, i) => rhoOfH(Gs * Rdm1 * (Phi[i] - s1))); for (let i = 0; i < NR; i++) { ch = Math.max(ch, Math.abs(nr[i] - rho[i]) / (rho[0] + 1e-300)); rho[i] = 0.6 * rho[i] + 0.4 * nr[i]; } }
  let M = 0, W = 0, U = 0; const Phi = rr.map((_, i) => { let s = 0; for (let j = 0; j < NR; j++) s += Km[i * NR + j] * rho[j] * shellV[j]; return s; });
  // physical potential −G R^(d−1) Φ̂ (kernel of degree −1, dm = ρ V̂ R^d); W = ½ Σ dm Φ
  for (let i = 0; i < NR; i++) { const dm = rho[i] * shellV[i] * R ** d; M += dm; W -= 0.5 * dm * Gs * R ** (d - 1) * Phi[i]; U += (dm / SI.mu) * eOfRho(rho[i]) * MEV; }
  const Nb = M / SI.mu; return { R, M, W: W / Nb / MEV, U: U / Nb / MEV, rhoc: rho[0], conv: ch }; }
console.log(`M_Ch ${(Mch / (d === 3 ? MSUN : 1)).toPrecision(4)} ${d === 3 ? "M_sun" : "kg"}`);
const seq = [];
for (const hcMeV of (kv.hc ? kv.hc.split(",").map(Number) : [60, 80, 100, 120, 140, 160, 180, 200, 240, 320])) { const hc = (hcMeV * MEV) / SI.mu, r = remnant(hc);
  const row = { hc: hcMeV, m: +(r.M / Mch).toPrecision(5), R: +r.R.toPrecision(4), rhoc: +(r.rhoc / SI.mu * FM ** d / rho0).toFixed(3), W: +r.W.toFixed(1), U: +r.U.toFixed(1), E: +(r.W + r.U).toFixed(1), conv: +r.conv.toPrecision(2) }; seq.push(row);
  console.log(`h_c ${hcMeV} MeV/n: R ${row.R} m, M ${row.m} M_Ch, ρc ${row.rhoc} ρ0, W ${row.W} U ${row.U} E ${row.E} MeV/n${r.conv > 1e-6 ? " (not converged)" : ""}`); }
if (kv.out) { const { writeFileSync } = await import("node:fs");
  const he = d === 4 ? -N.forces.MN.he.find((h) => h.d === 4 && h.s === s && h.b === "1.4").E : 28.296;
  writeFileSync(kv.out, JSON.stringify({ d, s, he4: +he.toFixed(2), amax: d === 4 ? +(kv.amax ?? 1600) : 400, G: Gs, MchKg: Mch, nt: ntF, rho0: +rho0.toFixed(4), join: { P: +Pt.toPrecision(4), nBelow: +(nT1 ?? 0).toPrecision(4), nAbove: +nT2.toPrecision(4) },
    nuclei: nuc.filter((_, i) => i % 4 === 0).map((r) => ({ n: +r.n.toPrecision(3), A: r.A, Z: r.Z, Ye: +r.y.toFixed(4), gas: +r.xg.toFixed(3), e: +r.e.toFixed(2), muE: +r.mu.toFixed(2) })),
    uniform: uni.filter((_, i) => i % 2 === 0).map((r) => ({ n: +r.n.toPrecision(4), Ye: +r.y.toFixed(4), e: +r.e.toFixed(2), P: +r.P.toPrecision(4) })), seq }) + "\n"); }
