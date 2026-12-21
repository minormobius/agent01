/* W2's values: every number the paper takes from a computation, by name. text.md carries {{name}} tokens and the build
   fills them from here. kata's come from ../../wing4/data (trefftz4.py, line4.py); ana's planform numbers from
   ../../wing4/data/p2-ana.json, a copy of ana/wing4/data/p2.json on claude/epic-mayer-y28tpl. Numbers quoted from
   other people's work are literals in text.md. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const here = path.dirname(fileURLToPath(import.meta.url)), D = path.join(here, "../../wing4/data"), J = (f) => JSON.parse(fs.readFileSync(path.join(D, f), "utf8"));
const f2 = (x) => x.toFixed(2), f3 = (x) => x.toFixed(3), f4 = (x) => x.toFixed(4), f5 = (x) => x.toFixed(5), pct = (x) => "+" + (100 * x).toFixed(x < 0.1 ? 1 : 0) + "%";
export const T = J("trefftz.json"), L = J("line.json"), P = J("p2-ana.json");
const tp = (p) => T.rows.find((r) => r.p === p), lc = (ac) => L.constant.find((r) => r.a_over_c === ac), le = (c0) => L.elliptic.find((r) => r.c0 === c0), pm = (s) => P.rows.find((r) => r.shape === s);
export const V = { kHalf: f5(T.k_half), kErr: (100 * Math.abs(T.k_half / (3 / 16) - 1)).toFixed(2) + "%", mPrime: f4(T.Mprime_over_rho_a3), nodes: String(T.nodes), rout: String(T.Rout),
  k025: f4(tp(0.25).k), k045: f4(tp(0.45).k), k055: f4(tp(0.55).k), k075: f4(tp(0.75).k), k1: f4(tp(1).k), k2: f4(tp(2).k), over1: pct(tp(1).k / T.k_half - 1), over2: pct(tp(2).k / T.k_half - 1),
  anaDisc: f4(pm("disc").M), anaSquare: pct(1 / pm("square").merit - 1), anaE75: pct(1 / pm("ellipse b/a = 0.75").merit - 1), anaE5: pct(1 / pm("ellipse b/a = 0.5").merit - 1), anaE25: pct(1 / pm("ellipse b/a = 0.25").merit - 1),
  anaR2: pct(1 / pm("rectangle 2:1").merit - 1), anaR4: pct(1 / pm("rectangle 4:1").merit - 1), anaA25: pct(1 / pm("annulus inner/outer = 0.25").merit - 1), anaA5: pct(1 / pm("annulus inner/outer = 0.5").merit - 1), anaA75: "×" + (1 / pm("annulus inner/outer = 0.75").merit).toFixed(1),
  mSquare: f3(pm("square").merit), mE5: f3(pm("ellipse b/a = 0.5").merit), mA5: f3(pm("annulus inner/outer = 0.5").merit) };
for (const c0 of [0.5, 0.25, 0.125]) { const k = String(c0).replace("0.", "p"); V["el" + k] = f4(le(c0).CLalpha); V["elx" + k] = f4(le(c0).CLalpha_pencil); }
for (const ac of [1, 2, 3, 4, 6, 8, 12, 16]) { const r = lc(ac); V["cs" + ac] = f2(r.CLalpha); V["ck" + ac] = f3(r.CDi_over_CL2); V["ce" + ac] = f3(r.efficiency); }
V.lose16 = (100 * (1 - lc(16).efficiency)).toFixed(0) + "%";
/* the section (wing4/section4.py) and the law with it (wing4/js/law.js) */
import { coefficients, SECTIONS, span } from "../../wing4/js/law.js";
{ const sec = (tau, Re, al) => J(`section-tau${tau}.json`).rows.find((r) => r.Re === Re && r.alpha === al), best = (shape, Re) => { let b = 0; for (let d = 1; d <= 18; d += 0.25) { const r = coefficients(shape, (d * Math.PI) / 180, { section: { tau: 0.05, Re } }); b = Math.max(b, r.CL / r.CD); } return b; };
  for (const Re of [50, 100, 200]) { V["a0_" + Re] = f2(SECTIONS["0.05@" + Re].a0); V["a0t_" + Re] = f2(SECTIONS["0.1@" + Re].a0); V["cd0_" + Re] = f3(sec(0.05, Re, 0).CD); V["cd0t_" + Re] = f3(sec(0.1, Re, 0).CD); V["cl10_" + Re] = f2(sec(0.05, Re, 10).CL); V["cl18_" + Re] = f2(sec(0.05, Re, 18).CL);
    V["ldSec_" + Re] = f2(Math.max(...J("section-tau0.05.json").rows.filter((r) => r.Re === Re).map((r) => r.CL / r.CD))); V["ldDisc_" + Re] = f2(best({ kind: "disc", aOverC: 8 }, Re)); V["ldStrip_" + Re] = f2(best({ kind: "strip", AR: 8 }, Re)); }
  V.secNodes = String(sec(0.05, 50, 0).nodes); V.a0share = (100 * SECTIONS["0.05@200"].a0 / (2 * Math.PI)).toFixed(0) + "%"; }
