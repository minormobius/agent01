/* The energy law's audit points (paper 4's audit sheet, item A9): fusion/eps4.json re-run directly, so an auditor has the
   exact problem and our answer where the Sun analogues' centres sit.
   The burn: a fresh core, hydrogen 0.75 and helium-4 0.25 by mass, burnt by js/net4.js at constant T and ρ (rhoX = ρ/ρ_ref(T))
   until half its hydrogen is gone: t½, and ε̄ = (atomic rest mass lost by then)/(mass × t½), as eps4.mjs.
   1. The nine cells of A9's first round (2026-12-14: per strength the eps4.json cell nearest, in log, to the G 10⁻¹⁷ Sun
      analogue's centre as committed then, and the hot corner, s 1.5152, 73.6 MK, 3.16 × 10¹⁶ kg/m⁴), fixed here. At each:
      the direct run (`now`, error-controlled, js/stiff.js), which must equal the table's cell to 10⁻³; Astra's independent
      SciPy BDF result (`astra`, audits/astra/four-d/c-9c4543e3c409b/BDF.csv at 23e7abb17), which it must match to 1%; the
      uncontrolled loop used before the audit (`legacy`, reproducing the first round's numbers); and the same run without
      rates4.mjs extras(), the electron captures and 1-3 + p (`noAdded`). At the corner also without 5-9's capture alone.
   2. Interpolation: at each strength's G 10⁻¹⁷ Sun analogue centre in papers/p2/data/lifetimes.json (whatever is committed
      when this runs; `centresFrom` says which), the direct burn at that exact (T, ρ), ρ_ref(T) from its formula, against
      the table's bilinear value in ln T, ln ρ (atom/tools/mainseq.mjs's lookup, copied); must agree to 1%.
   Writes papers/p2/data/eps4check.json (about a minute).
     node four/fusion/tools/eps4check.mjs */
import { readFileSync, writeFileSync } from "node:fs";
import { model } from "../js/net4.js";
import { NET4, TGRID } from "../data4.js";
import { logRate, KB_MEV, gamow } from "../../atom/js/stars.js";

const here = (p) => new URL(p, import.meta.url);
const E = JSON.parse(readFileSync(here("../eps4.json"), "utf8")), L = JSON.parse(readFileSync(here("../../papers/p2/data/lifetimes.json"), "utf8"));
const MH = 938.783, MN_ = 939.565, MU_KG = 1.66053906660e-27, MEV_J = 1.602176634e-13, X0 = { "1-1": 0.75, "2-4": 0.25 }, GYR = 3.15576e16;
// A9's first-round cells and Astra's BDF answers (t½ s, ε̄ W/kg), from the audit's BDF.csv
const NINE = [
  { s: "1.5152", T: 21544346.900318835, rho: 3.162277660168379e16, astra: { th: 2.3954412569136646e17, eps: 0.005942779758385461 } },
  { s: "1.55", T: 18478497.974222906, rho: 1e16, astra: { th: 3.217237332965101e17, eps: 0.00430876294761361 } },
  { s: "1.6", T: 13593563.908785256, rho: 3.162277660168379e15, astra: { th: 1.950660333783791e17, eps: 0.005750284403115869 } },
  { s: "1.65", T: 1e7, rho: 1e15, astra: { th: 1.5571928014228166e17, eps: 0.007925278960750647 } },
  { s: "1.7", T: 7356422.544596413, rho: 316227766016837.94, astra: { th: 2.8236618393750026e17, eps: 0.003890449092481344 } },
  { s: "1.75", T: 5411695.265464636, rho: 316227766016837.94, astra: { th: 1.8605272516832102e17, eps: 0.006576256772946714 } },
  { s: "1.8", T: 4641588.833612778, rho: 1e14, astra: { th: 2.1663637395740598e17, eps: 0.006240096436098086 } },
  { s: "1.85", T: 3981071.7055349723, rho: 31622776601683.797, astra: { th: 2.5063029369721363e17, eps: 0.005922426096727427 } },
];
const HOT = { s: "1.5152", T: 73564225.44596414, rho: 3.162277660168379e16, astra: { th: 1605343728.575046, eps: 889064.1665389258 } };
const near = (arr, v) => arr.reduce((b, x, i) => (Math.abs(Math.log(x / v)) < Math.abs(Math.log(arr[b] / v)) ? i : b), 0);
const rel = (a, b) => Math.abs(a / b - 1);

