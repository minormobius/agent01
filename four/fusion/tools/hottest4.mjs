/* The ending model, rung 1b (2026-12-10): the hot track with a real structure. Rungs 1–2 walk a core on burning.js's
   estimate (a fixed gas polytrope of index d/2, whose M_Ch the whole programme uses as its unit); the cold limit is the
   index-d polytrope's, 1.52 of that unit in 4D (1.505 ours; gscale.js's 1.50 / 1.48 are in proton masses, these in m_u).
   Here an isentropic core of one ash nucleus (Z, A: ideal ions, Fermi–Dirac electrons with pairs, light) in hydrostatic
   equilibrium (Newton ours, pinned 4D; Hachisu's self-consistent field, 160 shells, the adiabat down nine decades) gives
   its mass M(ρc, Tc) on a grid; a core of fixed mass contracting walks Tc(ρc) along M = const. Below the cold limit every
   track has a hottest state; that is what decides whether an ash lights before the core can no longer hold itself up.
     node four/fusion/tools/hottest4.mjs <d> [Z= A=] [lr=lo,hi,step] [lt=lo,hi,step] [G=1e-17] out=<f>   (≈4 s a point in 4D)
     node four/fusion/tools/hottest4.mjs tracks <grid files…> [m=…]                                       (the hottest states)
   Checked on ours (C/O ash, A 14): the cold sequence levels off at 1.505 of the estimate and a core of ~1.05–1.1 M☉ peaks
   near 1 GK, where carbon lights, as stellar models' carbon-ignition mass (~1.05) has it. Isentropic is declared; G-free
   in the estimate's units. */
import * as BU from "../../atom/js/burning.js";
import * as GS from "../../atom/js/gscale.js";
import { LAWS } from "../../atom/js/stars.js";
import { writeFileSync } from "node:fs";
if (process.argv[2] === "merge") { const { readFileSync, writeFileSync: W } = await import("node:fs"), args = process.argv.slice(3), out = (args.find((a) => a.startsWith("out=")) ?? "out=four/papers/p2/data/hottest4.json").slice(4);
  const sets = new Map(); for (const f of args.filter((a) => !a.includes("="))) { const r = JSON.parse(readFileSync(f, "utf8")), k = `${r.d}|${r.Z}|${r.A}`; if (!sets.has(k)) sets.set(k, { d: r.d, Z: r.Z, A: r.A, G: r.G, coldOverEstimate_mp: +r.ratio.toFixed(4), grid: [] }); sets.get(k).grid.push(...r.grid); }
  const MS = [0.9, 1, 1.1, 1.2, 1.3, 1.4, 1.45, 1.48, 1.5, 1.51, 1.52, 1.525];
  const runs = [...sets.values()].map((s) => { const lrs = [...new Set(s.grid.map((g) => g.lr))].sort((a, b) => a - b), hottest = [];
    for (const m of MS) { let best = null, last = null; for (const lr of lrs) { const col = s.grid.filter((g) => g.lr === lr).sort((a, b) => a.lt - b.lt);
        for (let i = 0; i + 1 < col.length; i++) if ((col[i].m - m) * (col[i + 1].m - m) <= 0) { const lt = col[i].lt + ((m - col[i].m) / (col[i + 1].m - col[i].m)) * (col[i + 1].lt - col[i].lt); last = { lr, lt, psi: col[i].psi }; if (!best || lt > best.lt) best = last; break; } }
      if (best && last && best !== last && best.lr > lrs[0]) hottest.push({ m, TmaxGK: +(10 ** best.lt / 1e9).toFixed(3), lrho: best.lr, psi: best.psi }); }
    return { ...s, hottest, grid: s.grid.sort((a, b) => a.lr - b.lr || a.lt - b.lt) }; }).sort((a, b) => a.d - b.d || a.A - b.A);
  W(out, JSON.stringify({ generated: "fusion/tools/hottest4.mjs merge", note: "m in burning.js chandraMass units; a hottest state is kept only where the track turns over inside the grid", runs }) + "\n");
  for (const r of runs) console.log(`d ${r.d} A ${r.A}: ${r.hottest.map((h) => `${h.m}:${h.TmaxGK}`).join(" ")}`); console.log(`→ ${out}`); process.exit(0); }