/* the round wing's flow (wing4/disc4.py, run disc-1 on the runners) against the section solver and the law */
{ const dj = (g, a, al) => J(`disc-${g}-a${a}-al${al}-Re100-t0.1-h0.05.json`), sec = (al) => J("section-tau0.1.json").rows.find((r) => r.Re === 100 && r.alpha === al), law = (a, al) => coefficients({ kind: "disc", aOverC: a }, (al * Math.PI) / 180, { section: { tau: 0.1, Re: 100 } });
  const s6 = dj("sheet", 4, 6), s0 = dj("sheet", 4, 0), pc1 = (x) => (100 * x).toFixed(1) + "%";
  V.shCL = f3(s6.CL); V.shCD = f3(s6.CD); V.shCD0 = f3(s0.CD); V.seCL = f3(sec(6).CL); V.seCD = f3(sec(6).CD); V.seCD0 = f3(sec(0).CD); V.shErrL = pc1(Math.abs(s6.CL / sec(6).CL - 1)); V.shErrD = pc1(Math.max(Math.abs(s6.CD / sec(6).CD - 1), Math.abs(s0.CD / sec(0).CD - 1)));
  for (const [a, al] of [[2, 6], [4, 6], [4, 10]]) { const d = dj("disc", a, al), l = law(a, al), k = `${a}_${al}`; V["dCL" + k] = f3(d.CL); V["dCD" + k] = f3(d.CD); V["lCL" + k] = f3(l.CL); V["lCD" + k] = f3(l.CD); V["dR" + k] = f2(d.CL / l.CL); V["dInd" + k] = pc1((l.k * d.CL * d.CL) / d.CD); }
  V.dCD0 = f3(dj("disc", 4, 0).CD); V.dTets = String(Math.round(dj("disc", 4, 6).ntets / 1000)); V.dRate = dj("disc", 4, 6).hist.at(-1).rate.toExponential(0).replace("e-", " × 10⁻").replace("⁻4", "⁻⁴");
  const d = dj("disc", 4, 6), mid = d.rings.slice(0, -1).map((x, i) => (x + d.rings[i + 1]) / 2 / 4), rel = d.load_y.map((x) => x / d.load_y[5]), at = (s) => { let b = 0; for (let i = 1; i < mid.length; i++) if (Math.abs(mid[i] - s) < Math.abs(mid[b] - s)) b = i; return rel[b]; };
  V.ld72 = f2(at(0.72)); V.ld91 = f2(at(0.91)); V.ld97 = f2(at(0.97)); V.el72 = f2(Math.sqrt(1 - 0.72 ** 2)); V.el91 = f2(Math.sqrt(1 - 0.91 ** 2)); V.el97 = f2(Math.sqrt(1 - 0.97 ** 2)); }
