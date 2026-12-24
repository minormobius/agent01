/* The chosen world, step one (2026-12-24; papers/PLAN.md deliverable 3, rule: papers/p3/provenance.json `chosenworld`,
   fixed 2026-12-17): the default world, the two registered one-setting candidates (A gravity weaker, B weak force up) and
   the two their correction points to (C weak force down, D gravity stronger; stage `c3units`), judged on the registered
   criteria with the tools it names, on the network current today, and then the costs the criteria don't ask about.
   A and B were picked on a neutrino4.json that read G as SI (fixed 2026-12-24).
     C1 hydrogen lasts as atoms: Δm > m_e (no candidate moves Δm).
     C2 the Sun-paced core burns past helium: windows4.mjs's own burn (net4.js sunPace, the weak reactions × (G₄/baked)²).
     C3 a collapsing core heats as ours or better: neutrino4.mjs at the world's G and G4X. `thin` is the rule's letter (the
        thin-layer X/X_ours, meaningless where the layer's depth `tau` is well over 1); `settled` moves the neutrinosphere
        out to a layer depth of 0.25 / 0.5 / 1, the reading that can be believed.
     C4 (recorded) the CNO loop: closed at our Δm (cno4.json); not rerun.
   Costs: the neutron's life and frozen fraction (weak.js); the first minutes' hydrogen at the 1 s clock; planets with the
   candidate rocks (gscale.js planetsAt); and **the pace of the stars that collapse**: the time to halve the centre's
   hydrogen at zero age (gravity-runs.json) at each mass, times the aged life over it where a track exists (ages4.json;
   the same G and s, nearest mass). Masses in M_Ch (burning.js's estimate). Which stars reach the cold limit is cores4.json's
   census at G 10⁻¹⁷, carried to other G in M_Ch units (declared: cores there are not computed).
     node four/fusion/tools/candidates4.mjs burn <s> <gx> <out.json>      (10–90 s; one Sun-paced burn)
     node four/fusion/tools/candidates4.mjs merge <burn files…>           (~1 min) → papers/p3/data/candidates4.json */
import { readFileSync, writeFileSync } from "node:fs";
import * as W from "../../atom/js/weak.js";
import { model } from "../js/net4.js";
import { compare, settle, BASE } from "./neutrino4.mjs";
import { firstMinutes } from "../../atom/js/bbn.js";
import { planetsAt } from "../../atom/js/gscale.js";
const ROOT = new URL("../../", import.meta.url).pathname, rd = (f) => JSON.parse(readFileSync(ROOT + f, "utf8")), r3 = (x) => (x == null ? null : +x.toPrecision(3));
const GX0 = Math.log10(W.GF / W.ME / W.G4_REF), a = process.argv.slice(2);

if (a[0] === "burn") {
  const s = +a[1], gx = a[2] === "default" ? GX0 : +a[2], m = model(s), gx0 = m.M.weak?.G4X ?? 5.2, X0 = { "1-1": 0.75, "2-4": 0.25 };
  const weak = m.rx.filter((r) => r.kind === "beta" || r.kind === "ec").map((r) => r.id), f = 10 ** (2 * (gx - gx0)), mult = Object.fromEntries(weak.map((id) => [id, f]));
  const T = m.sunPace(X0, { mult }), R = m.run({ T, X0, fuel: "1-1", mult }), X = m.toX(R.Y), past = m.species.reduce((t, x, i) => t + (x.A >= 8 ? X[i] : 0), 0), he4 = X[m.idx["2-4"]];
  const byZ = {}; m.species.forEach((x, i) => { if (x.A >= 8) byZ[x.key.split("-")[0]] = (byZ[x.key.split("-")[0]] ?? 0) + X[i]; });
  const row = { s, gx: +gx.toFixed(4), Tmk: r3(T / 1e6), past: r3(past), he4: r3(he4), kind: past > 0.5 ? "past helium" : he4 > 0.5 ? "helium" : "mixed", stop: R.stop, hLeft: r3(R.left), top: Object.entries(byZ).sort((p, q) => q[1] - p[1]).slice(0, 4).map(([z, x]) => [+z, r3(x)]) };
  writeFileSync(a[3], JSON.stringify(row)); console.log(JSON.stringify(row));
}

