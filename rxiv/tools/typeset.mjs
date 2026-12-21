/* typeset.mjs: a paper page, typeset by Typst into a PDF.

     node rxiv/tools/typeset.mjs [--typst <bin>] [--out <dir>] [--name rxiv.pdf] [--report] [slug …]

   What it reads is the static page prerender.mjs baked (rxiv/<handle>/<slug>/v<n>/[doc/<path>/]index.html), not the
   source: the page already holds everything the reader worked out (citations formatted, cross-references resolved, a
   LaTeX source converted, figure panels grouped, the source's own title block cleaned away). pandoc.js emits a fixed,
   small vocabulary of HTML and escapes everything that came from the source, so that HTML is a parse tree in all but
   name, and this walks it into Typst markup. Math is the TeX each formula carries in its MathML <annotation>, set by
   the mitex package; a formula mitex cannot set is printed as its TeX in a monospace box and counted (`--report`).
   Figures are the version's blobs, from mirror/, by the CID in their getBlob URL.

   Typst does what a browser's print cannot: Knuth-Plass paragraphs with hyphenation, math laid out from the font's
   MATH table, figures floated to the top or bottom of a page, footnotes at the foot of their page. Output is
   reproducible: the creation date is the version's own and only the fonts inside the Typst binary are used (New
   Computer Modern, its Math, DejaVu Sans Mono), so the same page gives the same bytes on any machine.

   This is the first of the deploy's two printers. A page it cannot take gets no PDF from it: Typst failed, or a formula
   is one mitex cannot set (the PDF would show TeX where the page shows math). print.mjs --missing then prints those
   pages with Chromium. The PDFs are written beside each page and not committed (.gitignore); the build directory
   (.typst-build) and the formula cache (.typst-cache.json) are gitignored too. Needs the typst binary (0.15) and, the
   first time, packages.typst.org for mitex. */

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync, copyFileSync, rmSync } from "node:fs";
import { join, dirname, relative } from "node:path";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpus } from "node:os";

const HERE = dirname(new URL(import.meta.url).pathname);
const SITE = join(HERE, "..");
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : d; };
const TYPST = opt("--typst", "typst");
const OUT = opt("--out", null);         // write the PDFs here (by page path) instead of beside each page
const NAME = opt("--name", "rxiv.pdf");
const REPORT = args.includes("--report") ? (args.splice(args.indexOf("--report"), 1), true) : false;
const only = args.filter((a) => !a.startsWith("--"));
const MITEX = "@preview/mitex:0.2.7";
const idx = JSON.parse(readFileSync(join(SITE, "mirror", "index.json"), "utf8"));
const BLOBS = join(SITE, "mirror", "blobs");

/* ─────────── HTML (ours) → a tree ─────────── */
const VOID = new Set(["img", "br", "hr", "meta", "link", "input", "col", "wbr", "source"]);
const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) => s.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, e) => e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] ?? m);
function parse(html) {
  const root = { tag: "#root", attrs: {}, children: [] }, stack = [root];
  const re = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s=>\/]+(?:="[^"]*"|='[^']*'|=[^\s>]+)?)*)\s*(\/?)>|([^<]+)|</g;
  let m;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[5] !== undefined) { top.children.push(decode(m[5])); continue; }
    if (!m[2]) { if (m[0] === "<") top.children.push("<"); continue; }
    const tag = m[2].toLowerCase();
    if (m[1]) { // close: pop to the matching open
      for (let k = stack.length - 1; k > 0; k--) if (stack[k].tag === tag) { stack.length = k; break; }
      continue;
    }
    const attrs = {};
    for (const a of m[3].matchAll(/([^\s=>\/]+)(?:="([^"]*)"|='([^']*)'|=([^\s>]+))?/g)) attrs[a[1].toLowerCase()] = decode(a[2] ?? a[3] ?? a[4] ?? "");
    const el = { tag, attrs, children: [] };
    top.children.push(el);
    if (!VOID.has(tag) && !m[4] && tag !== "script" && tag !== "style") stack.push(el);
    else if (tag === "script" || tag === "style") { const end = html.indexOf(`</${tag}>`, re.lastIndex); re.lastIndex = end < 0 ? html.length : end + tag.length + 3; }
  }
  return root;
}
const cls = (el) => (el.attrs?.class || "").split(/\s+/).filter(Boolean);
const has = (el, c) => cls(el).includes(c);
function find(el, pred) { if (typeof el === "string") return null; if (pred(el)) return el; for (const c of el.children) { const r = find(c, pred); if (r) return r; } return null; }
function findAll(el, pred, out = []) { if (typeof el === "string") return out; if (pred(el)) out.push(el); for (const c of el.children) findAll(c, pred, out); return out; }
const text = (el) => typeof el === "string" ? el : el.tag === "annotation" ? "" : el.children.map(text).join("");