// ρ_ref(T) from its formula (eps4.mjs: the network's k_pp over the absolute 4D p + p rate)
const AMU = 931.494, HBC = 197.327, C = 2.99792458e8, AL = 1 / 137.035999;
const op = (d, Z1, A1, Z2, A2, r0) => ({ Z1, Z2, mu: ((A1 * A2) / (A1 + A2)) * AMU, rn: r0 * (A1 ** (1 / d) + A2 ** (1 / d)), d }), pp3 = op(3, 1, 1, 1, 1, 1.2);
const St3 = (S, En, o) => { const eta = o.Z1 * o.Z2 * AL * Math.sqrt(o.mu / (2 * En)), k2 = (2 * o.mu * En) / HBC ** 2; return ((S / 1000) * 100 / En) * Math.exp(-2 * Math.PI * eta) * k2 * Math.exp(gamow(En, o)); };
const SPP = St3(4.01e-22, 0.01, pp3), opp4 = { ...op(4, 1, 1, 1, 1, 1.0), rn: 4 };
const svpp = (T, f) => { const kT = KB_MEV * T; return ((SPP * f * C * HBC ** 3 * 1e-45) / (2 * opp4.mu ** 2 * kT * kT)) * Math.exp(logRate(T, opp4)); };
const rhoRefOf = (s, T) => { const M = NET4[s], rx = M.reactions.find((r) => r.r.join() === "1-1,1-1" && r.p.join() === "1-2"), lt = Math.log(T), g = TGRID.map(Math.log);
  let i = 0; while (i < g.length - 2 && g[i + 1] < lt) i++; const f = (lt - g[i]) / (g[i + 1] - g[i]), k = Math.exp(Math.log(rx.k[i]) * (1 - f) + Math.log(rx.k[i + 1]) * f);
  return (MU_KG * k) / svpp(T, M.ppx * (M.weak?.ppR ?? 1)); };

function burn(s, T, rho, rhoRef, { keep = () => true, legacy = false } = {}) {
  const M = NET4[s], all = M.reactions; M.reactions = all.filter(keep);
  try {
    const m = model(s), r = m.run({ T, rhoX: rho / rhoRef, X0, fuel: "1-1", until: 0.5, tmax: 1e22, maxSteps: 4000, legacy });
    const Ma = M.species.map((x) => x.Z * MH + x.N * MN_ - x.B), Y0 = m.toY(X0), H = m.idx["1-1"];
    const dM = Ma.reduce((t, a, k) => t + (r.Y[k] - Y0[k]) * a, 0), half = r.Y[H] <= 0.5 * Y0[H] * 1.0005;
    const X = m.toX(r.Y).map((x, k) => [M.species[k].key, x]).filter(([, x]) => x >= 0.01).sort((a, b) => b[1] - a[1]);
    return { th: half ? +r.t.toPrecision(6) : null, eps: +((-dM * MEV_J) / MU_KG / r.t).toPrecision(6), stop: r.stop, hLeft: +(r.Y[H] / Y0[H]).toPrecision(6), ash: Object.fromEntries(X.map(([k, x]) => [k, +x.toFixed(3)])) };
  } finally { M.reactions = all; }
}
function audited(p, extra = {}) {
  const i = E.T.findIndex((x) => rel(x, p.T) < 1e-9), j = E.rho.findIndex((x) => rel(x, p.rho) < 1e-9);
  if (i < 0 || j < 0) throw new Error(`s ${p.s}: (${p.T}, ${p.rho}) is not an eps4.json cell`);
  const rhoRef = E.models.ladder[p.s].rhoRef[i], table = E.models.ladder[p.s].grid[i][j], now = burn(p.s, p.T, p.rho, rhoRef);
  if (rel(now.eps, table.eps) > 1e-3 || (table.th && rel(now.th, table.th) > 1e-3)) throw new Error(`s ${p.s}: the direct run (${now.eps}, ${now.th}) is not eps4.json's cell (${table.eps}, ${table.th})`);
  if (rel(now.th, p.astra.th) > 0.01 || rel(now.eps, p.astra.eps) > 0.01) throw new Error(`s ${p.s}: ours (${now.th}, ${now.eps}) misses Astra's (${p.astra.th}, ${p.astra.eps}) by more than 1%`);
  const o = { s: +p.s, T: p.T, rho: p.rho, rhoRef, now, astra: p.astra, legacy: burn(p.s, p.T, p.rho, rhoRef, { legacy: true }), noAdded: burn(p.s, p.T, p.rho, rhoRef, { keep: (r) => !r.added }) };
  for (const [k, keep] of Object.entries(extra)) o[k] = burn(p.s, p.T, p.rho, rhoRef, { keep });
  console.log(`s ${p.s}: ${(p.T / 1e6).toFixed(2)} MK, ${p.rho.toExponential(2)} kg/m⁴: t½ ${(now.th / (p === HOT ? 1 : GYR)).toPrecision(5)} ${p === HOT ? "s" : "Gyr"} (Astra ${((now.th / p.astra.th - 1) * 100).toFixed(4)}%, legacy ${((o.legacy.th / now.th - 1) * 100).toFixed(2)}%), ε̄ ${now.eps.toExponential(4)} W/kg (Astra ${((now.eps / p.astra.eps - 1) * 100).toFixed(4)}%)`);
  return o;
}
const points = NINE.map((p) => audited(p)), corner = audited(HOT, { no59: (r) => !(r.kind === "ec" && r.r[0] === "5-9") });

