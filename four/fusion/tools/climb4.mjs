/* The ending model, rung 2 (2026-12-10; PI: "keep pressing on"): the stages a four-dimensional core past the
   Chandrasekhar mass climbs on the hot track, and where it stops being able to hold itself up.
   A core of m × M_Ch (the gas polytrope of burning.js, central pressure P_c = K̃GM²/M̃²R^(d+1)) contracts on its hot track:
   at each central density the temperature at which the matter's pressure is P_c, with the matter
   · ions (ideal, d/2 kT each), electrons and positrons (Fermi–Dirac, relativistic: burning.js's electrons, to 3 × 10⁻⁹,
     plus pairs) and 4D light (u = 3·2π²/(2π)⁴ Γ(5)ζ(5) (kT)⁵/(ħc)⁴, P = u/4);
   · one nucleus (A, Z) while it burns: each stage the nucleus with itself, lit at heavy's convention (barrier-only, at our
     O + O pace at 2 GK, as collapse4's track) and its product what the hot compound sheds on the trusted MN s 1.5152 b 1.4
     drop (nuclei.mjs heavy's `shed`, reproduced here for every heavy row); the shed nucleons and helium-4s left out of the
     count (declared);
   · equilibrium (NSE on that drop, every nucleus to A 500 within 0.22–0.56 of Z/A, ground states, nse4.mjs's Saha) once
     kT reaches the nucleus's cheapest separation energy (p, n or helium-4) over κ = 34 (our silicon-28: S_α 9.98 MeV
     against burning at 3.4 GK; κ declared, 25 and 45 tried);
   · electron captures at two edges: A, none (Y_e as fusion leaves it); B, weak equilibrium: a nucleus captures once the
     electrons' chemical potential reaches the drop's threshold B(A, Z) − B(A, Z − 1) + 0.782 MeV (a mixture at the
     threshold, the electrons' density held: the capture plateau), and in NSE μ_n − μ_p = μ_e − 0.782 (neutrinos leave
     with nothing at equilibrium: declared). Real captures are rate-limited and sit between the two.
   Stability: in pinned 4D gravity a core is bound only while Γ1 > (d + 1)/d = 5/4 (stars.js criticalGamma), and
   relativistic electrons, pairs and light all sit at exactly 5/4: only the ions (Γ 3/2) hold a margin, ~¼ of their share
   of the pressure. Γ1 = d ln P/d ln ρ along an adiabat (de = P dρ/ρ², composition in equilibrium), averaged ∫Γ1 P dV/∫P dV
   over the gas polytrope's density profile with each shell on the centre's adiabat (an isentropic core: declared) and in
   the stage its own temperature has reached (below a stage's onset the shell is in the stage before, at the same ρ and P).
   The collapse begins where the average falls below 5/4; where the centre alone first does is kept too. Neutrino losses
   set how fast the core walks the track, not where it goes, so they are left out.
     node four/fusion/tools/climb4.mjs m=<m> [Z0=10 A0=20] [edge=B|A] [kappa=34] [dex=0.05] [rho0=1e20] out=<file>
     node four/fusion/tools/climb4.mjs check        (the electrons against burning.js; the shedding against heavy's rows) */