/* the wake's cross-flow energy (wing4/trail4.py on run disc-1's saved states) against the drag law */
export const TR = {};
{ for (const [a, al] of [[4, 6], [4, 10], [4, 0], [2, 6]]) { const d = J(`trail-disc-a${a}-al${al}-Re100-t0.1-h0.05.json`), k = `${a}_${al}`, at = (x) => d.planes.find((p) => p.x === x).C_rot, least = ((3 * Math.PI) / 32 / a) * d.CL * d.CL; TR[k] = { d, least };
    V["tr" + k] = f4(at(0.75)); V["tr2_" + k] = f4(at(2)); V["tr8_" + k] = f4(at(8)); if (al) { V["trL" + k] = f4(least); V["trR" + k] = f2(at(0.75) / least); V["trK" + k] = f3(at(0.75) / (d.CL * d.CL)); } }
  V.trWidth = f2(TR["2_6"].d.planes[0].C_rot / TR["2_6"].d.CL ** 2 / (TR["4_6"].d.planes[0].C_rot / TR["4_6"].d.CL ** 2)); V.trCtl = (100 * TR["4_0"].d.planes[0].C_rot / TR["4_6"].d.planes[0].C_rot).toFixed(0) + "%"; }
/* run disc-2: a finer mesh on the section (h0 0.03), a wider wing (a/c = 8) and a second Reynolds number (200) */
{ const D = (t) => J(`disc-${t}.json`), T = (t) => J(`trail-${t}.json`), pc1 = (x) => (100 * x).toFixed(1) + "%", ch = (a, b) => pc1(Math.abs(a / b - 1)), lawAt = (a, Re) => coefficients({ kind: "disc", aOverC: a }, (6 * Math.PI) / 180, { section: { tau: 0.1, Re } }), sec = (Re, al) => J("section-tau0.1.json").rows.find((r) => r.Re === Re && r.alpha === al);
  const sc = D("sheet-a4-al6-Re100-t0.1-h0.05"), sf = D("sheet-a4-al6-Re100-t0.1-h0.03"), sf0 = D("sheet-a4-al0-Re100-t0.1-h0.03"), dc = D("disc-a4-al6-Re100-t0.1-h0.05"), df = D("disc-a4-al6-Re100-t0.1-h0.03"), d8 = D("disc-a8-al6-Re100-t0.1-h0.05"), s2 = D("sheet-a4-al6-Re200-t0.1-h0.05"), d2 = D("disc-a4-al6-Re200-t0.1-h0.05");
  V.fShCL = f3(sf.CL); V.fShCD = f3(sf.CD); V.fShCD0 = f3(sf0.CD); V.fShErrL = ch(sf.CL, sec(100, 6).CL); V.fShErrD = pc1(Math.max(Math.abs(sf.CD / sec(100, 6).CD - 1), Math.abs(sf0.CD / sec(100, 0).CD - 1)));
  V.fDCL = f3(df.CL); V.fDCD = f3(df.CD); V.fDchL = ch(df.CL, dc.CL); V.fDchD = ch(df.CD, dc.CD); V.fDR = f2(df.CL / lawAt(4, 100).CL); V.fTets = String(Math.round(df.ntets / 1000));
  V.d8CL = f3(d8.CL); V.d8CD = f3(d8.CD); V.l8CL = f3(lawAt(8, 100).CL); V.l8CD = f3(lawAt(8, 100).CD); V.d8R = f2(d8.CL / lawAt(8, 100).CL);
  V.r2ShCL = f3(s2.CL); V.r2ShCD = f3(s2.CD); V.r2SeCL = f3(sec(200, 6).CL); V.r2SeCD = f3(sec(200, 6).CD); V.r2ShErrL = ch(s2.CL, sec(200, 6).CL); V.r2ShErrD = ch(s2.CD, sec(200, 6).CD);
  V.r2CL = f3(d2.CL); V.r2CD = f3(d2.CD); V.r2lCL = f3(lawAt(4, 200).CL); V.r2lCD = f3(lawAt(4, 200).CD); V.r2R = f2(d2.CL / lawAt(4, 200).CL);
  for (const [k, t, a] of [["F", "disc-a4-al6-Re100-t0.1-h0.03", 4], ["8", "disc-a8-al6-Re100-t0.1-h0.05", 8], ["R2", "disc-a4-al6-Re200-t0.1-h0.05", 4]]) { const d = T(t), at = (x) => d.planes.find((p) => p.x === x).C_rot, least = ((3 * Math.PI) / 32 / a) * d.CL * d.CL; TR[k] = { d, least };
    V["tx" + k] = f4(at(0.75)); V["tx2_" + k] = f4(at(2)); V["tx4_" + k] = f4(at(4)); V["txL" + k] = f4(least); V["txR" + k] = f2(at(0.75) / least); V["txK" + k] = f3(at(0.75) / (d.CL * d.CL)); V["txKeep" + k] = f2(at(4) / at(0.75)); }
  { const d = TR["4_6"].d, at = (x) => d.planes.find((p) => p.x === x).C_rot; V.tr4_4_6 = f4(at(4)); V.txKeepC = f2(at(4) / at(0.75)); V.txFch = ch(TR.F.d.planes[0].C_rot, at(0.75)); V.tx8Width = f2(at(0.75) / d.CL ** 2 / (TR["8"].d.planes[0].C_rot / TR["8"].d.CL ** 2)); } }
