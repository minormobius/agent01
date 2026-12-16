#!/usr/bin/env node
/* W2's build (forked from W1's): text.md → DRAFT.md and paper.html. {{tokens}} are filled from values.mjs (which reads wire4's data),
   [[fig:N]] markers become the figures (charts.mjs makes the SVGs). Edit text.md only.
   node kata/papers/w2/build.mjs           write
   node kata/papers/w2/build.mjs --check   exit 1 if a token has no value or the files on disk are not what this gives
   The page uses the rope paper's stylesheet (../r1/paper.css: same site). */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fill } from "./values.mjs";
import { TERMS as W1 } from "../w1/glossary.mjs";
const TERMS = [["induced drag", "Lift-induced_drag"], ["added mass", "Added_mass"], ["lifting-line", "Lifting-line_theory"], ["aerofoil", "Airfoil"], ["circulation", "Circulation_(physics)"], ["boundary-element", "Boundary_element_method"], ["potential", "Potential_flow"], ...W1];
const here = path.dirname(fileURLToPath(import.meta.url)), CHECK = process.argv.includes("--check");
const FIG = {
  1: { narrow: true, imgs: [["loading", ""]], cap: "Induced drag of a round span against the shape of its loading, Γ = (1 − s²/a²)^p, at given lift. The least is the semi-ellipse, p = 1/2, where the wake moves as a rigid disc; the line is 3/16." },
  2: { narrow: true, imgs: [["planforms", ""]], cap: "Induced drag of ten planforms of equal span area at equal lift, against the disc's (the second instance's boundary-element computation)." },
  4: { narrow: true, imgs: [["trail", ""]], cap: "The energy of the wake's rotational cross-flow, as a drag coefficient over the lift coefficient squared, against distance behind the round wing (the trailing edge is at 0.5). Dashed: section 2's least induced drag, (3π/32)(c/a), for each width. The wake starts a little below the law and viscosity then eats it." },
  3: { narrow: true, imgs: [["slope", ""]], cap: "The round wing of constant chord by the lifting line: lift slope, and the share of the least possible induced drag it achieves, against span radius over chord. The dashed line is the elliptic chord's closed form at the same mean chord." },
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const inline = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*(.+?)\*(?=[\s).,;:]|$)/g, "$1<i>$2</i>").replace(/`(.+?)`/g, "<code>$1</code>").replace(/\[([A-Za-z]{1,4}\d?)\]/g, '<a class="cite" href="#ref-$1">[$1]</a>').replace(/\bfigure (\d)([ab]?)\b/g, '<a href="#fig$1">figure $1$2</a>');
/* link each glossary term once, at its first appearance, in text that is not already inside a link, code or a tag */
function wiki(html, seen) { let depth = 0; return html.split(/(<[^>]+>)/).map((part) => { if (part.startsWith("<")) { if (/^<(a|code)\b/.test(part)) depth++; else if (/^<\/(a|code)>/.test(part)) depth--; return part; } if (depth) return part;
  for (const [pat, title] of TERMS) { if (seen.has(title)) continue; const re = new RegExp("(^|[^A-Za-z\u0000])(" + pat + ")(?![A-Za-z])"); if (re.test(part)) { seen.add(title); part = part.replace(re, (m, a, b) => a + "\u0000" + title + "\u0001" + b + "\u0002"); } }
  return part; }).join("").replace(/\u0000([^\u0001]*)\u0001([^\u0002]*)\u0002/g, (m, title, text) => `<a class="wk" href="https://en.wikipedia.org/wiki/${encodeURI(title)}" title="Wikipedia: ${title.replace(/_/g, " ")}">${text}</a>`); }
