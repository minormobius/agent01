/* The neutron–proton mass difference in 4D (2026-12-12; PI: "who knew god put all these little cheats in here").
   cno4.mjs found that the deuteron's pep edge (B_d > Δm − m_e) reaches the 4D CNO loop's window if Δm = m_n − m_p falls
   from ours' 1.293 to ~0.9–1.1 MeV. Δm is two parts: the quarks' mass difference (QCD, m_d > m_u: the neutron heavier) and
   the electric self-energy (the proton heavier). In ours they are of the same order with opposite signs (BMW 2015 lattice:
   +2.52(30) QCD, −1.00(16) QED; Gasser–Leutwyler 1982 put the electromagnetic part at 0.76 ± 0.30). 4D keeps our α (the
   book's charge law is the pinned 1/r with ours' fine-structure constant), so the electric part changes only by geometry:
   the same charges spread through four dimensions sit, on average, a different 1/r apart. This tool computes that ratio,
   carries ours' electric part through it, and asks whether CNO follows (a prediction) or needs a smaller quark-mass part
   (a choice).
   Two estimates of the electric part, ours as the check:
     (q) quark Coulomb: E_C = αħc Σ_{i<j} q_i q_j ⟨1/r_ij⟩. The proton's pair charges sum to 0 (4/9 − 2·2/9), the neutron's
         to −1/3 (1/9 − 2·2/9), so E_C(p) − E_C(n) = (1/3) αħc ⟨1/r₁₂⟩, with ⟨r₁₂²⟩ = 3a² for quarks a from the centre.
     (c) a classical charge cloud: the proton's self-energy ½ αħc ⟨1/r₁₂⟩ over two independent points of a cloud of rms
         radius a (⟨r₁₂²⟩ = 2a²); the neutron's ~0.
   For a Gaussian distance in d dimensions ⟨1/r⟩·√⟨r²⟩ = √(d/2) Γ((d−1)/2)/Γ(d/2) (1.382 ours, 1.253 4D); a uniform ball
   is integrated by Monte Carlo as a shape check. Two size conventions for 4D's nucleon (QCD is carried, not solved):
     rms — the same charge radius (0.84 fm);
     axis — the same confinement (a harmonic well has the same width per axis in any d, so ⟨r²⟩ grows as d).
   Not modelled: the magnetic (hyperfine) part (in 4D the spin couples to the field's left half only), the inelastic
   (Cottingham) structure, and whether the quark masses themselves are what 4D carries.
     node four/fusion/tools/nmass4.mjs [a=0.84] [out=four/papers/p3/data/nmass4.json] */
import * as NU from "../../atom/js/nuclear.js";
import * as W from "../../atom/js/weak.js";
import { writeFileSync, readFileSync, mkdirSync } from "node:fs";
const kv = Object.fromEntries(process.argv.slice(2).filter((a) => a.includes("=")).map((a) => a.split("=")));
const AHC = 197.3269804 / 137.035999084, a = +(kv.a ?? 0.84); // MeV fm, fm
const lgam = (x) => { // Lanczos
  const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgam(1 - x);
  x -= 1; let s = c[0]; for (let i = 1; i < g + 2; i++) s += c[i] / (x + i); const t = x + g + 0.5; return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(s); };
const gaussK = (d) => Math.sqrt(d / 2) * Math.exp(lgam((d - 1) / 2) - lgam(d / 2)); // ⟨1/r⟩·√⟨r²⟩, Gaussian distance
// uniform ball: two independent points (cloud) or three with their centre removed (quarks); ⟨1/r12⟩·√⟨r12²⟩ by Monte Carlo
let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-300)) * Math.cos(2 * Math.PI * rnd());
const ballPt = (d) => { const v = Array.from({ length: d }, gauss), n = Math.hypot(...v), r = rnd() ** (1 / d); return v.map((x) => (x / n) * r); };
const ballK = (d, n = 400_000) => { let s1 = 0, s2 = 0; for (let i = 0; i < n; i++) { const p = ballPt(d), q = ballPt(d), r = Math.hypot(...p.map((x, k) => x - q[k])); s1 += 1 / r; s2 += r * r; } return (s1 / n) * Math.sqrt(s2 / n); };
const K = { gauss: { 3: gaussK(3), 4: gaussK(4) }, ball: { 3: ballK(3), 4: ballK(4) } };
// the electric part of m_p − m_n (MeV) for a charge radius a_d
const quark = (k, ad) => (AHC / 3) * k / (Math.sqrt(3) * ad), cloud = (k, ad) => (AHC / 2) * k / (Math.sqrt(2) * ad);
const sizes = { rms: a, axis: a * Math.sqrt(4 / 3) };
const est = {};
for (const shape of ["gauss", "ball"]) for (const [conv, a4] of Object.entries(sizes)) {
  const r = (K[shape][4] / K[shape][3]) * (a / a4); est[`${shape}-${conv}`] = { ratio: +r.toFixed(4), quark3: +quark(K[shape][3], a).toFixed(4), cloud3: +cloud(K[shape][3], a).toFixed(4), quark4: +quark(K[shape][4], a4).toFixed(4), cloud4: +cloud(K[shape][4], a4).toFixed(4) }; }
