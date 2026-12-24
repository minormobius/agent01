/* The fourth axis: the neutron–proton mass difference Δm = m_n − m_p as a dial beside the strong force s, the weak force
   G₄ (log₁₀ over G_F/M_W) and gravity G (2026-12-13; PI: "that's a fourth axis to our chart right? … Does anything weird
   happen in a far corner of that map? And what is the full tail of implications from the delta mass, nothing comes for
   free"). nmass4.mjs found 4D's own Δm near ours (1.33–1.51 MeV) and the CNO loop wanting ≤ 0.92–1.09, so Δm is a
   choice; this maps what the choice touches, each layer from the calculation that already ran at ours' Δm, with Δm made
   a parameter:
     particles  (Δm alone) a free proton decays below −m_e; a hydrogen atom captures its electron below m_e − B_H (4D's
                hydrogen binds 2/9 hartree, 6.05 eV, under the pinned 1/r), with its life from the 1s density at the
                nucleus; a free neutron is stable below m_e, and lives weak.js's life above.
     deuteron   (s, Δm) stable (and made by pep) where B_d > Δm − m_e; made by p + p where B_d > Δm + m_e; below
                −B_d − m_e it decays to two neutrons.
     minutes    (G₄, clock, s, Δm) weak.js neutronFraction and neutronLife at Q = Δm, bbn.js firstMinutes at B_d(s): the
                helium Y, the hydrogen left, free neutrons left when neutrons outnumber protons.
     burning    (s at the baked network strengths, G₄, Δm) the Sun-paced core, as windows4.mjs does at ours' Δm, with every
                weak rate rebuilt at Δm from the network's own bindings (rates4.mjs's rules: p + p by 4D's phase space at its
                endpoint, β± by ¹³N's ft at theirs, ⁷Be's capture by (Q/Q_ours)²) and **pep added** (rates4.mjs leaves it
                out): p + e⁻ + p → d ν at n_e S (2π)^d E^(d−1)/(2 Ω_d m_e^(2d−1)) in units of p + p's phase space
                (E = B_d − Δm + m_e; ours' Sun centre gives pep/pp 2.6 × 10⁻³ against the SSM's 2.4 × 10⁻³), S the
                Sommerfeld factor of a thermal electron in d dimensions ((1 + 4η²)·2/(1 + e^(−2πη)) in 4D's L = ½), at a
                declared core of 16 MK and ρ 5 × 10¹⁷ kg/m⁴ (the analogues' centres 2 × 10¹⁷–10¹⁸).
     cno        (s) the loop opens below cno4.json's s (its Q has no Δm in it: nucleons balance), so CNO burns where that
                overlaps the deuteron's pep window.
     explosion  (s, G₄, G) neutrino4.json's window (settled neutrinosphere), shifted by +log₁₀(G/10⁻¹⁷)/6; Δm enters only through ν_e + n → p + e⁻'s
                E + Δm against ⟨E_ν⟩ ~ 20 MeV (a few per cent), so it is carried unchanged (declared).
     node four/fusion/tools/dmmap4.mjs minutes [out=]             (~10 min; four in parallel by clock: clock=)
     node four/fusion/tools/dmmap4.mjs burn s=<s> [out=]          (~25 min a strength; run them in parallel)
     node four/fusion/tools/dmmap4.mjs merge <minutes files…> <burn files…>  → papers/p3/data/dmmap4.json */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import * as NU from "../../atom/js/nuclear.js";
import * as W from "../../atom/js/weak.js";
import { firstMinutes } from "../../atom/js/bbn.js";
const argv = process.argv.slice(2), cmd = argv[0], kv = Object.fromEntries(argv.filter((a) => a.includes("=")).map((a) => a.split("=")));
const ME = W.ME, DM0 = W.Q_NP, AL = 1 / 137.035999084, HBC_M = 197.3269804e-15, MU = 1.66053906660e-27; // MeV m, kg
const HART = 27.211386245988, BH4 = (2 / 9) * HART * 1e-6, A0 = 1 / (AL * ME); // MeV; MeV⁻¹
const Bd = (s) => NU.deuteron(4, NU.MN, s)?.B ?? 0;
const G4of = (gx) => W.G4_REF * 10 ** gx;
const DMS = [-1.5, -1, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0, 1.1, 1.2, DM0, 1.4, 1.6, 1.8, 2.0, 2.5, 3.0, 3.5];
const GXS = [3, 3.5, 4, 4.5, 5, 5.197, 5.5, 6, 6.5, 7];
const S_MIN = [1.4002, 1.43, 1.45, 1.47, 1.4984, 1.5152, 1.55, 1.6, 1.7, 1.8, 1.8909];

