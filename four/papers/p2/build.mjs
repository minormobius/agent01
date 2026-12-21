/* Paper 4's text: each section's source (text/*.md) has every number as a {{token}}, read here from the computed data
   (data/windows.json from fusion/tools/windows4.mjs, data/masscheck.json from fusion/tools/masscheck.mjs) and from the
   solvers themselves (atom/js/weak.js, nuclear.js, bbn.js), so the text says what the code does; an unknown token stops
   the build. Writes draft/<section>.md and, with pandoc, draft/<section>.html on paper 1's stylesheet.
     node four/papers/p2/build.mjs            fill and render every section
     node four/papers/p2/build.mjs --check    exit 1 if a draft is missing or older than its source and data */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { linkTerms } from "./glossary.mjs";
import { deuteron, MN, MT, HB2M, E2, window as nnWindow } from "../../atom/js/nuclear.js";
import { bestNu } from "../../atom/js/brink.js";
import { NUCLEI } from "../../atom/js/nucleidata.js";
import * as W from "../../atom/js/weak.js";
const NET4MOD = await import("../../fusion/data4.js"); // the network as baked (helium-3's capture life, section 2)
import { firstMinutes, OURS } from "../../atom/js/bbn.js";
import { NAME4 } from "../../fusion/js/world.js";
import * as NET3 from "../../fusion/js/net.js";

const here = path.dirname(fileURLToPath(import.meta.url)), TEXT = path.join(here, "text"), DRAFT = path.join(here, "draft");
const J = (f) => JSON.parse(readFileSync(path.join(here, "data", f), "utf8"));
const sha = (t) => createHash("sha256").update(t).digest("hex");
const pct = (x) => `${Math.round(100 * x)}%`, f = (x, n = 2) => x.toFixed(n);
const sci = (x, n = 2) => { const e = Math.floor(Math.log10(Math.abs(x))), m = x / 10 ** e; return `${m.toFixed(n - 1)} × 10^${String(e).replace("-", "−")}^`; };
const range = (xs, n = 1) => `${f(Math.min(...xs), n)}–${f(Math.max(...xs), n)}`;

export function numbers() {
  const D = J("windows.json"), M = J("masscheck.json"), t = {}, oL = D.burn.find((b) => b.asOurs), oG = D.burnAlt?.find((b) => b.asOurs);
  D.burn = D.burn.filter((b) => !b.asOurs); if (D.burnAlt) D.burnAlt = D.burnAlt.filter((b) => !b.asOurs); // the grid's points; the star apart
  // the two mass models' last comparison: this network's (burnAlt) or, where the grid couldn't be rebaked, the earlier network's (altBefore)
  const AB = D.burnAlt ? { burn: D.burn, burnAlt: D.burnAlt } : D.altBefore ? { burn: D.altBefore.burn.filter((b) => !b.asOurs), burnAlt: D.altBefore.burnAlt.filter((b) => !b.asOurs) } : { burn: D.burn, burnAlt: [] };
  { const L0 = {}; for (const b of AB.burn) (L0[b.kind] ??= []).push(b); const n0 = (k) => String(L0[k]?.length ?? 0);
    const N4 = Object.values(NET4MOD.NET4), Bk = (b, k) => b.species.find((x) => x.key === k).B, gap = N4.map((b) => Bk(b, "1-3") - Bk(b, "2-3")), he3Q = gap.map((g) => g - W.Q_NP + W.ME), life = N4.map((b) => b.species.find((x) => x.key === "2-3").half / 3.15576e7);
    if (!N4.every((b) => b.reactions.some((r) => r.r.join() === "2-3" && r.p.join() === "1-3"))) throw new Error("section 2 describes helium-3's capture, and data4.js has none: rates4.mjs amend");
    Object.assign(t, { gapLo: f(Math.min(...gap), 2), gapHi: f(Math.max(...gap), 2), he3QLo: f(Math.min(...he3Q), 2), he3QHi: f(Math.max(...he3Q), 2), he3CoreLife: `${f(Math.min(...life), 0)}–${f(Math.max(...life), 0)}`,
      ...he3Numbers(gap),
      dmHe3Lo: f(Math.min(...gap) + W.ME, 2), dmHe3Hi: f(Math.max(...gap) + W.ME, 2), mnH: f(W.Q_NP - W.ME, 3), dmOurs: f(W.Q_NP, 2) });
    // why each burn stopped (Astra, 2026-12-14): the fuel to 0.1%, or the time limit with hydrogen left (the step cap must never be it)
    { const lim = D.burn.filter((b) => b.stop !== "fuel"); if (D.burn.some((b) => !b.stop)) throw new Error("windows.json's burns carry no stopping reason: rerun windows4.mjs");
      if (lim.some((b) => b.stop !== "tmax")) throw new Error("a windows4 burn stopped on the step cap");
      const pct = (x) => `${+(100 * x).toPrecision(2)}%`, byS = [...new Set(lim.map((b) => b.s))];
      Object.assign(t, { nStopT: String(lim.length), stopWho: byS.map((s) => `$s$ = ${s} at $\\log_{10} G_4/(G_F/M_W)$ = ${lim.filter((b) => b.s === s).map((b) => `${b.gx} (${pct(b.hLeft)} left)`).join(" and ")}`).join("; "), stopKind: [...new Set(lim.map((b) => b.kind))].join(", ") }); }
    Object.assign(t, { altNow: D.burnAlt ? "yes" : "no", nHe3Before: n0("helium-3"), nHeBefore: n0("helium"), nPastBefore: n0("past helium"), THe3Before: L0["helium-3"] ? range(L0["helium-3"].map((b) => b.T / 1e6), 1) : "—" }); }
  const bis = (test, a, b) => { for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (test(m)) b = m; else a = m; } return b; };
  const Bd = (s) => deuteron(4, MN, s)?.B ?? 0;
  // the strong window and p + p
  const sOpen = bis((s) => Bd(s) > D.PP_MIN, D.S_DEUT, 1.7), PEP = W.Q_NP - W.ME, sPep = bis((s) => Bd(s) > PEP, D.S_DEUT, 1.7), width = D.S_DIPROTON - D.S_DEUT;
  Object.assign(t, { sDeut: f(D.S_DEUT, 4), sDip: f(D.S_DIPROTON, 4), sOurs: "1.5152", BdOurs: f(Bd(1.5152), 3), BdTop: f(Bd(D.S_DIPROTON - 1e-4), 1),
    ppMin: f(D.PP_MIN, 3), pepMin: f(PEP, 3), sOpen: f(sOpen, 4), sPep: f(sPep, 4), closedShare: pct((sOpen - D.S_DEUT) / width), pepShare: pct((sOpen - sPep) / width),
    nS: String(D.S.length), nGX: String(D.GX.length), gxLo: String(D.GX[0]), gxHi: String(D.GX.at(-1)), gxStep: f(D.GX[1] - D.GX[0], 2),
    sLo: f(D.S[0], 2), sHi: f(D.S.at(-1), 3), clocks: D.CLOCKS.join(", ") });
  // the first minutes, per clock: the share of the plane, the edge where half the hydrogen survives
  const edges = D.rows.map((r) => { const e = []; D.S.forEach((s, i) => { if (!(D.Bd[s] > D.PP_MIN)) return; const g = r.grid[i], j = g.findIndex((c) => c.Y <= 0.5); if (j > 0) { const a = g[j - 1].Y, b = g[j].Y; e.push(D.GX[j - 1] + ((a - 0.5) / (a - b)) * (D.GX[j] - D.GX[j - 1])); } }); return { t1: r.t1, lo: Math.min(...e), hi: Math.max(...e) }; });
  const box = D.S.length * D.GX.length, share = (r, k) => r.grid.flat().filter((c) => (k === "pp" ? c.okPP : c.okPP && c.okH)).length / box;
  t.ppPlane = pct(share(D.rows[0], "pp")); t.halfPlane = `${Math.round(100 * share(D.rows[0], "h"))}–${pct(share(D.rows.at(-1), "h"))}`;
  edges.forEach((e) => { t[`edge_${String(e.t1).replace(".", "p")}`] = f((e.lo + e.hi) / 2, 2); });
  t.edgeSpread = f(Math.max(...edges.map((e) => e.hi - e.lo)), 3);
  const fit = (() => { const xs = edges.map((e) => Math.log10(e.t1)), ys = edges.map((e) => (e.lo + e.hi) / 2), n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
    const b = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0); return { b, a: my - b * mx }; })();
  t.edgeSlope = f(-fit.b, 3); t.edgeAt1 = f(fit.a, 2);
  const gx0 = Math.log10(W.GF / W.ME / W.G4_REF), G0 = W.G4_REF * 10 ** gx0; t.gx0 = f(gx0, 2); t.G4ref = sci(W.G4_REF, 3);
  t.clockMin = f(10 ** ((fit.a - gx0) / -fit.b), 3); // the clock below which the electron-matched G₄ leaves less than half the hydrogen
  const Ge = W.G4_REF * 10 ** fit.a, ne = W.neutronFraction(4, Ge, { t1: 1 }); t.TfEdge = f(ne.Tf, 2); t.TfHalf = f(W.Q_NP / Math.log(3), 2);
  t.tauEdge = sci(W.neutronLife(4, Ge)); t.tauEdgeDays = f(W.neutronLife(4, Ge) / 86400, 0);
  const n0 = W.neutronFraction(4, G0, { t1: 1 }), tau0 = W.neutronLife(4, G0);
  t.tau0 = sci(tau0); t.tau0h = f(tau0 / 3600, 1); t.Tf0 = f(n0.Tf, 2); t.Y0 = f(firstMinutes({ d: 4, B: Bd(1.5152), t1: 1, Tf: n0.Tf, tau: tau0 }).Y, 2);
  // ours, the check
  const nf3 = W.neutronFraction(3, W.GF, { t1: 0.74 }), tau3 = W.neutronLife(3, W.GF);
  Object.assign(t, { tau3: f(tau3, 0), Tf3: f(nf3.Tf, 3), Y3: f(firstMinutes({ d: 3, B: 2.224566, Tf: nf3.Tf, tau: tau3 }).Y, 3), eta: sci(OURS.eta), t1ours: String(OURS.t1) });
  // p + p's weak factor across the network's strengths
  const SN = [...new Set(D.burn.map((b) => b.s))].sort((a, b) => a - b), ppR = SN.map((s) => W.weakRatio(4, G0, Bd(s) - W.Q_NP - W.ME));
  Object.assign(t, { nStrengths: String(SN.length), sNet: SN.join(", "), ppRlo: ppR[0].toPrecision(2), ppRhi: ppR.at(-1).toPrecision(2), BdNet: range(SN.map(Bd), 1) });
  const gxNet = [...new Set(D.burn.map((b) => b.gx))].sort((a, b) => a - b); t.gxNet = gxNet.join(", "); t.nPoints = String(D.burn.length);
  t.gxNetLo = f(gxNet[0] - gx0, 1); t.gxNetHi = f(gxNet.at(-1) - gx0, 1);
  // hydrogen burning at the network's points, under each mass model
  const tally = (B) => { const o = {}; for (const b of B) (o[b.kind] ??= []).push(b); return o; }, L = tally(D.burn), G = tally(AB.burnAlt);
  const cnt = (o, k) => String(o[k]?.length ?? 0), Tr = (o, k) => (o[k] ? range(o[k].map((b) => b.T / 1e6), 1) : "—");
  Object.assign(t, { nHeL: cnt(L, "helium"), nHe3L: cnt(L, "helium-3"), nPastL: cnt(L, "past helium"), nHeG: cnt(G, "helium"), nHe3G: cnt(G, "helium-3"), nPastG: cnt(G, "past helium"),
    THeL: Tr(L, "helium"), THe3L: Tr(L, "helium-3"), TPastL: Tr(L, "past helium"), TPastG: Tr(G, "past helium"), THeG: Tr(G, "helium") });
  const dis = AB.burn.filter((b) => { const a = AB.burnAlt.find((x) => x.s === b.s && x.gx === b.gx); return a && a.kind !== b.kind; });
  t.nDisagree = String(dis.length); t.sDisagreeMax = String(Math.max(...dis.map((b) => b.s)));
  const lowL = D.burn.filter((b) => b.s <= 1.55), lowG = AB.burnAlt.filter((b) => b.s <= 1.55 && b.kind === "past helium");
  t.TlowL = range(lowL.map((b) => b.T / 1e6), 1); t.TlowG = lowG.length ? range(lowG.map((b) => b.T / 1e6), 1) : "—"; t.massMain = D.mass; t.massAlt = D.massAlt ?? D.altBefore?.massAlt ?? "—";
  // the mass model's check on ours and the ceryllium cycle's Q
  const cl = (k) => M.clusters.find((c) => c.k === k);
  for (const k of [3, 4, 5, 6]) { const c = cl(k); t[`cl${k}real`] = f(c.real, 1); t[`cl${k}lad`] = f(c.ladder, 1); t[`cl${k}grid`] = f(c.grid, 1); }
  Object.assign(t, { medL: pct(M.medianError.ladder), medG: pct(M.medianError.grid), nSep: String(M.medianError.n), q11real: f(M.q11B.real, 2), q11lad: f(M.q11B.ladder, 1), q11grid: f(M.q11B.grid, 1), q11off: f(M.offset, 1), BaMC3: f(M.BaMC, 2), BaG3: f(M.BaGrid, 2) });
  // the ceryllium cycle's step, decided: the free-cluster bound (fusion/qbound4.json)
  const QB = JSON.parse(readFileSync(path.join(here, "../../fusion/qbound4.json"), "utf8")).bounds, best = (d, sv) => QB.filter((q) => q.d === d && Math.abs(q.s - sv) < 1e-4).sort((a, b) => b.K - a.K)[0];
  const q4 = SN.map((sv) => best(4, sv)), fq = (v) => `${v < 0 ? "−" : "+"}${f(Math.abs(v), 1)}`;
  Object.assign(t, { qbK: "480", qbList: SN.map((sv) => fq(QB.find((q) => q.d === 4 && Math.abs(q.s - sv) < 1e-4 && q.K === 480).Qupper)).join(", "), qbNegL: f(-q4[0].Qupper, 0), qbNegH: f(-q4.at(-1).Qupper, 0),
    qb480: fq(QB.find((q) => q.d === 4 && q.s === 1.5152 && q.K === 480).Qupper), qb960: fq(QB.find((q) => q.d === 4 && q.s === 1.5152 && q.K === 960).Qupper), qb3: f(best(3, 1).Qupper, 2) });
  // our world's point: both forces carried over (the deuteron as ours, G₄ = G_F/m_e)
  const nameOf = (key) => { const [Z, A] = key.split("-").map(Number); return `${Z === 1 ? "hydrogen" : Z === 2 ? "helium" : NAME4[Z] ?? `element ${Z}`}-${A}`; };
  if (!oL || !D.asOurs) throw new Error("windows.json has no as-ours point: rerun fusion/tools/windows4.mjs");
  const desc = (o) => `${o.kind === "past helium" ? `past helium (${o.top.filter(([k]) => +k.split("-")[1] >= 8).slice(0, 2).map(([k, x]) => `${nameOf(k)} ${pct(x)}`).join(", ")})` : `${o.kind} (${pct(o.kind === "helium" ? o.he4 : o.he3)})`}`;
  Object.assign(t, { oursKindL: desc(oL), oursTL: f(oL.T / 1e6, 1), oursKindG: oG ? desc(oG) : "—", oursTG: oG ? f(oG.T / 1e6, 1) : "—",
    oursY: D.CLOCKS.map((c) => f(D.asOurs.Y[c], 2)).join(", "), oursY1: f(D.asOurs.Y[1], 2), oursGx: f(D.asOurs.gx, 2) });
  // window C: the lifetimes (data/lifetimes.json from fusion/tools/lifetimes4.mjs) and the energy law (fusion/eps4.json)
  Object.assign(t, lifeNumbers(t, SN, nameOf));
  // stars that age: our Sun by atom/tools/evolve.mjs against standard solar models (data/evolvecheck.json, fusion/tools/suncheck.mjs)
  Object.assign(t, ageNumbers(), opacityNumbers(), ages4Numbers(), bracketNumbers(), agesDiamonds(), galaxyNumbers(), ash4Numbers(), yields4Numbers(), egravNumbers(), statusNumbers(), methodNumbers(), auditNumbers(), eps4Numbers(), hottestNumbers(), endingNumbers());
  for (const k of Object.keys(t)) if (typeof t[k] === "string") t[k] = t[k].replace(/(\d)-(\d)/g, "$1–$2").replace(/^-/, "−");
  // the provenance ledger, checked against the data (the supplement's S1); after the dash pass, which would turn its
  // nuclide names (5-11), dates and run names into ranges
  Object.assign(t, provenance());
  return t;
}