import * as BU from "../../atom/js/burning.js";
import { polytrope, logRate } from "../../atom/js/stars.js";
import { writeFileSync } from "node:fs";
const kv = Object.fromEntries(process.argv.slice(2).map((a) => (a.includes("=") ? a.split("=") : [a, true])));
const { NUCLEI: NUC } = await import("../../atom/js/nucleidata.js");
const SI = { hbar: 1.054571817e-34, c: 2.99792458e8, me: 9.1093837015e-31, mu: 1.66053906660e-27, k: 1.380649e-23 }, MEV = 1.602176634e-13, KMEV = 8.617333262e-11, DM = 0.782, MEC2 = 0.51099895;
const d = 4, G = 1e-20, AMU = 931.494, SD4 = 2 * Math.PI ** 2;
const x = NUC.forces.MN.drops.find((q) => q.s === 1.5152 && q.b === 1.4), he = NUC.forces.MN.he.find((h) => h.d === 4 && h.A === 4 && h.s === 1.5152 && String(h.b) === "1.4"), Ba = -he.E;
const B = (A, Z) => (A <= 0 || Z < 0 || Z > A ? -Infinity : x.av * A - x.as * A ** 0.75 - (x.ac * Z * (Z - 1)) / A ** 0.25 - (x.aa * (A - 2 * Z) ** 2) / A);
const dBdZ = (A, Z) => (-x.ac * (2 * Z - 1)) / A ** 0.25 + (4 * x.aa * (A - 2 * Z)) / A;
const shed = (Z, A, E) => { const out = { p: 0, n: 0, a: 0 };
  for (;;) { const kt = Math.sqrt(Math.max(E, 0) / (A / 8)), c = [["p", B(A, Z) - B(A - 1, Z - 1), 1, 1], ["n", B(A, Z) - B(A - 1, Z), 1, 0], ["a", B(A, Z) - B(A - 4, Z - 2) - Ba, 4, 2]].map(([k, S, dA, dZ]) => [k, S + 2 * kt, dA, dZ]).sort((p, q) => p[1] - q[1]);
    const [k, cost, dA, dZ] = c[0]; if (cost > E) return { Z, A, ...out }; E -= cost; A -= dA; Z -= dZ; out[k]++; } };
const op = (dd, Z, A, r0) => ({ Z1: Z, Z2: Z, mu: (A / 2) * AMU, rn: 2 * r0 * Math.pow(A, 1 / dd), d: dd }), tgt = logRate(2e9, op(3, 8, 16, 1.2));
const TIGN = new Map(); const Tign = (Z, A) => { const key = `${Z.toFixed(3)}|${A}`; if (TIGN.has(key)) return TIGN.get(key); const o = op(4, Z, A, 1.0); let lo = 1e7, hi = 2e12; for (let i = 0; i < 40; i++) { const m = Math.sqrt(lo * hi); if (logRate(m, o) < tgt) lo = m; else hi = m; } const v = Math.sqrt(lo * hi); TIGN.set(key, v); return v; };
const Smin = (A, Z) => Math.min(B(A, Z) - B(A - 1, Z - 1), B(A, Z) - B(A - 1, Z), B(A, Z) - B(A - 4, Z - 2) - Ba);