/* a hydrogen atom's capture of its own electron, p + e⁻ → n + ν (open for Δm < m_e − B_H): Γ = ½ G²|M|²|ψ(0)|² Ω_d E^(d−1)/(2π)^(d−1),
   ½ the electron's spin average; 4D 1s: ψ ∝ e^(−κr), κ = 2/3 a₀⁻¹, |ψ(0)|² = (2κ)⁴/(12π²); ours' 1/(π a₀³) */
function hydrogenLife(d, G, dm) { const E = ME - (d === 4 ? BH4 : 13.6057e-6) - dm; if (!(E > 0)) return Infinity;
  const psi2 = d === 4 ? (4 / 3) ** 4 / (12 * Math.PI ** 2) / A0 ** 4 : 1 / (Math.PI * A0 ** 3);
  return W.HBAR / (0.5 * G * G * W.M2_NEUTRON * psi2 * W.omega(d) * E ** (d - 1) / (2 * Math.PI) ** (d - 1)); }

/* pep in units of p + p's phase space f_d: n_e S (2π)^d E^(d−1) / (2 Ω_d m_e^(2d−1)) */
const S4 = (eta) => ((1 + 4 * eta * eta) * 2) / (1 + Math.exp(-2 * Math.PI * eta)), S3 = (eta) => (2 * Math.PI * eta) / (1 - Math.exp(-2 * Math.PI * eta));
const Sav = (d, kT) => { let n = 0, s = 0; for (let i = 1; i <= 2000; i++) { const E = (i * 40 * kT) / 2000, v = Math.sqrt((2 * E) / ME), w = E ** (d / 2 - 1) * Math.exp(-E / kT); s += w * (d === 3 ? S3(AL / v) : S4(AL / v)); n += w; } return s / n; };
const CORE = { T: 1.6e7, rho: 5e17, Ye: 0.875 };
function pepF(d, E, core = CORE) { if (!(E > 0)) return 0; const kT = 8.617333262e-11 * core.T, ne = d === 4 ? (core.rho / MU) * core.Ye * HBC_M ** 4 : (core.rho / 1.6605e-24) * core.Ye * (1.97327e-11) ** 3;
  return (ne * Sav(d, kT) * (2 * Math.PI) ** d * E ** (d - 1)) / (2 * W.omega(d) * ME ** (2 * d - 1)); }
const pepCheck = () => { const T0 = 0.42, f = W.phaseSpace(3, 1 + T0 / ME); return pepF(3, T0 + 2 * ME, { T: 1.57e7, rho: 150, Ye: 0.67 }) / f; };

/* a free proton in a star's plasma, p + e⁻ → n + ν, open for Δm < m_e (plus the electrons' few keV): the same capture with
   n_e S (the declared core) in place of the atom's |ψ(0)|². No barrier, so below m_e hydrogen burns by capture at any temperature */
function plasmaLife(G, dm, core = CORE) { const E = ME - dm; if (!(E > 0)) return Infinity; const kT = 8.617333262e-11 * core.T, ne = (core.rho / MU) * core.Ye * HBC_M ** 4;
  return W.HBAR / (0.5 * G * G * W.M2_NEUTRON * ne * Sav(4, kT) * W.omega(4) * E ** 3 / (2 * Math.PI) ** 3); }
