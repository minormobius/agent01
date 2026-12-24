/* The neutron–proton mass difference as a fourth axis (data/dmmap4.json, fusion/tools/dmmap4.mjs). Three panels, stacked
   so a phone can read them:
   (a) the (s, Δm) plane, G-free: where weak routes to deuterium exist (pep, p + p), where the deuteron falls apart, the
       particle lines (protons decay below −m_e; below m_e hydrogen atoms capture their electron and a core's free protons
       burn by capture), helium-3's capture to the triton-like nucleus (the network's masses, and with the 4D geometry
       factor), the CNO loop's window, the first minutes' half-hydrogen line, our world's point and 4D's own Δm (nmass4);
   (b) the (G4X, Δm) plane at s 1.5152, clock 1 s: the hydrogen the first minutes leave (colour), the hydrogen atom's
       10-Gyr line, the explosion crossing (Δm carried), the network's outcomes with captures on;
   (c) a Sun-paced core's outcome over s × Δm at our weak force: captures on, split where the baked rules disagree.
     node four/papers/p3/figures/dmmap.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const D = JSON.parse(readFileSync(process.env.DMMAP ?? new URL("../data/dmmap4.json", import.meta.url), "utf8"));
const NM = JSON.parse(readFileSync(new URL("../data/nmass4.json", import.meta.url), "utf8"));
const ME = 0.51099895, DM0 = D.dm0, W = 760, PH = 430, GAP = 40, L = 70, R = 190, T = 34, B = 56;
const COL = { "past helium": "#E69F00", helium: "#56B4E9", "helium-3": "#CC79A7", triton: "#009E73", mixed: "#999999", "no hydrogen burning": "#ffffff", "not by 400 MK": "#000000" };
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
let s = "", y0p = 0;
const panel = (title) => { s += `<text x="${L}" y="${y0p + 20}" font-weight="600" font-size="13">${title}</text>`; };
const frame = (X, Y, xr, yr, xt, yt, xl, yl) => {
  s += `<line x1="${X(xr[0])}" y1="${Y(yr[0])}" x2="${X(xr[1])}" y2="${Y(yr[0])}" stroke="#333"/><line x1="${X(xr[0])}" y1="${Y(yr[0])}" x2="${X(xr[0])}" y2="${Y(yr[1])}" stroke="#333"/>`;
  for (const v of xt) s += `<line x1="${X(v)}" y1="${Y(yr[0])}" x2="${X(v)}" y2="${Y(yr[0]) + 4}" stroke="#333"/><text x="${X(v)}" y="${Y(yr[0]) + 17}" text-anchor="middle">${v}</text>`;
  for (const v of yt) s += `<line x1="${X(xr[0]) - 4}" y1="${Y(v)}" x2="${X(xr[0])}" y2="${Y(v)}" stroke="#333"/><text x="${X(xr[0]) - 7}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
  s += `<text x="${(X(xr[0]) + X(xr[1])) / 2}" y="${Y(yr[0]) + 36}" text-anchor="middle">${xl}</text>`;
  const cy = (Y(yr[0]) + Y(yr[1])) / 2; s += `<text x="${L - 46}" y="${cy}" text-anchor="middle" transform="rotate(-90 ${L - 46} ${cy})">${yl}</text>`; };
const star = (cx, cy, Rr, r = Rr * 0.45) => Array.from({ length: 10 }, (_, i) => { const t = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r : Rr; return `${(cx + q * Math.cos(t)).toFixed(1)},${(cy + q * Math.sin(t)).toFixed(1)}`; }).join(" ");
const rlabel = (x, y, text, fill = "#333", size = 11) => { s += `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}">${text}</text>`; };
const clipRect = (id, X, Y, xr, yr) => { s += `<clipPath id="${id}"><rect x="${X(xr[0])}" y="${Y(yr[1])}" width="${X(xr[1]) - X(xr[0])}" height="${Y(yr[0]) - Y(yr[1])}"/></clipPath>`; };

/* ---------- (a) the (s, Δm) plane ---------- */
{ const xr = [1.4, 1.9], yr = [-1.6, 3.6], X = (v) => L + ((v - xr[0]) / (xr[1] - xr[0])) * (W - L - R), Y = (v) => y0p + PH - B - ((v - yr[0]) / (yr[1] - yr[0])) * (PH - T - B);
  panel("(a) the strong force against Δm = m_n − m_p (G-free; the weak force only paces)");
  s += "<defs>"; clipRect("ca", X, Y, xr, yr); s += "</defs><g clip-path=\"url(#ca)\">";
  const C = D.deuteron.curve, poly = (fn, top) => [...C.map(([sv, b]) => `${X(sv)},${Y(fn(b))}`), `${X(C.at(-1)[0])},${Y(top)}`, `${X(C[0][0])},${Y(top)}`].join(" ");
  s += `<polygon points="${poly((b) => b + ME, yr[1] + 1)}" fill="#e4e4e4"/>`; // above pep: no weak route to deuterium
  s += `<polygon points="${[...C.map(([sv, b]) => `${X(sv)},${Y(b - ME)}`), ...C.slice().reverse().map(([sv, b]) => `${X(sv)},${Y(b + ME)}`)].join(" ")}" fill="#f6edc8"/>`; // pep only
  s += `<polygon points="${poly((b) => -b - ME, yr[0] - 1)}" fill="#d4d4d4"/>`; // deuteron → 2n e⁺ν
  // CNO: the loop opens below these s (cno4.json: raw ladder, and less ours' offset); shaded where pep also runs
  const cs = D.cno.linLessOffset, csq = D.cno.quadLessOffset, cr = D.cno.lin;
  const under = C.filter(([sv]) => sv <= cs);
  s += `<polygon points="${[`${X(xr[0])},${Y(yr[0] - 1)}`, ...under.map(([sv, b]) => `${X(sv)},${Y(b + ME)}`), `${X(cs)},${Y(under.at(-1)[1] + ME)}`, `${X(cs)},${Y(yr[0] - 1)}`].join(" ")}" fill="#009E73" fill-opacity="0.18"/>`;
  for (const [v, d] of [[cs, ""], [csq, "4 3"], [cr, "1 3"]]) s += `<line x1="${X(v)}" y1="${Y(yr[0])}" x2="${X(v)}" y2="${Y(yr[1])}" stroke="#009E73" stroke-width="1.2" stroke-dasharray="${d}"/>`;
  // particle lines
  const hline = (v, dash, col = "#444") => { s += `<line x1="${X(xr[0])}" y1="${Y(v)}" x2="${X(xr[1])}" y2="${Y(v)}" stroke="${col}" stroke-width="1.2" stroke-dasharray="${dash}"/>`; };
  hline(ME, ""); hline(-ME, ""); hline(0, "2 3");
  // helium-3's capture threshold (the network's adopted variational gap; the he3audit rule's Monte Carlo dashed)
  s += `<polyline fill="none" stroke="#CC79A7" stroke-width="2" points="${D.helium3.map((h) => `${X(h.s)},${Y(h.dmBelow)}`).join(" ")}"/><polyline fill="none" stroke="#CC79A7" stroke-width="2" stroke-dasharray="5 3" points="${D.helium3.map((h) => `${X(h.s)},${Y(h.dmBelowMC)}`).join(" ")}"/>`;
  // first minutes: Δm where they leave half the hydrogen (clock 1 s, G4X 5.197); above, more survives
  const mins = D.minutes.filter((r) => r.t1 === 1 && Math.abs(r.gx - 5.197) < 1e-6 && r.dm > 0), Ss = [...new Set(mins.map((r) => r.s))].sort((a, b) => a - b), pts = [];
  for (const sv of Ss) { const rs = mins.filter((r) => r.s === sv).sort((a, b) => a.dm - b.dm), j = rs.findIndex((r) => r.H >= 0.5); if (j > 0) { const a = rs[j - 1], b = rs[j]; pts.push([sv, a.dm + ((0.5 - a.H) / (b.H - a.H)) * (b.dm - a.dm)]); } }
  if (pts.length) s += `<polyline fill="none" stroke="#0072B2" stroke-width="2" points="${pts.map(([a, b]) => `${X(a)},${Y(b)}`).join(" ")}"/>`;
  s += "</g>";
  // labels
  rlabel(X(1.62), Y(3.25), "no weak route to deuterium: hydrogen inert", "#555");
  rlabel(X(1.45), Y(-1.25), "the deuteron decays (d → n n e⁺ν)", "#555");
  const lx = W - R + 6;
  rlabel(lx, Y(ME) + 12, "m_e: below, H atoms capture e⁻,", "#333", 10); rlabel(lx, Y(ME) + 23, "neutrons live, core p burn", "#333", 10);
  rlabel(lx, Y(-ME) + 4, "−m_e: free protons decay", "#333", 10); rlabel(lx, Y(0) + 4, "0: the first minutes end all helium", "#333", 10);
  const h3 = D.helium3.at(-1); rlabel(lx, Y(h3.dmBelow) - 2, "below: helium-3 captures an", "#CC79A7", 10); rlabel(lx, Y(h3.dmBelow) + 10, "electron → triton (dashed: the rule's Monte Carlo)", "#CC79A7", 10);
  if (pts.length) { const p = pts.at(-1); rlabel(lx, Y(p[1]) - 5, "first minutes leave half the H (1 s, ours' G₄)", "#0072B2", 9); }
  rlabel(X(1.405), Y(2.05), "pep only", "#8a7400", 10);
  rlabel(X(1.405), Y(-0.15), "CNO + pep", "#00714f", 10);
  // ours, and 4D's own Δm (nmass4's estimates) as a bar at s 1.5152
  const dm4 = NM.rows.map((r) => r.dm4).filter(Number.isFinite), lo = Math.min(...dm4), hi = Math.max(...dm4);
  s += `<line x1="${X(1.5152) + 12}" y1="${Y(lo)}" x2="${X(1.5152) + 12}" y2="${Y(hi)}" stroke="#D55E00" stroke-width="4"/><text x="${X(1.5152) + 18}" y="${Y(lo) + 12}" font-size="10" fill="#D55E00">4D's own Δm (nmass4)</text>`;
  s += `<polygon points="${star(X(1.5152), Y(DM0), 9)}" fill="#fff" stroke="#000" stroke-width="1.4"/><text x="${X(1.5152) - 12}" y="${Y(DM0) + 4}" text-anchor="end" font-size="10">ours</text>`;
  frame(X, Y, xr, yr, [1.4, 1.5, 1.6, 1.7, 1.8, 1.9], [-1, 0, 1, 2, 3], "the strong force's strength s (the deuteron binds as ours at 1.5152)", "Δm = m_n − m_p (MeV)");
  y0p += PH + GAP; }