// ours' electric part, as measured/computed in the literature (positive: the proton made heavier by it)
const lit = [{ ref: "BMW 2015 (lattice QCD+QED)", em: 1.0, err: 0.16 }, { ref: "Gasser–Leutwyler 1982", em: 0.76, err: 0.3 }, { ref: "this tool, quark Coulomb", em: est["gauss-rms"].quark3 }, { ref: "this tool, charge cloud", em: est["gauss-rms"].cloud3 }];
const DM = W.Q_NP, ME = W.ME, root = (f, lo, hi) => { for (let k = 0; k < 80; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
const Bd = (s) => NU.deuteron(4, NU.MN, s).B, pepEdge = (dm) => root((s) => Bd(s) - (dm - ME), 1.401, 1.7);
const CNO = JSON.parse(readFileSync(new URL("../../papers/p3/data/cno4.json", import.meta.url), "utf8"));
// the largest Δm whose pep edge reaches the loop's opening (each extrapolation, raw and less ours' offset): Δm must be at or below it
const need = Object.fromEntries(Object.entries(CNO.loop).map(([k, s]) => [k, +root((dm) => pepEdge(dm) - s, 0.6, 2.2).toFixed(4)]));
const G4 = 10 ** 5.197 * W.G4_REF, ff = W.neutronFraction(4, G4), life = (dm) => 1 / W.decayRate(4, G4, W.M2_NEUTRON, dm - ME);
const rows = [];
for (const L of lit) for (const [k, e] of Object.entries(est)) if (k.startsWith("gauss") || k === "ball-rms") {
  const qcd = DM + L.em, dm4 = qcd - e.ratio * L.em; rows.push({ em: L.ref, emOurs: L.em, size: k, ratio: e.ratio, qcd: +qcd.toFixed(4), dm4: +dm4.toFixed(4), pep: +pepEdge(dm4).toFixed(4),
    qcdFracNeeded: Object.fromEntries(Object.entries(need).map(([n, dmN]) => [n, +((dmN + e.ratio * L.em) / qcd).toFixed(3)])) }); }
console.log(`⟨1/r⟩·√⟨r²⟩: Gaussian ${K.gauss[3].toFixed(4)} ours, ${K.gauss[4].toFixed(4)} 4D; uniform ball ${K.ball[3].toFixed(4)} / ${K.ball[4].toFixed(4)}`);
for (const [k, e] of Object.entries(est)) console.log(`  ${k.padEnd(11)} 4D/ours ${e.ratio}: quark Coulomb ${e.quark3} → ${e.quark4} MeV, charge cloud ${e.cloud3} → ${e.cloud4}`);
console.log(`ours' electric part: literature 0.76–1.00; quark Coulomb ${est["gauss-rms"].quark3}, cloud ${est["gauss-rms"].cloud3} (they bracket it)`);
console.log(`pep reaches the loop for Δm at or below: ${Object.entries(need).map(([k, v]) => `${k} ${v}`).join(", ")}`);
for (const r of rows) console.log(`  EM ${r.em.padEnd(28)} ${r.size.padEnd(10)} Δm₄ ${r.dm4.toFixed(3)} (pep from s ${r.pep}); QCD part at most ×${r.qcdFracNeeded.linLessOffset}–${r.qcdFracNeeded.quadLessOffset} of ours (raw ×${r.qcdFracNeeded.lin}–${r.qcdFracNeeded.quad})`);
const costs = [DM, 1.1, 1.0, 0.9].map((dm) => ({ dm, lifeS: +life(dm).toPrecision(3), Xn: +(1 / (1 + Math.exp(dm / ff.Tf))).toPrecision(3) }));
console.log(`costs at G4X 5.197 (freeze-out T ${ff.Tf.toFixed(3)} MeV held): ${costs.map((c) => `Δm ${c.dm.toFixed(2)}: neutron life ${c.lifeS} s, frozen n ${c.Xn}`).join("; ")}`);
console.log(`hydrogen itself needs Δm > m_e (else p + e⁻ → n + ν): ${ME} MeV`);
const out = kv.out ?? new URL("../../papers/p3/data/nmass4.json", import.meta.url).pathname; mkdirSync(out.replace(/\/[^/]*$/, ""), { recursive: true });
writeFileSync(out, JSON.stringify({ generated: "fusion/tools/nmass4.mjs", a, K: { gauss: { 3: +K.gauss[3].toFixed(4), 4: +K.gauss[4].toFixed(4) }, ball: { 3: +K.ball[3].toFixed(4), 4: +K.ball[4].toFixed(4) } }, estimates: est, literature: lit, dmNeeded: need, rows, costs, floor: ME }) + "\n");
console.log(`→ ${out}`);
