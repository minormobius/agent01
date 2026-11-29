/* A galaxy's gas against age (paper 2 section 5, abundances over time; PI 2026-11-29): one zone of gas, stars forming
   from it, each aged star giving back what yields4.mjs says it returns when its aged life ends. Everything about the
   galaxy itself is declared and carried as a band; what the stars do is computed.
     · the gas starts primordial (hydrogen 0.75, helium-4 0.25: what evolve.mjs gives every first-generation star) at mass 1;
     · stars form at gas/τ (τ = 1 or 3 Gyr) on a mass function m^(−α) (α = 2.35, ours; 1.9, top-heavy) over 0.25–2.5
       M_Ch, yields4's range (a star below a ladder's lowest computed mass is locked away);
     · inflow of primordial gas at (A/τ_in)·e^(−t/τ_in), τ_in = 5 Gyr: A = 0 (none), 1 (modest: as much again as the
       starting gas), 3 (strong);
     · outflow of gas as it is, at η × the star formation rate: η = 0, 1, 3;
     · each star's life is its aged life, Ledoux's edge (the final run, yields4.json) or Schwarzschild's (bracket4.json:
       the band's other edge; the returns are Ledoux's either way, so only the timing moves); its return is yields4's
       under the post-main-sequence choices g (core growth 1, 1.25, 1.5), w (winds 3%, 30%), f (expansion 30, 100);
       (f is held at 30: explosions burn 97–100% to equilibrium at f 30–100, and a first scan with both moved no galaxy's
       Z); 120 bins in ln m, each bin's stars dying evenly over the lives across its width (a bin dying at one instant
       made the first burst's deaths into pulses, which a gas grown small late on turned into dips);
       a star born with metals Z returns its primordial self's products scaled by 1 − Z and its born metals as they were
       (instant mixing). Its life and returns are the primordial star's: **the gas's own metals are not fed back into its
       stars** (that waits on evolve4-29's second-generation ladders), so past Z ≈ 0.01, where the heavy band makes a
       star several times fainter and slower (gen2.json), the galaxy is no longer self-consistent: `edge` gives the age
       at which each band crosses Z 0.001, 0.01 and 0.02.
   Out: per strength and choice, the gas fraction, X, Y and Z, and the metals by group (light ash: elements 3–16 by
   element, above 10⁻³ of the metals, every one for the middle choice; the equilibrium band; the rock row) at kept ages to 60 Gyr; the middle choice's full track; and per strength
   the band over every choice.
     node four/fusion/tools/galaxy4.mjs   → papers/p2/data/galaxy4.json */
import { readFileSync, writeFileSync } from "node:fs";
const D = (f) => JSON.parse(readFileSync(new URL(`../../papers/p2/data/${f}`, import.meta.url), "utf8"));
const Y = D("yields4.json"), B = D("bracket4.json");
const MLO = 0.25, MHI = 2.5, X0 = 0.75, TEND = 60, DT = 0.02, TIN = 5;
const KEEP = [0.5, 1, 2, 3, 5, 10, 20, 30, 45, 60], EDGES = [0.001, 0.01, 0.02];
const swLife = (s, m) => { const r = B.stars.find((x) => x.G === Y.G && x.s === s && Math.abs(x.m / m - 1) < 1e-3)?.schwarzschild; return r && !r.bound ? r.life : null; };
const MID = { alpha: 2.35, tau: 3, g: 1.25, w: 0.03, f: 30, A: 1, eta: 1, lives: "ledoux" };