/* run disc-3: the box, walls twice as far */
{ const D = (t) => J(`disc-${t}-Re100-t0.1-h0.05-box2.json`), sec = (al) => J("section-tau0.1.json").rows.find((r) => r.Re === 100 && r.alpha === al), sg = (x) => (x >= 0 ? "+" : "−") + (100 * Math.abs(x)).toFixed(1) + "%", b6 = D("sheet-a4-al6"), b0 = D("sheet-a4-al0"), bd = D("disc-a4-al6"), dc = J("disc-disc-a4-al6-Re100-t0.1-h0.05.json");
  V.bShCL = f3(b6.CL); V.bShCD = f3(b6.CD); V.bShCD0 = f3(b0.CD); V.bErrL = sg(b6.CL / sec(6).CL - 1); V.bErrD = sg(b6.CD / sec(6).CD - 1); V.bErrD0 = sg(b0.CD / sec(0).CD - 1);
  V.bDCL = f3(bd.CL); V.bDCD = f3(bd.CD); V.bDchL = sg(bd.CL / dc.CL - 1); V.bDchD = sg(bd.CD / dc.CD - 1); V.bDR = f2(bd.CL / coefficients({ kind: "disc", aOverC: 4 }, (6 * Math.PI) / 180, { section: { tau: 0.1, Re: 100 } }).CL); }
/* any number of dimensions (wing4/ndim4.py): the formula's values, from Gamma at half-integers, against finite elements */
{ const N = J("ndim.json"), G = (x) => (x === 0.5 ? Math.sqrt(Math.PI) : x === 1 ? 1 : (x - 1) * G(x - 1)), Km = (m) => (Math.sqrt(Math.PI) * G((m + 1) / 2)) / G(m / 2), Mp = (m) => (Math.PI ** (m / 2) * G(m / 2)) / (G((m + 1) / 2) * G((m + 3) / 2)), Vb = (m) => Math.PI ** (m / 2) / G(m / 2 + 1);
  let worst = 0; for (const d of N.dims) { const m = d.m, n = d.n; if (Math.abs(d.Mprime_exact / Mp(m) - 1) > 1e-12 || Math.abs(d.K / Km(m) - 1) > 1e-12) throw new Error("ndim.json and the formula disagree at n = " + n);
    V["nM" + n] = f4(Mp(m)); V["nk" + n] = f4(1 / (2 * Mp(m))); V["nkF" + n] = f4(d.k_fem); V["nK" + n] = f3(Km(m)); V["nC" + n] = f3((Vb(m) * Km(m)) / (4 * Vb(m + 1))); V["nS" + n] = f3(Km(m) / 8); worst = Math.max(worst, Math.abs(d.k_fem / d.k_exact - 1)); if (d.best_p !== 0.5) throw new Error("the least loading is not p = 1/2 at n = " + n); }
  V.nErr = (100 * worst).toFixed(2) + "%"; V.nNodes = String(N.nodes); }
