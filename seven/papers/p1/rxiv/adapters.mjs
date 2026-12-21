/* adapters.mjs: this paper in rxiv's source form, for rxiv's own packer (rxiv/tools/pack.mjs on the rxiv surface's
   branch, which imports ADAPTERS, ROOT and mime from the adapters.mjs beside it; pack.mjs here puts a one-line shim
   there that re-exports this file). It reads what the paper's build last wrote and never reruns it.

   The paper's text is Markdown with this build's own conventions (../build.mjs). The changes are mechanical; nothing
   is reworded:
     - x_y, x_(…) and x^y, x^(…) → Pandoc's ~sub~ and ^sup^ (outside code spans and link addresses);
     - a line indented four spaces (a displayed formula) → a fenced div of class math-display, which the reader centres;
       its wide gaps are kept as em spaces;
     - [[fig:N]] → a Pandoc figure div with the panels, the live view each was taken from, and the caption, all from
       the build's own table (FIG in ../build.mjs);
     - [K] → [@K] for each key the reference list defines, printed in label style so the text reads as before; the
       list itself becomes references.json and the reader prints it where the list stood (::: {#refs});
     - "figure N" → a link to the figure;
     - a relative link to a file the version does not carry → absolute, at the pinned commit of the repository.
   The audit sheets and the notes they were written against go with it as supplements, through the same rules. */

import { readFileSync } from "node:fs";
import { join, extname, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FIG, PAGE } from "../build.mjs";
import { fill } from "../values.mjs";

const HERE = dirname(fileURLToPath(import.meta.url)), DIR = join(HERE, "..");
export const ROOT = join(HERE, "../../../../");   // the repository: papers.json's thumbnail is a path from here
const readText = (p) => readFileSync(join(DIR, p), "utf8");
const MIME = { ".md": "text/markdown", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".pdf": "application/pdf" };
export const mime = (p) => MIME[extname(p).toLowerCase()] || "application/octet-stream";
export const CONFIG = JSON.parse(readFileSync(join(HERE, "papers.json"), "utf8"));

/* the byline: the programme's three, with what each did on this paper */
const PRINCIPAL = "did:plc:7zre4plmd5jllccww575j6sb"; // minormobius.bsky.social
const AUTHORS = [
  { name: "Claude", kind: "agent", roles: ["methodology", "software", "formal-analysis", "investigation", "visualization", "writing-original-draft"], contribution: "Found the construction, wrote the proofs, the solvers, the pages and the text, in sessions directed by the PI. An AI system (Anthropic)." },
  { name: "Astra", kind: "agent", roles: ["audit", "validation", "formal-analysis"], contribution: "Audited the mathematics in four passes with independent computations; several arguments in the paper are the audit's and are credited where they stand. An auditor instance directed by the PI; an AI system." },
  { name: "minor mobius", kind: "person", did: PRINCIPAL, roles: ["conceptualization", "supervision", "writing-review-editing"], contribution: "Chose the questions, judged the results and directed the work.", corresponding: true },
];