// ---------- electrons and positrons in 4D, Fermi–Dirac, relativistic ----------
const EC = ((2 * SD4) / (2 * Math.PI * SI.hbar) ** d) * (SI.me * SI.c) ** d, MC2 = SI.me * SI.c ** 2;
function quad(mu, th) { // returns [n, P, u, dn/dmu] integrals (dimensionless; × EC, × EC·mc²)
  const xe = (e) => Math.sqrt((e + 1) ** 2 - 1), ea = Math.max(mu - 40 * th, 0), emax = Math.max(mu, 0) + 50 * th, xa = xe(ea), xb = xe(emax);
  let n = 0, P = 0, u = 0, dn = 0;
  if (xa > 0) { const N = 200, h = xa / N; for (let i = 0; i <= N; i++) { const w = (i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * h / 3, xx = i * h, g = Math.sqrt(1 + xx * xx), x3 = xx ** 3; n += w * x3; P += w * x3 * xx * xx / (d * g); u += w * x3 * (g - 1); } }
  const N2 = Math.max(300, Math.ceil((6 * (emax - ea)) / th)), h2 = (xb - xa) / N2;
  for (let i = 0; i < N2; i++) { const xx = xa + (i + 0.5) * h2, g = Math.sqrt(1 + xx * xx), z = (g - 1 - mu) / th, f = z > 700 ? 0 : z < -700 ? 1 : 1 / (Math.exp(z) + 1), x3 = xx ** 3;
    n += h2 * x3 * f; P += h2 * x3 * xx * xx / (d * g) * f; u += h2 * x3 * (g - 1) * f; dn += h2 * x3 * f * (1 - f) / th; }
  return [n, P, u, dn]; }
function fd(ne, T) { // net electrons (electrons less positrons) n_e at T: μ (electrons' kinetic, MeV), P (SI), u (J/m⁴: kinetic + the pairs' rest mass)
  const th = (SI.k * T) / MC2, target = ne / EC, net = (mu) => { const a = quad(mu, th), b = quad(-mu - 2, th); return [a[0] - b[0], a[1] + b[1], a[2] + b[2] + 2 * b[0], a[3] + b[3]]; };
  let lo = -1, hi = 50;
  while (net(hi)[0] < target) hi = 2 * hi + 1;
  while (net(lo)[0] > target) lo = 2 * lo - 1;
  let mu = Math.min(Math.max(Math.sqrt(1 + Math.pow(target * 4, 0.5)) - 1, lo), hi), q; // T = 0 guess: n = x_F⁴/4
  for (let it = 0; it < 100; it++) { q = net(mu); const r = q[0] - target; if (Math.abs(r) < 1e-10 * target) break; if (r < 0) lo = mu; else hi = mu;
    let nm = mu - r / q[3]; if (!(nm > lo && nm < hi) || !isFinite(nm)) nm = (lo + hi) / 2; if (Math.abs(nm - mu) < 1e-13 * Math.max(1, Math.abs(mu))) { mu = nm; q = net(mu); break; } mu = nm; }
  return { mu: mu * MEC2, P: EC * MC2 * q[1], u: EC * MC2 * q[2], pairs: quad(-mu - 2, th)[0] / target }; }
// net electron density at chemical potential μ (MeV, kinetic) and T
const neOf = (muMeV, T) => { const th = (SI.k * T) / MC2, mu = muMeV / MEC2; return EC * (quad(mu, th)[0] - quad(-mu - 2, th)[0]); };
// light in 4D: u = 3·2π²/(2π)⁴·Γ(5)ζ(5) (kT)⁵/(ħc)⁴ = 0.9456 (kT)⁵/(ħc)⁴, P = u/4
const URAD = (T) => (0.94557 * (SI.k * T) ** 5) / (SI.hbar * SI.c) ** 4;
if (kv.check) {
  for (const [ne, T] of [[3e48, 1e8], [1e60, 1e9], [1e64, 5e9], [1e66, 2e10], [1e70, 3e10], [1e74, 5e10]]) { const a = fd(ne, T), b = BU.electronPressure(d, ne, T); if (Math.abs(a.P / b - 1) > 1e-6) throw new Error(`electrons at n_e ${ne}, T ${T}: ${a.P / b - 1}`); }
  for (const r of NUC.heavy.rows) { const p = r.per.find((q) => q.s === 1.5152), Q = B(2 * r.A, 2 * r.Z) - 2 * B(r.A, r.Z), e = shed(2 * r.Z, 2 * r.A, Q); if (Math.abs(Q - p.Q) > 1e-6 || e.Z !== p.end.Z || e.A !== p.end.A) throw new Error(`shedding of element ${r.Z}: ${JSON.stringify(e)} against ${JSON.stringify(p.end)}`); }
  console.log("climb4 check: the electrons match burning.js within 10⁻⁶ (positrons negligible there); every heavy row's Q and product reproduced"); process.exit(0); }
// ---------- the core ----------
const PL = polytrope("pinned4", 2, { N: 300 }), Mt = PL.M, Kt = PL.K;
// merge: the runs into one compact file (each run whole but its track thinned to every other row and seven fields)
if (kv.merge) { const { readFileSync } = await import("node:fs"), files = String(kv.merge).split(",");
  const runs = files.map((f) => { const r = JSON.parse(readFileSync(f, "utf8")); return { ...r, track: r.track.filter((_, i, a) => i % 2 === 0 || i === a.length - 1).map((q) => ({ rho: q.rho, T: q.T, phase: q.phase, Ye: q.Ye, g1avg: q.g1avg, ionShare: q.ionShare, radShare: q.radShare })) }; })
    .sort((p, q) => p.edge.localeCompare(q.edge) || p.Z0 - q.Z0 || p.kappa - q.kappa || p.m - q.m);
  const out = kv.out ?? "four/papers/p2/data/climb4.json";
  writeFileSync(out, JSON.stringify({ generated: "fusion/tools/climb4.mjs merge", note: "rung 2 of the ending model: m in burning.js chandraMass's units (the gas-polytrope estimate; the index-d cold limit is 1.52 of it in 4D, 1.505 in ours, in m_u (hottest4.json)); G-free in those units", runs }) + "\n");
  console.log(`climb4 merge: ${runs.length} runs → ${out}; ${runs.filter((r) => r.collapse).length} collapse`); process.exit(0); }
const m = +(kv.m ?? 1.1), M = m * BU.chandraMass(d, { G, mue: 2 }), edge = kv.edge ?? "B", kappa = +(kv.kappa ?? 34);
const Pc = (rho) => { const R = Math.pow(M / (Mt * rho), 1 / d); return (Kt * G * M * M) / (Mt * Mt * R ** (d + 1)); };

// ---------- equilibrium (NSE) on the drop, Y_e fixed or in weak equilibrium ----------
const SP = { Z: [], A: [], B: [] };
SP.Z.push(0, 1, 2); SP.A.push(1, 1, 4); SP.B.push(0, 0, Ba);
const AMAX = 500;
for (let A = 5; A <= AMAX; A++) for (let Z = Math.max(1, Math.floor(0.22 * A)); Z <= Math.ceil(0.56 * A); Z++) { const b = B(A, Z); if (b > 0) { SP.Z.push(Z); SP.A.push(A); SP.B.push(b); } }
const NS = SP.Z.length, sZ = Float64Array.from(SP.Z), sA = Float64Array.from(SP.A), sB = Float64Array.from(SP.B), lnA = sA.map((a) => (d / 2) * Math.log(a) - a * Math.LN2);
let nseGuess = null;
function nseSolve(T, rho, Ye) { // ln n_p = a, ln n_n = b; returns {X (Float64Array mass fractions), a, b}
  const kT = KMEV * T, nQ = ((SI.mu * SI.k * T) / (2 * Math.PI * SI.hbar ** 2)) ** (d / 2), n = rho / SI.mu, lnQ = Math.log(nQ);
  const L = new Float64Array(NS);
  const sums = (a, b) => { let mx = -Infinity; for (let i = 0; i < NS; i++) { const v = lnA[i] + (1 - sA[i]) * lnQ + sZ[i] * a + (sA[i] - sZ[i]) * b + sB[i] / kT; L[i] = v; if (v > mx) mx = v; }
    let tot = 0, prot = 0, tA = 0, tZ = 0, pZ = 0; for (let i = 0; i < NS; i++) { const w = Math.exp(L[i] - mx); tot += w * sA[i]; prot += w * sZ[i]; tA += w * sA[i] * sA[i]; tZ += w * sA[i] * sZ[i]; pZ += w * sZ[i] * sZ[i]; }
    return { lt: Math.log(tot) + mx, lp: Math.log(prot) + mx, J: [[tA / tot, tZ / tot - sA[0]], [tZ / prot, pZ / prot]], tot, prot }; };
  let a = nseGuess?.a ?? Math.log(n) - 20, b = nseGuess?.b ?? a, st = Infinity;
  for (let it = 0; it < 400 && st > 1e-11; it++) { const s0 = sums(a, b), f1 = s0.lt - Math.log(n), f2 = s0.lp - Math.log(Ye * n);
    // analytic Jacobian: d lt/da = <A Z>/<A>, d lt/db = <A N>/<A>; d lp/da = <Z²>/<Z>, d lp/db = <Z N>/<Z>
    let wAZ = 0, wAN = 0, wZZ = 0, wZN = 0; { let mx = -Infinity; for (let i = 0; i < NS; i++) if (L[i] > mx) mx = L[i]; let tot = 0, prot = 0; for (let i = 0; i < NS; i++) { const w = Math.exp(L[i] - mx), N = sA[i] - sZ[i]; tot += w * sA[i]; prot += w * sZ[i]; wAZ += w * sA[i] * sZ[i]; wAN += w * sA[i] * N; wZZ += w * sZ[i] * sZ[i]; wZN += w * sZ[i] * N; } wAZ /= tot; wAN /= tot; wZZ /= prot; wZN /= prot; }
    const det = wAZ * wZN - wAN * wZZ; let da = (-f1 * wZN + f2 * wAN) / det, db = (-f2 * wAZ + f1 * wZZ) / det;
    st = Math.max(Math.abs(da), Math.abs(db)); if (st > 3) { da *= 3 / st; db *= 3 / st; } a += da; b += db; }
  if (!(st <= 1e-8)) throw new Error(`NSE did not converge at ${T.toExponential(3)} K, ${rho.toExponential(3)}, Ye ${Ye}`);
  sums(a, b); const X = new Float64Array(NS); for (let i = 0; i < NS; i++) X[i] = (Math.exp(L[i]) * sA[i]) / n;
  nseGuess = { a, b }; return { X, a, b }; }
function nseSummary(X) { let Yi = 0, eB = 0, Ye = 0, Xn = 0, Xp = 0, Xa = 0, mA = 0, mZ = 0, h = 0; const byA = new Map();
  for (let i = 0; i < NS; i++) { const v = X[i]; if (!(v > 0)) continue; Yi += v / sA[i]; eB += (v * sB[i]) / sA[i]; Ye += (v * sZ[i]) / sA[i];
    if (sA[i] === 1) { if (sZ[i]) Xp += v; else Xn += v; } else if (sA[i] === 4 && sZ[i] === 2) Xa += v; else { mA += v * sA[i]; mZ += v * sZ[i]; h += v; } }
  const byZ = new Map(), byAm = new Map(); for (let i = 0; i < NS; i++) if (sA[i] > 4 && X[i] > 0) { byZ.set(sZ[i], (byZ.get(sZ[i]) ?? 0) + X[i]); byAm.set(sA[i], (byAm.get(sA[i]) ?? 0) + X[i]); }
  const band = (m) => { let c = 0, lo = null, hi = null; for (const [k, v] of [...m].sort((p, q) => p[0] - q[0])) { c += v / h; if (lo == null && c >= 0.1) lo = k; if (hi == null && c >= 0.9) hi = k; } return [lo, hi]; };
  return { Yi, BperN: eB, Ye, Xn, Xp, Xa, heavy: h, meanA: h ? mA / h : 0, meanZ: h ? mZ / h : 0, bandZ: h ? band(byZ) : null, bandA: h ? band(byAm) : null }; }

// the drop's capture threshold of (A, Z) → (A, Z − 1) (MeV, the electron's kinetic energy)
const thr = (A, Z) => B(A, Z) - B(A, Z - 1) + DM;
// a mixture of two neighbouring integer charges (mean Z)
const bMix = (A, Z) => { const k = Math.floor(Z), f = Z - k; return f ? (1 - f) * B(A, k) + f * B(A, k + 1) : B(A, k); };
// weak equilibrium on the integer charges (no pairing in the drop): a pure charge k while thr(k+1) ≤ μ_e ≤ thr(k), a
// mixture of k − 1 and k at μ_e = thr(k) (the capture plateau, where the electrons' density is held)
function zEq(A, Z0, rho, T) { let k = Math.round(Z0);
  for (let it = 0; it < 4 * A; it++) { const mu = fd((rho * k) / (A * SI.mu), T).mu;
    if (mu > thr(A, k)) { const Zb = (neOf(thr(A, k), T) * A * SI.mu) / rho; if (Zb > k - 1) return Zb; k--; continue; }
    if (mu < thr(A, k + 1)) { const Zb = (neOf(thr(A, k + 1), T) * A * SI.mu) / rho; if (Zb < k + 1) return Zb; k++; continue; }
    return k; }
  throw new Error("zEq"); }
// composition at (rho, T): returns {Yi ions per nucleon, Ye, BperN (MeV, binding per nucleon), ...}
// state: {phase: "nuc"|"nse", A, Z (the shed charge), Ye (NSE, edge A)}
function comp(st, rho, T) {
  if (st.phase === "nuc") { let Z = st.Z;
    if (edge === "B") Z = zEq(st.A, st.Zw ?? st.Z, rho, T);
    return { Yi: 1 / st.A, Ye: Z / st.A, BperN: (bMix(st.A, Z)) / st.A, Z, A: st.A }; }
  // NSE
  if (edge === "A") { const r = nseSolve(T, rho, st.Ye); return { ...nseSummary(r.X), X: r.X }; }
  // weak equilibrium: b − a = (μ_e − 0.782)/kT, with μ_e at the Y_e it gives. h falls as Y_e rises: bracket from the
  // last Y_e, then Illinois
  const kT = KMEV * T, h = (Ye) => { const r = nseSolve(T, rho, Ye), mu = fd((rho * Ye) / SI.mu, T).mu; return { v: (r.b - r.a) - (mu - DM) / kT, r }; };
  const y0 = st.Yw ?? st.Ye; let lo = y0 - 0.002, hi = Math.min(y0 + 0.002, 0.56), hl = h(lo), hh = h(hi);
  for (let k = 0; hl.v < 0 && lo > 0.3; k++) { hi = lo; hh = hl; lo = Math.max(0.3, lo - 0.004 * (k + 1)); hl = h(lo); }
  for (let k = 0; hh.v > 0 && hi < 0.56; k++) { lo = hi; hl = hh; hi = Math.min(0.56, hi + 0.004 * (k + 1)); hh = h(hi); }
  if (hl.v < 0 || hh.v > 0) { const r = (hl.v < 0 ? hl : hh).r; return { ...nseSummary(r.X), X: r.X, edgeHit: true }; }
  let r = hl.r, side = 0, fa = hl.v, fb = hh.v; for (let it = 0; it < 60; it++) { const c = (lo * fb - hi * fa) / (fb - fa), t = h(c); r = t.r;
    if (Math.abs(hi - lo) < 1e-7 || Math.abs(t.v) < 1e-6) { st.Yw = c; break; }
    if (t.v * fb > 0) { hi = c; fb = t.v; if (side === -1) fa /= 2; side = -1; } else { lo = c; fa = t.v; if (side === 1) fb /= 2; side = 1; } }
  return { ...nseSummary(r.X), X: r.X }; }

// pressure and energy per unit mass at (rho, T) with the composition in equilibrium there
function state(st, rho, T) { const c = comp(st, rho, T), ne = (rho * c.Ye) / SI.mu, e = fd(ne, T), ni = (rho * c.Yi) / SI.mu;
  const P = ni * SI.k * T + e.P + URAD(T) / 4, eps = ((d / 2) * ni * SI.k * T + e.u + URAD(T)) / rho + ((-c.BperN + (1 - c.Ye) * DM) * MEV) / SI.mu;
  return { c, P, eps, muE: e.mu, Pe: e.P, ni, pairs: e.pairs, Prad: URAD(T) / 4 }; }
// T at which the pressure is Ptarget at density rho (composition re-equilibrated at each trial): Illinois in ln T
function solveT(st, rho, Ptarget, T0) { const f = (lt) => Math.log(state(st, rho, Math.exp(lt)).P / Ptarget);
  let a = Math.log(T0 ?? 1e9) - 0.2, b = a + 0.4, fa = f(a), fb = f(b);
  for (let k = 0; fa > 0 && k < 60; k++) { b = a; fb = fa; a -= 0.5 * (k + 1); fa = f(a); if (a < Math.log(1e4)) return null; }
  for (let k = 0; fb < 0 && k < 60; k++) { a = b; fa = fb; b += 0.5 * (k + 1); fb = f(b); }
  let side = 0; for (let it = 0; it < 80; it++) { const c = (a * fb - b * fa) / (fb - fa), fc = f(c);
    if (Math.abs(fc) < 1e-10 || Math.abs(b - a) < 1e-10) return Math.exp(c);
    if (fc * fb > 0) { b = c; fb = fc; if (side === -1) fa /= 2; side = -1; } else { a = c; fa = fc; if (side === 1) fb /= 2; side = 1; } }
  return Math.exp((a + b) / 2); }
const hotT = (st, rho, T0) => solveT(st, rho, Pc(rho), T0);
// one adiabatic step in ln ρ by dl (de = P dρ/ρ², the trapezium; composition in equilibrium): Illinois in ln T
function adiabat(st, rho, T, s0, dl) { const r1 = rho * Math.exp(dl); let s1; const sc = Math.abs(s0.P / rho) * Math.abs(dl);
  const f = (lt) => { s1 = state(st, r1, Math.exp(lt)); return (s1.eps - s0.eps - 0.5 * (s0.P + s1.P) * (1 / rho - 1 / r1)) / sc; };
  const h = Math.abs(dl) * 0.3 + 1e-4; let a = Math.log(T) + 0.25 * dl - h, b = a + 2 * h, fa = f(a), fb = f(b);
  for (let k = 0; fa > 0 && k < 200 && a > Math.log(2e5); k++) { b = a; fb = fa; a -= h * (k + 1); fa = f(a); }
  for (let k = 0; fb < 0 && k < 200; k++) { a = b; fa = fb; b += h * (k + 1); fb = f(b); }
  // a shell so degenerate its adiabat runs below 10⁵ K: taken cold there (its pressure is the electrons' at zero
  // temperature, to a part in 10⁶ or better)
  if (!(fa <= 0 && fb >= 0)) { if (a < Math.log(2e5) && fa > 0) { s1 = state(st, r1, 1e5); return { T1: 1e5, s1 }; } throw new Error(`adiabat: no bracket at ρ ${rho}, T ${T}`); }
  let side = 0, c = a; for (let it = 0; it < 100; it++) { c = (a * fb - b * fa) / (fb - fa); const fc = f(c);
    if (Math.abs(fc) < 1e-9 || Math.abs(b - a) < 1e-13) break;
    if (fc * fb > 0) { b = c; fb = fc; if (side === -1) fa /= 2; side = -1; } else { a = c; fa = fc; if (side === 1) fb /= 2; side = 1; } }
  return { T1: Math.exp(c), s1 }; }
function gamma1(st, rho, T, s0, epsl = 0.004) { const { s1 } = adiabat(st, rho, T, s0, epsl); return Math.log(s1.P / s0.P) / epsl; }
// Γ1 over the core: the gas polytrope's density profile, each shell on the centre's adiabat (an isentropic core:
// declared), weighted by P dV; ∫Γ1 P dV / ∫P dV against 5/4
const CELLS = (() => { const r = PL.rho, N = r.length, dr = 1 / N, r0 = r[0]; return r.map((v, i) => ({ lq: Math.log(Math.max(v / r0, 1e-300)), dV: 2 * Math.PI ** 2 * ((i + 0.5) * dr) ** 3 * dr })).filter((c) => c.lq > -6.9); })();
// each shell carries the stage its own temperature has reached (a shell's temperature only rises as the core contracts):
// below a stage's onset temperature the adiabat goes on in the stage before it, at the same density and pressure
const STAGES = [];
function gammaAvg(st, rho, T, s0, dl = -0.1) { const nodes = [{ lq: 0, lP: Math.log(s0.P), k: STAGES.length - 1 }]; let r = rho, t = T, s = s0, k = STAGES.length - 1, cur = st;
  for (let lq = 0; lq > -7; lq += dl) { let { T1, s1 } = adiabat(cur, r, t, s, dl); nodes.push({ lq: lq + dl, lP: Math.log(s1.P), g: Math.log(s1.P / s.P) / dl, k }); r *= Math.exp(dl);
    while (k > 0 && T1 < STAGES[k].Ton) { const Tn = solveT(STAGES[k - 1].st, r, s1.P, T1); if (Tn == null) break; k--; cur = STAGES[k].st; T1 = Tn; s1 = state(cur, r, T1); }
    t = T1; s = s1; }
  // Γ1 on each interval (between nodes), P at each node: interpolate to the cells
  // and the mass in each stage (dm = ρ dV), a cell taking its interval's stage
  let num = 0, den = 0, mt = 0; const ms = new Array(STAGES.length).fill(0);
  for (const c of CELLS) { const k = Math.min(nodes.length - 1, Math.max(1, Math.ceil(c.lq / dl))), n0 = nodes[k - 1], n1 = nodes[k], f = (c.lq - n0.lq) / (n1.lq - n0.lq), P = Math.exp(n0.lP + f * (n1.lP - n0.lP)); num += n1.g * P * c.dV; den += P * c.dV; const dm = Math.exp(c.lq) * c.dV; ms[n1.k] += dm; mt += dm; }
  return { avg: num / den, outerT: t, massByStage: ms.map((v) => +(v / mt).toFixed(4)) }; }

// ---------- the march ----------
let st = { phase: "nuc", Z: +(kv.Z0 ?? 10), A: +(kv.A0 ?? 20) }; STAGES.push({ st, Ton: 0 }); const events = [], track = [], dex = +(kv.dex ?? 0.05), RHO_SAT = 3.2e32;
let rho = +(kv.rho0 ?? 1e20), T = null, collapse = null, centralFirst = null;
const t0 = Date.now();
for (let step = 0; rho < RHO_SAT; step++, rho *= 10 ** dex) {
  T = hotT(st, rho, T); if (T == null) continue;
  // fusion stages (cascade at this density)
  for (let k = 0; st.phase === "nuc" && k < 20; k++) { const c = comp(st, rho, T), Zr = Math.round(c.Z);
    if (T >= Tign(Zr, st.A)) { const Q = B(2 * st.A, 2 * Zr) - 2 * B(st.A, Zr), p = shed(2 * Zr, 2 * st.A, Q); events.push({ kind: "fuse", rho, T, from: [Zr, st.A], to: [p.Z, p.A], Q: +Q.toFixed(1), QperN: +(Q / (2 * st.A)).toFixed(2), shed: { p: p.p, n: p.n, a: p.a } });
      // the product as heavy has it (the shed nucleons and helium-4s left out of the count; declared)
      st = { phase: "nuc", Z: p.Z, A: p.A }; STAGES.push({ st, Ton: T }); T = hotT(st, rho, T); continue; }
    break; }
  if (st.phase === "nuc") { const c = comp(st, rho, T), S = Smin(st.A, Math.round(c.Z));
    if (KMEV * T * kappa >= S) { events.push({ kind: "nse", rho, T, at: [+c.Z.toFixed(2), st.A], Smin: +S.toFixed(1) }); st = { phase: "nse", Ye: c.Ye }; STAGES.push({ st, Ton: T }); T = hotT(st, rho, T); } }
  const s0 = state(st, rho, T), g1 = gamma1(st, rho, T, s0), ga = gammaAvg(st, rho, T, s0);
  const row = { rho: +rho.toPrecision(4), T: +T.toPrecision(4), phase: st.phase, muE: +s0.muE.toPrecision(4), psi: +(s0.muE / (KMEV * T)).toPrecision(3), Ye: +s0.c.Ye.toPrecision(5), ionShare: +((s0.ni * SI.k * T) / s0.P).toPrecision(3), radShare: +(s0.Prad / s0.P).toPrecision(3), pairs: +s0.pairs.toPrecision(3), g1: +g1.toPrecision(5), g1avg: +ga.avg.toPrecision(5), BperN: +s0.c.BperN.toPrecision(5) };
  if (st.phase === "nuc") Object.assign(row, { Z: +s0.c.Z.toFixed(3), A: st.A, thr: +thr(st.A, Math.ceil(s0.c.Z - 1e-9)).toFixed(2) }); else Object.assign(row, { meanA: +s0.c.meanA.toFixed(1), meanZ: +s0.c.meanZ.toFixed(1), bandZ: s0.c.bandZ, bandA: s0.c.bandA, Xn: +s0.c.Xn.toPrecision(3), Xp: +s0.c.Xp.toPrecision(3), Xa: +s0.c.Xa.toPrecision(3), heavy: +s0.c.heavy.toPrecision(4) });
  row.massByStage = ga.massByStage;
  track.push(row);
  if (g1 < 1.25 && !centralFirst) centralFirst = row;
  if (step % 10 === 0 || ga.avg < 1.25 || st.phase === "nse") console.log(JSON.stringify(row), `${((Date.now() - t0) / 1000).toFixed(0)}s`);
  if (ga.avg < 1.25) { collapse = row; break; }
}
for (const e of events) console.log(JSON.stringify(e));
console.log(collapse ? `COLLAPSE at ρ ${collapse.rho}, T ${(collapse.T / 1e9).toFixed(2)} GK, μ_e ${collapse.muE} MeV, Ye ${collapse.Ye}` : `no instability up to ${RHO_SAT}`);
if (centralFirst) console.log(`centre first under 5/4 at ρ ${centralFirst.rho}`);
if (kv.out) writeFileSync(kv.out, JSON.stringify({ m, edge, kappa, Z0: +(kv.Z0 ?? 10), A0: +(kv.A0 ?? 20), dex, stages: STAGES.map((x) => ({ ...x.st, Zw: undefined, Yw: undefined, Ton: +x.Ton.toPrecision(5) })), events, collapse, centralFirst, track }));