/* sections at higher Reynolds number (section4.py, 2026-12-09): the steady branch, to alpha = 10 degrees */
{ const J2 = (t) => J(`section-tau${t}.json`).rows; for (const [t, k] of [[0.05, ""], [0.1, "t"]]) for (const Re of [400, 800, 1600]) { const rows = J2(t).filter((r) => r.Re === Re), b = rows.reduce((x, r) => (r.CL / r.CD > x.CL / x.CD ? r : x));
    V[`h_a0${k}_${Re}`] = f2(SECTIONS[`${t}@${Re}`].a0); V[`h_cd0${k}_${Re}`] = f3(rows.find((r) => r.alpha === 0).CD); V[`h_ld${k}_${Re}`] = f2(b.CL / b.CD); V[`h_at${k}_${Re}`] = String(b.alpha); V[`h_cl10${k}_${Re}`] = f2(rows.find((r) => r.alpha === 10).CL); V[`h_cl8${k}_${Re}`] = f2(rows.find((r) => r.alpha === 8).CL); } 
  const best = (shape, Re) => { let b = 0; for (let d = 1; d <= 11; d += 0.25) { const r = coefficients(shape, (d * Math.PI) / 180, { section: { tau: 0.05, Re } }); if (r.alpha_eff !== undefined && r.alpha_eff > (10 * Math.PI) / 180) break; b = Math.max(b, r.CL / r.CD); } return b; };
  for (const Re of [400, 800, 1600]) { V["h_ldDisc_" + Re] = f2(best({ kind: "disc", aOverC: 8 }, Re)); V["h_ldStrip_" + Re] = f2(best({ kind: "strip", AR: 8 }, Re)); V["h_gap_" + Re] = (100 * (best({ kind: "strip", AR: 8 }, Re) / best({ kind: "disc", aOverC: 8 }, Re) - 1)).toFixed(0) + "%"; } }
/* run disc-5: the round wing and the sheet check at chord Reynolds numbers 400, 800, 1600 (10% section, 6 degrees, a/c = 4) */
{ const D = (t) => J(`disc-${t}.json`), sg = (x) => (x >= 0 ? "+" : "−") + (100 * Math.abs(x)).toFixed(1) + "%", sec = (Re, al) => J("section-tau0.1.json").rows.find((r) => r.Re === Re && r.alpha === al), lawAt = (Re) => coefficients({ kind: "disc", aOverC: 4 }, (6 * Math.PI) / 180, { section: { tau: 0.1, Re } });
  for (const [Re, h] of [[400, 0.03], [800, 0.02], [1600, 0.02], [1600, 0.014]]) { const s6 = D(`sheet-a4-al6-Re${Re}-t0.1-h${h}`), s0 = D(`sheet-a4-al0-Re${Re}-t0.1-h${h}`), d = D(`disc-a4-al6-Re${Re}-t0.1-h${h}`), l = lawAt(Re), tr = J(`trail-disc-a4-al6-Re${Re}-t0.1-h${h}.json`), at = (x) => tr.planes.find((p) => p.x === x).C_rot, least = ((3 * Math.PI) / 32 / 4) * tr.CL * tr.CL, k = "_" + Re + (h === 0.014 ? "f" : "");
    V["q_shCL" + k] = f3(s6.CL); V["q_shCD" + k] = f3(s6.CD); V["q_shCD0" + k] = f3(s0.CD); V["q_eL" + k] = sg(s6.CL / sec(Re, 6).CL - 1); V["q_eD" + k] = sg(s6.CD / sec(Re, 6).CD - 1); V["q_eD0" + k] = sg(s0.CD / sec(Re, 0).CD - 1);
    V["q_CL" + k] = f3(d.CL); V["q_CD" + k] = f3(d.CD); V["q_lCL" + k] = f3(l.CL); V["q_lCD" + k] = f3(l.CD); V["q_R" + k] = f2(d.CL / l.CL); V["q_eCD" + k] = sg(d.CD / l.CD - 1); V["q_LD" + k] = f2(d.CL / d.CD); V["q_shLD" + k] = f2(s6.CL / s6.CD); V["q_T" + k] = String(d.T); V["q_tets" + k] = String(Math.round(d.ntets / 1000));
    V["q_tr" + k] = f4(at(0.75)); V["q_tr2" + k] = f4(at(2)); V["q_tr4" + k] = f4(at(4)); V["q_tr8" + k] = f4(at(8)); V["q_trL" + k] = f4(least); V["q_trR" + k] = f2(at(0.75) / least); V["q_keep" + k] = f2(at(4) / at(0.75)); V["q_keep8" + k] = f2(at(8) / at(0.75)); }
  { const d = TR["4_6"].d, at = (x) => d.planes.find((p) => p.x === x).C_rot; V.q_keep8_100 = f2(at(8) / at(0.75)); } }