function bins(ladder, { alpha, g, w, f, lives }) {
  const ms = ladder.map((x) => x.m), lo = Math.log(MLO), hi = Math.log(MHI), NB = 120, out = [];
  const lifeOf = (x) => (lives === "schwarzschild" ? swLife(x.s, x.m) ?? x.life : x.life);
  // a star's place between the ladder's masses, in ln m (clamped to the ladder: no extrapolation)
  const place = (lm) => { const l = Math.min(Math.max(lm, Math.log(ms[0])), Math.log(ms.at(-1))), i = Math.max(1, ms.findIndex((x) => Math.log(x) >= l - 1e-12)), A = ladder[i - 1], Bq = ladder[i];
    return { A, Bq, t: (l - Math.log(A.m)) / (Math.log(Bq.m) - Math.log(A.m)) }; };
  const lifeAt = (lm) => { const { A, Bq, t } = place(lm); return Math.exp(Math.log(lifeOf(A)) * (1 - t) + Math.log(lifeOf(Bq)) * t); };
  for (let b = 0; b < NB; b++) {
    const e0 = lo + ((hi - lo) * b) / NB, e1 = lo + ((hi - lo) * (b + 1)) / NB, lm = (e0 + e1) / 2, m = Math.exp(lm), wt = m ** (2 - alpha);
    if (m < ms[0]) { out.push({ m, wt, life: Infinity, rem: 1, made: {} }); continue; }
    const { A, Bq, t } = place(lm), ca = A.choices.find((c) => c.g === g && c.w === w && c.f === f), cb = Bq.choices.find((c) => c.g === g && c.w === w && c.f === f), made = {};
    for (const z of new Set([...Object.keys(ca.returned), ...Object.keys(cb.returned)])) made[z] = (ca.returned[z] ?? 0) * (1 - t) + (cb.returned[z] ?? 0) * t;
    made.band = ca.iron * (1 - t) + cb.iron * t; made.rock = ca.rock * (1 - t) + cb.rock * t;
    // the bin's stars die over the lives across its width (its heavier edge first), not at one instant
    out.push({ m, wt, life: lifeAt(lm), lifeLo: lifeAt(e1), lifeHi: lifeAt(e0), rem: ca.remnant * (1 - t) + cb.remnant * t, made });
  }
  const W = out.reduce((a, x) => a + x.wt, 0); for (const x of out) x.wt /= W; return out;
}
const isMetal = (k) => k === "band" || k === "rock" || +k >= 3;
function run(ladder, o, keepTrack = false) {
  const bs = bins(ladder, o).filter((b) => b.lifeLo < TEND), N = Math.round(TEND / DT);
  const MK = [...new Set(bs.flatMap((b) => Object.keys(b.made)).filter(isMetal))];
  // running sums over formation steps k ≤ n of the mass formed, its metals, and each metal: a bin's deaths at step n are
  // the stars it formed over the window of steps its lives span, spread evenly, so each is a difference of two sums
  const cS = new Float64Array(N + 2), cZ = new Float64Array(N + 2), cM = Object.fromEntries(MK.map((k) => [k, new Float64Array(N + 2)]));
  for (const b of bs) { b.d0 = Math.round(b.lifeLo / DT); b.d1 = Math.max(b.d0, Math.round(b.lifeHi / DT)); }
  let gas = 1, el = { 1: X0, 2: 1 - X0 }; const rows = [], track = [], edge = {};
  for (let n = 0; n <= N; n++) {
    const t = n * DT, x = Object.fromEntries(Object.entries(el).map(([k, v]) => [k, v / gas]));
    const form = (gas / o.tau) * DT, out = o.eta * form, inn = (o.A / TIN) * Math.exp(-t / TIN) * DT;
    const Zx = MK.reduce((a, k) => a + (x[k] ?? 0), 0); cS[n + 1] = cS[n] + form; cZ[n + 1] = cZ[n] + form * Zx; for (const k of MK) cM[k][n + 1] = cM[k][n] + form * (x[k] ?? 0);
    for (const k in el) el[k] -= (form + out) * x[k]; gas -= form + out; el[1] += inn * X0; el[2] += inn * (1 - X0); gas += inn;
    for (const b of bs) { const hi = n - b.d0; if (hi < 0) continue; const lo = Math.max(0, n - b.d1), u = b.wt / (b.d1 - b.d0 + 1);
      const born = (cS[hi + 1] - cS[lo]) * u, bornZ = (cZ[hi + 1] - cZ[lo]) * u;
      // a star born with Z: its own products from its 1 − Z of hydrogen and helium, its born metals returned as they were
      for (const [kk, v] of Object.entries(b.made)) el[kk] = (el[kk] ?? 0) + v * (born - bornZ);
      for (const k of MK) el[k] = (el[k] ?? 0) + (1 - b.rem) * (cM[k][hi + 1] - cM[k][lo]) * u;
      gas += born * (1 - b.rem); } // the gas returned is back in mass; its make-up is in el (products × (1 − Z) + born metals)
    const Z = Object.entries(el).reduce((a, [k, v]) => a + (isMetal(k) ? v : 0), 0) / gas;
    for (const e of EDGES) if (edge[e] == null && Z >= e) edge[e] = +t.toFixed(2);
    const snap = () => { const mz = Z * gas, grp = { light: 0, band: (el.band ?? 0) / mz, rock: (el.rock ?? 0) / mz }, light = {};
      for (const [k, v] of Object.entries(el)) if (+k >= 3) { grp.light += v / mz; if (v / mz > (keepTrack ? 1e-9 : 1e-3)) light[k] = keepTrack ? +(v / mz).toPrecision(4) : +(v / mz).toFixed(4); }
      return { t: +t.toFixed(2), gas: +gas.toFixed(4), X: +((el[1] ?? 0) / gas).toFixed(4), Y: +((el[2] ?? 0) / gas).toFixed(4), Z: +Z.toExponential(3),
        groups: Object.fromEntries(Object.entries(grp).map(([k, v]) => [k, +(mz > 0 ? v : 0).toFixed(4)])), light }; };
    if (KEEP.some((k) => Math.abs(t - k) < DT / 2)) rows.push(snap());
    if (keepTrack && n % 25 === 0) track.push({ t: +t.toFixed(2), Z: +Z.toExponential(3), gas: +gas.toFixed(4) });
  }
  return { rows, edge, ...(keepTrack ? { track } : {}) };
}
const byS = {}; for (const x of Y.stars) (byS[x.s] ??= []).push(x);
const out = { about: "generated by fusion/tools/galaxy4.mjs: a one-zone galaxy's gas against age at G " + Y.G + ", every declared choice (alpha, tau, inflow A, outflow eta, g, w, f, lives), from yields4.json's aged stars; its own metals not fed back into its stars", G: Y.G, x0: X0, nb: 120, dt: DT, keep: KEEP, edges: EDGES, middle: MID, strengths: [] };
for (const [s, all] of Object.entries(byS)) {
  const lad = all.filter((x) => isFinite(x.life)).sort((a, b) => a.m - b.m); if (lad.length < 3) continue;
  const runs = [];
  for (const alpha of [2.35, 1.9]) for (const tau of [1, 3]) for (const A of [0, 1, 3]) for (const eta of [0, 1, 3]) for (const g of [1, 1.25, 1.5]) for (const w of [0.03, 0.3]) for (const f of [30]) for (const lives of ["ledoux", "schwarzschild"]) {
    const o = { alpha, tau, A, eta, g, w, f, lives }, r = run(lad, o); runs.push({ ...o, rows: r.rows, edge: r.edge }); }
  const mid = run(lad, MID, true), band = KEEP.map((t, i) => { const zs = runs.map((r) => +r.rows[i].Z), gb = runs.map((r) => r.rows[i].groups.band); return { t, Zlo: Math.min(...zs), Zhi: Math.max(...zs), bandLo: Math.min(...gb), bandHi: Math.max(...gb) }; });
  // what each declared choice does alone at 10 Gyr (the middle choice with that one moved): which knob the band hangs on
  const at10 = KEEP.indexOf(10), knob = {}; for (const k of ["alpha", "tau", "A", "eta", "g", "w", "f", "lives"]) { const vs = [...new Set(runs.map((r) => r[k]))];
    knob[k] = vs.map((v) => { const r = runs.find((x) => Object.entries(MID).every(([kk, vv]) => (kk === k ? x[kk] === v : x[kk] === vv))); return { v, Z: r ? +r.rows[at10].Z : null }; }); }
  out.strengths.push({ s: +s, masses: lad.map((x) => x.m), middle: mid, band, knob, runs });
  console.log(`s ${s}: middle Z at 1/3/10/30/60 Gyr ${[1, 3, 10, 30, 60].map((t) => mid.rows[KEEP.indexOf(t)].Z).join(" / ")}, band at 10 Gyr ${band[at10].Zlo.toExponential(2)}–${band[at10].Zhi.toExponential(2)}; Z 0.01 reached at ${mid.edge[0.01] ?? "never"} Gyr; knobs at 10 Gyr: ${Object.entries(knob).map(([k, v]) => `${k} ${v.map((x) => x.Z?.toExponential(1)).join("/")}`).join("; ")}`);
}
writeFileSync(new URL("../../papers/p2/data/galaxy4.json", import.meta.url), JSON.stringify(out) + "\n");