/* ─────────── Typst output ─────────── */
// markup: every character Typst gives a meaning to, escaped
// After an embedded call (`#link(..)[..]`) Typst reads a `;` as the end of the call and drops it, a `(` as more
// arguments and `.x` as a field: so those three are escaped too, wherever they fall.
const tx = (s) =>
  s
    .replace(/[\\*_`$#<>@\[\]=\-+\/~'";(]|\.(?=[A-Za-z_])/g, (c) => (c === "'" ? "’" : c === '"' ? "”" : "\\" + c))
    .replace(/⁠/g, "");
const str = (s) => `"${s.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`;
const label = (id) => "rx-" + id.replace(/[^\w.:-]/g, (c) => "_" + c.codePointAt(0).toString(16));

class Typesetter {
  constructor({ ids, formula, image }) { this.ids = ids; this.formula = formula; this.image = image; this.notes = new Map(); this.placed = new Set(); }
  lab(id) { this.placed.add(label(id)); return `<${label(id)}>`; }
  /* a link to a label nothing carries (an id this walk did not place) becomes its text */
  finish(t) { return t.replace(/#link\(<(rx-[^>]+)>\)\[/g, (m, l) => (this.placed.has(l) ? m : "#[")); }

  inline(nodes) { return nodes.map((n) => this.inl(n)).join(""); }
  inl(n) {
    if (typeof n === "string") return tx(n.replace(/\s+/g, " "));
    if (n.attrs.id && this.ids.has(n.attrs.id) && n.tag !== "math") return `#metadata(none) ${this.lab(n.attrs.id)}` + this.inl({ ...n, attrs: { ...n.attrs, id: "" } });
    const kids = () => this.inline(n.children);
    switch (n.tag) {
      case "em": case "i": return `#emph[${kids()}]`;
      case "strong": case "b": return `#strong[${kids()}]`;
      case "del": return `#strike[${kids()}]`;
      case "sup": if (has(n, "fn-ref")) return this.footnote(n); return `#super[${kids()}]`;
      case "sub": return `#sub[${kids()}]`;
      case "code": return `#raw(${str(text(n))})`;
      case "br": return " \\\n";
      case "math": return this.math(n);
      case "img": return this.img(n, "inline");
      case "a": {
        const href = n.attrs.href || "";
        if (href.startsWith("#")) return this.ids.has(href.slice(1)) ? `#link(<${label(href.slice(1))}>)[${kids()}]` : kids();
        if (/^https?:|^mailto:/.test(href)) return `#link(${str(href)})[${kids()}]`;
        if (href.startsWith("/")) return `#link(${str("https://rxiv.mino.mobi" + href)})[${kids()}]`;
        return kids();
      }
      case "span": if (has(n, "checked")) return ""; return kids();
      default: return kids();
    }
  }
  math(n) {
    const tex = (find(n, (e) => e.tag === "annotation")?.children.join("") || "").trim();
    const display = n.attrs.display === "block";
    return this.formula(tex, display);
  }
  footnote(sup) {
    const nref = (find(sup, (e) => e.tag === "a")?.attrs.href || "").replace("#fn-", "");
    const li = this.notes.get(nref);
    return li ? `#footnote[${this.blocks(li.children.filter((c) => !(c.tag === "a" && has(c, "fn-back")))).trim()}]` : "";
  }
  img(n, where) {
    const f = this.image(n.attrs.src || "");
    if (!f) return where === "inline" ? `#text(fill: gray)[\\[${tx(n.attrs.alt || "figure")}\\]]` : `text(fill: gray)[\\[${tx(n.attrs.alt || "figure")}\\]]`;
    if (where === "inline") return `#box(image(${str(f)}, height: 1em))`;
    return `rx-image(${str(f)})`;
  }

  /* blocks: a list of nodes → markup, paragraphs separated by blank lines */
  blocks(nodes) {
    let out = "", run = [];
    const flushRun = () => { const t = this.inline(run).trim(); if (t) out += t + "\n\n"; run = []; };
    for (const n of nodes) {
      if (typeof n === "string" || !BLOCK.has(n.tag) && !(n.tag === "math" && n.attrs.display === "block")) { run.push(n); continue; }
      flushRun();
      out += this.block(n);
    }
    flushRun();
    return out;
  }
  anchor(n) { return n.attrs?.id && this.ids.has(n.attrs.id) ? `#metadata(none) ${this.lab(n.attrs.id)}\n` : ""; }
  block(n) {
    const kids = () => this.blocks(n.children);
    switch (n.tag) {
      case "p": return this.anchor(n) + this.inline(n.children).trim() + "\n\n";
      case "h1": case "h2": case "h3": case "h4": case "h5": case "h6": {
        const lv = Math.max(1, +n.tag[1] - 1);
        return `${"=".repeat(lv)} ${this.inline(n.children).trim()}${n.attrs.id ? ` ${this.lab(n.attrs.id)}` : ""}\n\n`;
      }
      case "math": return `${this.math(n)}\n\n`;
      case "blockquote": return `#quote(block: true)[\n${kids()}]\n\n`;
      case "pre": return `#raw(block: true, ${str(text(n).replace(/\n$/, ""))})\n\n`;
      case "hr": return `#line(length: 100%, stroke: 0.4pt + gray)\n\n`;
      case "ul": case "ol": return this.list(n) + "\n\n";
      case "figure": return this.figure(n);
      case "table": return this.table(n);
      case "section":
        if (has(n, "footnotes")) return "";
        return this.anchor(n) + kids();
      case "div":
        if (has(n, "table-wrap")) return kids();
        if (has(n, "math-display")) return kids();
        return this.anchor(n) + kids();
      default: return kids();
    }
  }
  list(n) {
    const items = n.children.filter((c) => c.tag === "li");
    const bib = has(n, "bib");
    const body = items.map((li) => {
      const anchor = li.attrs.id && this.ids.has(li.attrs.id) ? `#metadata(none) ${this.lab(li.attrs.id)}` : "";
      const hasBlocks = li.children.some((c) => typeof c !== "string" && BLOCK.has(c.tag));
      return `[${anchor}${hasBlocks ? this.blocks(li.children).trim() : this.inline(li.children).trim()}]`;
    });
    if (bib) return `#rx-bib(${has(n, "bib-label") || has(n, "bib-numeric") ? "true" : "false"}, ${body.join(", ")})`;
    if (n.tag === "ol") return `#enum(${n.attrs.start ? `start: ${+n.attrs.start}, ` : ""}${body.join(", ")})`;
    return `#list(${body.join(", ")})`;
  }
  figure(n) {
    const cap = find(n, (e) => e.tag === "figcaption");
    const caption = cap ? this.inline(cap.children).trim() : "";
    const id = n.attrs.id && this.ids.has(n.attrs.id) ? ` ${this.lab(n.attrs.id)}` : "";
    let body;
    if (has(n, "panels")) {
      // each row of panels its own grid, as wide as the reader draws it (n2, n3, n4); a shared label above a row
      const parts = n.children.filter((c) => c.tag === "div").map((g) => {
        if (has(g, "panel-sub")) return `align(left, text(size: 0.9em, weight: "bold")[${this.inline(g.children).trim()}])`;
        const panels = g.children.filter((p) => p.tag === "div" && has(p, "panel"));
        const cols = +((g.attrs.class || "").match(/\bn(\d)\b/)?.[1] || Math.min(panels.length, 4));
        return `grid(columns: (1fr,) * ${cols}, column-gutter: 10pt, row-gutter: 10pt, ${panels.map((p) => {
          const im = find(p, (e) => e.tag === "img"), lab = find(p, (e) => has(e, "panel-label"));
          return `stack(spacing: 4pt, ${im ? this.img(im, "panel") : "[]"}, text(size: 0.85em)[${lab ? this.inline(lab.children).trim() : ""}])`;
        }).join(", ")})`;
      });
      body = `stack(spacing: 10pt, ${parts.join(", ")})`;
    } else {
      const im = find(n, (e) => e.tag === "img");
      body = im ? this.img(im, "figure") : "[]";
    }
    return `#figure(${body}, caption: [${caption}])${id}\n\n`;
  }
  table(n) {
    const rows = findAll(n, (e) => e.tag === "tr");
    const head = find(n, (e) => e.tag === "thead");
    const ncol = Math.max(...rows.map((r) => r.children.filter((c) => c.tag === "td" || c.tag === "th").length));
    const align = [];
    const cell = (c, k) => { const a = (c.attrs.style || "").match(/text-align:(\w+)/)?.[1]; if (a && !align[k]) align[k] = a; return `[${this.inline(c.children).trim()}]`; };
    const hdr = head ? findAll(head, (e) => e.tag === "tr").map((r) => r.children.filter((c) => c.tag === "th" || c.tag === "td").map(cell).join(", ")).join(", ") : "";
    const bodyRows = rows.filter((r) => !head || !findAll(head, (e) => e === r).length).map((r) => { const cs = r.children.filter((c) => c.tag === "td" || c.tag === "th"); return [...cs.map(cell), ...Array(Math.max(0, ncol - cs.length)).fill("[]")].join(", "); });
    const cap = find(n, (e) => e.tag === "caption");
    const al = `(${Array.from({ length: ncol }, (_, k) => align[k] === "right" ? "right" : align[k] === "center" ? "center" : "left").join(", ")},)`;
    const id = n.attrs.id && this.ids.has(n.attrs.id) ? ` ${this.lab(n.attrs.id)}` : "";
    // a table with a caption floats, as in LaTeX; one without stays where the text put it
    return `#figure(kind: table, ${cap ? "" : "placement: none, "}caption: ${cap ? `[${this.inline(cap.children).trim()}]` : "none"}, rx-table(${ncol}, ${al}, (${hdr}${hdr ? "," : ""}), (${bodyRows.join(", ")}${bodyRows.length ? "," : ""})))${id}\n\n`;
  }
}
const BLOCK = new Set(["p", "h1", "h2", "h3", "h4", "h5", "h6", "blockquote", "pre", "hr", "ul", "ol", "figure", "table", "section", "div"]);

/* ─────────── formulas: which ones mitex can set ─────────── */
const CACHE = join(HERE, ".typst-cache.json"); // gitignored: tex hash → true | error
const cache = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
const fkey = (tex, d) => createHash("sha1").update((d ? "D" : "I") + tex).digest("hex").slice(0, 16);
const mitexCall = (tex, display) => display ? `#mitex(${str(tex)})` : `#mi(${str(tex)})`;
function checkFormulas(list, work) {
  const todo = [...new Map(list.filter(([t, d]) => !(fkey(t, d) in cache)).map((x) => [fkey(...x), x])).values()];
  if (!todo.length) return;
  mkdirSync(work, { recursive: true });
  // each formula alone, many at a time
  const per = Math.ceil(todo.length / Math.max(1, cpus().length));
  const jobs = [];
  for (let k = 0; k < todo.length; k += per) jobs.push(todo.slice(k, k + per));
  const script = jobs.map((batch, j) => batch.map(([tex, d]) => {
    const f = join(work, `f-${fkey(tex, d)}.typ`);
    writeFileSync(f, `#import "${MITEX}": *\n${mitexCall(tex, d)}\n`);
    return f;
  }));
  const results = script.map((files) => spawnSync("bash", ["-c", files.map((f) => `${JSON.stringify(TYPST)} compile --ignore-system-fonts ${JSON.stringify(f)} /dev/null --format pdf >/dev/null 2>${JSON.stringify(f + ".err")} && echo ok:${JSON.stringify(f)} || echo no:${JSON.stringify(f)}`).join("; ")], { encoding: "utf8", maxBuffer: 1 << 26 }));
  for (const r of results) for (const line of r.stdout.split("\n").filter(Boolean)) {
    const [st, f] = [line.slice(0, 2), line.slice(3)];
    const k = f.match(/f-([0-9a-f]+)\.typ$/)[1];
    cache[k] = st === "ok" ? true : (readFileSync(f + ".err", "utf8").match(/error: (.*)/)?.[1] || "failed");
  }
  writeFileSync(CACHE, JSON.stringify(cache));
}

/* ─────────── a page ─────────── */
const TEMPLATE = readFileSync(join(HERE, "typst", "rxiv.typ"), "utf8");
function typesetPage(file, work) {
  const tree = parse(readFileSync(file, "utf8"));
  const head = find(tree, (e) => has(e, "paper-head"));
  const body = find(tree, (e) => e.attrs?.id === "body");
  const ids = new Set(findAll(body, (e) => !!e.attrs?.id).map((e) => e.attrs.id));
  const formulas = findAll(body, (e) => e.tag === "math").map((m) => [(find(m, (e) => e.tag === "annotation")?.children.join("") || "").trim(), m.attrs.display === "block"]);
  findAll(head, (e) => e.tag === "math").forEach((m) => formulas.push([(find(m, (e) => e.tag === "annotation")?.children.join("") || "").trim(), m.attrs.display === "block"]));
  checkFormulas(formulas, join(work, "formulas"));
  const failed = [];
  const formula = (tex, display) => {
    if (!tex) return "";
    if (cache[fkey(tex, display)] === true) return mitexCall(tex, display);
    failed.push(tex);
    return `#rx-tex(${str(tex)}, ${display})`;
  };
  // figures: the CID in the getBlob URL names a blob in mirror/
  const imgs = join(work, "img"); mkdirSync(imgs, { recursive: true });
  const image = (src) => {
    const cid = src.match(/cid=([a-z0-9]+)/)?.[1]; if (!cid || !existsSync(join(BLOBS, cid))) return null;
    const head = readFileSync(join(BLOBS, cid)).subarray(0, 64).toString("latin1");
    const ext = head.startsWith("\x89PNG") ? "png" : head.startsWith("\xff\xd8") ? "jpg" : head.startsWith("RIFF") ? "webp" : head.startsWith("%PDF") ? "pdf" : head.startsWith("GIF") ? "gif" : /<svg|<\?xml/.test(head) ? "svg" : null;
    if (!ext) return null;
    copyFileSync(join(BLOBS, cid), join(imgs, `${cid}.${ext}`));
    return `img/${cid}.${ext}`;
  };
  const ts = new Typesetter({ ids, formula, image });
  for (const li of findAll(find(body, (e) => has(e, "footnotes")) || { children: [] }, (e) => e.tag === "li")) ts.notes.set((li.attrs.id || "").replace("fn-", ""), li);

  const kicker = text(find(head, (e) => has(e, "kicker")) || "").replace(/\s+/g, " ").trim();
  const title = ts.inline(find(head, (e) => e.tag === "h1")?.children || []).trim();
  const authors = findAll(find(head, (e) => has(e, "byline")) || { children: [] }, (e) => has(e, "author-name")).map((a) => `(${str(text(a.children.find((c) => typeof c === "string" || c.tag === "a") || "").trim())}, ${has(a, "agent")})`);
  const note = find(head, (e) => has(e, "status-note"));
  const prov = text(find(head, (e) => has(e, "print-only")) || "").trim();
  const docTitle = text(find(tree, (e) => e.tag === "title") || "").replace(/ · rxiv$/, "");
  const date = (kicker.match(/(\d{4}-\d\d-\d\d)/) || [, "2026-01-01"])[1];
  const doc = `${TEMPLATE}
#show: rx-paper.with(
  title: [${title}],
  plain-title: ${str(docTitle)},
  kicker: ${str(kicker)},
  authors: (${authors.join(", ")}${authors.length === 1 ? "," : ""}),
  note: ${note ? `[${ts.inline(note.children).trim()}]` : "none"},
  provenance: ${str(prov)},
  date: datetime(year: ${+date.slice(0, 4)}, month: ${+date.slice(5, 7)}, day: ${+date.slice(8, 10)}),
)
#import "${MITEX}": *

${ts.finish(ts.blocks(body.children))}`;
  writeFileSync(join(work, "main.typ"), doc);
  return { failed, formulas: formulas.length, date };
}

/* ─────────── every page ─────────── */
const pages = [];
const walk = (d) => { for (const n of readdirSync(d)) { const p = join(d, n); if (statSync(p).isDirectory()) walk(p); else if (n === "index.html") pages.push(p); } };
walk(join(SITE, idx.handle));
const targets = pages.filter((p) => /\/v\d+\/(doc\/.+\/)?index\.html$/.test(p) && (!only.length || only.some((s) => p.includes(`/${idx.handle}/${s}/`)))).sort();
const report = [];
let left = 0;
const leave = (rel, pdf, why) => { rmSync(pdf, { force: true }); console.error(`::warning::typeset: ${rel} left to print.mjs: ${why}`); left++; };
for (const file of targets) {
  const rel = relative(SITE, dirname(file));
  const work = join(OUT || join(SITE, ".typst-build"), rel);
  rmSync(join(work, "main.typ"), { force: true });
  const r = typesetPage(file, work);
  const pdf = OUT ? join(work, NAME) : join(dirname(file), NAME);
  const epoch = Math.floor(Date.parse(r.date + "T00:00:00Z") / 1000);
  const c = spawnSync(TYPST, ["compile", "--ignore-system-fonts", "--root", work, "--creation-timestamp", String(epoch), join(work, "main.typ"), pdf], { encoding: "utf8" });
  if (c.status) { leave(rel, pdf, c.stderr.trim().split("\n").slice(0, 12).join("\n") || `typst exited ${c.status}`); continue; }
  report.push({ page: rel, formulas: r.formulas, failed: r.failed });
  if (r.failed.length) { leave(rel, pdf, `${r.failed.length} of ${r.formulas} formulas mitex cannot set`); continue; }
  const bytes = readFileSync(pdf);
  const pagesN = (bytes.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
  console.error(`  ${rel}/${NAME}  ${pagesN} pages, ${Math.round(bytes.length / 1024)} kB, formulas ${r.formulas}/${r.formulas} by mitex`);
}
if (REPORT) for (const r of report) for (const f of r.failed) console.log(`${r.page}\t${f.replace(/\s+/g, " ").slice(0, 160)}\t${cache[fkey(f, false)] ?? cache[fkey(f, true)]}`);
console.error(`typeset: ${targets.length - left} of ${targets.length} pages by Typst${left ? `, ${left} left to print.mjs --missing` : ""}`);