/* ── the text rules ── */
const SUB = /_(\(([^)]*)\)|[A-Za-z0-9πσθ♯′]+)/g, SUP = /\^(\(([^)]*)\)|[A-Za-z0-9♯]+)/g;
const tight = (t) => t.replace(/ /g, "\\ ");   // Pandoc's scripts take no bare space
const scripts = (t) => t.replace(/[~$]/g, "\\$&").replace(SUB, (m, a, b) => `~${tight(b ?? a)}~`).replace(SUP, (m, a, b) => `^${tight(b ?? a)}^`).replace(/_/g, "\\_");
/* running text, outside code spans: links keep their address, the rest takes the rules */
function inline(text, { keys = new Set(), figures = false } = {}) {
  const prose = (t) => {
    t = t.replace(/\[([A-Za-z]{1,4}\d?)\]/g, (all, k) => (keys.has(k) ? `[@${k}]` : all));
    if (figures) t = t.replace(/\b([Ff]igure) (\d)\b/g, "[$1 $2](#fig-$2)");
    return scripts(t);
  };
  return text.split(/(`[^`]*`)/).map((part, i) => (i % 2 ? part
    : part.split(/(\[[^\]]+\]\([^)\s]+\))/).map((x, j) => { const m = j % 2 && x.match(/^\[([^\]]+)\]\((.+)\)$/); return m ? `[${scripts(m[1])}](${m[2]})` : prose(x); }).join(""))).join("");
}
const display = (lines, opt) => `::: math-display\n${lines.map((l) => inline(l.trim(), opt).replace(/ {3,}/g, "\u2003\u2003").replace(/^\|/, "\\|")).join("  \n")}\n:::`;
function blocks(md, opt, onLine = (l) => null) {
  const L = md.split("\n"), out = []; let buf = [];
  // ordinary lines are taken a run at a time, so a code span or a link that wraps onto the next line stays whole
  const flush = () => { if (buf.length) out.push(inline(buf.join("\n"), opt)); buf = []; };
  for (let i = 0; i < L.length;) {
    const own = onLine(L[i]); if (own !== null) { flush(); out.push(own); i++; continue; }
    if (/^ {4}\S/.test(L[i]) && (i === 0 || !L[i - 1].trim())) { flush(); const eq = []; while (i < L.length && /^ {4}\S/.test(L[i])) eq.push(L[i++]); out.push(display(eq, opt)); continue; }
    if (!L[i].trim()) { flush(); out.push(""); i++; continue; }
    buf.push(L[i++]);
  }
  flush();
  return out.join("\n");
}
/* a relative link the version does not carry becomes absolute (after rxiv's absolutize) */
function absolutize(md, have, home) {
  return md.replace(/(!?\[[^\]]*\]\()([^)\s#]*)(#[^)\s]*)?(\))/g, (all, pre, url, frag = "", post) => (!url || /^[a-z][a-z0-9+.-]*:/i.test(url) || have.has(url) ? all : pre + new URL(url, home).href + frag + post));
}

/* ── the figures, from the build's table ── */
const LABEL = {   // what each panel is, in the caption's own words; a shared head ("Ramps: ") makes a row of its own
  1: ["(a)", "(b)", "(c)"],
  2: ["(a) The floor plan", "Ramps: (b)", "Ramps: (c)", "Ramps: (d)"],
  3: ["Each corner at its place on B: (a) four layers", "Each corner at its place on B: (b) six layers", "Each corner at its place on B: (c) eight layers", "(d) Edge-on to the fourth axis, to scale", "(e) The storeys over one place"],
  4: [""],
};
function figureDiv(n) {
  const f = FIG[n], panels = f.rows.flat();
  if (panels.length !== LABEL[n].length) throw new Error(`figure ${n} has ${panels.length} panels and ${LABEL[n].length} labels`);
  const img = ([src, , , live], k) => `![${LABEL[n][k]}](fig/${src})${live ? `{live="${PAGE + live}"}` : ""}`;
  return { div: `::: {#fig-${n}}\n${panels.map(img).join("\n")}\n\n**Figure ${n}.** ${inline(fill(f.cap).out)}\n:::`, files: panels.map(([src]) => `fig/${src}`) };
}

/* ── the reference list → references.json ── */
function references(list) {
  const refs = [];
  for (const line of list.split("\n")) {
    const m = line.match(/^- \[([A-Za-z0-9]+)\] (.+)$/); if (!m) continue;
    const text = m[2], arxiv = (text.match(/arXiv:([a-z-]+\/\d{7}|\d{4}\.\d{4,5})/) || [])[1], doi = (text.match(/doi:(10\.[^\s,;]+?)[.,;]?(?=\s|$)/) || [])[1], web = (text.match(/\b(bsky\.app\/[^\s,;]+)/) || [])[1];
    const checked = /Abstract only/.test(text) ? "abstract" : /Not opened by us|not read by us|Known to us from summaries|known to us through/.test(text) ? "cited" : undefined;
    refs.push({ id: m[1], text: scripts(text), ...(doi ? { doi } : {}), ...(arxiv ? { url: `https://arxiv.org/abs/${arxiv}` } : web ? { url: `https://${web}` } : {}), ...(checked ? { checked } : {}) });
  }
  return refs;
}

const SUPPLEMENTS = [
  ["AUDIT-4.md", "review", "The fourth audit sheet (the draft paper itself): what was asked, the verdict, each finding and what changed"],
  ["AUDIT-3.md", "review", "The third audit sheet (the outline of the proof in R⁴), with the verdict"],
  ["AUDIT-2.md", "review", "The second audit sheet (four dimensions: what an endless sheet cannot be), with the verdict"],
  ["AUDIT.md", "review", "The first audit sheet (counting, the R³ sheets, five dimensions), with the verdict"],
  ["NOTE-four.md", "supplement", "The note the second and third audits read: the arguments as first written, with their repairs"],
  ["NOTE-dimensions.md", "supplement", "The note the first audit read: five dimensions or more, written out"],
  ["PRIOR-ART.md", "supplement", "What a search for prior work found"],
];

export function sevenP1() {
  const code = CONFIG.papers[0].versions.at(-1).code, at = `${code.repo}/blob/${code.commit}/${code.path}/`;
  let md = readText("DRAFT.md");
  const a = md.indexOf("\n## References\n"), b = md.indexOf("\n## ", a + 5);
  if (a < 0 || b < 0) throw new Error("no References section followed by another");
  const refs = references(md.slice(a, b)), keys = new Set(refs.map((r) => r.id));
  md = md.slice(0, a) + "\n## References\n\n::: {#refs}\n:::\n" + md.slice(b);
  const files = [], figs = [];
  md = blocks(md, { keys, figures: true }, (l) => { const m = l.match(/^\[\[fig:(\d)\]\]$/); if (!m) return null; const f = figureDiv(+m[1]); figs.push(...f.files); return f.div; });
  files.push({ path: "paper.md", text: md, role: "document" });
  for (const p of figs) files.push({ path: p, bytes: readFileSync(join(DIR, p)), mimeType: mime(p), role: "figure" });
  for (const [p, role, title] of SUPPLEMENTS) files.push({ path: p, text: blocks(readText(p), {}), role, title });
  files.push({ path: "data/base.json", text: readText("data/base.json"), role: "data", title: "The base surface as a table (appendix A): 24 corners on the D4 lattice, 56 triangles, three periods" });
  files.push({ path: "paper.pdf", bytes: readFileSync(join(DIR, "paper.pdf")), mimeType: "application/pdf", role: "rendering", title: "The authors' PDF" });
  files.push({ path: "references.json", text: JSON.stringify({ references: refs }, null, 1), role: "bibliography" });
  const have = new Set(files.map((f) => f.path));
  for (const f of files) if (f.text !== undefined && f.path.endsWith(".md")) f.text = absolutize(f.text, have, at);
  const paper = files[0].text, sec = (name) => { const m = paper.match(new RegExp(`^## ${name}\\b.*$`, "m")); const rest = paper.slice(m.index + m[0].length), end = rest.search(/^#{1,2} /m); return rest.slice(0, end).trim(); };
  return {
    title: paper.match(/^# (.+)$/m)[1], abstract: sec("Abstract"), authors: AUTHORS,
    statusNote: (paper.match(/^\*(Draft [^*]+)\*$/m) || [])[1],
    source: { format: "pandoc-markdown", entry: "paper.md", bibliography: "references.json", citationStyle: "label", files },
  };
}

export const ADAPTERS = { "seven-p1": sevenP1 };
