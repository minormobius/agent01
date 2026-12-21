/* adapters.mjs: from each paper's own build to the canonical rxiv form.

   An adapter reads a paper where its authors keep it and returns what a version record needs: the source as
   Pandoc Markdown (every number already filled by the paper's own build), the files that source reads, the
   bibliography, and the metadata lifted from the text. It never reruns a paper's build: it takes what that build
   last wrote, so the version is exactly the paper the authors last checked.

   Each adapter's changes to the text are mechanical and listed at its head. Nothing is reworded. */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, extname, basename } from "node:path";

export const ROOT = new URL("../../", import.meta.url).pathname;
const read = (p) => readFileSync(join(ROOT, p));
const readText = (p) => readFileSync(join(ROOT, p), "utf8");

export const MIME = {
  ".md": "text/markdown", ".tex": "application/x-tex", ".bib": "application/x-bibtex", ".json": "application/json",
  ".csv": "text/csv", ".svg": "image/svg+xml", ".png": "image/png", ".webp": "image/webp", ".jpg": "image/jpeg",
  ".pdf": "application/pdf", ".html": "text/html", ".txt": "text/plain",
};
export const mime = (p) => MIME[extname(p).toLowerCase()] || "application/octet-stream";

/* Contributors shared by the programme’s papers. Each adapter selects the byline in order. */
const PRINCIPAL = "did:plc:7zre4plmd5jllccww575j6sb"; // minormobius.bsky.social
export const PEOPLE = {
  "minor mobius": { name: "minor mobius", kind: "person", did: PRINCIPAL, roles: ["conceptualization", "supervision", "writing-review-editing"], contribution: "Chose the questions, judged the results and directed the work.", corresponding: true },
  Claude: { name: "Claude", kind: "agent", roles: ["methodology", "software", "formal-analysis", "investigation", "visualization", "writing-original-draft"], contribution: "Wrote the solvers and the tests, ran the calculations and wrote the text, in sessions directed by the PI. An AI system (Anthropic)." },
  Astra: { name: "Astra", kind: "agent", roles: ["audit", "validation"], contribution: "Audited the claims, the references and the reproduction against a pinned commit. An auditor instance directed by the PI; an AI system." },
};
const byline = (s) => s.split("·").map((x) => x.trim()).filter(Boolean).map((n) => PEOPLE[n] || { name: n });