if (a[0] === "merge") {
  const burns = a.slice(1).map((f) => JSON.parse(readFileSync(f, "utf8"))).sort((p, q) => p.s - q.s || p.gx - q.gx);
  const WORLDS = [{ key: "default", G: 1e-17, gx: GX0 }, { key: "A", moved: "gravity weaker", G: 1e-20, gx: GX0 }, { key: "B", moved: "weak force up", G: 1e-17, gx: 5.7 }, { key: "C", moved: "weak force down", G: 1e-17, gx: 4.1 }, { key: "D", moved: "gravity stronger", G: 1e-11, gx: GX0 }];
  const c3 = (G, gx) => { const p = { ...BASE, G }, c = compare([gx], p), f = c.four[0]; return { thin: r3(f.ratio), tau: r3(f.tau), settled: [0.25, 0.5, 1].map((cap) => ({ depth: cap, ratio: r3(settle(gx, p, cap, c.fM).X / c.ours.X) })) }; };
  const runs = rd("papers/p2/data/gravity-runs.json").runs, ages = rd("papers/p2/data/ages4.json").stars, cores = rd("papers/p2/data/cores4.json").stars, rocks = rd("papers/p2/data/gravity.json").rocks;
  const th = (G, s, m) => { const L = runs.find((q) => q.G === G && q.s === s)?.stars.filter((q) => q.thGyr > 0).sort((p, q) => p.m - q.m) ?? [], i = L.findIndex((q) => q.m >= m); if (i < 0 || (i === 0 && L[0].m > m * 1.001)) return null; if (i === 0) return L[0].thGyr;
    const [p, q] = [L[i - 1], L[i]], f = Math.log(m / p.m) / Math.log(q.m / p.m); return Math.exp((1 - f) * Math.log(p.thGyr) + f * Math.log(q.thGyr)); };
  const worlds = WORLDS.map((w) => { const G4 = W.G4_REF * 10 ** w.gx, n = W.neutronFraction(4, G4, { t1: 1 }), tau = W.neutronLife(4, G4), Bd = rd("papers/p2/data/windows.json").Bd, bd = +Object.entries(Bd).sort((p, q) => Math.abs(p[0] - 1.5152) - Math.abs(q[0] - 1.5152))[0][1];
    return { ...w, gx: +w.gx.toFixed(4), C1: true, C3: c3(w.G, w.gx), neutronLifeMin: r3(tau / 60), frozen: r3(n.X), Hfirst: r3(1 - firstMinutes({ d: 4, B: bd, t1: 1, Tf: n.Tf, tau }).Y),
      planets: rocks.map((r) => { const p = planetsAt(w.G * 6.6743e-11, r.rho4); return { rock: r.key, ...Object.fromEntries(Object.entries(p).map(([k, v]) => [k, typeof v === "number" ? r3(v) : v])) }; }) }; });
  // the pace of the stars that collapse: every ladder star whose processed core (× growth 1 / 1.25 / 1.5) reaches the cold limit
  const LIM = 1.52008, pace = [];
  for (const s of [1.5152, 1.55]) for (const c of cores.filter((q) => q.s === s && q.mcore * 1.5 >= LIM)) { const row = { s, m: c.m, core: r3(c.mcore), growth: r3(Math.max(1, LIM / c.mcore)), at: {} };
    for (const G of [1e-11, 1e-17, 1e-20]) { const z = th(G, s, c.m), tr = ages.filter((q) => q.G === G && q.s === s && (q.exhaust ?? q.lastGyr)).map((q) => ({ m: q.m, life: q.exhaust ?? q.lastGyr, bound: !q.exhaust, z: th(G, s, q.m) })).filter((q) => q.z).sort((p, q) => Math.abs(Math.log(p.m / c.m)) - Math.abs(Math.log(q.m / c.m)))[0];
      row.at[G] = { zeroAgeHalfGyr: r3(z), agedOverZero: tr ? r3(tr.life / tr.z) : null, from: tr ? r3(tr.m) : null, bound: tr?.bound ?? null, lifeGyr: z && tr ? r3((z * tr.life) / tr.z) : null }; }
    pace.push(row); }
  const out = { generated: "fusion/tools/candidates4.mjs", rule: "papers/p3/provenance.json chosenworld (2026-12-17)", limit: LIM, worlds, burns, pace };
  writeFileSync(ROOT + "papers/p3/data/candidates4.json", JSON.stringify(out, null, 1) + "\n");
  for (const w of worlds) console.log(w.key, "G", w.G, "G4X", w.gx, "| heating thin", w.C3.thin, "tau", w.C3.tau, "settled", w.C3.settled.map((q) => q.ratio).join(" / "), "| n life", w.neutronLifeMin, "min, frozen", w.frozen, "H", w.Hfirst, "|", JSON.stringify(w.planets[0]));
  for (const p of pace) console.log(p.s, p.m, "core", p.core, "needs g", p.growth, JSON.stringify(p.at));
}