/* the round wing as a lifting surface (wing4/surface4.py): inviscid, the chord kept */
{ const Sf = J("surface.json"), row = (ac) => Sf.rows.find((r) => r.aOverC === ac), ex = (x) => "+" + (100 * (x - 1)).toFixed(1) + "%";
  for (const ac of [1, 2, 4, 8, 16]) { const r = row(ac); V["s_CL" + ac] = f3(r.CL); V["s_line" + ac] = f3(r.CL_line); V["s_R" + ac] = f2(r.CL / r.CL_line); V["s_R3_" + ac] = f3(r.CL / r.CL_line); V["s_k" + ac] = ex(r.k_over_least); V["s_lk" + ac] = ex(r.line_k_over_least); }
  V.s_lat = (100 * Math.max(...Sf.rows.map((r) => Math.abs(r.CL_fine / r.CL_coarse - 1)))).toFixed(2) + "%"; V.s_ar1 = f3(Sf.check.rect_AR1); V.s_ar2 = f3(Sf.check.rect_AR2); V.s_ek = f4(Sf.check.elliptic_k);
  /* one chordwise panel, control point set so the plane section has the computed slope a0; against the lifting line at the same a0 */
  const red = (ac, a0) => { const rs = Sf.reduced.filter((r) => r.aOverC === ac && r.a0 < 6).sort((p, q) => p.a0 - q.a0); let i = 0; while (i < rs.length - 2 && rs[i + 1].a0 < a0) i++; const t = (a0 - rs[i].a0) / (rs[i + 1].a0 - rs[i].a0); return rs[i].CL + t * (rs[i + 1].CL - rs[i].CL); };
  const lineAt = (ac, Re) => span({ kind: "disc", aOverC: ac }, SECTIONS["0.1@" + Re].a0).slope;
  for (const [ac, Re] of [[2, 100], [4, 100], [8, 100], [4, 400], [4, 1600]]) V[`s_red${ac}_${Re}`] = f2(red(ac, SECTIONS["0.1@" + Re].a0) / lineAt(ac, Re));
  V.s_one4 = f3(Sf.reduced.find((r) => r.aOverC === 4 && r.a0 > 6).CL); }