if (process.argv[2] === "tracks") { const { readFileSync } = await import("node:fs");
const files = process.argv.slice(3).filter((a) => !a.includes("=")), kv = Object.fromEntries(process.argv.slice(3).filter((a) => a.includes("=")).map((a) => a.split("=")));
const grid = files.flatMap((f) => JSON.parse(readFileSync(f, "utf8")).grid), meta = JSON.parse(readFileSync(files[0], "utf8"));
const lrs = [...new Set(grid.map((g) => g.lr))].sort((a, b) => a - b), at = new Map(grid.map((g) => [`${g.lr}|${g.lt}`, g]));
console.log(`d ${meta.d}, ash Z ${meta.Z} A ${meta.A}: cold limit ${meta.ratio.toFixed(3)} of the estimate`);
for (const m of (kv.m ?? "0.9,1,1.05,1.1,1.2,1.3,1.4,1.45,1.48,1.5,1.6").split(",").map(Number)) { const tr = [];
  for (const lr of lrs) { const col = grid.filter((g) => g.lr === lr).sort((a, b) => a.lt - b.lt); let hit = null;
    for (let i = 0; i + 1 < col.length; i++) if ((col[i].m - m) * (col[i + 1].m - m) <= 0) { const f = (m - col[i].m) / (col[i + 1].m - col[i].m); hit = { lr, lt: col[i].lt + f * (col[i + 1].lt - col[i].lt), psi: col[i].psi, ion: col[i].ion }; break; }
    if (col[0].m > m) hit = { lr, lt: -Infinity, cold: true }; // already above m when cold: no structure of mass m at this ρc (past the cold track)
    tr.push(hit); }
  const pts = tr.filter((p) => p && isFinite(p.lt)), mx = pts.reduce((a, b) => (b.lt > a.lt ? b : a), { lt: -Infinity });
  const top = pts.at(-1), rising = top && mx === top;
  console.log(`m ${m}: ${pts.length} pts; max Tc ${isFinite(mx.lt) ? (10 ** mx.lt / 1e9).toFixed(3) : "—"} GK at ρc 1e${mx.lr} (ψ ${mx.psi}); ${rising ? "still rising at the grid's edge" : "turns over"}; track: ${pts.filter((_, i) => i % 3 === 0).map((p) => `${p.lr}:${(10 ** p.lt / 1e9).toFixed(2)}`).join(" ")}`); }
  process.exit(0); }
const kv = Object.fromEntries(process.argv.slice(3).map((a) => a.split("=")));
const d = +(process.argv[2] ?? 4), Z = +(kv.Z ?? (d === 4 ? 10 : 7)), A = +(kv.A ?? (d === 4 ? 20 : 14)), Ye = Z / A;
const SI = { hbar: 1.054571817e-34, c: 2.99792458e8, me: 9.1093837015e-31, mu: 1.66053906660e-27, k: 1.380649e-23 }, MC2 = SI.me * SI.c ** 2;
const SD = { 3: 4 * Math.PI, 4: 2 * Math.PI ** 2 }[d], EC = ((2 * SD) / (2 * Math.PI * SI.hbar) ** d) * (SI.me * SI.c) ** d;
function quad(mu, th) { const xe = (e) => Math.sqrt((e + 1) ** 2 - 1), ea = Math.max(mu - 40 * th, 0), emax = Math.max(mu, 0) + 50 * th, xa = xe(ea), xb = xe(emax);
  let n = 0, P = 0, u = 0, dn = 0;
  if (xa > 0) { const N = 200, h = xa / N; for (let i = 0; i <= N; i++) { const w = ((i === 0 || i === N ? 1 : i % 2 ? 4 : 2) * h) / 3, xx = i * h, g = Math.sqrt(1 + xx * xx), xd = xx ** (d - 1); n += w * xd; P += (w * xd * xx * xx) / (d * g); u += w * xd * (g - 1); } }
  const N2 = Math.max(300, Math.ceil((6 * (emax - ea)) / th)), h2 = (xb - xa) / N2;
  for (let i = 0; i < N2; i++) { const xx = xa + (i + 0.5) * h2, g = Math.sqrt(1 + xx * xx), z = (g - 1 - mu) / th, f = z > 700 ? 0 : z < -700 ? 1 : 1 / (Math.exp(z) + 1), xd = xx ** (d - 1);
    n += h2 * xd * f; P += ((h2 * xd * xx * xx) / (d * g)) * f; u += h2 * xd * (g - 1) * f; dn += (h2 * xd * f * (1 - f)) / th; }
  return [n, P, u, dn]; }
