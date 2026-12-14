/* The energy law's audit points (paper 4's audit sheet, item A9): fusion/eps4.json's cells re-run directly, so an auditor
   has the exact problem and our answer at the conditions the Sun analogues' centres sit in.
   For each strength s: the grid cell (T, ρ) of eps4.json nearest, in log, to that strength's G 10⁻¹⁷ Sun analogue's centre
   (papers/p2/data/lifetimes.json, as committed when this runs: a fixed reference point, not re-chosen); a fresh core,
   hydrogen 0.75 and helium-4 0.25 by mass, burnt by js/net4.js at constant T and ρ (rhoX = ρ/ρ_ref(T), eps4.json's
   ρ_ref) until half its hydrogen is gone: t½, and ε̄ = (atomic rest mass lost by then)/(mass × t½), as eps4.mjs.
   Beside each: the same run without the reactions rates4.mjs extras() added (the electron captures and 1-3 + p), and,
   with before=<an older eps4.json>, that file's cell. One more point: the hot, dense corner where the law moved most
   (s 1.5152, 73.6 MK, 3.16 × 10¹⁶ kg/m⁴), with every reaction, without 5-9's capture alone, and without all the added.
   Writes papers/p2/data/eps4check.json (seconds).
     node four/fusion/tools/eps4check.mjs [before=<eps4.json>] */
import { readFileSync, writeFileSync } from "node:fs";
import { model } from "../js/net4.js";
import { NET4 } from "../data4.js";

const here = (p) => new URL(p, import.meta.url);
const E = JSON.parse(readFileSync(here("../eps4.json"), "utf8")), L = JSON.parse(readFileSync(here("../../papers/p2/data/lifetimes.json"), "utf8"));
const arg = Object.fromEntries(process.argv.slice(2).map((a) => a.split("=")));
const B = arg.before ? JSON.parse(readFileSync(arg.before, "utf8")) : null;
const MH = 938.783, MN_ = 939.565, MU_KG = 1.66053906660e-27, MEV_J = 1.602176634e-13, X0 = { "1-1": 0.75, "2-4": 0.25 };
const near = (arr, v) => arr.reduce((b, x, i) => (Math.abs(Math.log(x / v)) < Math.abs(Math.log(arr[b] / v)) ? i : b), 0);

function cell(s, i, j, keep = () => true) {
  const M = NET4[s], all = M.reactions;
  M.reactions = all.filter(keep);
  try {
    const m = model(s), T = E.T[i], rho = E.rho[j], rhoRef = E.models.ladder[s].rhoRef[i];
    const r = m.run({ T, rhoX: rho / rhoRef, X0, fuel: "1-1", until: 0.5, tmax: 1e22, maxSteps: 4000 });
    const Ma = M.species.map((x) => x.Z * MH + x.N * MN_ - x.B), Y0 = m.toY(X0), H = m.idx?.["1-1"] ?? M.species.findIndex((x) => x.key === "1-1");
    const dM = Ma.reduce((t, a, k) => t + (r.Y[k] - Y0[k]) * a, 0), half = r.Y[H] <= 0.5 * Y0[H] * 1.0005;
    const X = m.toX(r.Y).map((x, k) => [M.species[k].key, x]).filter(([, x]) => x >= 0.01).sort((a, b) => b[1] - a[1]);
    return { th: half ? +r.t.toPrecision(5) : null, eps: +((-dM * MEV_J) / MU_KG / r.t).toPrecision(5), stop: r.stop, ash: Object.fromEntries(X.map(([k, x]) => [k, +x.toFixed(3)])) };
  } finally { M.reactions = all; }
}

const points = [];
for (const s of Object.keys(E.models.ladder)) {
  const run = L.runs.find((q) => q.mass === "ladder" && q.G === 1e-17 && q.s === +s), sun = run?.sun;
  if (!sun?.Tc) continue;
  const i = near(E.T, sun.Tc), j = near(E.rho, sun.rhoc), now = cell(s, i, j), table = E.models.ladder[s].grid[i][j];
  const rel = (a, b) => Math.abs(a / b - 1);
  if (rel(now.eps, table.eps) > 1e-3 || (table.th && rel(now.th, table.th) > 1e-3)) throw new Error(`s ${s}: the direct run (${now.eps}, ${now.th}) is not eps4.json's cell (${table.eps}, ${table.th})`);
  points.push({ s: +s, from: { G: 1e-17, m: +sun.m.toPrecision(4), Tc: +sun.Tc.toPrecision(4), rhoc: +sun.rhoc.toPrecision(4) }, T: +E.T[i].toPrecision(6), rho: +E.rho[j].toPrecision(6), rhoRef: E.models.ladder[s].rhoRef[i],
    now, noAdded: cell(s, i, j, (r) => !r.added), ...(B ? { before: B.models.ladder[s].grid[i][j] } : {}) });
  console.log(`s ${s}: ${(E.T[i] / 1e6).toFixed(2)} MK, ${E.rho[j].toExponential(2)} kg/m⁴: t½ ${(now.th / 3.15576e16).toPrecision(4)} Gyr, ε̄ ${now.eps.toExponential(4)} W/kg`);
}
const ci = near(E.T, 7.36e7), cj = near(E.rho, 3.16e16), cs = "1.5152";
const corner = { s: 1.5152, T: +E.T[ci].toPrecision(6), rho: +E.rho[cj].toPrecision(6), rhoRef: E.models.ladder[cs].rhoRef[ci],
  now: cell(cs, ci, cj), no59: cell(cs, ci, cj, (r) => !(r.kind === "ec" && r.r[0] === "5-9")), noAdded: cell(cs, ci, cj, (r) => !r.added), ...(B ? { before: B.models.ladder[cs].grid[ci][cj] } : {}) };
console.log(`corner: ε̄ ${corner.now.eps.toExponential(3)}, without 5-9's capture ${corner.no59.eps.toExponential(3)}, without the added ${corner.noAdded.eps.toExponential(3)}`);
writeFileSync(here("../../papers/p2/data/eps4check.json"), JSON.stringify({ about: "fusion/tools/eps4check.mjs: eps4.json's cells at the G 1e-17 Sun analogues' centres (nearest grid cell), re-run directly; t½ s, ε̄ W/kg; noAdded without rates4 extras() (captures and 1-3 + p); before the eps4.json before helium-3's capture; corner the hot dense cell where the law moved most, no59 without 5-9's electron capture", X0, points, corner }, null, 1) + "\n");
console.log("wrote papers/p2/data/eps4check.json");