function particles() {
  return DMS.map((dm) => ({ dm, protonDecays: dm < -ME, hydrogenCaptures: dm < ME - BH4, neutronStable: dm <= ME,
    life: Object.fromEntries([4, 5.197, 6, 7].map((gx) => [gx, { neutron: +W.neutronLife(4, G4of(gx), dm).toPrecision(4), freeProton: +W.neutronLife(4, G4of(gx), -dm).toPrecision(4), hydrogenAtom: +hydrogenLife(4, G4of(gx), dm).toPrecision(4), protonInCore: +plasmaLife(G4of(gx), dm).toPrecision(4) }])) })); }
/* helium-3's electron capture to the triton-like 1-3, by the network's masses: open for Δm < B(1-3) − B(2-3) + m_e. The gap is
   computed since the helium-3 audit (he3gap4.mjs: ours' 0.764 MeV × the protons' Coulomb energy in 4D helium-3 against ours,
   by the mass-3 Monte Carlo; since 2026-12-14 the network carries the variational gap, Astra's audit having found the Monte
   Carlo biased in ours); "dmBelowMC" is the edge on the Monte Carlo gap, which made the he3audit rule's decision. (Before 2026-12-13 it was ours' 0.764 × the 4D
   nucleus's size, with nmass4's ×0.907 geometry factor beside it: the computed gap has the 4D geometry in it.)
   node four/fusion/tools/dmmap4.mjs helium3   rewrites only this block of dmmap4.json */
async function helium3() { const { NET4 } = await import("../data4.js"), H = JSON.parse(readFileSync(new URL("../../papers/p3/data/he3gap4.json", import.meta.url), "utf8"));
  return Object.entries(NET4).map(([s, M]) => { const b = Object.fromEntries(M.species.map((x) => [x.key, x.B])), gap = b["1-3"] - b["2-3"], c = H.four.find((x) => Math.abs(x.s - +s) < 1e-4);
    // the line is the network's (since 2026-12-14 the adopted variational gap); dashed, the he3audit rule's Monte Carlo gap, which made the decision
    return { s: +s, gap: +gap.toFixed(4), dmBelow: +(gap + ME).toFixed(4), ...(c ? { dmBelowMC: +(c.ratio.gap + ME).toFixed(4) } : {}) }; }); }