function fd(ne, T) { const th = (SI.k * T) / MC2, target = ne / EC, net = (mu) => { const a = quad(mu, th), b = quad(-mu - 2, th); return [a[0] - b[0], a[1] + b[1], a[2] + b[2] + 2 * b[0], a[3] + b[3]]; };
  let lo = -1, hi = 50; while (net(hi)[0] < target) hi = 2 * hi + 1; while (net(lo)[0] > target) lo = 2 * lo - 1;
  let mu = Math.min(Math.max(0, lo), hi), q;
  for (let it = 0; it < 200; it++) { q = net(mu); const r = q[0] - target; if (Math.abs(r) < 1e-11 * target) break; if (r < 0) lo = mu; else hi = mu;
    let nm = mu - r / q[3]; if (!(nm > lo && nm < hi) || !isFinite(nm)) nm = (lo + hi) / 2; if (Math.abs(nm - mu) < 1e-14 * Math.max(1, Math.abs(mu))) { mu = nm; q = net(mu); break; } mu = nm; }
  return { mu: mu * MC2, P: EC * MC2 * q[1], u: EC * MC2 * q[2] }; }
const RAD = d === 4 ? (T) => (0.94557 * (SI.k * T) ** 5) / (SI.hbar * SI.c) ** 4 : (T) => 7.5657e-16 * T ** 4;
// state: P (SI), entropy per unit mass (J/K/kg), shares
function state(rho, T) { const ni = rho / (A * SI.mu), ne = rho * Ye / SI.mu, e = fd(ne, T), ur = RAD(T), Pr = ur / d, kT = SI.k * T;
  const nQ = ((A * SI.mu * kT) / (2 * Math.PI * SI.hbar ** 2)) ** (d / 2), si = ni * SI.k * ((d + 2) / 2 + Math.log(nQ / ni)), se = (e.u + e.P - e.mu * ne) / T, sr = (ur + Pr) / T;
  return { P: ni * kT + e.P + Pr, s: (si + se + sr) / rho, ion: (ni * kT) / (ni * kT + e.P + Pr), psi: e.mu / kT }; }
const Tof = (rho, s0, T0) => { let lo = Math.log(T0 ?? 1e9) - 3, hi = lo + 6; while (state(rho, Math.exp(lo)).s > s0 && lo > Math.log(1e3)) lo -= 2; while (state(rho, Math.exp(hi)).s < s0) hi += 2;
  for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (state(rho, Math.exp(m)).s < s0) lo = m; else hi = m; if (hi - lo < 1e-7) break; } return Math.exp((lo + hi) / 2); };
// the adiabat through (ρc, Tc) down 9 decades: h (J/kg) from the surface, ρ
function adiabat(rc, Tc) { const s0 = state(rc, Tc).s, rows = []; let T = Tc;
  for (let l = 0; l <= 9.0001; l += 0.05) { const rho = rc * 10 ** -l; if (l > 0) T = Tof(rho, s0, T); if (T < 2e3) break; rows.push({ rho, T, P: state(rho, T).P }); }
  rows.reverse(); let h = 0; const H = [{ h: 0, rho: rows[0].rho }];
  for (let i = 1; i < rows.length; i++) { h += (rows[i].P - rows[i - 1].P) * (1 / rows[i].rho + 1 / rows[i - 1].rho) / 2; H.push({ h, rho: rows[i].rho }); }
  // the thin outside of the adiabat beyond 9 decades taken as vacuum: h measured from the last row
  return H; }