/* the mesh study of 2026-12-10 (wing4/data/mesh-study.json): the plane solver over four meshes, and the sheet check on a thin slab with the 3D mesh varied */
{ const M = J("mesh-study.json"), sg = (x) => (Math.abs(x) < 0.0005 ? "" : x >= 0 ? "+" : "−") + (100 * Math.abs(x)).toFixed(1) + "%", S = (al, h0, Re) => M.section.find((r) => r.al === al && r.h0 === h0 && r.Re === Re), tg = (t) => M.slab.find((r) => r.tag === t);
  for (const [h, k] of [[0.02, "a"], [0.014, "b"], [0.01, "c"], [0.007, "d"]]) { V["m_sL" + k] = f4(S(6, h, 1600).CL); V["m_sD" + k] = f4(S(6, h, 1600).CD); V["m_sD0" + k] = f4(S(0, h, 1600).CD); V["m_sN" + k] = String(Math.round(S(6, h, 1600).nodes / 1000)); }
  for (const Re of [100, 400, 800, 1600]) { V["m_eL_" + Re] = sg(S(6, 0.02, Re).CL / S(6, 0.007, Re).CL - 1); V["m_eD_" + Re] = sg(S(6, 0.02, Re).CD / S(6, 0.007, Re).CD - 1); V["m_eD0_" + Re] = sg(S(0, 0.02, Re).CD / S(0, 0.007, Re).CD - 1); }
  for (const [t, k] of [["b1600", "base"], ["d1600", "dt"], ["w1600", "wake"], ["m1600", "g15"], ["g2", "g11"], ["h1600", "h14"]]) { const r = tg(t), ref = S(6, r.h0, 1600), fin = S(6, 0.007, 1600); if (!r.done) throw new Error("mesh study: " + t + " did not finish");
    V["m_L_" + k] = f4(r.CL); V["m_D_" + k] = f4(r.CD); V["m_T_" + k] = String(Math.round(r.ntets / 1000)); V["m_xL_" + k] = sg(r.CL / ref.CL - 1); V["m_xD_" + k] = sg(r.CD / ref.CD - 1); V["m_fL_" + k] = sg(r.CL / fin.CL - 1); V["m_fD_" + k] = sg(r.CD / fin.CD - 1); }
  { const s6 = J("disc-sheet-a4-al6-Re1600-t0.1-h0.014.json"), s0 = J("disc-sheet-a4-al0-Re1600-t0.1-h0.014.json"), d = J("disc-disc-a4-al6-Re1600-t0.1-h0.014.json"), c = J("disc-disc-a4-al6-Re1600-t0.1-h0.02.json"); if (!(s6.done && s0.done && d.done)) throw new Error("disc-6 is not finished");
    V.m_rL = sg(s6.CL / S(6, 0.014, 1600).CL - 1); V.m_rD = sg(s6.CD / S(6, 0.014, 1600).CD - 1); V.m_rD0 = sg(s0.CD / S(0, 0.014, 1600).CD - 1); V.m_rfL = sg(s6.CL / S(6, 0.007, 1600).CL - 1); V.m_rfD = sg(s6.CD / S(6, 0.007, 1600).CD - 1); V.m_rfD0 = sg(s0.CD / S(0, 0.007, 1600).CD - 1);
    V.m_wL = sg(d.CL / c.CL - 1); V.m_wD = sg(d.CD / c.CD - 1); V.m_wLD = f2(d.CL / d.CD); V.m_rshLD = f2(s6.CL / s6.CD); }
  for (const Re of [100, 400]) { V["m_sL_" + Re] = f4(S(6, 0.02, Re).CL); V["m_sD_" + Re] = f4(S(6, 0.02, Re).CD); V["m_sD0_" + Re] = f4(S(0, 0.02, Re).CD); V["m_fL_" + Re] = f4(S(6, 0.007, Re).CL); V["m_fD_" + Re] = f4(S(6, 0.007, Re).CD); }
  V.x_cd500 = f3(S(0, 0.02, 400).CD * Math.sqrt(400 / 500)); V.x_cd1000 = f3(S(0, 0.02, 800).CD * Math.sqrt(800 / 1000));
  const W = M.wing_tets; V.m_w0 = String(Math.round(W["h0 0.02 (disc-5)"] / 1000)); V.m_w11 = String(Math.round(W["h0 0.02, growth 0.11"] / 1000)); V.m_w14 = String(Math.round(W["h0 0.014"] / 1000)); }
export function fill(text, vals = V) { const missing = []; return { out: text.replace(/\{\{(\w+)\}\}/g, (m, k) => (k in vals ? vals[k] : (missing.push(k), m))), missing }; }
if (process.argv[1] && process.argv[1].endsWith("values.mjs")) console.log(V);