// 2. the table between its cells, at the Sun analogues' centres
function lookup(tab, key, T, rho) {
  const lT = E.T.map(Math.log), lR = E.rho.map(Math.log), x = Math.log(T), y = Math.log(rho), at = (i, j) => { const v = tab.grid[i][j][key]; return v == null || !(v > 0) ? null : Math.log(v); };
  // outside the grid, extrapolate from a bracket at least 1/15 decade wide (2026-12-15: on the 60-a-decade T grid the
  // last cell's slopes, carried 1.7 decades to the first star's 5 GK bracket, let the cross term run away; 1/15 decade
  // was the old grid's spacing, so outside the grid the law extrapolates as it did); inside, the cell itself
  const idx = (g, v) => { const n = g.length, B = Math.max(1, Math.ceil(Math.log(10) / 15 / (g[1] - g[0]) - 1e-9));
    if (v > g[n - 1]) return [n - 1 - B, (v - g[n - 1 - B]) / (g[n - 1] - g[n - 1 - B]), n - 1]; if (v < g[0]) return [0, (v - g[0]) / (g[B] - g[0]), B];
    let i = 0; while (i < n - 2 && g[i + 1] < v) i++; return [i, (v - g[i]) / (g[i + 1] - g[i]), i + 1]; };
  const [i, u, i1] = idx(lT, x), [j, w, j1] = idx(lR, y), c = [at(i, j), at(i1, j), at(i, j1), at(i1, j1)];
  if (c.some((v) => v == null)) return null;
  return Math.exp(c[0] * (1 - u) * (1 - w) + c[1] * u * (1 - w) + c[2] * (1 - u) * w + c[3] * u * w);
}
const centres = [];
for (const s of Object.keys(E.models.ladder)) {
  const sun = L.runs.find((q) => q.mass === "ladder" && q.G === 1e-17 && q.s === +s)?.sun; if (!sun?.Tc) continue;
  const d = burn(s, sun.Tc, sun.rhoc, rhoRefOf(s, sun.Tc)), tab = E.models.ladder[s], th = lookup(tab, "th", sun.Tc, sun.rhoc), eps = lookup(tab, "eps", sun.Tc, sun.rhoc);
  const c = { s: +s, m: +sun.m.toPrecision(4), Tc: +sun.Tc.toPrecision(6), rhoc: +sun.rhoc.toPrecision(6), direct: { th: d.th, eps: d.eps }, table: { th: +th.toPrecision(6), eps: +eps.toPrecision(6) } };
  console.log(`centre s ${s} (${c.m} M_Ch, ${(c.Tc / 1e6).toFixed(2)} MK): direct t½ ${(d.th / GYR).toFixed(4)} Gyr; table ${((th / d.th - 1) * 100).toFixed(2)}%, ε̄ ${((eps / d.eps - 1) * 100).toFixed(2)}%`);
  if (rel(th, d.th) > 0.01 || rel(eps, d.eps) > 0.01) throw new Error(`s ${s}: the table between cells misses the direct burn by more than 1% (t½ ${th} vs ${d.th}, ε̄ ${eps} vs ${d.eps}): refine eps4.mjs's grid`);
  centres.push(c);
}
writeFileSync(here("../../papers/p2/data/eps4check.json"), JSON.stringify({ about: "fusion/tools/eps4check.mjs: A9's audit points. points / corner: A9's first-round cells re-run directly (now, error-controlled), Astra's SciPy BDF answer (astra), the uncontrolled loop used before the audit (legacy), without rates4 extras() (noAdded), the corner without 5-9's capture (no59); t½ s, ε̄ W/kg. centres: the table's bilinear value against a direct burn at each G 1e-17 Sun analogue's centre in lifetimes.json (centresFrom)", X0, NT: E.T.length, points, corner, centresFrom: process.env.CENTRES_FROM ?? "lifetimes.json as committed", centres }, null, 1) + "\n");
console.log("wrote papers/p2/data/eps4check.json");