const law = LAWS[d === 4 ? "pinned4" : "newton"], NR = 160, dr = 1 / NR, rr = Float64Array.from({ length: NR }, (_, i) => (i + 0.5) * dr), AREA = d === 4 ? 2 * Math.PI ** 2 : 4 * Math.PI;
const shellV = rr.map((q) => AREA * q ** (d - 1) * dr), Km = new Float64Array(NR * NR); for (let i = 0; i < NR; i++) for (let j = 0; j < NR; j++) Km[i * NR + j] = law.kernel(rr[i], rr[j]);
const K1 = rr.map((q) => law.kernel(1, q));
const Gs = d === 4 ? +(kv.G ?? 1e-17) : 6.674e-11, Mest = BU.chandraMass(d, { G: Gs, mue: 1 / Ye }), Mcold = GS.chandrasekhar(d, { mue: 1 / Ye }).mass(Gs) * (1.67262192369e-27 / SI.mu) ** ((d + 1) / (d - 1)); // gscale counts in the proton mass, this gas in the atomic mass unit (A10 audit)
function mass(H) { const hc = H.at(-1).h, rhoOfH = (h) => { if (h <= 0) return 0; let lo = 0, hi = H.length - 1; if (h >= H[hi].h) return H[hi].rho; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (H[m].h > h) hi = m; else lo = m; } const f = (h - H[lo].h) / (H[hi].h - H[lo].h); return Math.exp(Math.log(H[lo].rho) * (1 - f) + Math.log(H[hi].rho) * f); };
  let rho = rr.map((q) => rhoOfH(hc * (1 - q * q))), Rdm1 = 0, ch = 1, it = 0;
  for (; it < 400 && ch > 1e-7; it++) { const Phi = new Float64Array(NR); for (let i = 0; i < NR; i++) { let s = 0; for (let j = 0; j < NR; j++) s += Km[i * NR + j] * rho[j] * shellV[j]; Phi[i] = s; }
    let s1 = 0; for (let j = 0; j < NR; j++) s1 += K1[j] * rho[j] * shellV[j]; const P0 = Phi[0] + (Phi[0] - Phi[1]) / 2; Rdm1 = hc / (Gs * (P0 - s1)); ch = 0;
    for (let i = 0; i < NR; i++) { const nr = rhoOfH(Gs * Rdm1 * (Phi[i] - s1)); ch = Math.max(ch, Math.abs(nr - rho[i]) / rho[0]); rho[i] = 0.5 * rho[i] + 0.5 * nr; } }
  const R = Rdm1 ** (1 / (d - 1)); let M = 0; for (let i = 0; i < NR; i++) M += rho[i] * shellV[i] * R ** d; return { M, R, conv: ch, it }; }
const [r0, r1, rs] = (kv.lr ?? "21,27,0.1").split(",").map(Number), [t0, t1, ts] = (kv.lt ?? "8,10.5,0.05").split(",").map(Number), grid = [];
for (let lr = r0; lr <= r1 + 1e-9; lr += rs) for (let lt = t0; lt <= t1 + 1e-9; lt += ts) { const rc = 10 ** lr, Tc = 10 ** lt, st = state(rc, Tc), H = adiabat(rc, Tc), m = mass(H);
  grid.push({ lr: +lr.toFixed(3), lt: +lt.toFixed(3), m: +(m.M / Mest).toPrecision(6), ion: +st.ion.toPrecision(3), psi: +st.psi.toPrecision(3), conv: +m.conv.toPrecision(2) }); }
const out = { d, Z, A, G: Gs, Mest, Mcold, ratio: Mcold / Mest, grid };
if (kv.out) writeFileSync(kv.out, JSON.stringify(out)); else console.log(JSON.stringify(out).slice(0, 2000));
console.log(`d ${d}: cold limit / estimate ${(Mcold / Mest).toFixed(4)}; ${grid.length} points`);