const sup = (e) => `10^${String(e).replace("-", "−")}^`, Gs = (g) => sup(Math.round(Math.log10(g)));
function lifeNumbers(t0, SN, nameOf) {
  const LT = J("lifetimes.json"), E = JSON.parse(readFileSync(path.join(here, "../../fusion/eps4.json"), "utf8")), t = {};
  const L = LT.runs.filter((r) => r.mass === "ladder" && !r.fail), Gr = LT.runs.filter((r) => r.mass !== "ladder" && !r.fail), GS = [...new Set(L.map((r) => r.G))].sort((a, b) => b - a);
  const all = L.flatMap((r) => r.stars), ths = (r) => r.stars.map((x) => x.thGyr).filter((x) => x != null);
  Object.assign(t, { nSeq: String(LT.runs.length), nSeqL: String(LT.runs.filter((r) => r.mass === "ladder").length), nSeqG: String(LT.runs.filter((r) => r.mass !== "ladder").length), nOK: String(L.length + Gr.length), nG: String(GS.length), GList: GS.map(Gs).join(", "), GHi: Gs(GS[0]), GLo: Gs(GS.at(-1)),
    mLo: String(Math.min(...all.map((x) => x.m))), mHi: String(Math.max(...all.map((x) => x.m))), nStars: String(all.length),
    oTc: f(LT.ours.Tc / 1e6, 1), oRho: f(LT.ours.rho_gcc, 0), oTh: f(LT.ours.thGyr, 1), oThLeg: LT.ours.thLegacyGyr ? f(LT.ours.thLegacyGyr, 1) : "—" });
  const fails = LT.runs.filter((r) => r.fail); t.nFail = String(fails.length); t.failAt = fails.map((r) => `$G$ = ${Gs(r.G)}, $s$ = ${r.s}`).join("; ") || "none"; t.failText = fails.length ? `The solver found no first star for ${t.failAt}.` : "Every sequence found its first star.";
  // per gravity: the analogue's mass and centre, the longest and the shortest core
  for (const g of GS) { const R = L.filter((r) => r.G === g && r.sun), k = String(Math.round(-Math.log10(g)));
    t[`sunM${k}`] = R.length ? range(R.map((r) => r.sun.m), 2) : "—"; t[`sunT${k}`] = R.length ? range(R.map((r) => r.sun.Tc / 1e6), 0) : "—"; t[`nSun${k}`] = String(R.length);
    const th = L.filter((r) => r.G === g).flatMap(ths); t[`thMax${k}`] = sci(Math.max(...th), 1); t[`thMin${k}`] = sci(Math.min(...th), 1); }
  const mid = L.filter((r) => r.G <= 1e-14 && r.G >= 1e-20), longs = mid.map((r) => Math.max(...ths(r)));
  const dec = GS.filter((g) => g !== GS.at(-1)).map((g) => { const th = L.filter((r) => r.G === g).flatMap(ths); return Math.log10(Math.max(...th) / Math.min(...th)); }); t.decLo = f(Math.min(...dec), 0); t.decHi = f(Math.max(...dec), 0);
  t.longLo = sci(Math.min(...longs), 1); t.longHi = sci(Math.max(...longs), 1); t.nMid = String(mid.length); t.nMidSun = String(mid.filter((r) => r.sun).length);
  t.minTh23 = f(Math.min(...L.filter((r) => r.G === GS.at(-1)).flatMap(ths)), 0); t.shortYr11 = f(Math.min(...L.filter((r) => r.G === GS[0]).flatMap(ths)) * 1e9, 0);
  const noSun = L.filter((r) => !r.sun && r.G !== GS.at(-1)); t.noSunAt = noSun.map((r) => `$s = ${r.s}$ at ${Gs(r.G)}`).join(" and ");
  t.noSunMin = noSun.length ? f(Math.min(...noSun.map((r) => r.mMin)), 1) : "—"; t.noSunMax = noSun.length ? f(Math.max(...noSun.flatMap(ths)), 2) : "—";
  t.noSunText = (noSun.length ? `Where none is found at stronger gravity (${t.noSunAt}), the solver's sequence starts at ${t.noSunMin} $M_\\mathrm{Ch}$ or more and every star in it burns its core within ${t.noSunMax} Gyr: the analogue lies below the masses computed, not outside the window. ` : "") + `At $G$ = ${Gs(GS.at(-1))} the analogue lies above the masses computed.`;
  // what an analogue's centre burns to (figure 2b), and whether the mass models agree
  const S = L.filter((r) => r.sun), kinds = (k) => S.filter((r) => r.sun.burn.kind === k);
  Object.assign(t, { nSunAll: String(S.length), nBPast: String(kinds("past helium").length), nBHe: String(kinds("helium").length), nBHe3: String(kinds("helium-3").length),
    TBPast: range(kinds("past helium").map((r) => r.sun.Tc / 1e6), 0), TBHe: range(kinds("helium").map((r) => r.sun.Tc / 1e6), 0), TBHe3: range(kinds("helium-3").map((r) => r.sun.Tc / 1e6), 1) });
  const Zs = kinds("past helium").map((r) => +r.sun.burn.top.find(([k]) => +k.split("-")[1] >= 8)[0].split("-")[0]); t.ZPastLo = String(Math.min(...Zs)); t.ZPastHi = String(Math.max(...Zs));
  const sPast = [...new Set(kinds("past helium").map((r) => r.s))]; t.sPastMax = String(Math.max(...sPast));
  const dis = Gr.filter((r) => { const l = L.find((x) => x.G === r.G && x.s === r.s); return l && (l.sun?.burn?.kind ?? null) !== (r.sun?.burn?.kind ?? null); }); t.nLifeDis = String(dis.length);
  if (dis.length) throw new Error(`lifetimes: the mass models disagree at ${dis.length} points; section 3 says they agree everywhere`);
  // the two mass models: compared on the present data when it holds grid sequences, else the last comparison (data/massmodels.json,
  // the network before helium-3's capture; the grid model can't be rebaked)
  const pairs = Gr.length ? Gr.filter((r) => r.sun && L.find((x) => x.G === r.G && x.s === r.s)?.sun).map((r) => ({ mGrid: r.sun.m, mLadder: L.find((x) => x.G === r.G && x.s === r.s).sun.m, kindGrid: r.sun.burn.kind, kindLadder: L.find((x) => x.G === r.G && x.s === r.s).sun.burn.kind })) : J("massmodels.json").pairs;
  if (!pairs.length || pairs.some((p) => p.kindGrid !== p.kindLadder)) throw new Error("section 3 says the two mass models agree at every point both found an analogue");
  t.nPairs = String(pairs.length); t.dmMax = pct(Math.max(...pairs.map((p) => Math.abs(p.mGrid / p.mLadder - 1)))); t.massModelsNow = Gr.length ? "yes" : "no";
  if (Gr.length) throw new Error("lifetimes.json holds grid sequences again: section 3 says the present network's are the adopted model's alone");
  // the line between past helium and helium: s past helium at every G, the first s that isn't, and where s up to sPastMax climbs
  const sAll = [...new Set(S.map((r) => r.s))].sort((a, b) => a - b), allPast = sAll.filter((s) => S.filter((r) => r.s === s).every((r) => r.sun.burn.kind === "past helium"));
  const lastAll = allPast.at(-1), nextS = sAll.find((s) => s > lastAll), heAll = sAll.find((s) => S.filter((r) => r.s >= s).every((r) => r.sun.burn.kind === "helium"));
  if (kinds("helium-3").length) throw new Error("an analogue centre strands as helium-3; section 3 says none does on the present network");
  if (allPast.length !== sAll.indexOf(lastAll) + 1 || S.some((r) => r.s > +t.sPastMax && r.sun.burn.kind === "past helium") || S.some((r) => r.s >= heAll && r.sun.burn.kind !== "helium")) throw new Error("section 3's outcome bands are not contiguous in s");
  const fromG = GS.filter((g) => S.filter((r) => r.G === g && r.s > lastAll && r.s <= +t.sPastMax).every((r) => r.sun.burn.kind === "past helium") && S.some((r) => r.G === g && r.s === +t.sPastMax));
  if (!fromG.length || GS.filter((g) => g <= fromG[0] && S.some((r) => r.G === g)).some((g) => !fromG.includes(g))) throw new Error("section 3: past helium at s up to sPastMax is not every G from one down");
  const pc = (s) => { const r = S.find((r) => r.G === 1e-17 && r.s === s); return f(100 * r.sun.burn.past, 0); };
  Object.assign(t, { sPastAll: String(lastAll), sPastAllNext: String(nextS), sHeAll: String(heAll), pastFromG: Gs(fromG[0]), past16pc: pc(1.6), past165pc: pc(1.65) });
  const o15 = (g) => L.find((r) => r.G === g && r.s === 1.5152)?.sun; t.s15T = GS.filter((g) => o15(g)).map((g) => f(o15(g).Tc / 1e6, 1)).join(", "); t.s15G = GS.filter((g) => o15(g)).map(Gs).join(", ");
  const o17 = o15(1e-17); t.s15top17 = o17.burn.top.filter(([k]) => +k.split("-")[1] >= 8).slice(0, 2).map(([k, x]) => `${nameOf(k)} ${pct(x)}`).join(", ");
  // the analogue's density against the network's reference density
  const rr = E.models.ladder["1.5152"].rhoRef, Ti = (T) => E.T.findIndex((x) => x >= T); t.rhoRefLo = sci(rr[Ti(1e7)], 1); t.rhoRefHi = sci(rr[Ti(5e7) - 1] ?? rr.at(-1), 1);
  t.epsNT = String(E.T.length); t.epsNR = String(E.rho.length); t.epsTLo = f(E.T[0] / 1e6, 0); t.epsTHi = f(E.T.at(-1) / 1e6, 0); t.epsRLo = sci(E.rho[0], 1); t.epsRHi = sci(E.rho.at(-1), 1);
  t.epsPerDec = f((E.T.length - 1) / Math.log10(E.T.at(-1) / E.T[0]), 0);
  const rc = S.map((r) => r.sun.rhoc); t.rhocLo = sci(Math.min(...rc), 1); t.rhocHi = sci(Math.max(...rc), 1);
  // temperature sensitivity: ν = −d ln t½ / d ln T of a fresh core, 4D from the table (two grid steps, at 10¹⁶ kg/m⁴), ours from REACLIB at our zero-age centre's density
  const j = E.rho.findIndex((x) => x >= 1e16), nu4 = (s, T) => { const g = E.models.ladder[s].grid, i = Ti(T), a = g[i - 1]?.[j]?.th, b = g[i + 1]?.[j]?.th; return a && b ? -Math.log(b / a) / Math.log(E.T[i + 1] / E.T[i - 1]) : NaN; };
  const band = (s, lo, hi) => E.T.filter((T) => T >= lo && T <= hi).map((T) => nu4(s, T)).filter(Number.isFinite);
  const pp4 = SN.flatMap((s) => band(String(s), 3e6, 9e6)), hot = band("1.5152", 1.8e7, 4e7), hi85 = band("1.85", 1.8e7, 4e7);
  Object.assign(t, { nuPP4: range(pp4, 0), nuHot4: range(hot, 0), nuHot85: range(hi85, 0) });
  const th3 = (T, X0) => NET3.run({ T, rho: LT.ours.rho_gcc, X0, fuel: "p", until: 0.5, tmax: 1e22, maxSteps: 6000 }).t, nu3 = (T, X0) => -Math.log(th3(T * 1.1, X0) / th3(T, X0)) / Math.log(1.1);
  t.nuPP3 = f(nu3(1.5e7, { p: 0.7, he4: 0.3 }), 1); t.nuCNO3 = range([2e7, 2.5e7, 3e7].map((T) => nu3(T, NET3.SUN_X)), 0);
  // convective cores (the solver's qcc: the mass fraction inside the innermost radiative point) at the heaviest star, G = 10⁻¹⁷
  const q = (s) => { const r = L.find((x) => x.G === 1e-17 && x.s === s), st = r.stars.at(-1); return `${f(st.qcc, 2)}`; }; t.qcc15 = q(1.5152); t.qcc155 = q(1.55); t.qcc185 = q(1.85); t.mTop = f(L.find((x) => x.G === 1e-17 && x.s === 1.5152).stars.at(-1).m, 0);
  const ours = (m) => LT.ours.stars.reduce((a, b) => (Math.abs(Math.log(b.m / m)) < Math.abs(Math.log(a.m / m)) ? b : a)); t.oq1 = f(ours(1).qcc, 2); t.oq25 = f(ours(2.5).qcc, 2); t.oq5 = f(ours(5).qcc, 2); t.oqOn = f(LT.ours.stars.find((x) => x.qcc > 0.01).m, 2);
  t.lowQ = range(L.filter((r) => r.G === 1e-17).map((r) => r.stars.find((x) => x.m >= 0.5)?.qcc ?? NaN).filter(Number.isFinite), 2);
  t.ourS = "1.5152"; return t;
}

/* section 4's opacity: OPAL as measured input, the book's own checked against it (data/kappacheck.json), and the aged
   stars against MIST (data/mistcheck.json; sets: kramers, opal, and the metal-free free-opal, free-book against MIST [Fe/H] = −4) */
function opacityNumbers() {
  const K = J("kappacheck.json").summary, M = J("mistcheck.json").sets, rng = (set, key, ms) => { const v = ms.map((m) => M[set].stars[m]?.ratio?.[key]).filter((x) => x != null); if (v.length !== ms.length) throw new Error(`mistcheck ${set} ${key}: missing masses`); return [Math.min(...v), Math.max(...v)]; };
  const HEAVY = ["1", "1.25", "1.6", "2", "3"], S = M.opal.sun457, two = (a) => a.map((x) => f(x, 2));
  const [mLlo, mLhi] = two(rng("opal", "halfL", HEAVY)), [mRlo, mRhi] = two(rng("opal", "halfR", HEAVY)), [mTlo, mThi] = two(rng("opal", "halfTeff", HEAVY)), [kRlo, kRhi] = two(rng("kramers", "halfR", HEAVY)), [, kThi] = two(rng("kramers", "halfTeff", HEAVY));
  const lifeHeavy = rng("opal", "life", ["1.6", "2", "3"]), free = (set, m, k) => f(M[set].stars[m].ratio[k], 2);
  return { krLo: f(K.kramersOverOpal[0], 2), krHi: f(K.kramersOverOpal[1], 2), opZ: String(S.Z), opX0: f(S.X0, 4), opAlpha: f(S.alpha, 2), opL: f(S.L, 3), opR: f(S.R, 3), opTc: f(S.Tc, 2), opRho: f(S.rhoc, 0), opXc: f(S.Xc, 3),
    mLlo, mLhi, mRlo, mRhi, mTlo, mThi, kRlo, kRhi, kThi, lifeHlo: f(lifeHeavy[0], 2), lifeHhi: f(lifeHeavy[1], 2), lifeSun: f(M.opal.stars["1"].ratio.life, 2),
    bk0lo: f(K.freeOverOpal0[0], 2), bk0hi: f(K.freeOverOpal0[1], 2), bkg1lo: f(K.freeG1OverOpal0[0], 2), bkg1hi: f(K.freeG1OverOpal0[1], 2), bkMlo: pct(K.metShare[0]), bkMhi: pct(K.metShare[1]), bkLo: f(K.bookOverOpal[0], 2), bkHi: f(K.bookOverOpal[1], 2),
    fo1L: free("free-opal", "1", "halfL"), fo1T: free("free-opal", "1", "halfTeff"), fo1life: free("free-opal", "1", "life"), fb1L: free("free-book", "1", "halfL"), fb1T: free("free-book", "1", "halfTeff"), fb1life: free("free-book", "1", "life"),
    fo08L: free("free-opal", "0.8", "halfL"), fb08L: free("free-book", "0.8", "halfL"), fo16L: free("free-opal", "1.6", "halfL"), fb16L: free("free-book", "1.6", "halfL"), fo16life: free("free-opal", "1.6", "life"), fb16life: free("free-book", "1.6", "life") };
}
/* the 4D analogues aged (data/ages4.json, fusion/tools/ages4.mjs) */
/* what the aged first generation holds (fusion/tools/ash4.mjs): elements past helium as a share of each analogue's mass,
   by bands of strength, and the elements carrying it (any with ≥ 1% of a star's mass in the band) */