/* ---------- (b) the (G4X, Δm) plane at s 1.5152 ---------- */
{ const xr = [3, 7], yr = [-1.6, 3.6], X = (v) => L + ((v - xr[0]) / (xr[1] - xr[0])) * (W - L - R), Y = (v) => y0p + PH - B - ((v - yr[0]) / (yr[1] - yr[0])) * (PH - T - B);
  panel("(b) the weak force against Δm at s 1.5152: the first minutes, a hydrogen atom's life, the stars");
  s += "<defs>"; clipRect("cb", X, Y, xr, yr); s += "</defs><g clip-path=\"url(#cb)\">";
  const mins = D.minutes.filter((r) => r.t1 === 1 && r.s === 1.5152), gxs = [...new Set(mins.map((r) => r.gx))].sort((a, b) => a - b), dms = [...new Set(mins.map((r) => r.dm))].sort((a, b) => a - b);
  const edge = (arr, i) => (i <= 0 ? arr[0] - (arr[1] - arr[0]) / 2 : i >= arr.length ? arr.at(-1) + (arr.at(-1) - arr.at(-2)) / 2 : (arr[i - 1] + arr[i]) / 2);
  const shade = (H) => { const t = Math.max(0, Math.min(1, H)); const c = (a, b) => Math.round(a + (b - a) * t); return `rgb(${c(250, 18)},${c(250, 104)},${c(250, 160)})`; };
  for (const r of mins) { const i = gxs.indexOf(r.gx), j = dms.indexOf(r.dm), xa = X(edge(gxs, i)), xb = X(edge(gxs, i + 1)), ya = Y(edge(dms, j + 1)), yb = Y(edge(dms, j));
    s += `<rect x="${xa}" y="${ya}" width="${xb - xa + 0.5}" height="${yb - ya + 0.5}" fill="${shade(r.H)}"><title>G4X ${r.gx}, Δm ${r.dm}: H ${r.H}, Y ${r.Y}${r.n ? `, free n ${r.n}` : ""}</title></rect>`;
    if (r.n > 0.3) s += `<rect x="${xa}" y="${ya}" width="${xb - xa}" height="${yb - ya}" fill="url(#hn)"/>`; }
  s += `<defs><pattern id="hn" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#D55E00" stroke-width="1.2" stroke-opacity="0.6"/></pattern></defs>`;
  const LL = D.lifeLines; s += `<polyline fill="none" stroke="#000" stroke-width="1.6" stroke-dasharray="5 3" points="${LL.atom10Gyr.filter((p) => p[1] != null).map(([g, d]) => `${X(g)},${Y(d)}`).join(" ")}"/>`;
  s += `<line x1="${X(xr[0])}" y1="${Y(ME)}" x2="${X(xr[1])}" y2="${Y(ME)}" stroke="#000" stroke-width="1"/>`;
  const h3 = D.helium3.find((h) => h.s === 1.5152); s += `<line x1="${X(xr[0])}" y1="${Y(h3.dmBelow)}" x2="${X(xr[1])}" y2="${Y(h3.dmBelow)}" stroke="#CC79A7" stroke-width="2"/>`;
  const ex = D.explosion.windowsAtG17.find((c) => c.s === 1.5152 && c.cap === 0.5)?.window; if (ex) for (const [sh, dash] of [[0, ""], [1, "6 3"]]) s += `<rect x="${X(ex[0] + sh)}" y="${Y(yr[1])}" width="${X(ex[1]) - X(ex[0])}" height="${Y(yr[0]) - Y(yr[1])}" fill="#D55E00" fill-opacity="${sh ? 0.08 : 0.2}" stroke="#D55E00" stroke-width="1.2" ${dash ? `stroke-dasharray="${dash}"` : ""}/>`;
  const burn = (D.burn.find((b) => b.s === 1.5152 && b.cap) ?? D.burn.find((b) => b.s === 1.5152))?.rows ?? [];
  for (const r of burn.filter((q) => q.pep !== false)) { const cx = X(r.gx), cy = Y(r.dm); s += `<circle cx="${cx}" cy="${cy}" r="3.6" fill="${COL[r.kind] ?? "#f0f"}" stroke="#333" stroke-width="0.6"><title>G4X ${r.gx}, Δm ${r.dm}: ${r.kind}${r.T ? `, ${(r.T / 1e6).toFixed(1)} MK` : ""} (${r.route})</title></circle>`; }
  s += "</g>";
  s += `<polygon points="${star(X(5.197), Y(DM0), 9)}" fill="#fff" stroke="#000" stroke-width="1.4"/>`;
  const lx = W - R + 6; rlabel(lx, Y(ME) - 2, "m_e", "#000", 10); rlabel(lx, Y(0.2), "dashed: a hydrogen atom", "#000", 10); rlabel(lx, Y(0.2) + 12, "lives 10 Gyr (below: shorter)", "#000", 10);
  rlabel(lx, Y(h3.dmBelow) - 3, "helium-3 → triton below", "#CC79A7", 10);
  if (ex) { rlabel(X(ex[1] + 1) + 4, Y(yr[1]) + 12, "bands: explosion as ours at", "#FFD9B3", 10); rlabel(X(ex[1] + 1) + 4, Y(yr[1]) + 24, "G 10⁻¹⁷ (left), 10⁻¹¹ (dashed)", "#FFD9B3", 10); }
  // colour key for H
  const ky = Y(yr[1]) + 60; for (let i = 0; i <= 10; i++) s += `<rect x="${lx + i * 14}" y="${ky}" width="14" height="10" fill="${shade(i / 10)}"/>`;
  rlabel(lx, ky - 4, "hydrogen the first minutes leave", "#333", 10); rlabel(lx, ky + 22, "0", "#333", 10); rlabel(lx + 146, ky + 22, "1", "#333", 10);
  s += `<rect x="${lx}" y="${ky + 32}" width="14" height="10" fill="url(#hn)" stroke="#999" stroke-width="0.5"/>`; rlabel(lx + 18, ky + 41, "free neutrons > 30%", "#333", 10);
  frame(X, Y, xr, yr, [3, 4, 5, 6, 7], [-1, 0, 1, 2, 3], "log₁₀ G₄ / (G_F/M_W) (ours carried: 5.197)", "Δm (MeV)");
  y0p += PH + GAP; }