/* where a lifetime equals a clock, in (G4X, Δm): the hydrogen atom living 10 Gyr, a core's free proton living 4.6 Gyr and 1 Myr */
function lifeLines() { const YRS = 3.15576e7, gxs = Array.from({ length: 41 }, (_, i) => 3 + i * 0.1);
  const root = (f) => { let a = -0.6, b = ME - BH4 - 1e-9; if (f(a) * f(b) > 0) return null; for (let k = 0; k < 60; k++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return +((a + b) / 2).toFixed(4); };
  const line = (life, yr) => gxs.map((gx) => [+gx.toFixed(2), root((dm) => Math.log(life(G4of(gx), dm) / (yr * YRS)))]);
  return { atom10Gyr: line((G, dm) => hydrogenLife(4, G, dm), 1e10), core4p6Gyr: line(plasmaLife, 4.6e9), core1Myr: line(plasmaLife, 1e6) }; }
function deuteron() {
  const root = (f, a, b) => { if (f(a) * f(b) > 0) return null; for (let k = 0; k < 70; k++) { const m = (a + b) / 2; if (f(a) * f(m) <= 0) b = m; else a = m; } return +((a + b) / 2).toFixed(4); };
  const dms = Array.from({ length: 51 }, (_, i) => +(-1.5 + i * 0.1).toFixed(2));
  const curve = Array.from({ length: 99 }, (_, i) => +(1.4002 + (i * (1.8909 - 1.4002)) / 98).toFixed(4)).map((s) => [s, +Bd(s).toFixed(4)]);
  return { BdAt: Object.fromEntries(S_MIN.map((s) => [s, +Bd(s).toFixed(4)])), curve, edges: dms.map((dm) => ({ dm, pep: root((s) => Bd(s) - (dm - ME), 1.4002, 1.8909), pp: root((s) => Bd(s) - (dm + ME), 1.4002, 1.8909), twoNeutrons: root((s) => Bd(s) + dm + ME, 1.4002, 1.8909) })) };
}
function minutes(clocks) {
  const rows = [];
  // Δm < 0 by the mirror: swapping neutrons and protons (and the leptons' charges, in a bath with none to spare) maps Δm to
  // −Δm exactly, so the minority is the proton, which decays (p → n e⁺ν) when −Δm > m_e. Δm = 0 is taken at ±10⁻⁴ MeV.
  for (const t1 of clocks) for (const gx of GXS) for (const dm of DMS) { const G = G4of(gx), q = Math.max(Math.abs(dm), 1e-4), mir = dm < 0, nf = W.neutronFraction(4, G, { t1, Q: q }), tau = W.neutronLife(4, G, q);
    for (const s of S_MIN) { const B = Bd(s), r = firstMinutes({ d: 4, B, t1, Tf: nf.Tf, tau, Qnp: q }), left = 1 - r.Y - (r.Xnfree ?? 0), minor = r.Xnfree ?? 0;
      // unmirrored: H = the protons left, n = free neutrons (only if the minority outgrew half); mirrored: the two swap
      const H = mir ? minor : left, n = mir ? left : minor, Xf = mir ? 1 - nf.X : nf.X;
      rows.push({ t1, gx, dm, s, Xf: +Xf.toPrecision(4), Y: +r.Y.toFixed(4), H: +H.toFixed(4), ...(n > 0 ? { n: +n.toFixed(4) } : {}) }); }
    process.stderr.write(`  minutes clock ${t1} G4X ${gx} Δm ${dm}: Xf ${nf.X.toPrecision(3)}\n`); }
  return rows;
}

/* the Sun's pace, found robustly: the coolest T at which half the hydrogen goes within 4.6 Gyr. net4's sunPace bisects on
   1–400 MK, which lands on any crossing, and counts a run that used up its step budget as too slow; at a weak or rebuilt
   p + p that gave jumps of ×1.5–10 between neighbouring Δm. Here: a log scan (41 points) up to the first T that halves the
   hydrogen in time, a run allowed 40 000 steps (one that still runs out is reported), then 14 bisections inside that step. */
let EXHAUSTED = 0;
function pace(m, X0) {
  const tgt = 4.6e9 * 3.15576e7, h0 = X0["1-1"], ih = m.idx["1-1"];
  const ok = (T) => { const r = m.run({ T, X0, fuel: "1-1", until: 0.5, tmax: tgt, maxSteps: 40000 }), h = r.Y[ih]; if (h > 0.5 * h0 * 1.001 && r.t < tgt) EXHAUSTED++; return h <= 0.5 * h0 * 1.001; };
  const Ts = Array.from({ length: 41 }, (_, i) => 1e6 * 400 ** (i / 40));
  if (process.env.DMSCAN) for (const T of (process.env.DMSCAN === "1" ? Ts.filter((_, j) => j % 2 === 0 && j <= 30) : process.env.DMSCAN.split(",").map((x) => x * 1e6))) { const r = m.run({ T, X0, fuel: "1-1", until: 0.5, tmax: tgt, maxSteps: 40000 }); process.stderr.write(`    T ${(T / 1e6).toFixed(2)} MK: H ${(r.Y[ih] / h0).toFixed(3)} at ${(r.t / 3.156e16).toPrecision(3)} Gyr, ${r.snaps.length} steps\n`);
    if (process.env.DMTRACE) for (const tg of [0.01, 0.1, 0.3, 0.6, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.3, 4.6]) { const sn = r.snaps.find((q) => q.t >= tg * 3.156e16); if (!sn) break; const X = m.toX(sn.Y), tot = X.reduce((a, b) => a + b, 0), top = m.species.map((x, i) => [x.key, X[i]]).sort((p, q) => q[1] - p[1]).slice(0, 5).map(([k, x]) => `${k} ${x.toExponential(2)}`).join(", ");
      process.stderr.write(`      ${tg} Gyr: ΣX ${tot.toFixed(5)}  ${top}\n`); } }
  let i = Ts.findIndex(ok);
  if (i < 0) return Infinity; if (i === 0) return Ts[0];
  let lo = Ts[i - 1], hi = Ts[i]; for (let k = 0; k < 14; k++) { const mid = Math.sqrt(lo * hi); if (ok(mid)) hi = mid; else lo = mid; } return Math.sqrt(lo * hi);
}

async function burn(s) {
  const { NET4 } = await import("../data4.js"), net = await import(process.env.DMNET ?? "../js/net4.js"), M = NET4[s];
  if (!M) throw new Error(`no network at s ${s}`);
  const gx0 = M.weak?.G4X ?? 5.197, sp = Object.fromEntries(M.species.map((x) => [x.key, x])), get = (Z, N) => sp[`${Z}-${Z + N}`];
  const fB3 = (T0) => { if (T0 <= 0) return 0; const W0 = 1 + T0 / 0.510999, n = 400; let f = 0; for (let i = 0; i < n; i++) { const Wv = 1 + ((i + 0.5) / n) * (W0 - 1); f += Math.sqrt(Wv * Wv - 1) * Wv * (W0 - Wv) ** 2; } return (f * (W0 - 1)) / n; };
  const FT = fB3(2.2205 - 2 * 0.510999) * 597.9, keepTwo = M.reactions.filter((r) => !(r.lam != null) && !r.added) /* rates4's added reactions (captures, 1-3 + p) are rebuilt here, so ec= and tpf= still act */, ppIdx = M.reactions.findIndex((r) => r.r.length === 2 && r.r[0] === "1-1" && r.r[1] === "1-1");
  // pp0 is held by identity: the loop below replaces M.reactions, so an index into it would point at another reaction later
  // (an earlier version scaled whichever reaction sat at p + p's old index from the second point on)
  const pp0 = M.reactions[ppIdx], kpp0 = pp0.k, T00 = Bd(s) - DM0 - ME, f00 = W.phaseSpace(4, 1 + T00 / ME);
  const EC = kv.ec !== "0", ECF = +(kv.ecf ?? 1); // ecf: a factor on the added captures (a robustness knob)
  const decays = (gx, dm) => { const G4 = G4of(gx), wk = (T0) => W.weakRatio(4, G4, T0), out = [];
    for (const x of M.species) { if (x.A < 2) continue;
      const dP = get(x.Z - 1, x.N + 1), dMi = get(x.Z + 1, x.N - 1);
      if (dP) { const T0 = dP.B - x.B - dm - 0.510999; if (T0 > 0) out.push({ r: [x.key], p: [dP.key], lam: ((Math.LN2 * fB3(T0)) / FT) * wk(T0), kind: "beta", how: `β⁺ at Δm ${dm}` });
        // electron capture in the plasma: the baked network has ⁷Be's alone; every other β⁺ nucleus captures too (Q = T0 + 2m_e),
        // carried as ⁷Be's in-core rate at its own Q and scaled to ¹³N's |M|² (ft ⁷Be/¹³N = 10^(3.32−3.67)). It matters only where
        // β⁺ is slow or closed: 5-9's 0.10 MeV endpoint at s 1.5152 closes at Δm 1.39, and without capture its decay vanished.
        { const Q = T0 + 2 * 0.510999; if (Q > 0) { const lam = (1 / (140 * 86400)) * (Q / 0.862) ** 2 * ((G4 * ME) / W.GF) ** 2 * ((W.omega(4) / (2 * Math.PI) ** 4) / (W.omega(3) / (2 * Math.PI) ** 3)) * (Q / ME);
          if (x.key === "4-7") out.push({ r: ["4-7"], p: [dP.key], lam, kind: "ec", how: `⁷Be capture at Δm ${dm}` });
          else if (EC) out.push({ r: [x.key], p: [dP.key], lam: lam * 10 ** (3.32 - 3.67) * ECF, kind: "ec+", how: `capture at Δm ${dm}, carried from ⁷Be` }); } } }
      if (dMi) { const T0 = dMi.B - x.B + dm - 0.510999; if (T0 > 0) out.push({ r: [x.key], p: [dMi.key], lam: ((Math.LN2 * fB3(T0)) / FT) * wk(T0), kind: "beta", how: `β⁻ at Δm ${dm}` }); } }
    return out; };
  // check: the rebuilt decays at ours' Δm and the baked G₄ against the baked ones
  // (the network's bindings are rounded to 1 keV, so a small endpoint moves by ~1%)
  const key = (r) => `${r.r}>${r.p}>${r.kind}`, bk = M.reactions.filter((r) => r.lam != null && !r.added), rb = decays(gx0, DM0).filter((r) => r.kind !== "ec+");
  const worst = bk.length === rb.length ? Math.max(...bk.map((r) => { const q = rb.find((x) => key(x) === key(r)); return q ? Math.abs(Math.log(q.lam / r.lam)) : Infinity; })) : Infinity;
  const check = { decays: bk.length, worstLog: +worst.toFixed(4), ok: worst < 0.03 }; process.stderr.write(`s ${s}: rebuilt decays at ours' Δm against the baked: ${bk.length}/${rb.length}, worst ${(100 * (Math.exp(worst) - 1)).toFixed(2)}%\n`);
  if (!check.ok) throw new Error("rebuilt decays don't reproduce the baked network");
  // with captures on, helium-3 captures an electron to the triton-like 1-3 wherever the book's masses allow it (1-3 is
  // bound more than 2-3 by ours' 0.764 MeV × the 4D nucleus's smaller size, 0.91–1.07: Q_EC = that − Δm + m_e, +0.13 MeV at
  // s 1.5152 and ours' Δm), and the baked network has nothing that burns 1-3: so 1-3 + p → ⁴He is added at the network's
  // d + p rate (same charges; ×TPF, default 1: anything within orders of magnitude burns it promptly)
  const kdp = M.reactions.find((r) => r.r.join() === "1-1,1-2")?.k, TPF = +(kv.tpf ?? 1);
  const tp = EC && kdp && sp["1-3"] && !keepTwo.some((r) => r.r.includes("1-3") && r.r.includes("1-1") && r.p.includes("2-4") && r.p.length === 1) ? [{ r: ["1-1", "1-3"], p: ["2-4"], k: kdp.map((v) => v * TPF), how: "added: 1-3 + p at the network's d + p rate" }] : [];
  const X0 = { "1-1": 0.75, "2-4": 0.25 }, rows = [];
  const dmList = kv.dms ? kv.dms.split(",").map(Number) : [0.6, 0.8, 0.9, 1.0, 1.1, 1.2, DM0, 1.4, 1.6, 2.0, 2.5];
  const gxList = kv.gxs ? kv.gxs.split(",").map(Number) : [4, 4.5, 5, 5.197, 5.5, 6, 6.5, 7];
  for (const gx of gxList) for (const dm of dmList) for (const pep of dm === DM0 ? [false, true] : [true]) {
    const T0 = Bd(s) - dm - ME, E = T0 + 2 * ME, fpp = W.phaseSpace(4, 1 + T0 / ME), fpep = pep ? pepF(4, E) : 0, ppMult = (10 ** (2 * (gx - gx0)) * (fpp + fpep)) / f00;
    const route = fpp > 0 ? (fpep > fpp ? "p + p, pep leading" : "p + p") : fpep > 0 ? "pep only" : "none";
    if (route === "none") { rows.push({ s, gx, dm, pep, route, kind: "no hydrogen burning" }); continue; }
    M.reactions = [...keepTwo.map((r) => (r === pp0 ? { ...r, k: kpp0.map((v) => v * ppMult) } : r)), ...tp, ...decays(gx, dm)];
    const m = net.model(s), T = pace(m, X0);
    if (!(T < 3.9e8)) { rows.push({ s, gx, dm, pep, route, kind: "not by 400 MK" }); continue; }
    const R = m.run({ T, X0, fuel: "1-1" }), X = m.toX(R.Y), he4 = X[m.idx["2-4"]], he3 = X[m.idx["2-3"]], past = m.species.reduce((t, x, i) => t + (x.A >= 8 ? X[i] : 0), 0);
    const h3 = m.idx["1-3"] != null ? X[m.idx["1-3"]] : 0;
    const kind = he3 > 0.5 ? "helium-3" : h3 > 0.5 ? "triton" : he4 > 0.5 ? "helium" : past > 0.5 ? "past helium" : "mixed", top = m.species.map((x, i) => [x.key, X[i]]).sort((p, q) => q[1] - p[1]).slice(0, 3).map(([k, x]) => [k, +x.toFixed(3)]);
    rows.push({ s, gx, dm, pep, route, pepOverPP: fpp > 0 ? +(fpep / fpp).toPrecision(3) : null, T: +T.toPrecision(4), he4: +he4.toFixed(4), he3: +he3.toFixed(4), ...(h3 > 1e-4 ? { t3: +h3.toFixed(4) } : {}), past: +past.toFixed(4), kind, top, stop: R.stop, ...(R.stop !== "fuel" ? { hLeft: +R.left.toPrecision(3), tEnd: +R.t.toPrecision(3) } : {}) });
    process.stderr.write(`  s ${s} G4X ${gx} Δm ${dm}${pep ? "" : " (no pep)"}: ${route}, ${(T / 1e6).toFixed(1)} MK, ${kind}\n`); }
  if (EXHAUSTED) process.stderr.write(`s ${s}: ${EXHAUSTED} runs used up their step budget\n`);
  return { s, check, cap: EC, tritonBurns: tp.length > 0, exhaustedRuns: EXHAUSTED, pace: "the coolest T halving the hydrogen in 4.6 Gyr (log scan, then bisection)", captures: EC ? "every β⁺ nucleus also captures (⁷Be's rate at its Q, ¹³N's |M|²)" : "⁷Be's only (as baked)", rows };
}

const OUT = kv.out ?? new URL("../../papers/p3/data/dmmap4.json", import.meta.url).pathname;
const write = (f, o) => { mkdirSync(f.replace(/\/[^/]*$/, ""), { recursive: true }); writeFileSync(f, JSON.stringify(o) + "\n"); console.log(`→ ${f}`); };
function explosion(NUJ) { return { windowsAtG17: NUJ.windows.map(({ s, cap, window, peak }) => ({ s, cap, window, peak })), slopePerDecadeG: 1 / 6, note: "the G4X where a collapsing core heats as ours, neutrinosphere settled at layer depth cap; moves up 1/6 a decade of stronger G; Δm carried unchanged (declared). Before 2026-12-24 a single crossing, from a G read as SI" }; }
if (cmd === "minutes") write(kv.out ?? `${process.env.TMPDIR ?? "/tmp"}/dmmap-minutes-${kv.clock ?? "all"}.json`, { minutes: minutes(kv.clock ? [+kv.clock] : [0.1, 1, 10]) });
else if (cmd === "burn") write(kv.out ?? `${process.env.TMPDIR ?? "/tmp"}/dmmap-burn-${kv.s}.json`, { burn: [await burn(+kv.s)] });
else if (cmd === "merge") {
  const files = argv.slice(1).filter((a) => !a.includes("=")).map((f) => JSON.parse(readFileSync(f, "utf8")));
  const NUJ = JSON.parse(readFileSync(new URL("../../papers/p2/data/neutrino4.json", import.meta.url), "utf8")), CNO = JSON.parse(readFileSync(new URL("../../papers/p3/data/cno4.json", import.meta.url), "utf8"));
  const out = { generated: "fusion/tools/dmmap4.mjs", dm0: DM0, BH4, core: CORE, pepCheckOurs: +pepCheck().toPrecision(3), particles: particles(), deuteron: deuteron(), cno: CNO.loop,
    explosion: explosion(NUJ),
    helium3: await helium3(), lifeLines: lifeLines(),
    minutes: files.flatMap((f) => f.minutes ?? []), burn: files.flatMap((f) => f.burn ?? []) };
  write(OUT, out);
} else if (cmd === "explosion") { const J = JSON.parse(readFileSync(OUT, "utf8")); J.explosion = explosion(JSON.parse(readFileSync(new URL("../../papers/p2/data/neutrino4.json", import.meta.url), "utf8"))); write(OUT, J);
} else if (cmd === "helium3") { const J = JSON.parse(readFileSync(OUT, "utf8")); J.helium3 = await helium3(); write(OUT, J);
} else console.log("usage: dmmap4.mjs helium3 | explosion | minutes [clock=] [out=] | burn s=<s> [dms=] [gxs=] [out=] | merge <files…> [out=]");