function build() { const filled = fill(fs.readFileSync(path.join(here, "text.md"), "utf8")), md = filled.out, out = [], L = md.split("\n"); let i = 0, title = "", inRefs = false; const seen = new Set();
  const src = (n) => "fig/" + (n.includes(".") ? n : n + ".svg"), pic = ([s, l], cap) => `<div><img class="chart" src="${src(s)}" alt="${esc(l || cap)}" style="width:100%">${l ? `<span>${esc(l)}</span>` : ""}</div>`;
  const figure = (n) => { const f = FIG[n]; return `<figure class="fig wide" id="fig${n}"${f.narrow ? ' style="max-width:62%"' : ""}>${f.top ? `<div class="row1">${pic(f.top, f.cap)}</div>` : ""}<div class="${f.imgs.length > 1 ? "row2" : "row1"}">${f.imgs.map((q) => pic(q, f.cap)).join("")}</div><figcaption><b>Figure ${n}.</b> ${esc(f.cap)}</figcaption></figure>`; };
  while (i < L.length) { const l = L[i];
    if (!l.trim()) { i++; continue; }
    const fm = l.match(/^\[\[fig:(\d)\]\]$/); if (fm) { out.push(figure(+fm[1])); i++; continue; }
    const hm = l.match(/^(#{1,3}) (.*)$/); if (hm) { if (hm[1].length === 1) title = hm[2]; inRefs = hm[2] === "References"; const id = hm[2].toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); out.push(`<h${hm[1].length} id="${id}">${inline(hm[2])}</h${hm[1].length}>`); i++; continue; }
    if (l.startsWith("|")) { const rows = []; while (i < L.length && L[i].startsWith("|")) rows.push(L[i++].split("|").slice(1, -1).map((x) => x.trim())); out.push(`<div class="table-fig"><table class="booktabs"><thead><tr>${rows[0].map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${rows.slice(2).map((r) => `<tr>${r.map((c) => `<td>${wiki(inline(c), seen)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`); continue; }
    if (/^- /.test(l)) { const items = []; while (i < L.length && (/^- /.test(L[i]) || /^  \S/.test(L[i]))) { if (/^- /.test(L[i])) items.push(L[i].slice(2)); else items[items.length - 1] += " " + L[i].trim(); i++; }
      out.push(inRefs ? `<div class="p-refs"><ol style="list-style:none;padding-left:0">${items.map((t) => { const k = t.match(/^\[([A-Za-z0-9]+)\]/); return `<li id="ref-${k ? k[1] : ""}">${inline(t).replace(/<a class="cite"[^>]*>(\[[^\]]+\])<\/a>/, "$1")}</li>`; }).join("")}</ol></div>` : `<ul>${items.map((t) => `<li>${wiki(inline(t), seen)}</li>`).join("")}</ul>`); continue; }
    const para = []; while (i < L.length && L[i].trim() && !/^(#{1,3} |\||- |\[\[fig:)/.test(L[i])) para.push(L[i++]); const t = para.join(" "); out.push(/^(D = L² . \(2 U² M′\)|D = \(3.16\) L²|∂φ.∂y = )/.test(t) ? `<p style="text-align:center"><i>${inline(t)}</i></p>` : `<p>${wiki(inline(t), seen)}</p>`); }
  const iT = out.findIndex((h) => h.startsWith("<h1")), status = out[iT + 1] && out[iT + 1].startsWith("<p><i>") ? out.splice(iT + 1, 1)[0] : "";
  out[iT] = out[iT].replace("<h1", '<h1 class="p-title"') + `<div class="p-authors"><p>Claude (two instances: kata, ana) · minor mobius</p></div><div class="p-affils"><p><a href="https://kata.mino.mobi">kata.mino.mobi</a></p></div><p class="p-meta">A working draft toward paper 4 of the mino.mobi journal (paper 3: <a href="../w1/paper.html">a hot wire in four dimensions</a>). Every computed number is filled from the code's data on each build. ${status.replace(/^<p>|<\/p>$/g, "")}</p><hr class="p-rule">`;
  const iA = out.findIndex((h) => h.startsWith('<h2 id="abstract"')); if (iA >= 0) { let j = iA + 1; while (j < out.length && !out[j].startsWith("<h2")) j++; out.splice(iA, j - iA, `<div class="p-abstract"><span class="lbl">Abstract</span>${out.slice(iA + 1, j).join("")}</div>`); }
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><link rel="icon" href="data:,">
<meta name="description" content="A wing in four dimensions has a span of two dimensions. Its least induced drag is an added mass, Munk's theorem one dimension up; the round planform is best. A working draft, audited in part.">
<meta property="og:title" content="${esc(title)}"><meta property="og:url" content="https://kata.mino.mobi/papers/w2/paper">
<link rel="stylesheet" href="../r1/paper.css"><style>a.wk{color:inherit;text-decoration:underline dotted #999;text-underline-offset:3px}a.wk:hover{color:#1f6fb4;text-decoration-style:solid}@media print{a.wk{text-decoration:none}}</style></head><body>
<div class="toolbar"><span class="brand"><a href="../../">kata</a></span><span>a wing in four dimensions · working draft</span><span class="grow" style="flex:1"></span><a href="../">all papers</a><a href="../../wing4/">the wing, live</a><a href="AUDIT.md">audit sheet</a><a href="REVIEW.md">the audit</a><a href="REFERENCES.md">sources checked</a><a href="PLAN.md">plan</a><a href="PRIOR-ART.md">prior art</a><a href="text.md">source</a></div>
<article class="sheet"><div class="p-venue">kata.mino.mobi · working draft 13 · audited in part</div><div class="p-body single">
${out.join("\n")}
</div></article></body></html>`;
  return { md, html, missing: filled.missing, blocks: out.length }; }
const b = build();
if (b.missing.length) { console.error("no value for: " + b.missing.join(", ")); process.exit(1); }
const au = fill(fs.readFileSync(path.join(here, "audit.src.md"), "utf8")); if (au.missing.length) { console.error("audit sheet: no value for " + au.missing.join(", ")); process.exit(1); }
const files = [["DRAFT.md", b.md], ["paper.html", b.html], ["AUDIT.md", au.out]];
if (CHECK) { const stale = files.filter(([f, v]) => !fs.existsSync(path.join(here, f)) || fs.readFileSync(path.join(here, f), "utf8") !== v).map(([f]) => f); if (stale.length) { console.error("stale: " + stale.join(", ") + " (run node kata/papers/w2/build.mjs)"); process.exit(1); } console.error("current"); }
else { for (const [f, v] of files) fs.writeFileSync(path.join(here, f), v); console.error(`wrote DRAFT.md, paper.html and AUDIT.md: ${b.blocks} blocks`); }