function ash4Numbers() {
  const A = J("ash4.json"), bands = [["A", (s) => s <= 1.55], ["B", (s) => s >= 1.6 && s <= 1.65], ["C", (s) => s === 1.7], ["D", (s) => s >= 1.75]], t = {};
  const nm = (z) => NAME4[z] ?? `element ${z}`, list = (a) => (a.length < 3 ? a.join(" and ") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
  for (const [k, ok] of bands) { const xs = Object.entries(A.byS).filter(([s]) => ok(+s)).flatMap(([, v]) => v); if (!xs.length) throw new Error(`ash4: no analogues in band ${k}`);
    const h = xs.map((x) => x.heavyShare), els = [...new Set(xs.flatMap((x) => x.lead.filter(([, v]) => v >= 0.01).map(([z]) => z)))].sort((a, b) => a - b);
    const p1 = (x) => (100 * x < 0.1 ? f(100 * x, 2) : 100 * x < 1 ? f(100 * x, 1) : f(100 * x, 0)); t[`ash${k}`] = `${p1(Math.min(...h))}–${p1(Math.max(...h))}%`; t[`ash${k}max`] = `${p1(Math.max(...h))}%`; t[`ash${k}el`] = els.length ? list(els.map(nm)) : "none above 1%"; }
  // the shares are at each analogue's last kept profile, not at the end of its hydrogen (Astra's stars audit): say how many got there
  const nearA = Object.entries(A.byS).filter(([s]) => +s <= 1.55).flatMap(([, v]) => v), doneA = nearA.filter((x) => x.Xc <= 1e-3);
  if (!doneA.length) throw new Error("ash4: the text quotes the analogues at s <= 1.55 that reach the end of their hydrogen");
  const p1 = (x) => f(100 * x, 1);
  Object.assign(t, { ashAn: String(nearA.length), ashAfin: String(doneA.length), ashAdone: `${p1(Math.min(...doneA.map((x) => x.heavyShare)))}–${p1(Math.max(...doneA.map((x) => x.heavyShare)))}%` });
  return t;
}
/* what the first generation gives back (data/yields4.json, fusion/tools/yields4.mjs, the G 1e-17 mass ladders): the net
   yield p by bands of strength over every declared choice (g, w, f, alpha) and both cut-offs (stars dying within 10 and
   30 Gyr); the rock row's and iron's shares of it; the lowest exploding mass at g 1.25; how many stars dying within 30 Gyr
   reached central hydrogen 10⁻³ and how far the rest were from it */
function yields4Numbers() {
  const Y = J("yields4.json"), sig = (x) => String(Number(x.toPrecision(2))), t = {};
  const bands = [["A", (s) => s <= 1.55], ["B", (s) => s >= 1.6 && s <= 1.65], ["C", (s) => s === 1.7], ["D", (s) => s >= 1.75]];
  for (const [k, ok] of bands) { const ys = Y.yields.filter((y) => ok(y.s)); if (!ys.length) throw new Error(`yields4: no yields in band ${k}`); const p = ys.map((y) => y.p);
    t[`yP${k}`] = `${sig(Math.min(...p))}–${sig(Math.max(...p))}`;
    const st = Y.stars.filter((x) => ok(x.s)), ex = st.filter((x) => x.choices.find((c) => c.g === 1.25).fate === "explodes").map((x) => x.m); t[`yEx${k}`] = ex.length ? String(Math.min(...ex)) : "none"; }
  // the mix at the middle choice (alpha 2.35, g 1.25, f 100, stars dying within 30 Gyr) at s ≤ 1.65, with winds of 3% and 30%
  const light = (y) => Object.entries(y.mix).filter(([z]) => /^\d+$/.test(z)).reduce((a, [, v]) => a + v, 0), mid = (w) => Y.yields.filter((y) => y.s <= 1.65 && y.alpha === 2.35 && y.g === 1.25 && y.w === w && y.f === 100 && y.tg === 30);
  const M3 = mid(0.03), M30 = mid(0.3), rng = (a) => (Math.round(100 * Math.min(...a)) === Math.round(100 * Math.max(...a)) ? pct(Math.max(...a)) : `${Math.round(100 * Math.min(...a))}–${pct(Math.max(...a))}`), rock = M3.map((y) => y.mix.rock ?? 0);
  Object.assign(t, { yRock: rng(rock), yIronHi: pct(Math.max(...M3.map((y) => y.mix.iron ?? 0))), yLight: rng(M3.map(light)), yLight30: rng(M30.map(light)) });
  // near our strength (s ≤ 1.55) the explosions' iron against the rock row, over every choice; and from 1.6 the rock row alone
  const all = (ok) => Y.yields.filter((y) => ok(y.s) && (y.mix.rock ?? 0) + (y.mix.iron ?? 0) > 0), A = all((s) => s <= 1.55), Bm = M3.filter((y) => y.s >= 1.6);
  Object.assign(t, { yIronA: rng(A.map((y) => y.mix.iron ?? 0)), yRockA: rng(A.map((y) => y.mix.rock ?? 0)), yIronMidA: rng(M3.filter((y) => y.s <= 1.55).map((y) => y.mix.iron ?? 0)), yRockB: rng(Bm.map((y) => y.mix.rock ?? 0)), yIronB: rng(Bm.map((y) => y.mix.iron ?? 0)), yRockMid: rng(rock) });
  // since 2026-11-24 every exploding core burns as one at the limit (yields4's exShares), mostly to equilibrium: the claim
  // the text makes is that equilibrium is most of what returns at the middle choice, at every strength up to 1.65
  if (!(Math.min(...M3.map((y) => y.mix.iron ?? 0)) > 0.8)) throw new Error("yields4: equilibrium is no longer most of what is returned at the middle choice; rewrite section 4 and the status page");
  // where equilibrium ends (nse4.mjs → data/nse4.json): the masses, the elements before and after decay, the decay's energy
  const N4 = J("nse4.json"), lo = (k) => Math.min(...N4.runs.map(k)), hi = (k) => Math.max(...N4.runs.map(k));
  if (N4.open.alpha.length || N4.open.fission.length || N4.open.proton.length) throw new Error("nse4: a decay other than β is open where the equilibrium share sits; rewrite section 4");
  Object.assign(t, { nseA: `${N4.massRange[0]}–${N4.massRange[1]}`, nseBefore: `${lo((r) => r.band80[0])}–${hi((r) => r.band80[1])}`, nseAfter: `${lo((r) => r.afterDecay.band80[0])}–${hi((r) => r.afterDecay.band80[1])}`,
    nseMeV: sig(N4.runs.reduce((a, r) => a + r.decayMeVperNucleon, 0) / N4.runs.length) });
  const ladS = new Set(Y.yields.map((y) => y.s)), short = Y.stars.filter((x) => ladS.has(x.s) && x.life < 30), reached = short.filter((x) => x.lifeFlag === "reached"), carried = short.filter((x) => x.lifeFlag !== "reached");
  Object.assign(t, { yN: String(Y.stars.filter((x) => ladS.has(x.s)).length), yNs: ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"][ladS.size], yShort: String(short.length), yReached: String(reached.length), yCarried: String(carried.length), yXcMax: f(Math.max(...carried.map((x) => x.XcEnd)), 2) });
  return t;
}
/* the energy of contraction (data/egrav.json, fusion/tools/egrav4.mjs): the checks on ours, the two stalled analogues
   resumed with it, and the first star past exhaustion (provisional). Stops if the checks on ours stop being small, or a
   stalled analogue no longer gets past its stall */
function egravNumbers() {
  const E = J("egrav.json"), o = E.ours, sig = (x, n = 2) => String(Number(x.toPrecision(n))), pc = (x, n = 2) => `${sig(Math.abs(100 * x), n)}%`;
  if (!(o.sun.maxAbsPct < 0.5 && o.m2.maxAbsPct < 0.5)) throw new Error("egrav: ε_grav moves ours by more than 0.5%: the text says it barely moves them");
  const st = Object.fromEntries(E.stalls.map((x) => [x.G, x])), a = st[1e-14], b = st[1e-11];
  if (!a || !b || !(a.moreMyr > 0 && b.moreMyr > 0)) throw new Error("egrav: a stalled analogue no longer gets past its stall");
  const yrs = (myr) => (myr >= 1000 ? `${sig(myr / 1000)} Gyr` : `${sig(myr)} Myr`), cmax = E.stalls.map((x) => Math.max(Math.abs(x.contraction.min), Math.abs(x.contraction.max)));
  const t = { egSun: sig(o.sun.maxAbsPct), egM2: sig(o.m2.maxAbsPct), egSunC: pc(o.sun.contraction.median, 1), egM2C: pc(o.m2.contractionNearEnd.max),
    egM2life: pc(o.m2.atXc.at(-1).dAge / 100, 1), egMore14: yrs(a.moreMyr), egMore11: yrs(b.moreMyr), egStall14: sig(a.stallGyr, 4), egStall11: sig(b.stallGyr, 4),
    egStop14: sig(a.stopGyr, 4), egStop11: sig(b.stopGyr, 4), egTc14: `${sig(a.TcStall, 3)} to ${sig(a.TcMin, 3)}`, egTc11: `${sig(b.TcStall, 3)} to ${sig(b.TcMin, 3)}`,
    egRho: `${Math.round(100 * (Math.min(a.rhoMaxOverStall, b.rhoMaxOverStall) - 1))}–${Math.round(100 * (Math.max(a.rhoMaxOverStall, b.rhoMaxOverStall) - 1))}%`,
    egC14: pc(cmax[E.stalls.indexOf(a)], 1), egC11: pc(cmax[E.stalls.indexOf(b)], 2) };
  const P = E.past; if (P) Object.assign(t, { egPmyr: sig(P.myr), egPH0: sig(P.Hfree[0]), egPH1: sig(P.Hfree[1]), egPproc: sig(P.processed[1]), egPR: sig(P.R), egPL: sig(P.L),
    egPT0: (Math.round(P.Teff[0] / 100) * 100).toLocaleString("en-GB"), egPT1: (Math.round(P.Teff[1] / 100) * 100).toLocaleString("en-GB"), egPTc0: sig(P.Tc[0], 2), egPTc1: sig(P.Tc[1], 2), egPrho: sig(P.rhoc),
    egPbk0: P.books ? sig(P.books[0], 2) : "—", egPbk1: P.books ? sig(P.books[1], 2) : "—" });
  return t;
}
/* the status page's own numbers (text/status.md): what metals do to 4D opacity (data/metals4.json, fusion/tools/metals4.mjs)
   and the charge law's plasma on the zero-age profiles (data/lensplasma.json) */
function statusNumbers() {
  const M4 = J("metals4.json"), M = M4.summary, P = J("lensplasma.json").byG, sg = (x) => `${x >= 0 ? "+" : "−"}${f(Math.abs(100 * x), 1)}%`, span = (k, i) => Object.values(P).map((g) => g[k][i]);
  const hl = Math.min(M["held0.01"][0], M["held0.02"][0]) - 1, hh = Math.max(M["held0.01"][1], M["held0.02"][1]) - 1;
  // the rock row by depth: at the centre and at the outermost sampled point (q ≈ 0.9), over both Z and every analogue
  const qs = [...new Set(M4.rows.map((r) => r.q))].sort((a, b) => a - b), at = (q) => M4.rows.filter((r) => r.q === q).flatMap((r) => [r["rock0.01"], r["rock0.02"]]).filter((x) => x != null);
  const xr = (v) => `×${f(Math.min(...v), 2)}–${Math.max(...v) < 10 ? f(Math.max(...v), 1) : f(Math.max(...v), 0)}`;
  // the second generation's first look (data/gen2.json, fusion/tools/gen2.mjs): both effects on, by mix
  const G2 = J("gen2.json"), both = (mix) => { const c = G2.cases.find((x) => x.mix === mix && x.seeds && x.kappa); if (!c) throw new Error(`gen2: no ${mix} case with seeds and opacity`); return c; };
  const pc = (x) => `${Math.round(Math.abs(100 * (x - 1)))}%`, rk = both("rock"), hd = both("held"), hmax = Math.max(...["L", "R", "Teff", "Tc", "burnt"].map((k) => Math.abs(hd[k] - 1)));
  if (!(rk.L < 1 && rk.R > 1 && rk.Teff < 1 && rk.burnt < 1)) throw new Error("gen2: the rock-row star no longer comes out fainter, larger, cooler and slower: rewrite the status page");
  // the heavy equilibrium band (gen2=band): its two treatments (seeds + opacity, opacity alone) bracket the composition, so
  // each number is the pair's range; "times fainter" and the hydrogen-burning pace at Z 0.02 and 0.1
  const band = (Z) => { const c = G2.cases.filter((x) => x.mix === "band" && x.Z === Z && x.kappa); if (c.length < 2) throw new Error(`gen2: the band at Z ${Z} needs both treatments`); return c; };
  const fainter = (c) => { const v = c.map((x) => 1 / x.L); return `${Math.min(...v).toFixed(1)}–${Math.max(...v).toFixed(1)}`; }, pace = (c) => { const v = c.map((x) => x.burnt); return `${Math.min(...v).toFixed(2)}–${Math.max(...v).toFixed(2)}`; };
  const b2 = band(0.02), b10 = band(0.1); if (!b2.concat(b10).every((x) => x.L < 0.5 && x.burnt < 0.5)) throw new Error("gen2: the band star no longer comes out much fainter and slower: rewrite the status page");
  const M4s = J("metals4.json").summary, r2 = (v) => v.map((x) => x.toFixed(1)).join("–"), Yg = J("yields4.json").galaxies.filter((x) => x.s <= 1.55 && x.alpha === 2.35 && x.g === 1.25 && x.w === 0.03 && x.f === 100 && x.tau === 1).map((x) => x.track.reduce((p, r) => (Math.abs(r.t - 3) < Math.abs(p.t - 3) ? r : p)).Z);
  const bandT = { g2bF2: fainter(b2), g2bB2: pace(b2), g2bF10: fainter(b10), g2bB10: pace(b10), m4Band1: r2(M4s["band0.01"]), m4Band2: r2(M4s["band0.02"]), gasZ3: `${Math.min(...Yg).toFixed(2)}–${Math.max(...Yg).toFixed(2)}` };
  return { ...bandT, g2Gyr: String(G2.runGyr), g2L: pc(rk.L), g2R: pc(rk.R), g2T: pc(rk.Teff), g2B: pc(rk.burnt), g2Held: `${Math.round(100 * hmax)}%`, g2Q: f(rk.qcc, 2), g2Q0: f(G2.qcc0, 2),
    m4HeldLo: sg(hl), m4HeldHi: sg(hh), m4RockCore: xr(at(qs[0])), m4RockOut: xr(at(qs.at(-1))), m4OutQ: f(qs.at(-1), 1), lpPPlo: f(Math.min(...span("ppScreen", 0)), 2), lpPPhi: f(Math.max(...span("ppScreen", 1)), 2),
    lpOpHi: f(Math.max(...span("factor", 1)), 2), lpDPlo: f(100 * Math.min(...span("dPgas", 0)), 1).replace("-", "−"), lpDPhi: f(100 * Math.max(...span("dPgas", 1)), 1).replace("-", "−") };
}
/* the audit sheet's numbers (text/audit.md): the inputs each problem states, read from the code and data that ran, so
   the sheet hands an auditor what was actually used; and two checks the paper itself does not quote (the window on
   Malfliet–Tjon's shape, the same window in three dimensions) */
/* helium-3's gap, computed (fusion/tools/he3gap4.mjs → papers/p3/data/he3gap4.json; the helium-3 audit, A8). data4.js must
   carry it (rates4.mjs amend), and the pre-registered rule must read "captures" at every strength */
function he3Numbers(gap) {
  const H = JSON.parse(readFileSync(path.join(here, "../p3/data/he3gap4.json"), "utf8")), F = H.four, N4 = Object.values(NET4MOD.NET4);
  if (F.length !== N4.length) throw new Error(`he3gap4.json has ${F.length} strengths, data4.js ${N4.length}`);
  for (const b of N4) { const r = F.find((x) => Math.abs(x.s - b.s) < 1e-4), B = (k) => b.species.find((x) => x.key === k).B;
    if (!r) throw new Error(`he3gap4.json: no s ${b.s}`);
    const c = H.check?.four.find((x) => Math.abs(x.s - b.s) < 1e-4); if (!c || H.adopted?.method !== "variational") throw new Error("he3gap4.json: no adopted variational gap (the amendment of 2026-12-14)");
    if (Math.abs(B("1-3") - B("2-3") - c.ratio.gap) > 1e-9) throw new Error(`data4.js's helium-3 at s ${b.s} is not he3gap4's adopted (variational) gap at full precision: rates4.mjs amend`);
    // the rule (provenance he3audit): both conventions above m_n − m_H by > 2σ, and the mixed–trial spread inside the margin
    const m = H.mnH, mix = H.oursGap * r.ECmixed.mean / H.ours.mixed.mean, tri = H.oursGap * r.ECtrial.mean / H.ours.trial.mean;
    if (!(r.ratio.gap - m > 2 * r.gapErr && r.additive.gap - m > 2 * r.gapErr && Math.abs(mix - tri) < r.ratio.gap - m)) throw new Error(`he3gap4 at s ${b.s}: not "captures" under the pre-registered rule; section 2 says it is`); }
  const old = F.map((x) => x.nuc4.gap), mc = F.map((x) => x.ratio.gap);
  const C = H.check; if (!C || C.four.some((x) => x.missing)) throw new Error("he3gap4.json carries no variational check at every strength (he3gap4.mjs svm, then merge)");
  if (!C.four.every((x) => x.ratio.open && x.additive.open)) throw new Error("he3gap4's variational check closes helium-3's capture somewhere; section 2 says it is open");
  const vg = C.four.map((x) => x.ratio.gap), vq = C.four.map((x) => x.ratio.Q), dE = C.four.map((x) => Math.abs(x.dE)), dC = C.four.map((x) => Math.abs(x.dEC));
  const co = C.four.map((x) => x.EC / C.ours.EC);
  const tab = ["| $s$ | $E$, Monte Carlo | $E$, variational | $E_C$, Monte Carlo | $E_C$, variational | gap, Monte Carlo (the rule's decision) | gap, variational (adopted) | $Q$, Monte Carlo | $Q$, variational (adopted) |", "|---|---|---|---|---|---|---|---|---|",
    `| ours ($d$ = 3, $s$ = 1) | ${f(H.ours.E.mean, 3)} ± ${f(H.ours.E.err, 3)} | ${f(C.ours.E, 3)} | ${f(H.ours.extrap.mean, 4)} ± ${f(H.ours.extrap.err, 4)} | ${f(C.ours.EC, 4)} | (0.764) | (0.764) | | |`,
    ...F.map((x, i) => { const c = C.four[i]; return `| ${x.s} | ${f(x.Emc.mean, 3)} ± ${f(x.Emc.err, 3)} | ${f(c.E, 3)} | ${f(x.EC.mean, 4)} ± ${f(x.EC.err, 4)} | ${f(c.EC, 4)} | ${f(x.ratio.gap, 3)} ± ${f(x.gapErr, 3)} | ${f(c.ratio.gap, 3)} | +${f(x.ratio.Q, 3)} | +${f(c.ratio.Q, 3)} |`; })].join("\n").replace(/(\| |\()-(\d)/g, "$1−$2");
  return { he3CoLo: `×${f(Math.min(...co), 3)}`, he3CoHi: `${f(Math.max(...co), 3)}`, gapOldLo: f(Math.min(...old), 2), gapOldHi: f(Math.max(...old), 2), gapMcLo: f(Math.min(...mc), 2), gapMcHi: f(Math.max(...mc), 2),
    he3McQLo: f(Math.min(...F.map((x) => x.ratio.Q)), 2), he3McQHi: f(Math.max(...F.map((x) => x.ratio.Q)), 2),
    gapVLo: f(Math.min(...vg), 2), gapVHi: f(Math.max(...vg), 2), he3VQLo: f(Math.min(...vq), 2), he3VQHi: f(Math.max(...vq), 2), he3Table: tab,
    he3dE: f(Math.max(...dE), 2), he3dC: `${f(100 * Math.max(...dC), 1)}%`, he3dE3: f(H.ours.E.mean - C.ours.E, 2), he3dC3: `${f(100 * C.oursDEC, 1)}%`, he3RatioMin: f(H.mnH / H.oursGap, 3),
    he3RatioLo: f(Math.min(...C.four.map((x) => x.EC)) / C.ours.EC, 2), he3RatioHi: f(Math.max(...C.four.map((x) => x.EC)) / C.ours.EC, 2) };
}
/* the energy law's audit points (A9; fusion/tools/eps4check.mjs → data/eps4check.json): each point must be eps4.json's cell,
   match Astra's BDF to 1%, and the table must match a direct burn at every G 1e-17 Sun analogue's centre to 1% */
// A10: the hottest a standing core gets (data/hottest4.json from fusion/tools/hottest4.mjs merge), against the ash's
// ignition (atom/js/nucleidata.js heavy: barrier-only at our oxygen + oxygen's pace, carried)
function hottestNumbers() {
  const H = J("hottest4.json"), LIM = J("hottest4-limit.json"), run = (d, A) => { const r = H.runs.find((x) => x.d === d && x.A === A); if (!r) throw new Error(`hottest4.json: no run d ${d} A ${A}`); return r; };
  const at = (r, m) => { const h = r.hottest.find((x) => x.m === m); if (!h) throw new Error(`hottest4.json d ${r.d} A ${r.A}: no hottest state at m ${m}`); return h.TmaxGK; };
  // the cold limit is the relativistic polytrope (A10 audit; hottest4-limit.json), not the grid's finite-density proxy
  const A4 = [12, 16, 20, 24].map((A) => run(4, A)), r3 = run(3, 14), mc = LIM.cold4, MS = [1, 1.2, 1.4, 1.5, 1.52];
  const ign = (Z) => { const r = NUCLEI.heavy.rows.find((x) => x.Z === Z); if (!r) throw new Error(`nucleidata heavy: no row Z ${Z}`); return r.T / 1e9; };
  const edge = (A) => { const e = LIM.edge.find((x) => x.A === A); if (!e) throw new Error(`hottest4-limit.json: no endpoint for A ${A}`); return e.TmaxGK; };
  // the claim the ending rests on: no ash from element 8 up lights in a core below the cold limit, checked at the limit itself
  for (const e of LIM.edge) if (e.Z >= 8 && e.TmaxGK >= ign(e.Z)) throw new Error(`A10: a core of element ${e.Z} reaches its ignition at the cold limit`);
  for (const r of A4) if (r.Z >= 8 && Math.max(...r.hottest.filter((h) => h.m < mc).map((h) => h.TmaxGK)) >= ign(r.Z)) throw new Error(`A10: a standing core of element ${r.Z} reaches its ignition`);
  const heavy = LIM.edge.filter((e) => e.Z >= 8), next = heavy.filter((e) => e.Z > 8).map((e) => ign(e.Z) / e.TmaxGK - 1);
  const cell = (r, m) => { const h = r.hottest.find((x) => x.m === m); return h ? f(h.TmaxGK, 2) : "—"; };
  const table = ["| core mass (estimate's units) | of the cold limit | A 12 | A 16 | A 20 | A 24 |", "|---|---|---|---|---|---|",
    ...MS.map((m) => `| ${m} | ${f(m / LIM.gridProxy4, 3)} | ${A4.map((r) => cell(r, m)).join(" | ")} |`),
    `| ${f(mc, 3)}, from below | 1 | ${[12, 16, 20, 24].map((A) => f(edge(A), 2)).join(" | ")} |`].join("\n");
  return { hTable: table, hCold: f(mc, 2), hCold3: f(LIM.cold3, 2), hTop: f(edge(24), 2), hTopGrid: f(Math.max(...A4.flatMap((r) => r.hottest.filter((h) => h.m < mc).map((h) => h.TmaxGK))), 2),
    hLim16: f(edge(16), 2), hLim16x: f(edge(16), 4), h16Up: `${f(100 * (ign(8) / edge(16) - 1), 1)}%`, h16Short: `${f(100 * (1 - edge(16) / ign(8)), 1)}%`, hLim28: f(edge(28), 2), h16Margin: `${f(100 * (ign(8) / edge(16) - 1), 1)}%`, hNextMargin: `${f(100 * Math.min(...next), 1)}%`, hNextShort: `${f(100 * Math.min(...heavy.filter((e) => e.Z > 8).map((e) => 1 - e.TmaxGK / ign(e.Z))), 1)}%`, h16Top: f(at(run(4, 16), 1.52), 2),
    hSupM: f(LIM.support.m, 4), hSupF: f(LIM.support.m / mc, 3), hRevM: f(LIM.support.mReverse, 4),
    h3m1: f(at(r3, 1), 2), h3m11: f(at(r3, 1.1), 2), hIgn8: f(ign(8), 2), hIgn9: f(ign(9), 2), hIgn12: f(ign(12), 2) };
}

/* the restructured paper's own numbers (PI, 2026-12-20): the aged analogues against our aged Sun on the same machinery,
   the zero-age clock's factor, the census of which ladder stars' cores reach the cold limit (data/cores4.json against
   hottest4.json's limit, under the declared growth g after the hydrogen), and supplement S5's ending model (collapse4,
   climb4, remnant4: sandbox runs, a first model) */
function endingNumbers() {
  const A = J("ages4.json").summary, C = J("evolvecheck.json").clock, LT = J("lifetimes.json"), H = J("hottest4.json"), K = J("cores4.json");
  const mc = J("hottest4-limit.json").cold4;
  const N4 = Object.values(NET4MOD.NET4), Bk = (b, k) => b.species.find((x) => x.key === k).B, ce = N4.map((b) => Bk(b, "4-8") - 2 * Bk(b, "2-4"));
  if (ce.some((x) => !(x > 0))) throw new Error("section 2 says two helium-4s bind as ceryllium-8 at every strength");
  const t = { ceLo: f(Math.min(...ce), 0), ceHi: f(Math.max(...ce), 0), a4oLo: f(A.halfMin / C.agedHalfGyr, 1), a4oHi: f(A.halfMax / C.agedHalfGyr, 0), oThR: f(LT.ours.thGyr / 4.6, 2) };
  const fm = (m) => (m % 1 ? String(m) : f(m, 1));
  const group = (xs) => { const by = new Map(); for (const x of xs) (by.get(x.s) ?? by.set(x.s, []).get(x.s)).push(x); return [...by].map(([sv, ys]) => `$s$ = ${sv} (${ys.map((y) => fm(y.m)).join(" and ")} M~Ch~)`).join("; "); };
  const now = K.stars.filter((x) => x.mcore >= mc), g125 = K.stars.filter((x) => x.mcore < mc && 1.25 * x.mcore >= mc), g15 = K.stars.filter((x) => 1.25 * x.mcore < mc && 1.5 * x.mcore >= mc);
  if (!now.length || !g15.length) throw new Error("cores4: the text names stars already past the cold limit and stars past it only at g 1.5");
  const lightest = Math.min(...[...now, ...g125, ...g15].map((x) => x.m)), never = [...new Set(K.stars.map((x) => x.s))].filter((sv) => !K.stars.some((x) => x.s === sv && 1.5 * x.mcore >= mc));
  // every star that reaches the limit must be one the ladder computed to its end or a stop the text calls a lower bound
  Object.assign(t, { cNow: group(now), cG125: g125.length ? group(g125) : "none", cG15: group(g15), cLightest: fm(lightest), cNever: never.join(", ").replace(/, ([^,]*)$/, " and $1"),
    cN: String(K.stars.length), cReach: String(now.length + g125.length + g15.length), cStopped: String([...now, ...g125, ...g15].filter((x) => x.stopped).length) });
  // the census is on the last accepted state's 401 shells (Astra's stars audit): say what the kept 41-node profiles gave, and which stars moved
  if (K.stars.some((x) => x.mcore41 == null || x.mnext == null)) throw new Error("cores4.json: rerun cores4.mjs (no full-resolution edge)");
  const cls = (v) => (v >= mc ? 0 : 1.25 * v >= mc ? 1 : 1.5 * v >= mc ? 2 : 3), moved = K.stars.filter((x) => cls(x.mcore) !== cls(x.mcore41));
  const unres = K.stars.filter((x) => !x.reached && 1.5 * x.mcore < mc);
  Object.assign(t, { cG125n: String(now.length + g125.length), cG125p41: String(K.stars.filter((x) => 1.25 * x.mcore41 >= mc).length), cMoved: moved.length ? group(moved) : "none",
    cMovedN: String(moved.length), cUnresN: String(unres.length), cUnres: group(unres), cLimit: f(mc, 6) });
  // S5: the hot track past the limit (collapse4), the climb to collapse (climb4), the remnant and the budget (remnant4)
  const CO = J("collapse4.json"), CL = J("climb4.json"), RM = J("remnant4.json");
  if (!CO.allStable || CO.rows.some((r) => !(r.sigma > 0 && r.sigma < 0.5))) throw new Error("collapse4: S5 says every ignition past the limit is on a stable (thermostatted) branch");
  if (CL.runs.some((r) => !r.collapse)) throw new Error("climb4: S5 says every core climbed collapses");
  // the climb was run from 1.01 of the estimate, before rung 1b placed the cold limit at ~1.52: only cores past it count
  const past = CL.runs.filter((r) => r.m >= mc); if (past.some((r) => r.collapse.phase !== "nse")) throw new Error("climb4: S5 says every core past the cold limit collapses in nuclear equilibrium");
  const nse = past.map((r) => r.stages.find((x) => x.phase === "nse")?.Ton).filter(Boolean), cT = past.map((r) => r.collapse.T / 1e9), B = past.filter((r) => r.edge === "B").map((r) => r.collapse);
  const w4 = RM.worlds.find((w) => w.d === 4 && w.s === 1.5152), w3 = RM.worlds.find((w) => w.d === 3), dShare = (w) => w.inner.map((x) => x.dissShare);
  const coPast = CO.rows.filter((r) => r.m > mc), S5L = J("hottest4-limit.json").s5; if (!coPast.length) throw new Error("collapse4: S5 says some of its points lie past the cold limit");
  Object.assign(t, { coN: String(CO.rows.length), coNpast: String(coPast.length), coSigLo: f(Math.min(...coPast.map((r) => r.sigma)), 2), coSigHi: f(Math.max(...coPast.map((r) => r.sigma)), 2),
    coIsoLo: f(S5L.slopeLo, 2), coIsoHi: f(S5L.slopeHi, 2), coMs: [...new Set(coPast.map((r) => r.m))].sort((a, b) => a - b).join(", "),
    clN: String(CL.runs.length), clNpast: String(past.length), clMs: [...new Set(past.map((r) => r.m))].sort((a, b) => a - b).join(", "), clYe: `${f(Math.min(...B.map((c) => c.Ye)), 2)}–${f(Math.max(...B.map((c) => c.Ye)), 2)}`, clNse: `${f(Math.min(...nse) / 1e9, 0)}–${f(Math.max(...nse) / 1e9, 0)}`, clT: `${f(Math.min(...cT), 0)}–${f(Math.max(...cT), 0)}`,
    clBZ: `${Math.min(...B.map((c) => c.meanZ)).toFixed(0)}–${Math.max(...B.map((c) => c.meanZ)).toFixed(0)}`, clBA: `${Math.min(...B.map((c) => c.meanA)).toFixed(0)}–${Math.max(...B.map((c) => c.meanA)).toFixed(0)}`,
    rmRel4: f(w4.release, 0), rmRel3: f(w3.release, 0), rmN4: f(w4.toNucleons, 1), rmN3: f(w3.toNucleons, 2), rmHe4: f(w4.toHe4, 1), rmHe3: f(w3.toHe4, 2),
    rmD4: `${f(100 * Math.min(...dShare(w4)), 0)}–${f(100 * Math.max(...dShare(w4)), 0)}%`, rmD3: `${f(100 * Math.min(...dShare(w3)), 1)}–${f(100 * Math.max(...dShare(w3)), 0)}%`, rmYe: `${f(Math.max(...w4.inner.map((x) => x.Ye)), 2)}–${f(Math.min(...w4.inner.map((x) => x.Ye)), 2)}` });
  return t;
}

function eps4Numbers() {
  const C = J("eps4check.json"), E = JSON.parse(readFileSync(path.join(here, "../../fusion/eps4.json"), "utf8")), YR9 = 3.15576e16;
  const cellOf = (s, T, rho) => { const i = E.T.findIndex((x) => Math.abs(x / T - 1) < 1e-5), j = E.rho.findIndex((x) => Math.abs(x / rho - 1) < 1e-5); if (i < 0 || j < 0) throw new Error(`eps4check: (${T}, ${rho}) is not an eps4.json cell`); return E.models.ladder[String(s)].grid[i][j]; };
  for (const p of [...C.points, C.corner]) { const c = cellOf(p.s, p.T, p.rho); if (Math.abs(c.eps / p.now.eps - 1) > 1e-3 || (c.th && Math.abs(c.th / p.now.th - 1) > 1e-3)) throw new Error(`eps4check.json at s ${p.s} is not eps4.json's cell: fusion/tools/eps4check.mjs`); }
  const S = Object.keys(E.models.ladder).map(Number);
  if (C.points.length !== S.length || C.points.some((p) => !p.astra || !p.legacy || !p.noAdded) || C.NT !== E.T.length) throw new Error("eps4check.json: a point per strength, each with astra, legacy and noAdded, on eps4.json's grid (eps4check.mjs)");
  const dA = [...C.points, C.corner].flatMap((p) => [p.now.th / p.astra.th - 1, p.now.eps / p.astra.eps - 1].map(Math.abs));
  if (Math.max(...dA) > 0.01) throw new Error("eps4check: a point misses Astra's BDF by more than 1%; A9 says it agrees");
  if (C.centres.length !== S.length) throw new Error("eps4check: not a centre per strength (lifetimes.json lacks a G 1e-17 analogue?)");
  const dC = C.centres.flatMap((c) => [c.table.th / c.direct.th - 1, c.table.eps / c.direct.eps - 1].map(Math.abs));
  if (Math.max(...dC) > 0.01) throw new Error("eps4check: the table misses a direct burn at an analogue's centre by more than 1%");
  const gy = (t) => (t == null ? "—" : g3(t / YR9)), g3 = (x) => String(+x.toPrecision(4)), ex = (x) => { const [m, e] = x.toExponential(3).split("e"); return `${m} × 10^${+e}^`; };
  const pc = (a, b) => { const v = 100 * (a / b - 1); return `${v < 0 ? "−" : "+"}${f(Math.abs(v), Math.abs(v) < 0.1 ? 3 : Math.abs(v) < 10 ? 2 : 1)}%`; };
  const ash = (a) => Object.entries(a).filter(([k]) => k !== "1-1").map(([k, x]) => `${k.replace("-", "‑")} ${f(x, 2)}`).join(", ");
  const tab = ["| $s$ | $T$ (MK) | $\\rho$ (kg/m⁴) | $\\rho_\\mathrm{ref}$ (kg/m⁴) | $t_{1/2}$ (Gyr) | $\\bar\\varepsilon$ (W/kg) | ash at $t_{1/2}$ (by mass, ≥ 1%) | ours over Astra's: $t_{1/2}$, $\\bar\\varepsilon$ | the old loop over ours: $t_{1/2}$, $\\bar\\varepsilon$ | without the added: $t_{1/2}$, $\\bar\\varepsilon$ |", "|---|---|---|---|---|---|---|---|---|---|",
    ...C.points.map((p) => `| ${p.s} | ${f(p.T / 1e6, 2)} | ${ex(p.rho)} | ${ex(p.rhoRef)} | ${gy(p.now.th)} | ${ex(p.now.eps)} | ${ash(p.now.ash)} | ${pc(p.now.th, p.astra.th)}, ${pc(p.now.eps, p.astra.eps)} | ${pc(p.legacy.th, p.now.th)}, ${pc(p.legacy.eps, p.now.eps)} | ${gy(p.noAdded.th)}, ${ex(p.noAdded.eps)} |`)].join("\n");
  const ctab = ["| $s$ | analogue ($M_\\mathrm{Ch}$) | $T_c$ (MK) | $\\rho_c$ (kg/m⁴) | $t_{1/2}$, direct (Gyr) | table over direct: $t_{1/2}$, $\\bar\\varepsilon$ |", "|---|---|---|---|---|---|",
    ...C.centres.map((c) => `| ${c.s} | ${c.m} | ${f(c.Tc / 1e6, 2)} | ${ex(c.rhoc)} | ${gy(c.direct.th)} | ${pc(c.table.th, c.direct.th)}, ${pc(c.table.eps, c.direct.eps)} |`)].join("\n");
  const lo = C.points.filter((p) => p.s > 1.5152 && p.s <= 1.65), hi = C.points.filter((p) => p.s >= 1.7), k = C.corner, R = (p) => p.now.th / p.noAdded.th;
  const lgT = (q) => q.map((p) => 100 * Math.abs(p.legacy.th / p.now.th - 1)), lgE = (q) => q.map((p) => 100 * Math.abs(p.legacy.eps / p.now.eps - 1));
  const lo2 = C.points.filter((p) => p.s <= 1.65);
  if (Math.abs(k.no59.eps / k.noAdded.eps - 1) > 0.01) throw new Error("eps4check: the corner's move is not 5-9's capture alone; A9 says it is");
  return { e4Table: tab, e4CentTable: ctab, e4NT: String((E.T.length - 1) / 2), e4AstraMax: `${f(100 * Math.max(...dA), 3)}%`, e4CentMax: `${f(100 * Math.max(...dC), 2)}%`,
    e4ThLo: `×${f(Math.min(...lo.map(R)), 2)}`, e4ThHi: f(Math.max(...lo.map(R)), 2), e4Th15: `×${f(R(C.points[0]), 2)}`, e4ThHeLo: `×${f(Math.min(...hi.map(R)), 2)}`, e4ThHeHi: f(Math.max(...hi.map(R)), 2),
    e4LegLo: f(Math.min(...lgT(lo2)), 1), e4LegLoHi: `${f(Math.max(...lgT(lo2)), 1)}%`, e4LegHeLo: f(Math.min(...lgT(hi)), 0), e4LegHeHi: `${f(Math.max(...lgT(hi)), 0)}%`,
    e4LegELo: f(Math.min(...lgE(C.points)), 1), e4LegEHi: `${f(Math.max(...lgE(C.points)), 1)}%`, e4CLeg: pc(k.legacy.th, k.now.th),
    e4CT: f(k.T / 1e6, 1), e4CRho: ex(k.rho), e4CEps: ex(k.now.eps), e4C59: ex(k.no59.eps), e4CBefore: ex(k.noAdded.eps), e4CX: `×${f(k.now.eps / k.noAdded.eps, 1)}` };
}
function auditNumbers() {
  const src = (rel) => readFileSync(path.join(here, rel), "utf8"), g = (x, n) => String(+x.toPrecision(n));
  const mt = nnWindow(4, MT), mn4 = nnWindow(4, MN), mn3 = nnWindow(3, MN), [R, At, As] = [MN.triplet.terms[0], MN.triplet.terms[1], MN.singlet.terms[1]];
  const dr = NUCLEI.forces.MN.drops.find((q) => q.s === 1.5152 && q.b === 1.4), NS = J("nse4.json");
  if (!dr?.well?.trusted || NS.drop.s !== dr.s || NS.drop.b !== dr.b) throw new Error("audit: nse4.json's drop is not nucleidata's trusted MN s 1.5152 b 1.4 drop");
  const u = +(src("../../atom/tools/nuclei.mjs").match(/u = ([\d.]+), nu = BR\.bestNu/) ?? [])[1]; if (!(u > 0)) throw new Error("audit: qbound's u not found in nuclei.mjs");
  const QB = JSON.parse(src("../../fusion/qbound4.json")).bounds, qb = (d, s, K) => { const q = QB.find((x) => x.d === d && Math.abs(x.s - s) < 1e-4 && x.K === K); if (!q) throw new Error(`audit: no qbound d ${d} s ${s} K ${K}`); return q; };
  const q480 = qb(4, 1.5152, 480), q960 = qb(4, 1.5152, 960), q3 = qb(3, 1, 960), e = (x) => f(x, 2).replace("-", "−");
  const GX = JSON.parse(src("data/galaxy4.json")), mid = GX.middle, a0 = GX.strengths.find((x) => x.s === 1.5152), r10 = a0.middle.rows.find((r) => r.t === 10);
  if (!r10) throw new Error("audit: galaxy4.json has no t = 10 row at s 1.5152");
  const Y = J("yields4.json"), stars = Y.stars.filter((x) => x.s === 1.5152).sort((a, b) => a.m - b.m);
  const row = (x) => { const c = x.choices.find((q) => q.g === mid.g && q.w === mid.w && q.f === mid.f); if (!c) throw new Error(`audit: no middle choice for m ${x.m}`);
    const met = Object.entries(c.returned).filter(([k]) => +k > 2).reduce((t, [, v]) => t + v, 0) + (c.iron ?? 0) + (c.rock ?? 0);
    return `| ${x.m} | ${g(x.life, 3)} | ${c.fate === "explodes" ? "explodes" : "dies"} | ${f(c.remnant, 4)} | ${f(c.returned["1"] ?? 0, 4)} | ${f(c.returned["2"] ?? 0, 4)} | ${f(met, 4)} | ${f(c.iron ?? 0, 4)} |`; };
  const starTable = ["| mass (M~Ch~) | life (Gyr) | end | remnant | hydrogen | helium | past helium | the band |", "|---|---|---|---|---|---|---|---|", ...stars.map(row)].join("\n");
  return { auWinMN: f(mn4.diproton / mn4.deuteron, 2), auWinMT: f(mt.diproton / mt.deuteron, 2), auMTdeut: f(mt.deuteron, 4), auMTours: f(mt.ours, 4), auMTdip: f(mt.diproton, 4), au3deut: f(mn3.deuteron, 4), au3ours: f(mn3.ours, 4), au3dip: f(mn3.diproton, 4),
    auHB2M: String(HB2M), auVv1: String(-MN.v.terms[1].V), auKv1: String(MN.v.terms[1].m), auVv2: String(-MN.v.terms[2].V), auKv2: String(MN.v.terms[2].m), auE2: String(E2), auVR: String(R.V), auKR: String(R.m), auVt: String(-At.V), auKt: String(At.m), auVs: String(-As.V), auKs: String(As.m),
    auQnp: String(W.Q_NP), auMe: String(W.ME), auGA: String(W.GA), auVud2: String(W.VUD2), auGF: sci(W.GF, 5), auMW: String(W.MW),
    auAv: f(dr.av, 3), auAs: f(dr.as, 3), auAc: f(dr.ac, 4), auAa: f(dr.aa, 3), auBa: f(NS.helium4, 2), auRho: sci(NS.rhoIgnition, 3), auFs: NS.f.join(" and "), auTs: NS.T.map((x) => x / 1e9).join(", "), auZ56: String(NS.oursA56stableZ),
    auU: String(u), auNu4: f(bestNu(4, 1.5152), 4), auNu3: f(bestNu(3, 1), 4), auEa4: e(q480.Ea), auE24: e(q480.E2), auE2t480: e(q480.E2t), auE2t960: e(q960.E2t), auEa3: e(q3.Ea), auE23: e(q3.E2), auE2t3: e(q3.E2t),
    auQ3gap: f(q3.Qupper - J("masscheck.json").q11B.real, 1), auMidG: String(mid.g), auMidW: `${Math.round(100 * mid.w)}%`, auMidF: String(mid.f), auStars: starTable, auMidAlpha: String(mid.alpha), auMidTau: String(mid.tau), auMidA: String(mid.A), auMidEta: String(mid.eta), auGas10: f(r10.gas, 3), auZ10: f(r10.Z, 4), auY10: f(r10.Y, 3), auX10: f(r10.X, 3) };
}
/* the methods page's numbers (text/methods.md), read from the code that runs, so the page can't drift from it: a pattern
   that stops matching stops the build */
function methodNumbers() {
  const src = (rel) => readFileSync(path.join(here, rel), "utf8"), grab = (rel, re, what) => { const m = src(rel).match(re); if (!m) throw new Error(`methods: ${what} not found in ${rel}`); return m[1]; };
  const ev = "../../atom/tools/evolve.mjs", y4 = "../../fusion/tools/yields4.mjs", list = (a) => (a.length < 3 ? a.join(" and ") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);
  const arr = (rel, name) => JSON.parse(grab(rel, new RegExp(`for \\(const ${name} of (\\[[^\\]]+\\])`), `the ${name} choices`));
  const nq = +grab(ev, /const NQ = (?:\+\(args\.find\(\(a\) => a\.startsWith\("nq="\)\)\?\.slice\(3\) \?\? )?(\d+)/, "NQ"), bal = +grab(ev, /BALTOL = \+\(process\.env\.BALTOL \?\? ([\d.]+)\)/, "BALTOL");
  const four = grab(ev, /(Tburn: [^,]+, loose: [^,]+, fit: [^,]+),/, "the 4D world's constants"), tb = +four.match(/Tburn: ([\d.e+-]+)/)[1], lo = +four.match(/loose: (?:\+\(process\.env\.LOOSE \?\? )?([\d.]+(?:e[-+]?\d+)?)/)[1], fit4 = +four.match(/fit: ([\d.]+)/)[1];
  const fit3 = +grab("../../atom/js/mainseq.js", /opts\.fit \?\? ([\d.]+)/, "ours' fit"), settle = +grab(ev, /settle: \+\(kv\.settle \?\? ([\d.e+]+)\)/, "the 4D settle");
  const sci = (x) => { const e = Math.floor(Math.log10(x)), m = x / 10 ** e; return `${m === 1 ? "" : `${+m.toPrecision(3)} × `}10${String(e).replace("-", "⁻").replace(/\d/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d])}`; };
  const pc = (x) => `${+(100 * x).toPrecision(3)}%`;
  const balmax = +grab(ev, /booksOff = [^\n]*W\.balmax \?\? ([\d.]+)\)/, "balmax"), balrun = +grab(ev, /BALRUN = (\d+)/, "BALRUN");
  return { mNQ: String(nq), mNQ1: String(nq + 1), mBal: pc(bal), mBalMax: pc(balmax), mBalRun: String(balrun), mTburn: String(tb / 1e6), mLoose: sci(lo), mFit4: String(fit4), mFit3: String(fit3), mSettle: sci(settle),
    mGs: list(arr(y4, "g")), mWs: list(arr(y4, "w").map(pc)), mFs: list(arr(y4, "fx")), mAlphas: list(arr(y4, "alpha")), mTaus: list(JSON.parse(grab(y4, /for \(const tau of (\[[^\]]+\])/, "the tau choices"))), mTgs: list(arr(y4, "tg")) };
}
function ages4Numbers() {
  const GRS = J("gravity.json").runs.filter((r) => r.sun), A = J("ages4.json"), S = A.summary, s15 = A.stars.filter((x) => x.s === 1.5152 && x.half && (x.G !== 1e-17 || Math.abs(x.m - 0.7812) < 0.01)).sort((a, b) => b.G - a.G);
  const word = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight"], who = (k) => { const [g, s] = k.split("/"); return `$G$ = ${Gs(+g)} at $s$ = ${s}`; };
  // an analogue not yet halved is either still running (cut) or stopped where its stirred core switched off (with its record)
  const unhalved = A.stars.filter((x) => !x.half && S.notHalved.includes(`${x.G}/${x.s}`));
  if (unhalved.some((x) => x.state !== "cut" && !x.stall)) throw new Error(`ages4: an analogue stopped before halving, not at the described switch-off: ${S.notHalved}`);
  // late stops: analogues at other strengths that halved long before and stop near the end (the solver, or the energy books
  // after a jump in the central density); the text names them and gives their lives as lower bounds
    const late = A.stars.filter((x) => x.s !== 1.5152 && x.half && !x.exhaust && x.state !== "cut" && x.state !== "tmax" && GRS.some((r) => r.G === x.G && r.s === x.s && Math.abs(x.m / r.sun.m - 1) < 0.01));
  if (late.some((x) => !(x.lastXc < 0.15))) throw new Error("ages4: an analogue stops mid-life away from s 1.5152: the text says the others stop only near the end");
  const stalls = A.stars.filter((x) => x.stall && x.s === 1.5152), rng = (k, n = 2) => { const v = stalls.map((x) => x.stall.centre[k] ?? 0), lo = Math.min(...v), hi = Math.max(...v); return f(lo, n) === f(hi, n) ? f(lo, n) : `${f(lo, n)}–${f(hi, n)}`; };
  if (!stalls.length) throw new Error("ages4: the text describes analogues stopped at the switch-off and there are none: rewrite it");
  if (stalls.some((x) => (x.stall.centre["2"] ?? 0) > 1e-3)) throw new Error("ages4: a stopped analogue the text doesn't describe (another s, or helium left at the centre)");
  // the one whose last Gyr shows the switch-off (the largest fall of its stirred core)
  const st = stalls.reduce((p, x) => (x.stall.qccPeak - x.stall.qccEnd > p.stall.qccPeak - p.stall.qccEnd ? x : p));
  if (!(st.stall.qccPeak > 0.05 && st.stall.qccEnd < 0.01)) throw new Error("ages4: no stopped analogue shows its stirred core switching off");
  const rest = (S.notAged.length ? ` ${word[S.notAged.length] ?? S.notAged.length} more (${S.notAged.map(who).join("; ")}) are still being aged.`.replace(/^ ./, (c) => c.toUpperCase()) : "")
    + unhalved.filter((x) => x.stall).map((x) => ` The ${S.analogues === S.inGravity ? "last" : "other"}, at $G$ = ${Gs(x.G)}, $s$ = ${x.s}, burns far faster than the rest and stops ${f(100 * x.stall.short, 1)}% short of half, at ${f(x.lastGyr, 1)} Gyr, where its stirred core switches off (below).`).join("")
    + unhalved.filter((x) => !x.stall).map((x) => ` One is still burning: at $G$ = ${Gs(x.G)}, $s$ = ${x.s}, the centre is down to ${f(x.lastXc, 2)} of its hydrogen after ${f(x.lastGyr, 1)} Gyr, and the run goes on.`).join("");
  // the G 1e-17 s 1.5152 mass ladder's stops (ladder stars, not analogues: kept as `stop`)
  const lad = A.stars.filter((x) => x.G === 1e-17 && x.s === 1.5152 && x.stop), lx = lad.map((x) => x.lastXc);
  if (!lad.length) throw new Error("ages4: the text says the s 1.5152 ladder stops at core switch-offs and none does");
  if (lad.some((x) => !(x.stop.qccPeak > x.stop.qccEnd && x.stop.qccEnd < 0.005))) throw new Error("ages4: a ladder stop where no stirred core switched off: rewrite the text");
  return { a4grid: String(S.inGravity), a4rest: rest, a4nStall: word[stalls.length], a4stGs: stalls.map((x) => Gs(x.G)).sort().join(", ").replace(/, ([^,]*)$/, " and $1"), a4cH: rng("1"), a4cPx: rng("10"), a4cOx: rng("9"),
    a4stG: Gs(st.G), a4stEnd: f(st.lastGyr, 1), a4stQ0: f(st.stall.qccPeak, 2), a4stQ1: f(st.stall.qccEnd, 3), a4stDt: f(st.stall.overGyr, 2), a4stRho: pct(st.stall.rhoUp - 1), a4stTc: pct(1 - st.stall.TcDown), a4stL: pct(st.stall.LUp - 1),
    a4lateN: (word[late.length] ?? String(late.length)).replace(/^./, (c) => c.toUpperCase()), a4lateWho: late.map((x) => Gs(x.G)).join(", ").replace(/, ([^,]*)$/, " and $1"), a4lateS: [...new Set(late.map((x) => x.s))].join(", "),
    a4lateXc: `${f(Math.min(...late.map((x) => x.lastXc)), 2)}–${f(Math.max(...late.map((x) => x.lastXc)), 2)}`, a4lateNb: word[late.filter((x) => !/no solution/.test(x.state)).length],
    a4lateText: !late.length ? "" : (() => { const xc = late.map((x) => x.lastXc), xr = f(Math.min(...xc), 2) === f(Math.max(...xc), 2) ? f(xc[0], 2) : `${f(Math.min(...xc), 2)}–${f(Math.max(...xc), 2)}`, books = late.filter((x) => !/no solution/.test(x.state)).length, one = late.length === 1;
      const how = one ? (books ? "where the centre's density jumps and the shells' burning parts from the power the structure assumes by more than the energy books allow" : "on the solver") : `${word[books]} where the centre's density jumps and the shells' burning parts from the power the structure assumes, ${word[late.length - books]} on the solver`;
      return `${one ? "One more analogue" : `${(word[late.length] ?? String(late.length)).replace(/^./, (c) => c.toUpperCase())} more analogues`}, at $s$ = ${[...new Set(late.map((x) => x.s))].join(", ")} and $G$ = ${late.map((x) => Gs(x.G)).join(", ").replace(/, ([^,]*)$/, " and $1")}, ${one ? "stops" : "stop"} near the end with ${xr} of ${one ? "its" : "their"} central hydrogen left, long after halving: ${how}.`; })(),
    a4ladN: word[lad.length] ?? String(lad.length), a4ladXc: `${f(Math.min(...lx), 2)}–${f(Math.max(...lx), 2)}`,
    a4n: String(S.halved), a4min: f(S.halfMin, 1), a4max: f(S.halfMax, 0), a4rlo: f(S.halfMin / A.convention, 1), a4rhi: f(S.halfMax / A.convention, 0), a4s15: s15.map((x) => f(x.half, 0)).join(", ") };
}
/* the edge of a stirred core (data/bracket4.json, fusion/tools/bracket4.mjs): every star on Ledoux beside Schwarzschild
   and the earlier production runs; the text's claims are gated here */
/* section 5, abundances over time (data/galaxy4.json, fusion/tools/galaxy4.mjs): the one-zone galaxy of first-generation
   stars, its middle choice and its band over every declared choice; gates hold the text's claims */
function galaxyNumbers() {
  const D = J("galaxy4.json"), at = (x, t) => x.middle.rows.find((r) => r.t === t), sg = (v) => String(Number((+v).toPrecision(2)));
  const rg = (vs) => { const lo = sg(Math.min(...vs)), hi = sg(Math.max(...vs)); return lo === hi ? lo : `${lo}–${hi}`; }, pct = (v) => `${Number((100 * v).toPrecision(2))}%`, prg = (vs) => { const lo = pct(Math.min(...vs)), hi = pct(Math.max(...vs)); return lo === hi ? lo : `${lo.replace("%", "")}–${hi}`; };
  const grp = (lo, hi) => { const g = D.strengths.filter((x) => x.s >= lo - 1e-9 && x.s <= hi + 1e-9); if (!g.length) throw new Error(`galaxy4: no strength in ${lo}–${hi}`); return g; };
  const near = grp(0, 1.55), mid = grp(1.6, 1.65), s17 = grp(1.7, 1.7), s18 = grp(1.8, 1.8), knob = (g, k, v) => g.map((x) => x.knob[k].find((q) => q.v === v).Z);
  const Z = (g, t) => g.map((x) => +at(x, t).Z), z10 = Z(near, 10), b10 = near.map((x) => x.band.find((b) => b.t === 10));
  const closed = knob(near, "A", 0), strong = knob(near, "A", 3), eta3 = knob(near, "eta", 3), alpha = knob(near, "alpha", 1.9), g1 = knob(near, "g", 1), sw = knob(near, "lives", "schwarzschild");
  if (closed.some((v, i) => v <= z10[i]) || strong.some((v, i) => v >= z10[i]) || eta3.some((v, i) => v >= z10[i])) throw new Error("galaxy4: the text says no inflow raises Z and strong inflow and outflow lower it");
  const livesMove = Math.max(...sw.map((v, i) => Math.abs(v / z10[i] - 1))), aMove = Math.min(...closed.map((v, i) => v / z10[i]));
  if (livesMove > 0.1 || aMove < 2) throw new Error("galaxy4: the text says the galaxy's inflow moves Z far more than the boundary criterion's lives");
  const g10 = (g, k) => g.map((x) => at(x, 10).groups[k]);
  if (g10(near, "band").some((v) => v < 0.9)) throw new Error("galaxy4: the gas's metals near our strength are no longer mostly the equilibrium band");
  const lightEl = [...new Set(mid.flatMap((x) => Object.entries(at(x, 10).light).filter(([, v]) => v > 1e-3).map(([k]) => +k)))].sort((a, b) => a - b);
  const a0 = D.strengths.find((x) => x.s === 1.5152); if (!a0) throw new Error("galaxy4: no s 1.5152");
  const Y0 = 1 - D.x0, r10 = at(a0, 10); if (!(r10.Y < Y0)) throw new Error("galaxy4: the text says helium falls as the metals rise");
  const e01 = (g) => g.map((x) => x.middle.edge["0.01"]), all = near.flatMap((x) => x.runs.map((r) => r.edge["0.01"]));
  if (all.some((v) => v == null) || e01(mid).some((v) => v == null)) throw new Error("galaxy4: the text says every galaxy near our strength, and the middle choice at s 1.6–1.65, passes Z 0.01");
  const c17 = s17[0].runs.filter((r) => r.edge["0.01"] != null).length;
  if (s18.some((x) => x.runs.some((r) => r.edge["0.01"] != null))) throw new Error("galaxy4: the text says the gas at s 1.8 never passes Z 0.01");
  if (!(c17 > 0 && c17 < s17[0].runs.length)) throw new Error("galaxy4: the text says the gas at s 1.7 passes Z 0.01 in some of the choices");
  const nr = [...new Set(D.strengths.map((x) => x.runs.length))]; if (nr.length !== 1) throw new Error("galaxy4: the strengths ran different numbers of galaxies");
  return { gxG: Gs(D.G), gxX0: String(D.x0), gxZ1: rg(Z(near, 1)), gxZ3: rg(Z(near, 3)), gxZ10: rg(z10), gxZ10b: rg(Z(mid, 10)), gxZ10c: rg(Z(s17, 10)), gxZ10d: rg(Z(s18, 10)),
    gxBand10: `${sg(Math.min(...b10.map((b) => b.Zlo)))}–${sg(Math.max(...b10.map((b) => b.Zhi)))}`, gxClosed: rg(closed), gxStrong: rg(strong), gxEta3: rg(eta3), gxAlpha: rg(alpha), gxG1: rg(g1),
    gxLives: pct(livesMove), gxBandShare: prg(g10(near, "band")), gxRock: prg(g10(near, "rock")), gxLight: prg(g10(near, "light")), gxLightB: prg(g10(mid, "light")),
    gxLightBel: lightEl.length > 1 ? `elements ${lightEl[0]}–${lightEl.at(-1)}` : `element ${lightEl[0]}`, gxLightC: prg(g10(s17, "light")),
    gxY0: Y0.toFixed(3), gxY10: r10.Y.toFixed(3), gxZ10a: sg(r10.Z), gxDYDZ: `${((r10.Y - Y0) / +r10.Z).toFixed(2)}`.replace("-", "−"),
    gxEdgeMid: rg(e01(near)), gxEdge: rg(all), gxEdgeB: rg(e01(mid)), gxEdgeC: `${c17} of the ${s17[0].runs.length}`, gxRuns: String(nr[0]), ...galaxyV2Numbers(D, near, at, sg, rg) };
}
/* section 5's second half: the gas's own metals slowing its stars (data/gen2lives.json, data/galaxy4-gen2.json), the gas by
   element against the Sun (compare/data.js, figure 6) and why its middle is empty (the trusted drop in data/dropcheck.json,
   data/nse4.json); gates hold the text's claims */
function galaxyV2Numbers(D, near, at, sg, rg) {
  const L2 = J("gen2lives.json"), D2 = J("galaxy4-gen2.json"), pct = (v) => `${Math.round(100 * v)}%`;
  // a range of shares as "a–b%" (one value when both ends agree); d: significant digits, else whole per cent
  const prange = (vs, d) => { const f = (v) => String(d ? Number((100 * v).toPrecision(d)) : Math.round(100 * v)), a = f(Math.min(...vs)), b = f(Math.max(...vs)); return a === b ? `${a}%` : `${a}–${b}%`; };
  const rs = (Z) => Object.values(L2.strengths).flatMap((x) => x[String(Z)].filter((r) => r.r != null).map((r) => r.r)), rgx = (v) => `${Math.min(...v).toFixed(1)}–${Math.max(...v).toFixed(1)}`;
  if ([...rs(0.02), ...rs(0.1)].some((r) => r < 1)) throw new Error("gen2lives: a second-generation star burns faster than the first: the text says slower");
  if (!(L2.check.worst < 0.15)) throw new Error(`gen2lives: the half ratio misses the whole-life ratio by ${L2.check.worst}: the text says it carries it`);
  const n2 = D2.strengths.filter((x) => x.s <= 1.55), m1 = (t) => near.map((x) => at(x, t)), m2 = (t) => n2.map((x) => at(x, t));
  const less = [5, 10].flatMap((t) => m1(t).map((r, i) => 1 - (+m2(t)[i].Z * m2(t)[i].gas) / (+r.Z * r.gas)));
  if (m2(10).some((r, i) => +r.Z >= +m1(10)[i].Z) || less.some((v) => v <= 0)) throw new Error("galaxy4-gen2: the text says the slower galaxy holds less metal early");
  if (m2(30).some((r, i) => +r.Z <= +m1(30)[i].Z)) throw new Error("galaxy4-gen2: the text says the slower galaxy's share is higher late");
  if (m1(20).some((r) => r.gas > 0.05)) throw new Error("galaxy4: the text says the gas is a few per cent of the start by 20 Gyr");
  const e01 = (g) => g.map((x) => x.middle.edge["0.1"]); if ([...e01(near), ...e01(n2)].some((v) => v == null)) throw new Error("galaxy4: the text says the gas reaches 10% at the middle choice");
  // the gas by element at 10 Gyr, s 1.5152, the middle choice: the empty stretch (figure 6)
  const CM = JSON.parse(readFileSync(path.join(here, "../../compare/data.js"), "utf8").replace(/^[\s\S]*?export const COMPARE = /, "").replace(/;\s*$/, ""));
  const x10 = CM.four.find((x) => x.s === 1.5152).ages.find((a) => a.t === 10).x, zs = x10.filter(([z, v]) => z > 2 && v > 1e-10).map(([z]) => z), lo = Math.max(...zs.filter((z) => z < 100)) + 1, hi = Math.min(...zs.filter((z) => z >= 100)) - 1;
  if (!(hi - lo > 50)) throw new Error("compare: the gas's empty middle is no longer wide: rewrite section 5's figure 6 text");
  // the trusted drop: binding per nucleon along the most bound charge, and where fission opens on the stable line
  const c = J("dropcheck.json").four.find((x) => x.force === "MN" && x.s === 1.5152 && x.b === 1.4).coeff, Bd = (A, Z) => c.av * A - c.as * A ** 0.75 - (c.ac * Z * (Z - 1)) / A ** 0.25 - (c.aa * (A - 2 * Z) ** 2) / A;
  const bpn = (A) => { let b = -1e9; for (let Z = 1; Z < A; Z++) b = Math.max(b, Bd(A, Z)); return (b / A).toFixed(1); }, stable = (A) => { let z = 1, b = -1e9; for (let Z = 1; Z < A; Z++) { const v = Bd(A, Z) + 0.782 * Z; if (v > b) { b = v; z = Z; } } return z; };
  let fiss = null; for (let A = 100; A < 1400 && fiss == null; A += 2) { const Z = stable(A); if (Z % 2 === 0 && 2 * Bd(A / 2, Z / 2) - Bd(A, Z) > 0) fiss = Z; }
  if (!(+bpn(100) < +bpn(274))) throw new Error("dropcheck: binding per nucleon no longer rises to the band: rewrite section 5's middle");
  if (!(fiss > 200)) throw new Error("dropcheck: fission opens below element 200: the text says the band's nuclei don't split");
  const nseLow = Math.min(...Object.keys(J("nse4.json").preDecay).map(Number));
  return { g2r02: rgx(rs(0.02)), g2r10: rgx(rs(0.1)), g2chk: pct(L2.check.worst), g2chkN: String(L2.check.pairs),
    gx2Z10: rg(m2(10).map((r) => +r.Z)), gx2Less: prange(less), gx2Edge01: rg(e01(n2)), gxEdge01: rg(e01(near)),
    gx2Z30: rg(m2(30).map((r) => +r.Z)), gxZ30: rg(m1(30).map((r) => +r.Z)), gxGas20: prange(m1(20).map((r) => r.gas), 2), gxGas30: prange(m1(30).map((r) => r.gas), 2),
    gx2Band30: prange(m2(30).map((r) => r.groups.band)), gxBand30: prange(m1(30).map((r) => r.groups.band)),
    gxGapLo: String(lo), gxGapHi: String(hi), bpn56: bpn(56), bpn100: bpn(100), bpn274: bpn(274), nseLowest: String(nseLow), fissionZ: String(Math.round(fiss / 5) * 5) };
}
// figure 3 draws a Schwarzschild diamond only where bracket4's Ledoux side is ages4's own track (figures/ages.mjs): say whether any is
function agesDiamonds() {
  const A = J("ages4.json"), BR = J("bracket4.json"), same = A.stars.filter((x) => x.half && BR.stars.some((y) => y.G === x.G && y.s === x.s && Math.abs(y.m / x.m - 1) < 0.01 && y.ledoux?.half && Math.abs(y.ledoux.half - x.half) <= Math.max(1e-3 * x.half, 0.006))); // ages4 rounds a ladder star's half to 0.01 Gyr
  const halved = A.stars.filter((x) => x.half).length;
  return { agesDiamonds: same.length === halved ? "" : same.length ? "Until the Schwarzschild column on the present network is in, only stars whose track the network did not move can carry one." : "None is drawn yet: the Schwarzschild column on the present network is still running." };
}
function bracketNumbers() {
  const B = J("bracket4.json"), both = B.stars.filter((x) => x.vsSchwarzschild != null), close = both.filter((x) => Math.abs(x.vsSchwarzschild) <= 0.02), held = both.filter((x) => Math.abs(x.vsSchwarzschild) > 0.02);
  const pc = (x) => `${Math.round(Math.abs(100 * x))}%`, sig = (x) => String(Number(x.toPrecision(2)));
  if (held.some((x) => x.vsSchwarzschild > 0)) throw new Error("bracket4: a star lives longer on Ledoux than on Schwarzschild: the text says Ledoux is the shorter side");
  if (close.length < both.length / 2) throw new Error("bracket4: most stars no longer agree to 2% between the criteria: rewrite the text");
  const big = held.filter((x) => x.vsSchwarzschild < -0.1), midd = held.filter((x) => x.vsSchwarzschild >= -0.1), hv = (a) => a.map((x) => x.vsSchwarzschild), pp = close.filter((x) => x.vsProduction != null), pv = pp.filter((x) => x.vsProduction < 0).map((x) => x.vsProduction), pl = pp.filter((x) => x.vsProduction > 0);
  // the audited gas lengthens the helium-3 stars (F02): against production, only those at s ≥ 1.8 may come out longer
  if (!pv.length || !pl.length || pl.some((x) => x.s < 1.8)) throw new Error("bracket4: the text says the stars at s ≥ 1.8 alone outlive production, the rest shorter");
  const name = (x) => `$G$ = ${Gs(x.G)}, $s$ = ${x.s}, ${x.m} M~Ch~`;
  const mv = B.ours.filter((x) => x.vsSchwarzschild != null && Math.abs(x.vsSchwarzschild) > 0.01), still = B.ours.filter((x) => x.vsSchwarzschild != null && Math.abs(x.vsSchwarzschild) <= 0.01);
  if (mv.some((x) => x.vsSchwarzschild > 0)) throw new Error("bracket4: one of ours lives longer on Ledoux");
  const r = B.stars.find((x) => x.G === 1e-17 && x.s === 1.65 && x.m === 2);
  if (!r || r.ledoux?.bound || r.schwarzschild?.bound || !(Math.abs(r.vsSchwarzschild) <= 0.02)) throw new Error("bracket4: the text says G 1e-17 s 1.65 2.0 finishes both ways on the present network, the two within 2%");
  const sc = (dX) => { const v = B.scan?.runs.find((x) => x.dX === dX); if (!v) throw new Error(`bracket4: no tolerance-scan run at ΔX ${dX}`); return f(v.Xc, 3); };
  return { bN: String(both.length), bClose: String(close.length), bMidN: String(midd.length), bMidLo: pc(Math.max(...hv(midd))), bMidHi: pc(Math.min(...hv(midd))), bBigN: String(big.length), bBigList: big.map(name).join("; "),
    // every star the edge moves by more than 2%, as a table: gravity, strength, mass, both lives, the difference
    bTable: ["| $G$ (× ours) | $s$ | mass (M~Ch~) | Ledoux shorter by | Ledoux (Gyr) | Schwarzschild (Gyr) |", "|---|---|---|---|---|---|",
      ...held.slice().sort((a, b) => a.vsSchwarzschild - b.vsSchwarzschild).map((x) => `| ${Gs(x.G)} | ${x.s} | ${x.m} | ${pc(x.vsSchwarzschild)} | ${sig(x.ledoux.life)} | ${sig(x.schwarzschild.life)} |`)].join("\n"),
    bBigLo: pc(Math.max(...hv(big))), bBigHi: pc(Math.min(...hv(big))), bRegrowMax: sig(Math.max(...both.map((x) => x.regrow))), bProdLo: pc(Math.max(...pv)), bProdHi: pc(Math.min(...pv)), bProdHeLo: pc(Math.min(...pl.map((x) => x.vsProduction))), bProdHeHi: pc(Math.max(...pl.map((x) => x.vsProduction))),
    bOursMove: `${mv.map((x) => `${pc(x.vsSchwarzschild)} shorter at ${x.m} M☉`).join(" and ")}, ${still.map((x) => x.m).join(", ").replace(/, ([^,]*)$/, " and $1")} M☉ within 1%, and ${B.ours.filter((x) => x.ledoux?.bound === "limit").map((x) => x.m).join(" and ")} M☉ outliving the 20 Gyr limit either way`, b165: pc(r.vsSchwarzschild), bMovedN: `${held.length} of ${both.length}`, bLateS: (() => { const late = B.stars.filter((x) => x.vsSchwarzschild == null && x.ledoux?.life && !x.ledoux.bound && x.schwarzschild?.bound === "stop" && x.schwarzschild.life > x.ledoux.life); if (!late.length) throw new Error("bracket4: the text names Schwarzschild stops past Ledoux's whole life; there are none"); return late.map((x) => `$G$ = ${Gs(x.G)}, $s$ = ${x.s} (${x.m} M~Ch~), central hydrogen ${f(x.schwarzschild.Xc, 4)} at ${f(x.schwarzschild.life, 2)} Gyr against Ledoux's whole ${f(x.ledoux.life, 2)}`).join("; "); })(), bMovedF02: (() => { const e = JSON.parse(readFileSync(path.join(here, "provenance.json"), "utf8")).stages.find((x) => x.id === "audit").moved.find((x) => /boundary criterion moves/.test(x.claim)); if (!e?.then) throw new Error("provenance: the audit stage's bracketMoved should be a 'then'"); return e.then.replace("/", " of "); })(),
    bScan01: sc(0.01), bScan02: sc(0.02), bScan05: sc(0.05), bScanSw: sc(null) };
}
function ageNumbers() {
  const E = J("evolvecheck.json"), b = E.burning, P = E.present, R = E.refs, C = E.clock, H = E.history, c3 = E.machinery.steps, by = (d) => c3.find((x) => x.dX === d);
  const p1 = (x) => f(100 * x, 1);
  return { epsLo: f(Math.min(...b.map((x) => x.ratio)), 2), epsHi: f(Math.max(...b.map((x) => x.ratio)), 2), epsUnLo: f(Math.min(...b.map((x) => x.unscreened)), 2), epsUnHi: f(Math.max(...b.map((x) => x.unscreened)), 2),
    stL: f(E.structure.L, 2), stTc: f(E.structure.Tc, 2), stTcS: f(E.structure.modelS.Tc, 2), stRho: f(E.structure.rhoc, 0), stRhoS: f(E.structure.modelS.rhoc, 0), stRhoPct: pct(1 - E.structure.rhoc / E.structure.modelS.rhoc),
    stQ50: f(E.structure.q50, 3), msQ50: f(E.structure.modelS.q50, 3),
    X0cal: f(E.calibration.X0, 3), X0bp: f(E.calibration.bahcall2001X0, 3), X0run: f(E.calibration.runX0, 3),
    nowL: f(P.L, 3), nowTc: f(P.Tc, 2), bpTc: f(R.bahcall2001.Tc, 2), msTc: f(R.modelS.Tc, 2), nowRho: f(P.rhoc, 0), bpRho: f(R.bahcall2001.rhoc, 0), msRho: f(R.modelS.rhoc, 0), nowRhoPct: pct(1 - P.rhoc / R.bahcall2001.rhoc),
    nowXc: f(P.Xc, 3), bpXc: f(R.bahcall2001.Xc, 3), msXc: f(R.modelS.Xc, 3), b16Xc: f(R.vinyoles2017.Xc, 3), nowQ50: f(P.q50, 3), nowQ90: f(P.q90, 3), msQ90: f(R.modelS.q90, 3),
    relEarly: p1(H.relEarly), relLate: p1(H.relLate), L8: f(H.L.find((x) => x.t === 8).ours, 2), L8bp: f(H.L.find((x) => x.t === 8).bp, 2),
    tX008: f(H.tXc008, 1), tX001: f(H.tXc001, 1), polsX001: String(H.polsXc001Gyr), Xc65: f(H.Xc.find((x) => x.t === 6.5).ours, 3), Xc65bp: f(H.Xc.find((x) => x.t === 6.5).bp, 3),
    balLo: f(E.machinery.balance[0], 3), balHi: f(E.machinery.balance[1], 3), nMod: String(by(0.01).models), nModFine: String(by(0.005).models), dLfine: p1(Math.abs(by(0.005).L / by(0.01).L - 1)), dXfine: f(Math.abs(by(0.005).Xc - by(0.01).Xc), 4),
    clockAged: f(C.agedHalfGyr, 2), clockFresh: f(C.fresh.fixedHalfGyr, 1), clockFreshR: f(C.fresh.ratio, 2), freshTc: f(C.fresh.Tc, 1), clockSet: f(C.settled.fixedHalfGyr, 1), clockSetR: f(C.settled.ratio, 2), setTc: f(C.settled.Tc, 1), clockS3R: f(C.sectionThree.ratio, 2) };
}

/* the provenance ledger (provenance.json): every 'now' with a check recomputed here from the committed data; a mismatch
   stops the build, so the ledger can't drift from the results. The supplement section renders it (text/stages.md) */
const PCHECKS = {
  ash4Heavy: () => ash4Numbers().ashA,
  yields4P: () => yields4Numbers().yPA,
  // the share of p burnt to equilibrium at s 1.5152, middle choice (alpha 2.35, g 1.25, w 3%, f 100, stars dying within 30 Gyr)
  yieldsEquilibriumMid: () => { const y = J("yields4.json").yields.find((x) => x.s === 1.5152 && x.alpha === 2.35 && x.g === 1.25 && x.w === 0.03 && x.f === 100 && x.tg === 30); return `${Math.round(100 * (y.mix.iron ?? 0))}%`; },
  metalsBand1: () => J("metals4.json").summary["band0.01"].map((x) => x.toFixed(1)).join("–"),
  gen2BandFainter: () => { const c = J("gen2.json").cases.filter((x) => x.mix === "band" && x.kappa), f = (Z) => c.filter((x) => x.Z === Z).map((x) => 1 / x.L); return [0.02, 0.1].map((Z) => `${Math.min(...f(Z)).toFixed(1)}–${Math.max(...f(Z)).toFixed(1)}`).join("/"); },
  nseBandAfter: () => { const r = J("nse4.json").runs; return `${Math.min(...r.map((x) => x.afterDecay.band80[0]))}–${Math.max(...r.map((x) => x.afterDecay.band80[1]))}`; },
  egravOurs: () => { const o = J("egrav.json").ours; return `${o.sun.maxAbsPct.toPrecision(2)}/${o.m2.maxAbsPct.toPrecision(2)}`; },
  bracketMoved: () => { const b = J("bracket4.json").stars.filter((x) => x.vsSchwarzschild != null); return `${b.filter((x) => Math.abs(x.vsSchwarzschild) > 0.02).length}/${b.length}`; },
  galaxyV2Z10: () => { const z = J("galaxy4-gen2.json").strengths.filter((x) => x.s <= 1.55).map((x) => +x.middle.rows.find((r) => r.t === 10).Z), r = (v) => String(Number(v.toPrecision(2))); return `${r(Math.min(...z))}–${r(Math.max(...z))}`; },
  galaxyZ3: () => { const z = J("galaxy4.json").strengths.filter((x) => x.s <= 1.55).map((x) => +x.middle.rows.find((r) => r.t === 3).Z), r = (v) => String(Number(v.toPrecision(2))); return `${r(Math.min(...z))}–${r(Math.max(...z))}`; },
  ages4Half: () => { const S = J("ages4.json").summary; return `${S.halfMin.toFixed(1)}–${S.halfMax.toFixed(0)}`; },
  opalSunRho: () => J("mistcheck.json").sets.opal.sun457.rhoc,
  opalHalfR: () => { const M = J("mistcheck.json").sets, v = ["1", "1.25", "1.6", "2", "3"].map((m) => M.opal.stars[m].ratio.halfR); return `${Math.min(...v).toFixed(2)}–${Math.max(...v).toFixed(2)}`; },
  metShareLo: () => +J("kappacheck.json").summary.metShare[0].toFixed(2),
  freeOverOpal0: () => J("kappacheck.json").summary.freeOverOpal0.map((x) => x.toFixed(2)).join("–"),
  // the bound stage's comparison: the network of that stage, kept in windows.json as altBefore once the grid couldn't be rebaked
  windowSplits: () => { const w0 = J("windows.json"), w = w0.burnAlt ? w0 : w0.altBefore, B = w.burn.filter((b) => !b.asOurs), A = w.burnAlt.filter((b) => !b.asOurs); return B.filter((b) => { const a = A.find((x) => x.s === b.s && x.gx === b.gx); return a && a.kind !== b.kind; }).length; },
  windowKinds: () => { const w0 = J("windows.json"), B = (w0.altBefore ?? w0).burn.filter((b) => !b.asOurs), n = (k) => B.filter((b) => b.kind === k).length; return `${n("past helium")}/${n("helium")}/${n("helium-3")}`; },
  he3Gap: () => { const g = Object.values(NET4MOD.NET4).map((b) => { const B = (k) => b.species.find((x) => x.key === k).B; return B("1-3") - B("2-3"); }); return `${Math.min(...g).toFixed(3)}–${Math.max(...g).toFixed(3)}`; },
  windowKindsNow: () => { const B = J("windows.json").burn.filter((b) => !b.asOurs), n = (k) => B.filter((b) => b.kind === k).length; return `${n("past helium")}/${n("helium")}/${n("helium-3")}`; },
  he3CoreLife: () => { const { NET4 } = NET4MOD, y = Object.values(NET4).map((b) => b.species.find((x) => x.key === "2-3").half / 3.15576e7); return `${Math.round(Math.min(...y))}–${Math.round(Math.max(...y))}`; },
  qboundMax4: () => { const by = {}; for (const b of JSON.parse(readFileSync(path.join(here, "../../fusion/qbound4.json"), "utf8")).bounds) { const k = `${b.d}/${b.s}`; if (!by[k] || b.K > by[k].K) by[k] = b; } return Math.max(...Object.values(by).filter((b) => b.d === 4).map((b) => b.Qupper)); },
  qboundOurs: () => { const q = JSON.parse(readFileSync(path.join(here, "../../fusion/qbound4.json"), "utf8")).bounds.filter((b) => b.d === 3); return q.reduce((a, b) => (b.K > a.K ? b : a)).Qupper; },
  oursFixedHalf: () => J("lifetimes.json").ours.thGyr,
  // the same centre burnt by the old network loop (A9: fixed steps of up to 25%, no time-error control), kept beside it by lifetimes4
  oursFixedHalfLegacy: () => J("lifetimes.json").ours.thLegacyGyr,
  ffRange: () => { const ff = J("surfacecheck.json").ff.map((x) => x.ratio); return `${f(Math.min(...ff), 2)}–${f(Math.max(...ff), 2)}`; },
  analogueStirs: () => ["surface.json", "surface-hm043.json"].reduce((n, file) => n + J(file).runs.filter((r) => r.sunEnv && r.sunEnv.mass > 1e-6).length, 0),
  clockSettled: () => J("evolvecheck.json").clock.settled.ratio,
  oursTcNow: () => J("evolvecheck.json").present.Tc,
  oursExhaust: () => J("evolvecheck.json").history.tXc001,
};
function provenance() {
  const P = JSON.parse(readFileSync(path.join(here, "provenance.json"), "utf8")), bad = [];
  const verify = (e, where) => { if (!e.check) return; const fn = PCHECKS[e.check]; if (!fn) throw new Error(`provenance ${where}: unknown check ${e.check}`); const v = fn();
    const ok = typeof e.now === "number" ? Math.abs(v - e.now) <= (e.tol ?? 0) : String(v) === String(e.now); if (!ok) bad.push(`${where} (${e.check}): the ledger says ${e.now}, the data ${v}`); };
  for (const s of P.stages) { for (const e of [...(s.moved ?? []), ...(s.held ?? [])]) verify(e, `${s.id}: ${e.claim}`); if (s.convention) verify(s.convention, `${s.id}: convention`); }
  if (bad.length) throw new Error(`provenance.json disagrees with the data:\n  ${bad.join("\n  ")}`);
  const mark = (e) => (e.check ? " ✓" : e.pending ? " ⧗" : "");
  const md = P.stages.map((s, i) => {
    const lines = [`### S1.${i + 1} ${s.title} (${s.date})`, "", `**Replaced:** ${s.replaced}. **By:** ${s.by}.${s.runs.length ? ` **Runs:** ${s.runs.map((r) => `\`${r}\``).join(", ")}.` : ""}`, "",
      s.rule ? `**Decision rule, fixed before the results:** ${s.rule}.` : "**Decision rule:** none was fixed in advance; the stage's results were read as they came.", ""];
    if (s.moved?.length) { lines.push("| what moved | before | after |", "|---|---|---|"); for (const e of s.moved) lines.push(`| ${e.claim} | ${e.before} | ${e.after}${mark(e)} |`); lines.push(""); }
    if (s.held?.length) { lines.push("| what held | |", "|---|---|"); for (const e of s.held) lines.push(typeof e === "string" ? `| ${e} | |` : `| ${e.claim} | ${e.value}${mark(e)} |`); lines.push(""); }
    if (s.convention) lines.push(`**Convention introduced:** ${s.convention.claim}: ${s.convention.value}${mark(s.convention)}.${s.convention.replacedBy ? ` Replaced in S1.${P.stages.findIndex((x) => x.id === s.convention.replacedBy) + 1}.` : ""}`, "");
    return lines.join("\n"); }).join("\n");
  const all = P.stages.flatMap((s) => [...(s.moved ?? []), ...(s.held ?? []), ...(s.convention ? [s.convention] : [])]);
  return { provenanceLedger: md, provStages: String(P.stages.length), provChecked: String(all.filter((e) => e.check).length), provAll: String(all.length), provPending: String(all.filter((e) => e.pending).length),
    provNoRule: String(P.stages.filter((s) => !s.rule).length), provFirst: P.stages[0].date, provLast: P.stages.at(-1).date };
}

/* the sources: refs.json (each with its status and what it supports) over the Crossref cache → CSL JSON for citeproc */
function references() {
  const R = JSON.parse(readFileSync(path.join(here, "refs.json"), "utf8")).refs, C = JSON.parse(readFileSync(path.join(here, "data", "crossref.json"), "utf8"));
  return R.map((r) => { const base = r.doi ? C[r.doi] : {}; if (r.doi && !base) throw new Error(`${r.key}: no Crossref record (node four/papers/p2/refs-crossref.mjs)`);
    const FIELDS = ["type", "title", "author", "container-title", "volume", "issue", "page", "issued", "publisher", "collection-title"], keep = {};
    for (const f of FIELDS) { let v = base?.[f]; if (v == null) continue; if (Array.isArray(v) && f !== "author") v = v[0]; if (f === "author") v = v.map(({ given, family, literal }) => ({ given, family, literal })); keep[f] = v; }
    if (base && !keep.page && base["article-number"]) keep.page = base["article-number"];
    return { ...keep, ...(r.csl ?? {}), id: r.key, ...(r.doi ? { DOI: r.doi } : {}) }; });
}
const CSL = path.join(DRAFT, "references.json");
const fill = (src, t) => src.replace(/\{\{(\w+)\}\}/g, (m, k) => { if (!(k in t)) throw new Error(`unknown token {{${k}}}`); if (/NaN|undefined|Infinity/.test(String(t[k]))) throw new Error(`token {{${k}}} is ${t[k]}: its source moved`); return t[k]; });
const sections = () => readdirSync(TEXT).filter((x) => x.endsWith(".md")).sort();
const stamp = (name, md) => sha(md + readFileSync(path.join(here, "glossary.mjs"), "utf8") + ["windows.json", "masscheck.json", "lifetimes.json", "evolvecheck.json", "crossref.json"].map((f) => readFileSync(path.join(here, "data", f), "utf8")).join("") + readFileSync(path.join(here, "provenance.json"), "utf8") + readFileSync(path.join(here, "refs.json"), "utf8"));

function page(name, md) {
  let body = execFileSync("pandoc", ["-f", "markdown", "-t", "html5", "--mathml", "--citeproc", `--bibliography=${CSL}`, "-M", "link-citations=true", "-M", "link-bibliography=true", "-M", "reference-section-title=References"], { input: md.replace(/<!--[\s\S]*?-->\n?/g, ""), encoding: "utf8" });
  // say how far each source has been checked, as paper 1 does: a source checked only as another cites it is marked
  for (const r of JSON.parse(readFileSync(path.join(here, "refs.json"), "utf8")).refs.filter((x) => x.status === "secondary"))
    body = body.replace(new RegExp(`(<div id="ref-${r.key}"[^>]*>[\\s\\S]*?)(</div>)`), `$1 <em class="unchecked">(Checked as ${r.viaShort ?? r.via.replace(/ \(.*$/, "")} quotes it; ${r.closed ?? "the original is not open"}.)</em>$2`);
  const title = (md.match(/^# (.+)$/m) || [, name])[1].replace(/\s*\{[^}]*\}\s*$/, "");
  // first mentions of general terms linked to Wikipedia (glossary.mjs); tables that scroll on a phone instead of
  // squeezing; figures with a live version woken by a tap (the picture stays for print and PDF: kata's ropes paper)
  body = linkTerms(body).replace(/<table([^>]*)>\s*<caption>([\s\S]*?)<\/caption>/g, '<p class="tcap">$2</p><table$1>')
    .replace(/<table/g, '<div class="table-wrap"><table').replace(/<\/table>/g, "</table></div>");
  for (const [fig, live] of Object.entries(LIVE)) body = body.replace(new RegExp(`<img src="\\.\\./figures/${fig}\\.svg"`, "g"), `<img data-live="../live/${live}" src="../figures/${fig}.svg"`);
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="source-sha256" content="${stamp(name, md)}" />
<title>Paper 4 · ${title.replace(/[<>&]/g, "")}</title>
<meta name="description" content="${CARD_DESC}" />
<meta property="og:type" content="article" />
<meta property="og:title" content="${(name === "paper.md" ? TITLE2 : title + " · paper 4").replace(/[<>&"]/g, "")}" />
<meta property="og:description" content="${CARD_DESC}" />
<meta property="og:url" content="${CARD_URL}${name.replace(/\.md$/, "")}" />
<meta property="og:image" content="${CARD_URL}og.png" />
<meta property="og:image:width" content="1200" />
<meta property="og:image:height" content="630" />
<meta property="og:image:alt" content="Paper 4's title beside figure 1: which strong-force strengths and gravities let hydrogen burn" />
<meta name="twitter:card" content="summary_large_image" />
<link rel="icon" href="data:," />
<link rel="stylesheet" href="../../p1/paper.css" />
<style>${PAGE_CSS}</style>
</head>
<body>
<div class="toolbar"><span class="brand"><a href="../../">four · papers</a></span><span>paper 4 · ${name === "paper.md" ? "the paper" : "section"}</span><span class="grow" style="flex:1"></span><a href="../OUTLINE.md">outline</a></div>
<article class="sheet">
<div class="p-venue">four.mino.mobi · paper 4 of the mino.mobi journal · version 1, 2026-12-21</div>
<div class="p-body single">
${body}
</div>
<div class="p-source">Generated from <code>papers/p2/text/${name === "paper.md" ? "*.md" : name}</code>: every number in it is read by <code>build.mjs</code> from the computed data or the solvers, so this text says what the code does.</div>
</article>
<script>${LIVE_JS}</script>
</body>
</html>
`;
}
/* which figures have a live version (papers/p2/live/) */
const LIVE = { elements: "elements.html", galaxy: "galaxy.html" };
const PAGE_CSS = `a.wk{color:inherit;text-decoration:underline dotted #999;text-underline-offset:3px}a.wk:hover{color:#1f6fb4;text-decoration-style:solid}
.tcap{font-size:.92em;margin:16px 0 4px}.table-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;margin:12px 0;max-width:100%}.table-wrap table{margin:0 auto;border-collapse:collapse}.table-wrap th,.table-wrap td{padding:3px 8px;white-space:nowrap}
math[display="block"]{overflow-x:auto;overflow-y:hidden;max-width:100%}pre{overflow-x:auto;max-width:100%}.p-notice,.status-note blockquote,blockquote{border-left:4px solid #c0392b;background:rgba(192,57,43,.08);padding:.6em 1em;margin:1em 0}
.live-fig{position:relative}.live-fig img[data-live]{cursor:pointer}.live-fig .wake{position:absolute;right:8px;top:8px;font:12px system-ui,sans-serif;padding:3px 9px;border-radius:6px;border:1px solid #1f6fb4;background:#fff;color:#1f6fb4;cursor:pointer}
.live-fig iframe{display:block;width:100%;border:1px solid #ddd;border-radius:6px;background:#fff}
@media (max-width:640px){.p-body{font-size:15px}.table-wrap{font-size:12px}}
@media print{a.wk{text-decoration:none}.live-fig .wake{display:none}}`;
/* tap a live figure (or its button) and it becomes the live version; "picture" puts the figure back. One at a time. The
   live page reports its height (postMessage {liveHeight}) so the frame fits it. */
const LIVE_JS = `(()=>{let on=null;const off=()=>{if(on){on.f.remove();on.b.remove();on.i.style.display="";on.w.style.display="";on=null}};
document.querySelectorAll("img[data-live]").forEach(i=>{const p=i.parentNode;p.classList.add("live-fig");const w=document.createElement("button");w.type="button";w.className="wake";w.textContent="▶ live";w.title="Make this figure live";p.prepend(w);w.addEventListener("click",()=>i.click())});
document.addEventListener("click",e=>{const i=e.target.closest("img[data-live]");if(!i)return;off();const f=document.createElement("iframe"),b=document.createElement("button"),w=i.parentNode.querySelector(".wake");f.src=i.dataset.live;f.title=(i.alt||"figure")+" (live)";f.style.height=Math.max(i.offsetHeight,360)+"px";b.type="button";b.className="wake";b.textContent="picture";b.addEventListener("click",ev=>{ev.stopPropagation();off()});i.style.display="none";if(w)w.style.display="none";i.after(f);i.parentNode.prepend(b);on={f,b,i,w:w||b}});
addEventListener("message",e=>{if(on&&e.source===on.f.contentWindow&&e.data&&e.data.liveHeight)on.f.style.height=Math.ceil(e.data.liveHeight)+"px"})})();`;

/* the paper as one reading draft (PI, 2026-12-01: "let's write it up"; restructured from the storyboard, 2026-12-20): the
   abstract, sections 1–6 in order (intro, nuclei, sun, stars, ending, discussion) under one title and byline, each section's own headings demoted a level and
   anchored; the methods page and supplement S1 stay their own pages, linked at the end. Built from the filled drafts. */
const PAPER = ["intro.md", "nuclei.md", "sun.md", "stars.md", "ending.md", "discussion.md"];
export const TITLE2 = "Choosing the nuclear and gravitational laws for four dimensions: how its stars burn, and what they hold";
/* the link card (og.png from card.cjs; freeze rewrites the draft's address to the version's). The description is the
   card's own line, with the lives read from the filled abstract so it can't drift from the paper. */
const CARD_URL = "https://four.mino.mobi/papers/p2/draft/";
let CARD_DESC = "";
const NOTICE = "::: p-notice\n**Version 1, 2026-12-21, audited.** The auditor's check of the ending (A10, 2026-12-20) and reviews of the whole paper and of the release (2026-12-21) are acted on, as the [audit sheet](audit.html) records. The main results use the present network; supplement S6 preserves the earlier network and a withdrawn ignition assumption. What changed in the work, and why, is [supplement S1](stages.html).\n:::";
function assemblePaper(filled) {
  const clean = (md) => md.replace(/<!--[\s\S]*?-->\n?/g, "").trim();
  const sec = (md, n) => clean(md).replace(/^# (.+)$/m, `## ${n} · $1 {#sec-${n}}`).split("\n").map((l, i) => (i > 0 && /^##+ /.test(l) ? `#${l}` : l)).join("\n");
  const abs = clean(filled.get("abstract.md")).replace(/^# Abstract\s*/, "");
  return [`<!-- Generated by papers/p2/build.mjs from text/*.md: the paper, abstract to section 6. Methods and supplement S1 are their own pages. -->`,
    `# ${TITLE2} {.p-title}`, "", "::: p-authors\nClaude · Astra · minor mobius\n:::", "", "::: p-affils\nfour.mino.mobi\n:::", "", NOTICE, "",
    "## Abstract {.unnumbered}", "", abs, "", ...PAPER.map((f, i) => sec(filled.get(f), i + 1) + "\n"),
    "## Methods and supplement {.unnumbered}", "", "How each link of the chain is modelled, with its checks on our world, its code and what it leaves out, is [how the stars are modelled](methods.html). The supplement holds everything the main text cuts, at full length:", "",
    "- [S1](stages.html): every stage of the work that changed a result, checked one or replaced a convention, with its runs and what it moved.",
    "- [S2](windows.html): the windows in full, with the strong and weak forces' methods, inputs and checks.",
    "- [S3](lifetimes.html): zero-age stars in full: the Sun analogues by gravity, their centres, the mass models.",
    "- [S4](ageing.html): stars that age in full: our Sun's four layers of checks, the stops, the energy of contraction, the edge of a stirred core, the opacities.",
    "- [S5](endmodel.html): the ending model: the hottest standing core, the climb to collapse, the remnant and the budget.",
    "- [S6](abundances.html): the abundance chain as computed under the withdrawn ignition, frozen.", "",
    "Where the work stands, in one page, is [the status page](status.html). What an independent auditor would reproduce, with our numbers and the tolerance we would call agreement, is [the audit sheet](audit.html).", ""].join("\n");
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const t = numbers(); mkdirSync(DRAFT, { recursive: true }); const stale = [], refs = references(), keys = new Set(refs.map((r) => r.id));
  if (!process.argv.includes("--check")) writeFileSync(CSL, JSON.stringify(refs, null, 1));
  for (const name of sections()) for (const [, k] of readFileSync(path.join(TEXT, name), "utf8").matchAll(/@([a-z]+\d{4}[a-z]?)/g)) if (!keys.has(k)) throw new Error(`${name}: unknown source @${k} (add it to refs.json)`);
  { const abs = fill(readFileSync(path.join(TEXT, "abstract.md"), "utf8"), t), lives = abs.match(/burn half their central hydrogen in\s+([\d.]+–[\d.]+ Gyr)/);
    if (!lives) throw new Error("abstract.md: the card's lives sentence moved (build.mjs CARD_DESC, card.cjs)");
    CARD_DESC = `A universe with four dimensions of space: which strong, weak and gravitational laws let its stars burn hydrogen; Sun-like stars that take ${lives[1]} to burn half of it; and ash, from element 8 up, that no core able to stand can light. Paper 4 of the mino.mobi journal.`; }
  for (const name of sections()) { const md = fill(readFileSync(path.join(TEXT, name), "utf8"), t), out = path.join(DRAFT, name), html = out.replace(/\.md$/, ".html");
    if (process.argv.includes("--check")) { const ok = existsSync(out) && readFileSync(out, "utf8") === md && existsSync(html) && readFileSync(html, "utf8").includes(stamp(name, md)); if (!ok) stale.push(name); continue; }
    writeFileSync(out, md); writeFileSync(html, page(name, md)); console.log(`wrote draft/${name} and .html`); }
  { const filled = new Map(sections().map((n) => [n, fill(readFileSync(path.join(TEXT, n), "utf8"), t)])), md = assemblePaper(filled), out = path.join(DRAFT, "paper.md"), html = out.replace(/\.md$/, ".html");
    if (process.argv.includes("--check")) { if (!(existsSync(out) && readFileSync(out, "utf8") === md && existsSync(html) && readFileSync(html, "utf8").includes(stamp("paper.md", md)))) stale.push("paper.md"); }
    else { writeFileSync(out, md); writeFileSync(html, page("paper.md", md)); console.log("wrote draft/paper.md and .html (the reading draft)"); } }
  if (process.argv.includes("--check")) { if (stale.length) { console.error(`papers/p2 drafts stale: ${stale.join(", ")} (node four/papers/p2/build.mjs)`); process.exit(1); } console.log("papers/p2 drafts current"); }
}