/* ── text helpers ── */
export function title(md) { return (md.match(/^# (.+?)\s*(\{[^}]*\})?\s*$/m) || [])[1] || ""; }
export function section(md, name) {
  const re = new RegExp(`^## ${name}\\b.*$`, "m"), m = md.match(re);
  if (!m) return "";
  const rest = md.slice(m.index + m[0].length), end = rest.search(/^#{1,2} /m);
  return (end < 0 ? rest : rest.slice(0, end)).trim();
}
/* a relative link the version does not carry becomes absolute, against where the paper lives on the web */
export function absolutize(md, files, home) {
  const have = new Set(files.map((f) => f.path));
  return md.replace(/(!?\[[^\]]*\]\()([^)\s#]*)(#[^)\s]*)?(\))/g, (all, pre, url, frag = "", post) => {
    if (!url || /^[a-z][a-z0-9+.-]*:/i.test(url)) return all;
    if (have.has(url) || have.has(url.replace(/\.html$/, ".md"))) return all;
    return pre + new URL(url, home).href + frag + post;
  });
}
const fileOf = (path, from, role, extra = {}) => (path.endsWith(".md") ? { path, text: readText(from), role, ...extra } : { path, bytes: read(from), mimeType: mime(path), role, ...extra });

/* ═════════════ four · paper 1: Pandoc already ═════════════
   source  four/papers/p1/v1/ (the frozen version 1: paper.md, supplement.md, figures/, data/, ledger.json, PDFs)
   changes ../figures/ ../data/ ../ledger.json → the same files at the version's own paths;
           other relative links → absolute under four.mino.mobi/papers/p1/v1/ */
export function fourP1() {
  const dir = "four/papers/p1/v1", home = "https://four.mino.mobi/papers/p1/v1/";
  const fix = (md) => md.replace(/\]\(\.\.\/(figures|data)\//g, "]($1/").replace(/\]\(\.\.\/ledger\.json\)/g, "](ledger.json)");
  const paper = fix(readText(`${dir}/paper.md`)), supp = fix(readText(`${dir}/supplement.md`));
  const files = [
    { path: "paper.md", text: paper, role: "document" },
    { path: "supplement.md", text: supp, role: "supplement", title: "Supplement: appendices A–J" },
    ...readdirSync(join(ROOT, dir, "figures")).filter((f) => /\.(svg|png)$/.test(f)).sort().map((f) => fileOf(`figures/${f}`, `${dir}/figures/${f}`, "figure")),
    ...readdirSync(join(ROOT, dir, "data")).sort().map((f) => fileOf(`data/${f}`, `${dir}/data/${f}`, "data")),
    fileOf("data/table4.csv", "four/papers/p1/data/table4.csv", "data", { title: "The 4D table, Z = 1–140" }),
    fileOf("data/table3.csv", "four/papers/p1/data/table3.csv", "data", { title: "The same solver in three dimensions, Z = 1–36" }),
    fileOf("ledger.json", `${dir}/ledger.json`, "data", { title: "Every claim, recomputed, and whether it holds" }),
    fileOf("paper.pdf", `${dir}/paper.pdf`, "rendering", { title: "The authors' PDF" }),
    fileOf("supplement.pdf", `${dir}/supplement.pdf`, "rendering", { title: "The supplement as PDF" }),
  ];
  // the bibliography: pandoc's CSL (draft/references.json) with each entry's checked status from refs.json
  const csl = JSON.parse(readText("four/papers/p1/draft/references.json"));
  const status = new Map(JSON.parse(readText("four/papers/p1/refs.json")).refs.map((r) => [r.key, r]));
  const refs = csl.map((c) => {
    const s = status.get(c.id) || {};
    return { id: c.id, csl: c, doi: c.DOI, url: c.URL, checked: s.status, note: s.role };
  });
  files.push({ path: "references.json", text: JSON.stringify({ references: refs }, null, 1), role: "bibliography" });
  for (const f of files) if (f.text !== undefined) f.text = f.path.endsWith(".md") ? absolutize(f.text, files, home) : f.text;
  return {
    title: title(paper).replace(/\s*\{[^}]*\}$/, ""),
    abstract: section(paper, "Abstract"),
    authors: byline(paper.match(/::: p-authors\n(.+)\n:::/)[1]),
    statusNote: "Version 1, frozen 2026-11; audited in rounds by Astra, whose findings and the answers are on the paper's process page.",
    source: { format: "pandoc-markdown", entry: "paper.md", bibliography: "references.json", citationStyle: "author-year", files },
  };
}

/* ═════════════ kata · rope and wire: kata's small Markdown ═════════════
   kata's builds read a Markdown of their own: figures are [[fig:N]] lines defined in build.mjs, citations are bare
   tags (A1, F1 in R1; [K], [Ka1] in W1) defined in REFERENCES.md. The adapter
     - turns each [[fig:N]] into a Pandoc figure div, with the panels, labels, live links and caption that the
       paper's own build put in its HTML (so the figure is exactly what the authors last built);
     - turns each tag the references define into a Pandoc citation (A1 → @A1, [K] → [@K]), printed in label style
       so the text reads as before;
     - links "figure N" to the figure, as kata's build does;
     - makes every other relative link absolute under the paper's home. */
function figuresFromHtml(html, imgLive = false) {
  const figs = new Map();
  const unesc = (s) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
  for (const m of html.matchAll(/<figure[^>]*id="fig(\d+)"[^>]*>([\s\S]*?)<\/figure>/g)) {
    const n = +m[1], body = m[2];
    const cap = unesc((body.match(/<figcaption>([\s\S]*?)<\/figcaption>/) || [, ""])[1]).replace(/^Figure \d+\.\s*/, "").replace(/\s*Click a picture to make it live:.*$/, "");
    const panels = [];
    // panels in document order: each <img>, with the label printed under it, and a live view where there is one
    let group = "";
    for (const t of body.matchAll(/<div class="sub">([^<]*)<\/div>|<(?:div|button)[^>]*?(?:data-live="([^"]*)")?[^>]*>\s*<img[^>]*src="([^"]+)"[^>]*>\s*(?:<span>([^<]*)<\/span>)?/g)) {
      if (t[1] !== undefined) { group = unesc(t[1]); continue; }
      const onImg = imgLive ? (t[0].match(/<img[^>]*data-live="([^"]*)"/) || [])[1] : "";
      const live = t[2] ? unesc(t[2]) : onImg ? unesc(onImg) : "", label = unesc(t[4] || "");
      panels.push({ src: t[3], label: group && label ? `${group}: ${label}` : label || group, live });
    }
    figs.set(n, { panels, caption: cap });
  }
  return figs;
}
function figureDiv(n, f, home) {
  const img = (p) => `![${p.label.replace(/[[\]]/g, "\\$&")}](${p.src})${p.live ? `{live="${new URL(p.live, home).href}"}` : ""}`;
  return `::: {#fig-${n}}\n${f.panels.map(img).join("\n")}\n\n**Figure ${n}.** ${f.caption}\n:::`;
}
function refTable(md, cols) {
  const refs = [];
  for (const line of md.split("\n")) {
    const c = line.split("|").map((x) => x.trim());
    if (c.length < cols.min || !c[1] || c[1] === "" || /^-+$/.test(c[1]) || !/^[A-Z][A-Za-z0-9]*(, [A-Z][A-Za-z0-9]*)*$/.test(c[1])) continue;
    for (const key of c[1].split(", ")) refs.push({ key, ...cols.read(c) });
  }
  return refs;
}
const checkedFrom = (content, bib) => {
  const t = (content || "").toLowerCase().replace(/\*/g, "");
  if (/^(read|primary pdf read|.*\bread\b \(pdf|read \(open copy)/.test(t) && !/not read|not re-read/.test(t)) return "read";
  if (/abstract read/.test(t)) return "abstract";
  if (/confirmed|record seen|indexed/.test((bib || "") + " " + t)) return "index";
  return undefined;
};
/* a DOI in running text: up to the next space, comma or semicolon, without trailing punctuation or an unbalanced ) */
function doiIn(t) {
  let d = (t.match(/doi:\s*(10\.[^\s,;]+)/) || [])[1];
  if (!d) return undefined;
  for (;;) {
    if (/[.:]$/.test(d)) d = d.slice(0, -1);
    else if (d.endsWith(")") && (d.match(/\(/g) || []).length < (d.match(/\)/g) || []).length) d = d.slice(0, -1);
    else return d;
  }
}
function kataPaper({ dir, home, docs, refsMd, refCols, citeRe, citeTo, imgLive }) {
  const files = [];
  const REF = refTable(readText(`${dir}/${refsMd}`), refCols);
  const keys = new Set(REF.map((r) => r.key));
  for (const d of docs) {
    let md = readText(`${dir}/${d.from}`);
    const figs = figuresFromHtml(readText(`${dir}/${d.html}`), imgLive);
    // citations (outside code spans), then links to figures, then the figures themselves, so neither pass
    // touches a figure's panels or caption
    md = md.split(/(`[^`\n]*`)/).map((part, i) => (i % 2 ? part : part.replace(citeRe, (all, ...g) => citeTo(all, g, keys)))).join("");
    md = md.replace(/\bfigure (\d)([ab]?)\b(?![^[]*\])/g, "[figure $1$2](#fig-$1)");
    md = md.replace(/^\[\[fig:(\d+)\]\]$/gm, (all, n) => (figs.has(+n) ? figureDiv(+n, figs.get(+n), home) : all));
    for (const [n, f] of figs) for (const p of f.panels) if (!files.some((x) => x.path === p.src)) files.push(fileOf(p.src, `${dir}/${p.src}`, "figure"));
    files.push({ path: d.path, text: md, role: d.role, title: d.title });
  }
  const refs = REF.map((r) => ({ id: r.key, text: r.text, doi: doiIn(r.text), checked: r.checked, note: r.note }));
  files.push({ path: "references.json", text: JSON.stringify({ references: refs }, null, 1), role: "bibliography" });
  return files;
}

/* kata · R1 · Rope after the knot */
export function kataR1() {
  const dir = "kata/papers/r1", home = "https://kata.mino.mobi/papers/r1/";
  const files = kataPaper({
    dir, home, refsMd: "REFERENCES.md",
    refCols: { min: 6, read: (c) => ({ text: c[2], checked: checkedFrom(c[5], c[3]), note: `Content used: ${c[4]}. Bibliographic: ${c[3]}; content: ${c[5]}.` }) },
    docs: [
      { from: "DRAFT.md", html: "paper.html", path: "paper.md", role: "document" },
      { from: "FULL.md", html: "full.html", path: "full.md", role: "supplement", title: "Supplement G: the full account" },
    ],
    citeRe: /\b([A-H])(\d+)\b/g,
    citeTo: (all, g, keys) => (keys.has(all) ? "@" + all : all),
  });
  files.push(fileOf("REVIEW.md", `${dir}/REVIEW.md`, "review", { title: "Supplement F: the reviews" }));
  files.push(fileOf("paper.pdf", `${dir}/paper-journal.pdf`, "rendering", { title: "The authors' PDF (two columns)" }));
  for (const f of files) if (f.text !== undefined && f.path.endsWith(".md")) f.text = absolutize(f.text, files, home);
  const paper = files.find((f) => f.path === "paper.md").text;
  return {
    title: title(paper), abstract: section(paper, "Abstract"), authors: byline("Claude · Astra · minor mobius"),
    statusNote: (paper.match(/^\*(Draft [^*]+)\*$/m) || [])[1],
    source: { format: "pandoc-markdown", entry: "paper.md", bibliography: "references.json", citationStyle: "label", files },
  };
}

/* kata · W1 · A hot wire in four dimensions */
export function kataW1() {
  const dir = "kata/papers/w1", home = "https://kata.mino.mobi/papers/w1/";
  const files = kataPaper({
    dir, home, refsMd: "REFERENCES.md",
    refCols: { min: 5, read: (c) => ({ text: c[2], checked: checkedFrom(c[4]), note: `Content used: ${c[3]}. Status: ${c[4]}.` }) },
    docs: [
      { from: "DRAFT.md", html: "paper.html", path: "paper.md", role: "document" },
    ],
    citeRe: /\[([A-Za-z]{1,4}\d?)\]/g,
    citeTo: (all, g, keys) => (keys.has(g[0]) ? `[@${g[0]}]` : all),
  });
  files.push(fileOf("AUDIT.md", `${dir}/AUDIT.md`, "supplement", { title: "The audit sheet: each claim as a problem to reproduce" }));
  files.push(fileOf("REVIEW.md", `${dir}/REVIEW.md`, "review", { title: "The audits and what changed" }));
  for (const f of files) if (f.text !== undefined && f.path.endsWith(".md")) f.text = absolutize(f.text, files, home);
  const paper = files.find((f) => f.path === "paper.md").text;
  return {
    title: title(paper), abstract: section(paper, "Abstract"), authors: byline("Claude · Astra · minor mobius"),
    statusNote: (paper.match(/^\*(Draft [^*]+)\*$/m) || [])[1],
    source: { format: "pandoc-markdown", entry: "paper.md", bibliography: "references.json", citationStyle: "label", files },
  };
}

/* kata · W2 · A wing in four dimensions. W1's shape: bare [K] tags, one document, the audit sheet and the audit beside it.
   Its figure 1 is six panels drawn by CAD⁴, each with a live view named on the <img> (imgLive). The paper's own
   reference list (its last section) is dropped: the reader prints the bibliography from references.json. */
export function kataW2() {
  const dir = "kata/papers/w2", home = "https://kata.mino.mobi/papers/w2/";
  const files = kataPaper({
    dir, home, refsMd: "REFERENCES.md", imgLive: true,
    refCols: { min: 5, read: (c) => ({ text: c[2], checked: checkedFrom(c[4]), note: `Content used: ${c[3]}. Status: ${c[4]}.` }) },
    docs: [
      { from: "DRAFT.md", html: "paper.html", path: "paper.md", role: "document" },
    ],
    citeRe: /\[([A-Za-z]{1,4}\d?)\]/g,
    citeTo: (all, g, keys) => (keys.has(g[0]) ? `[@${g[0]}]` : all),
  });
  files.push(fileOf("AUDIT.md", `${dir}/AUDIT.md`, "supplement", { title: "The audit sheet: each claim as a problem to reproduce" }));
  files.push(fileOf("REVIEW.md", `${dir}/REVIEW.md`, "review", { title: "The audit of draft 12 and what changed" }));
  for (const f of files) if (f.text !== undefined && f.path.endsWith(".md")) f.text = absolutize(f.text, files, home);
  const doc = files.find((f) => f.path === "paper.md"); doc.text = doc.text.replace(/\n## References\n[\s\S]*$/, "\n");
  const paper = doc.text;
  return {
    title: title(paper), abstract: section(paper, "Abstract"), authors: byline(W2_BYLINE),
    statusNote: (paper.match(/^\*(Draft [^*]+)\*$/m) || [])[1],
    source: { format: "pandoc-markdown", entry: "paper.md", bibliography: "references.json", citationStyle: "label", files },
  };
}
/* the PI's decision of 2026-12-17: Astra, the auditor, is an author here as on R1 and W1 */
const W2_BYLINE = "Claude · Astra · minor mobius";

/* ═════════════ ana · paper 1 · Streets as tubes: Pandoc already, with the build's figure grids ═════════════
   source  ana/papers/p1/: draft/paper.md (build.mjs's output, every number filled), figures/, references.json (pandoc's
           CSL, each entry with the status REFERENCES.md explains), AUDIT.md (the audit sheet, A1–A11, with what the audit
           found), PREREG-MFD.md (Appendix A's registration), draft/paper.pdf
   changes each <figure class="jfig"> (raw HTML, which the reader escapes) → a Pandoc figure div with the same panels,
             labels, live views (absolute, on ana.mino.mobi) and caption; the "Tap a panel" line dropped;
           ../figures/ → figures/;
           the closing "## References" and its #refs div dropped (the reader prints the bibliography);
           other relative links → absolute under ana.mino.mobi/papers/p1/draft/ */
export function anaP1() {
  const dir = "ana/papers/p1", home = "https://ana.mino.mobi/papers/p1/draft/";
  const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  let md = readText(`${dir}/draft/paper.md`);
  md = md.replace(/<figure id="(fig-[^"]+)" class="jfig">([\s\S]*?)<\/figure>/g, (all, id, body) => {
    const panels = [...body.matchAll(/(<img [^>]*>)\s*<span>([^<]*)<\/span>/g)].map(([, img, label]) => {
      const src = img.match(/ src="([^"]+)"/)[1], live = (img.match(/ data-live="([^"]*)"/) || [])[1];
      return `![${unesc(label).replace(/[[\]]/g, "\\$&")}](${src.replace(/^\.\.\/figures\//, "figures/")})${live ? `{live="${new URL(unesc(live), home).href}"}` : ""}`;
    });
    const cap = (body.match(/<figcaption>([\s\S]*?)<\/figcaption>/) || [, ""])[1].replace(/<span class="tap">[\s\S]*?<\/span>/g, "").trim();
    return `::: {#${id}}\n${panels.join("\n")}\n\n${cap}\n:::`;
  });
  md = md.replace(/\]\(\.\.\/figures\//g, "](figures/").replace(/\n## References\n[\s\S]*$/, "\n");
  const files = [{ path: "paper.md", text: md, role: "document" }];
  for (const [, src] of md.matchAll(/\]\((figures\/[^)\s]+)\)/g)) if (!files.some((f) => f.path === src)) files.push(fileOf(src, `${dir}/${src}`, "figure"));
  files.push(fileOf("AUDIT.md", `${dir}/AUDIT.md`, "supplement", { title: "The audit sheet: each claim as a problem to reproduce, and what the audit found" }));
  files.push(fileOf("PREREG-MFD.md", `${dir}/PREREG-MFD.md`, "supplement", { title: "Appendix A's registration: the ring test, written before it ran" }));
  files.push(fileOf("provenance.json", `${dir}/provenance.json`, "data", { title: "Every data file the numbers are read from, with its SHA-256" }));
  files.push(fileOf("paper.pdf", `${dir}/draft/paper.pdf`, "rendering", { title: "The authors' PDF" }));
  const checked = { read: "read", index: "index" };
  const refs = JSON.parse(readText(`${dir}/references.json`)).map(({ status, ...c }) => ({ id: c.id, csl: c, doi: c.DOI, url: c.URL, checked: checked[status], note: status === "unverified" ? "Not yet confirmed against an index or the source (REFERENCES.md)." : undefined }));
  files.push({ path: "references.json", text: JSON.stringify({ references: refs }, null, 1), role: "bibliography" });
  for (const f of files) if (f.text !== undefined && f.path.endsWith(".md")) f.text = absolutize(f.text, files, home);
  const paper = files[0].text;
  return {
    title: title(paper).replace(/\s*\{[^}]*\}$/, ""),
    abstract: section(paper, "Abstract"),
    authors: byline(paper.match(/::: p-authors\n(.+)\n:::/)[1]),
    statusNote: "Audited by Astra against problems A1 to A11 of the audit sheet (a supplement here), with the corrections it asked for applied. Every number is read from the runs' data by the paper's build, and every model runs in the browser at ana.mino.mobi.",
    source: { format: "pandoc-markdown", entry: "paper.md", bibliography: "references.json", citationStyle: "author-year", files },
  };
}

/* Europa Atlas · v1. The preprint is a separate edition from archived draft 0.4.
   The eight figures, citations and prose are carried verbatim. */
export function inventingEuropa() {
  const dir = "eu/papers/rxiv/v1";
  const paper = readText(`${dir}/paper.md`);
  const files = [
    { path: "paper.md", text: paper, role: "document" },
    { path: "references.json", text: readText(`${dir}/references.json`), role: "bibliography" },
  ];
  for (const path of ["histories.png", "pairs.png", "interfaces.png", "freeze.png", "flow.png", "exchange.png", "comparison.png", "reversal.png"])
    files.push(fileOf(path, `${dir}/${path}`, "figure"));
  return {
    title: "Inventing Europa",
    abstract: section(paper, "Abstract"),
    authors: [
      { ...PEOPLE.Astra, contribution: "Reproduced 18 numerical checks on Atlas draft 0.4 and tested the sensitivity of ice motion and vapor release to modeling choices. An AI agent." },
      PEOPLE["minor mobius"],
    ],
    statusNote: "From tidal heating to frost at Conamara Chaos. This preprint incorporates two qualifications from the computational audit of Atlas draft 0.4.",
    source: { format: "pandoc-markdown", entry: "paper.md", bibliography: "references.json", citationStyle: "author-year", files },
  };
}

export const ADAPTERS = { "four-p1": fourP1, "kata-r1": kataR1, "kata-w1": kataW1, "kata-w2": kataW2, "ana-p1": anaP1, "inventing-europa": inventingEuropa };
void existsSync; void basename;
