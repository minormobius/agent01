#!/usr/bin/env node
/* W2's figures, as SVG, from the data (node kata/papers/w2/charts.mjs; < 1 s). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { T, L, P, TR } from "./values.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), X_ = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;"), INK = "#1c1c1c", DIM = "#777", C = ["#1f6fb4", "#c0392b", "#2e8b57", "#8e44ad"];
const out = (name, svg) => { fs.mkdirSync(path.join(here, "fig"), { recursive: true }); fs.writeFileSync(path.join(here, "fig", name + ".svg"), svg); console.error("wrote fig/" + name + ".svg"); };
function frame({ w = 620, h = 380, xl, yl, xr, yr, logx, xt, yt }) { const Lm = 62, R = 16, Tm = 14, B = 48, fx = (x) => (logx ? Math.log(x / xr[0]) / Math.log(xr[1] / xr[0]) : (x - xr[0]) / (xr[1] - xr[0])), X = (x) => Lm + fx(x) * (w - Lm - R), Y = (y) => Tm + (1 - (y - yr[0]) / (yr[1] - yr[0])) * (h - Tm - B);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="Helvetica, Arial, sans-serif" font-size="13" fill="${INK}"><rect width="${w}" height="${h}" fill="#fff"/>`;
  for (const x of xt) s += `<line x1="${X(x)}" y1="${Tm}" x2="${X(x)}" y2="${h - B}" stroke="#e6e6e6"/><text x="${X(x)}" y="${h - B + 17}" text-anchor="middle" fill="${DIM}">${x}</text>`;
  for (const y of yt) s += `<line x1="${Lm}" y1="${Y(y)}" x2="${w - R}" y2="${Y(y)}" stroke="#e6e6e6"/><text x="${Lm - 7}" y="${Y(y) + 4}" text-anchor="end" fill="${DIM}">${y}</text>`;
  s += `<rect x="${Lm}" y="${Tm}" width="${w - Lm - R}" height="${h - Tm - B}" fill="none" stroke="#999"/><text x="${Lm + (w - Lm - R) / 2}" y="${h - 8}" text-anchor="middle">${X_(xl)}</text><text transform="translate(15 ${Tm + (h - Tm - B) / 2}) rotate(-90)" text-anchor="middle">${X_(yl)}</text>`;
  const line = (pts, col, dash) => `<polyline fill="none" stroke="${col}" stroke-width="2" ${dash ? `stroke-dasharray="${dash}"` : ""} points="${pts.map((p) => X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1)).join(" ")}"/>`, dots = (pts, col) => pts.map((p) => `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="4" fill="${col}"/>`).join(""), text = (x, y, t, col = DIM, anchor = "start") => `<text x="${X(x)}" y="${Y(y)}" fill="${col}" text-anchor="${anchor}">${X_(t)}</text>`;
  return { s, X, Y, line, dots, text, w, h, Lm, R, Tm, B }; }
{ const f = frame({ xl: "exponent p of the loading (1 − s²/a²)^p", yl: "D U²ρa³ / L²", xr: [0.2, 2.05], yr: [0.17, 0.34], xt: [0.25, 0.5, 1, 1.5, 2], yt: [0.18, 0.22, 0.26, 0.3, 0.34] }), pts = T.rows.map((r) => [r.p, r.k]);
  out("loading", f.s + f.line([[0.2, 3 / 16], [2.05, 3 / 16]], "#999", "6 4") + f.line(pts, C[0]) + f.dots(pts, C[0]) + f.text(1.2, 0.181, "3/16, the rigid disc's wake") + "</svg>"); }
{ const rows = P.rows.filter((r) => r.shape !== "disc").map((r) => [r.shape.replace("b/a = ", "").replace("inner/outer = ", ""), 1 / r.merit - 1]), w = 620, h = 30 + rows.length * 30, x0 = 170, sc = (w - x0 - 70) / 2;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" font-family="Helvetica, Arial, sans-serif" font-size="13" fill="${INK}"><rect width="${w}" height="${h}" fill="#fff"/>`;
  rows.forEach(([n, v], i) => { const y = 14 + i * 30, col = n.startsWith("annulus") ? C[1] : n.startsWith("ellipse") ? C[0] : C[2]; s += `<text x="${x0 - 8}" y="${y + 14}" text-anchor="end">${X_(n)}</text><rect x="${x0}" y="${y}" width="${Math.max(2, Math.min(v, 2) * sc).toFixed(1)}" height="20" fill="${col}"/><text x="${x0 + Math.min(v, 2) * sc + 6}" y="${y + 14}" fill="${DIM}">+${(100 * v).toFixed(v < 0.1 ? 1 : 0)}%</text>`; });
  out("planforms", s + "</svg>"); }
{ const f = frame({ xl: "span radius over chord, a/c", yl: "lift slope per radian (blue) · efficiency × 2π (green)", xr: [1, 16], yr: [0, 6.6], logx: true, xt: [1, 2, 4, 8, 16], yt: [0, 1, 2, 3, 4, 5, 6] }), sl = L.constant.map((r) => [r.a_over_c, r.CLalpha]), ef = L.constant.map((r) => [r.a_over_c, 2 * Math.PI * r.efficiency]), el = []; for (let i = 0; i <= 40; i++) { const ac = Math.pow(16, i / 40), c0 = 1.5 / ac; el.push([ac, 2 * Math.PI / (1 + Math.PI * Math.PI * c0 / 8)]); }
  out("slope", f.s + f.line([[1, 2 * Math.PI], [16, 2 * Math.PI]], "#999", "2 4") + f.line(el, C[0], "7 5") + f.line(sl, C[0]) + f.dots(sl, C[0]) + f.line(ef, C[2]) + f.dots(ef, C[2]) + f.text(1.1, 6.38, "2π: the section alone, and efficiency 1") + "</svg>"); }
{ const f = frame({ xl: "distance behind the wing's centre, in chords", yl: "wake energy coefficient / C_L²", xr: [0, 8.5], yr: [0, 0.16], xt: [0, 2, 4, 6, 8], yt: [0, 0.04, 0.08, 0.12, 0.16] }), ser = (k) => TR[k].d.planes.map((p) => [p.x, p.C_rot / TR[k].d.CL ** 2]); let s = f.s;
  for (const [a, col] of [[4, C[0]], [2, C[1]]]) s += f.line([[0, (3 * Math.PI) / 32 / a], [8.5, (3 * Math.PI) / 32 / a]], col, "6 4");
  s += f.line(ser("4_6"), C[0]) + f.dots(ser("4_6"), C[0]) + f.line(ser("4_10"), C[2]) + f.dots(ser("4_10"), C[2]) + f.line(ser("2_6"), C[1]) + f.dots(ser("2_6"), C[1]);
  out("trail", s + f.text(5.2, 0.152, "a/c = 2, 6°", C[1]) + f.text(5.2, 0.079, "a/c = 4: 6° blue, 10° green", C[0]) + "</svg>"); }