/* ---------- (c) the stars over s × Δm at our weak force ---------- */
{ const caps = D.burn.filter((b) => b.cap), base = D.burn.filter((b) => !b.cap), Ss = [...new Set(caps.map((b) => b.s))].sort((a, b) => a - b);
  const gx0 = 5.197, rowsC = caps.flatMap((b) => b.rows.filter((r) => Math.abs(r.gx - gx0) < 1e-3 && r.pep !== false && [0.6, 0.9, 1.1, 1.45, 1.6, 2, 2.5].concat([DM0]).some((d) => Math.abs(d - r.dm) < 1e-6))), dms = [...new Set(rowsC.map((r) => r.dm))].sort((a, b) => a - b);
  const xr = [1.49, 1.875], yr = [0.45, 2.65], X = (v) => L + ((v - xr[0]) / (xr[1] - xr[0])) * (W - L - R), Y = (v) => y0p + PH - B - ((v - yr[0]) / (yr[1] - yr[0])) * (PH - T - B);
  panel("(c) a Sun-paced core's hydrogen burning at our weak force (captures on; split: baked rules right)");
  const half = (cx, cy, r, side, fill) => `<path d="M ${cx} ${cy - r} A ${r} ${r} 0 0 ${side < 0 ? 0 : 1} ${cx} ${cy + r} Z" fill="${fill}" stroke="#333" stroke-width="0.6"/>`;
  s += `<polyline fill="none" stroke="#CC79A7" stroke-width="2" points="${D.helium3.map((h) => `${X(h.s)},${Y(h.dmBelow)}`).join(" ")}"/>`;
  s += `<line x1="${X(xr[0])}" y1="${Y(DM0)}" x2="${X(xr[1])}" y2="${Y(DM0)}" stroke="#999" stroke-dasharray="2 3"/>`;
  for (const r of rowsC) { const b0 = base.find((b) => b.s === r.s)?.rows.find((q) => Math.abs(q.gx - gx0) < 1e-3 && Math.abs(q.dm - r.dm) < 1e-6 && q.pep !== false), cx = X(r.s), cy = Y(r.dm);
    const tip = `s ${r.s}, Δm ${r.dm}: ${r.kind}${r.T ? `, ${(r.T / 1e6).toFixed(1)} MK` : ""}${b0 ? `; baked rules: ${b0.kind}${b0.T ? `, ${(b0.T / 1e6).toFixed(1)} MK` : ""}` : ""}`;
    if (b0 && b0.kind !== r.kind) s += `<g><title>${tip}</title>${half(cx, cy, 8, -1, COL[r.kind] ?? "#f0f")}${half(cx, cy, 8, 1, COL[b0.kind] ?? "#f0f")}</g>`;
    else s += `<circle cx="${cx}" cy="${cy}" r="8" fill="${COL[r.kind] ?? "#f0f"}" stroke="#333" stroke-width="0.6"><title>${tip}</title></circle>`;
    if (r.T) s += `<text x="${cx + 11}" y="${cy + 4}" font-size="9" fill="#333">${f1(r.T / 1e6)}</text>`; }
  const lx = W - R + 6; let ky = Y(yr[1]) + 6;
  for (const k of ["past helium", "helium", "helium-3", "triton", "mixed", "no hydrogen burning", "not by 400 MK"]) { s += `<circle cx="${lx + 6}" cy="${ky}" r="6" fill="${COL[k]}" stroke="#333" stroke-width="0.6"/>`; rlabel(lx + 16, ky + 4, k, "#333", 10); ky += 17; }
  rlabel(lx, ky + 8, "numbers: the core in MK", "#333", 10); rlabel(lx, ky + 22, "pink line: helium-3 → triton", "#CC79A7", 10); rlabel(lx, ky + 36, "below it (network masses)", "#CC79A7", 10);
  frame(X, Y, xr, yr, Ss, [0.5, 1, 1.5, 2, 2.5], "the strong force's strength s (network points)", "Δm (MeV)");
  y0p += PH; }

const H = y0p + 10;
writeFileSync(new URL("./dmmap.svg", import.meta.url), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" font-family="system-ui, sans-serif" font-size="12"><rect width="${W}" height="${H}" fill="#fff"/>${s}</svg>\n`);
console.log("→ four/papers/p3/figures/dmmap.svg");
