/* latex.js: a LaTeX paper → the Pandoc Markdown that pandoc.js renders. No DOM; runs in the browser and in node.

     latexToMarkdown(tex, { read, exists }) → { md, title, authors, abstract, keywords, bibitems, bibFiles, unknown }
     parseBib(text) → [{ id, csl, doi, url }]       a .bib file as references cite.js takes

   Converting rather than rendering LaTeX directly means a LaTeX paper gets everything a Markdown one has, and the
   same guarantees: citations against the bibliography, figure divs with panels, math by Temml, links between
   documents, every file checked against its CID, and raw HTML never passed through (nothing here emits HTML: the
   output is Markdown, and pandoc.js escapes). It is the subset papers use, not TeX:

     - the preamble's \newcommand, \renewcommand, \def, \let and \DeclareMathOperator are expanded everywhere, math
       included; \newtheorem declares theorem environments; \input and \include read other files of the version
     - \section … \subsubsection (starred or not, numbered, \appendix lettered), \paragraph as a run-in head
     - $…$, \(…\), \[…\], $$…$$, and equation, align, gather, multline, alignat, eqnarray, starred or not: numbered
       as LaTeX numbers them, with \label, \ref, \eqref, \autoref and \cref resolved to the numbers
     - figure (with subfigure, \subfloat, several \includegraphics), table with tabular (\multicolumn, booktabs
       rules), itemize, enumerate, description, quote, verbatim, lstlisting, abstract, theorem-like, proof
     - \cite, natbib's \citep \citet \citeauthor \citeyear, biblatex's \parencite \textcite, with pre- and post-notes;
       a .bib (parseBib), or thebibliography, or a .bbl in place of \bibliography
     - text: \emph \textbf \texttt \textsc \underline \footnote \url \href, accents, ligatures, dashes and quotes

   Anything else: an unknown command keeps the text of its last argument and an unknown environment its contents.
   Both are counted in `unknown`, so a reader can say what it did not understand. TikZ and other drawn figures are
   not rendered: the reader says so where they stand. */

import { plain } from "./pandoc.js";

/* ── reading arguments ── */
const isLetter = (c) => c !== undefined && /[A-Za-z]/.test(c);
function skipWs(s, i) { while (i < s.length && (s[i] === " " || s[i] === "\t" || (s[i] === "\n" && s[i + 1] !== "\n"))) i++; return i; }
function group(s, i) {                          // s[i] === "{": [inside, index after the closing brace]
  let d = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === "\\") { j++; continue; }
    if (c === "{") d++;
    else if (c === "}" && --d === 0) return [s.slice(i + 1, j), j + 1];
  }
  return [s.slice(i + 1), s.length];
}
function optArg(s, i) {                         // [inside, after] or [null, i] when there is no [ … ]
  const k = skipWs(s, i);
  if (s[k] !== "[") return [null, i];
  let d = 0;
  for (let j = k + 1; j < s.length; j++) {
    const c = s[j];
    if (c === "\\") { j++; continue; }
    if (c === "{") d++; else if (c === "}") d--;
    else if (c === "]" && d === 0) return [s.slice(k + 1, j), j + 1];
  }
  return [null, i];
}
function reqArg(s, i) {                         // a braced group, or a single token
  const k = skipWs(s, i);
  if (s[k] === "{") return group(s, k);
  if (s[k] === "\\") { const m = s.slice(k).match(/^\\([A-Za-z]+|.)/); return [m[0], k + m[0].length]; }
  return k < s.length ? [s[k], k + 1] : ["", k];
}
function adjacentGroups(s, i) {                 // every [ … ] and { … } straight after a command
  const args = [];
  for (;;) {
    const [o, j] = optArg(s, i);
    if (o !== null) { i = j; continue; }
    const k = s[i] === " " && s[i + 1] === "{" ? i + 1 : i;   // "\foo {x}" is still an argument
    if (s[k] !== "{") return [args, i];
    const [a, e] = group(s, k); args.push(a); i = e;
  }
}
function mathEnd(s, i) {                       // from just after an opening $: the index of the closing $
  let d = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === "\\") { j++; continue; }
    if (c === "{") d++; else if (c === "}") d--;
    else if (c === "$" && d <= 0) return j;
  }
  return s.length;
}
function findEnd(s, i, name) {                  // from just after \begin{name}: [inside, index after \end{name}]
  const b = `\\begin{${name}}`, e = `\\end{${name}}`;
  let d = 1, j = i;
  for (;;) {
    const nb = s.indexOf(b, j), ne = s.indexOf(e, j);
    if (ne < 0) return [s.slice(i), s.length];
    if (nb >= 0 && nb < ne) { d++; j = nb + b.length; continue; }
    if (--d === 0) return [s.slice(i, ne), ne + e.length];
    j = ne + e.length;
  }
}
function splitTop(s, sep) {                     // split at `sep` outside braces and environments
  const out = []; let d = 0, env = 0, last = 0;
  for (let j = 0; j < s.length; j++) {
    const c = s[j];
    if (c === "\\") {
      if (s.startsWith("\\begin{", j)) env++;
      else if (s.startsWith("\\end{", j)) env--;
      else if (sep === "\\\\" && s[j + 1] === "\\" && !d && !env) { out.push(s.slice(last, j)); j++; last = j + 1; continue; }
      j++; continue;
    }
    if (c === "{") d++; else if (c === "}") d--;
    else if (c === sep && !d && !env) { out.push(s.slice(last, j)); last = j + 1; }
  }
  out.push(s.slice(last));
  return out;
}

/* ── the text before conversion: comments, files, macros ── */
export function stripComments(s) {
  return s.replace(/\r\n?/g, "\n")
    .replace(/^[ \t]*%.*\n/gm, "")                                  // a line that is only a comment goes, newline and all
    .replace(/(^|[^\\])((?:\\\\)*)%.*$/gm, "$1$2");                 // the rest of a line after an unescaped %
}
function includeFiles(s, read, depth = 0) {
  if (depth > 8) return s;
  return s.replace(/\\(input|include|subfile)\s*\{([^}]+)\}/g, (all, _, name) => {
    const t = read(name.trim()) ?? read(name.trim() + ".tex");
    return t == null ? all : includeFiles(stripComments(t), read, depth + 1);
  });
}
function toggles(s) {                           // etoolbox: \newtoggle, \toggletrue, \togglefalse, \iftoggle{x}{yes}{no}
  if (!/\\iftoggle/.test(s)) return s;
  const on = new Map();
  for (const m of s.matchAll(/\\(newtoggle|toggletrue|togglefalse)\s*\{([^}]*)\}/g)) on.set(m[2].trim(), m[1] === "toggletrue");
  s = s.replace(/\\(newtoggle|toggletrue|togglefalse)\s*\{[^}]*\}/g, "");
  let out = "", last = 0, m; const re = /\\iftoggle\s*\{([^}]*)\}/g;
  while ((m = re.exec(s))) {
    const [yes, e1] = reqArg(s, re.lastIndex); const [no, e2] = reqArg(s, e1);
    out += s.slice(last, m.index) + (on.get(m[1].trim()) ? yes : no); last = e2; re.lastIndex = e2;
  }
  return out + s.slice(last);
}
function takeDefinitions(s, macros, theorems) {
  const re = /\\(newcommand|renewcommand|providecommand|DeclareRobustCommand|def|let|DeclareMathOperator|newtheorem|newenvironment|renewenvironment)(\*?)/g;
  let out = "", last = 0, m;
  while ((m = re.exec(s))) {
    if (isLetter(s[re.lastIndex])) continue;
    let i = re.lastIndex;
    const kind = m[1];
    const name = () => { const k = skipWs(s, i); if (s[k] === "{") { const [n, e] = group(s, k); i = e; return n.trim().replace(/^\\/, ""); } const mm = s.slice(k).match(/^\\([A-Za-z]+|.)/); i = k + (mm ? mm[0].length : 0); return mm ? mm[1] : ""; };
    try {
      if (kind === "def") {
        const n = name(); const params = s.slice(i).match(/^(#\d)*/)[0]; i += params.length;
        const [body, e] = group(s, skipWs(s, i)); i = e;
        macros.set(n, { n: params.length / 2, body });
      } else if (kind === "let") {
        const n = name(); const k = skipWs(s, i); const k2 = s[k] === "=" ? skipWs(s, k + 1) : k;
        const mm = s.slice(k2).match(/^\\([A-Za-z]+|.)/); i = k2 + (mm ? mm[0].length : 0);
        if (mm && mm[1] !== n) macros.set(n, { n: 0, body: mm[0] });
      } else if (kind === "DeclareMathOperator") {
        const n = name(); const [body, e] = reqArg(s, i); i = e;
        macros.set(n, { n: 0, body: `\\operatorname${m[2] ? "*" : ""}{${body}}` });
      } else if (kind === "newtheorem") {
        const [env, e1] = reqArg(s, i); i = e1;
        const [shared, e2] = optArg(s, i); i = e2;
        const [title, e3] = reqArg(s, i); i = e3;
        const [, e4] = optArg(s, i); i = e4;
        theorems.set(env.trim(), { title: title.trim(), counter: (shared || env).trim(), numbered: !m[2] });
      } else if (kind === "newenvironment" || kind === "renewenvironment") {
        const [, e1] = reqArg(s, i); i = e1;
        let [o] = optArg(s, i); while (o !== null) { [, i] = optArg(s, i); [o] = optArg(s, i); }
        [, i] = reqArg(s, i); [, i] = reqArg(s, i);           // their bodies are not used: the contents render as is
      } else {
        const n = name();
        const [argc, e1] = optArg(s, i); i = e1;
        const [dflt, e2] = optArg(s, i); i = e2;
        const [body, e3] = reqArg(s, i); i = e3;
        if (kind !== "providecommand" || !macros.has(n)) macros.set(n, { n: argc ? parseInt(argc, 10) || 0 : 0, opt: dflt ?? undefined, body });
      }
    } catch { continue; }
    out += s.slice(last, m.index); last = i; re.lastIndex = i;
  }
  return out + s.slice(last);
}
const escRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function expandMacros(s, macros) {
  if (!macros.size) return s;
  const re = new RegExp(`\\\\(${[...macros.keys()].sort((a, b) => b.length - a.length).map(escRe).join("|")})`, "g");
  for (let pass = 0; pass < 10; pass++) {
    let out = "", last = 0, m, changed = false;
    re.lastIndex = 0;
    while ((m = re.exec(s))) {
      if (/^[A-Za-z]/.test(m[1]) && isLetter(s[re.lastIndex])) continue;   // \Rmore is not \R
      let bs = 0; for (let k = m.index - 1; k >= 0 && s[k] === "\\"; k--) bs++;
      if (bs % 2) continue;                                                 // \\R is a line break, then R
      const def = macros.get(m[1]); let i = re.lastIndex; const args = [];
      let k = 0;
      if (def.n && def.opt !== undefined) { const [o, j] = optArg(s, i); args.push(o ?? def.opt); if (o !== null) i = j; k = 1; }
      for (; k < def.n; k++) { const [a, j] = reqArg(s, i); args.push(a); i = j; }
      const body = def.body.replace(/#([1-9])/g, (_, d) => args[d - 1] ?? "");
      out += s.slice(last, m.index) + body + (/\\[A-Za-z]+$/.test(body) && isLetter(s[i]) ? " " : "");
      last = i; re.lastIndex = i; changed = true;
    }
    s = out + s.slice(last);
    if (!changed) break;
  }
  return s;
}

/* ── tables of names ── */
const ACCENT = { "'": "\u0301", "`": "\u0300", "^": "\u0302", '"': "\u0308", "~": "\u0303", "=": "\u0304", ".": "\u0307", u: "\u0306", v: "\u030C", H: "\u030B", c: "\u0327", k: "\u0328", r: "\u030A", d: "\u0323", b: "\u0331" };
const SYMBOL = {
  ldots: "…", dots: "…", textellipsis: "…", textendash: "–", textemdash: "—", textquoteleft: "‘", textquoteright: "’",
  textquotedblleft: "“", textquotedblright: "”", S: "§", P: "¶", dag: "†", ddag: "‡", textdagger: "†", textdaggerdbl: "‡",
  copyright: "©", textcopyright: "©", textregistered: "®", texttrademark: "™", textdegree: "°", textbackslash: "\\\\",
  textasciitilde: "~", textasciicircum: "\\^", textbar: "\\|", textless: "<", textgreater: ">", textbullet: "•",
  ss: "ß", o: "ø", O: "Ø", ae: "æ", AE: "Æ", oe: "œ", OE: "Œ", aa: "å", AA: "Å", l: "ł", L: "Ł", i: "ı", j: "ȷ",
  pounds: "£", euro: "€", checkmark: "✓", textmu: "µ", textperthousand: "‰", textsection: "§", textpilcrow: "¶",
  LaTeX: "LaTeX", TeX: "TeX", LaTeXe: "LaTeX2ε", BibTeX: "BibTeX", XeTeX: "XeTeX", LuaTeX: "LuaTeX", eg: "e.g.", ie: "i.e.", Eg: "E.g.", Ie: "I.e.", vs: "vs.", etc: "etc.", wrt: "w.r.t.", cf: "cf.", Cf: "Cf.", aka: "a.k.a.", iid: "i.i.d.",
  etal: "et al.", quad: " ", qquad: " ", enspace: " ", thinspace: " ", nobreakspace: "\u00a0", space: " ", newline: " ",
  linebreak: " ", today: "", hfill: " ", break: " ", par: "\n\n",
};
const DROP = new Set(("noindent indent centering raggedright raggedleft maketitle tableofcontents listoffigures listoftables " +
  "clearpage cleardoublepage newpage pagebreak nopagebreak smallskip medskip bigskip vfill relax protect sloppy fussy " +
  "footnotesize small large Large LARGE huge Huge normalsize scriptsize tiny selectfont bfseries itshape rmfamily sffamily " +
  "ttfamily mdseries upshape scshape slshape normalfont onecolumn twocolumn frontmatter mainmatter backmatter boldmath " +
  "unboldmath allowbreak hline toprule midrule bottomrule frenchspacing nonfrenchspacing appendixpage makeatletter makeatother " +
  "begingroup endgroup allowdisplaybreaks centerline protected baselineskip linewidth textwidth columnwidth hbadness vbadness strut leavevmode ignorespaces unskip FloatBarrier acknowledgments acknowledgements").split(" "));
const DROP_ARGS = { vspace: 1, hspace: 1, setlength: 2, addtolength: 2, setcounter: 2, addtocounter: 2, newcounter: 1, pagestyle: 1,
  thispagestyle: 1, bibliographystyle: 1, index: 1, phantom: 1, hphantom: 1, vphantom: 1, graphicspath: 1, enlargethispage: 1,
  hypersetup: 1, captionsetup: 1, usepackage: 1, RequirePackage: 1, documentclass: 1, linespread: 1, color: 1, definecolor: 3,
  pdfbookmark: 2, addcontentsline: 3, renewcommand: 0, numberwithin: 2, setcitestyle: 1, bibpunct: 6, footnotemark: 0,
  date: 1, thanks: 1, affiliation: 1, affil: 1, address: 1, email: 1, institute: 1, orcid: 1, inst: 1, altaffiliation: 1,
  keywords: 1, pacs: 1, subjclass: 1, received: 1, accepted: 1, published: 1, titlerunning: 1, authorrunning: 1, shorttitle: 1,
  shortauthors: 1, runningtitle: 1, ead: 1, tnotetext: 1, fntext: 1, cortext: 1, corref: 1, fnref: 1, tnoteref: 1, cormark: 1,
  newpage: 0, nocite: 1, bibliography: 1, addbibresource: 1, printbibliography: 0, rowcolor: 1, cellcolor: 1, arrayrulecolor: 1,
  fontsize: 2, newcolumntype: 2, rule: 2, pgfplotsset: 1, algrenewcommand: 2, algnewcommand: 2, usetikzlibrary: 1, crefname: 3, Crefname: 3,
  cline: 1, cmidrule: 1, addlinespace: 0, specialrule: 3, resizebox: 2, scalebox: 1, rotatebox: 1, adjustbox: 1 };
const WRAP = { emph: ["*", "*"], textit: ["*", "*"], textsl: ["*", "*"], textbf: ["**", "**"], textsc: ["[", "]{.smallcaps}"],
  underline: ["[", "]{.underline}"], uline: ["[", "]{.underline}"], textsuperscript: ["^", "^"], textsubscript: ["~", "~"] };
const KEEP = new Set("rlap llap clap multirow makecell shortstack raisebox parbox text textrm textup textnormal textsf textmd mbox hbox makebox fbox framebox textcolor colorbox mathrm emphasize".split(" "));
const DECL = { bf: "textbf", bfseries: "textbf", it: "textit", itshape: "textit", em: "emph", sl: "textsl", slshape: "textsl", sc: "textsc", scshape: "textsc", tt: "texttt", ttfamily: "texttt" };
const SECTIONS = { part: 1, chapter: 1, section: 2, subsection: 3, subsubsection: 4, paragraph: 5, subparagraph: 5 };
const MATH_ENVS = /^(equation|align|gather|multline|flalign|alignat|eqnarray|displaymath|math|dmath|xalignat)\*?$/;
const THEOREMS = { theorem: "Theorem", lemma: "Lemma", proposition: "Proposition", corollary: "Corollary", definition: "Definition", remark: "Remark",
  example: "Example", conjecture: "Conjecture", claim: "Claim", assumption: "Assumption", hypothesis: "Hypothesis", observation: "Observation",
  note: "Note", fact: "Fact", problem: "Problem", question: "Question", exercise: "Exercise", notation: "Notation" };
const ENV_ARGS = { tabular: 1, "tabular*": 2, tabularx: 2, tabulary: 2, longtable: 1, minipage: 1, subfigure: 1, subtable: 1,
  wrapfigure: 2, wraptable: 2, thebibliography: 1, multicols: 1, alignat: 1, "alignat*": 1, xalignat: 1, adjustbox: 1,
  otherlanguage: 1, "otherlanguage*": 1, sidewaysfigure: 0, SCfigure: 0, tcolorbox: 0 };
const KIND = { section: "Section", appendix: "Appendix", figure: "Figure", table: "Table", equation: "Equation", item: "item" };
const IMG_EXT = [".svg", ".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif"];
const DRAWN = /\\begin\{(tikzpicture|pgfpicture|picture|pspicture|axis)\}/;

class Converter {
  constructor(opts = {}) {
    this.read = opts.read || (() => null);
    this.exists = opts.exists || (() => false);
    this.theorems = new Map(Object.entries(THEOREMS).map(([k, t]) => [k, { title: t, counter: k, numbered: true }]));
    this.c = { eq: 0, fig: 0, tab: 0, sec: [0, 0, 0, 0, 0, 0], thm: {} };
    this.labels = new Map(); this.ids = new Set();
    this.appendix = false; this.chapters = false;
    this.bibitems = []; this.bibFiles = []; this.refsPlaced = false;
    this.unknown = new Map(); this.graphicspath = [""];
    this.ctx = null; this.runin = "";
    this.abstract = ""; this.keywords = [];
  }
  miss(what) { this.unknown.set(what, (this.unknown.get(what) || 0) + 1); }
  uid(base) {
    let id = base.replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "x", k = 1, out = id;
    while (this.ids.has(out)) out = `${id}-${++k}`;
    this.ids.add(out); return out;
  }
  labelId(key, prefix) { const k = key.trim().replace(/^(fig|tab|eq|sec|thm|app|subsec)[:.-]/i, ""); return this.uid(`${prefix}-${k}`); }
  setLabel(key, rec) { this.labels.set(key.trim(), rec); }

  /* blocks: paragraphs, headings, environments, display math */
  blocks(s) {
    const out = []; let para = "", i = 0;
    const flush = () => { const p = this.para(para); para = ""; if (p) { out.push(this.runin + p); this.runin = ""; } };
    while (i < s.length) {
      const c = s[i];
      if (c === "\n") {
        const m = /^\n[ \t]*\n\s*/.exec(s.slice(i, i + 400));
        if (m) { flush(); i += m[0].length; continue; }
        para += " "; i++; continue;
      }
      if (c === "$") {
        if (s[i + 1] === "$") { const e = s.indexOf("$$", i + 2); flush(); out.push(this.display("", s.slice(i + 2, e < 0 ? s.length : e))); i = e < 0 ? s.length : e + 2; continue; }
        const e = mathEnd(s, i + 1);
        para += s.slice(i, e + 1); i = e + 1; continue;
      }
      if (c === "\\") {
        const n = s[i + 1];
        if (n === "[") { const e = s.indexOf("\\]", i + 2); flush(); out.push(this.display("", s.slice(i + 2, e < 0 ? s.length : e))); i = e < 0 ? s.length : e + 2; continue; }
        if (n === "(") { const e = s.indexOf("\\)", i + 2); para += s.slice(i, e < 0 ? s.length : e + 2); i = e < 0 ? s.length : e + 2; continue; }
        if (!isLetter(n)) { para += s.slice(i, i + 2); i += 2; continue; }
        const name = s.slice(i + 1).match(/^[A-Za-z]+/)[0];
        let j = i + 1 + name.length; const star = s[j] === "*"; if (star) j++;
        if (name === "begin") {
          const [env, e] = group(s, skipWs(s, j));
          const [inner, after] = findEnd(s, e, env);
          if (env === "math") { para += "$" + inner + "$"; i = after; continue; }
          flush(); const b = this.env(env.trim(), inner); if (b) out.push(b); i = after; continue;
        }
        if (name in SECTIONS) { flush(); const [h, e] = this.heading(name, star, s, j); if (h) out.push(h); i = e; continue; }
        if (name === "appendix") { flush(); this.appendix = true; this.c.sec = this.c.sec.map(() => 0); i = j; continue; }
        if (name === "bibliography" || name === "printbibliography" || name === "addbibresource") {
          flush(); let e = j, files = "";
          if (name !== "printbibliography") { [files, e] = reqArg(s, j); }
          else { const [, e2] = optArg(s, j); e = e2; }
          if (name === "addbibresource") { this.bibFiles.push(files.trim()); i = e; continue; }
          for (const f of files.split(",").map((x) => x.trim()).filter(Boolean)) this.bibFiles.push(/\.bib$/.test(f) ? f : f + ".bib");
          const bbl = name === "bibliography" && !this.bibFiles.some((f) => this.exists(f)) ? this.read(this.bblName) : null;
          if (bbl) { const b = this.blocks(stripComments(bbl)); if (b) out.push(b); }
          else out.push(this.refs());
          i = e; continue;
        }
        if (name === "item") { para += "\n• "; i = j; continue; }
        para += s.slice(i, j); i = j; continue;
      }
      para += c; i++;
    }
    flush();
    return out.filter(Boolean).join("\n\n");
  }
  refs() { if (this.refsPlaced) return ""; this.refsPlaced = true; return "## References {#references .unnumbered}\n\n::: {#refs}\n:::"; }
  para(t) {
    let p = this.inline(t).replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n").trim();
    if (!p) return "";
    p = p.replace(/^(#|>|[-+*] |\||:)/, "\\$1").replace(/^(\d+)([.)]) /, "$1\\$2 ");
    return p;
  }

  heading(name, star, s, i) {
    const [, e0] = optArg(s, i);
    const [titleTex, e1] = reqArg(s, e0);
    let e = e1; const lab = /^\s*\\label\{([^}]*)\}/.exec(s.slice(e));
    if (lab) e += lab[0].length;
    const title = this.inline(titleTex).replace(/\s+/g, " ").trim();
    if (name === "paragraph" || name === "subparagraph") {
      this.runin = `**${title.replace(/[.:]$/, "")}.** `;
      if (lab) this.setLabel(lab[1], { n: title, id: null, kind: "section" });
      return ["", e];
    }
    const depth = this.chapters ? SECTIONS[name] - 1 : SECTIONS[name] - 2;   // 0 = top
    const level = Math.min(6, depth + 2);
    if (name === "part") return [`## ${title} {.unnumbered}`, e];
    let num = "";
    if (!star && depth >= 0) {
      this.c.sec[depth]++; for (let k = depth + 1; k < this.c.sec.length; k++) this.c.sec[k] = 0;
      const parts = this.c.sec.slice(0, depth + 1).map((x, k) => (k === 0 && this.appendix ? String.fromCharCode(64 + x) : String(x)));
      num = parts.join(".");
    }
    const id = lab ? this.labelId(lab[1], "sec") : num ? this.uid(`sec-${num.replace(/\./g, "-")}`) : this.uid(plain(title).toLowerCase().replace(/\s+/g, "-").slice(0, 40));
    if (num || lab) { this.ctx = { n: num || title, id, kind: depth === 0 && this.appendix ? "appendix" : "section" }; if (lab) this.setLabel(lab[1], this.ctx); }
    const unnum = num ? "" : " .unnumbered";
    return [`${"#".repeat(level)} ${num ? (this.appendix && depth === 0 ? `Appendix ${num} · ` : `${num} · `) : ""}${title} {#${id}${unnum}}`, e];
  }

  env(name, inner) {
    const base = name.replace(/\*$/, "");
    // the environment's own arguments
    let args = [], s = inner;
    const [o, e0] = optArg(s, 0);
    let opt = null;
    if (o !== null && !MATH_ENVS.test(name)) { opt = o; s = s.slice(e0); }
    for (let k = 0; k < (ENV_ARGS[name] ?? 0); k++) { const [a, e] = reqArg(s, 0); args.push(a); s = s.slice(e); }
    if (MATH_ENVS.test(name)) return this.display(name, inner);
    if (base === "document") return this.blocks(s);
    if (base === "abstract") { this.abstract = this.blocks(s); return `## Abstract {#abstract .unnumbered}\n\n${this.abstract}`; }
    if (base === "itemize" || base === "enumerate" || base === "description" || base === "compactitem" || base === "compactenum") return this.list(base, s);
    if (base === "figure" || base === "wrapfigure" || base === "SCfigure" || base === "sidewaysfigure" || base === "figwindow") return this.figure(s);
    if (base === "table" || base === "wraptable" || base === "sidewaystable") return tableChunks(s).map((c) => this.table(c)).join("\n\n");
    if (/^(tabular|tabularx|tabulary|longtable)$/.test(base)) return this.table(`\\begin{${name}}${args.map((a) => `{${a}}`).join("")}${s}\\end{${name}}`);
    if (base === "quote" || base === "quotation" || base === "verse") return this.blocks(s).split("\n").map((l) => (l ? "> " + l : ">")).join("\n");
    if (/^(verbatim|Verbatim|lstlisting|minted|alltt|comment|BVerbatim)$/.test(base)) {
      if (base === "comment") return "";
      const lang = (opt && /language=([\w+-]+)/.exec(opt)?.[1]) || (base === "minted" ? (s.match(/^\s*\{([^}]*)\}/)?.[1] || "") : "");
      const body = base === "minted" ? s.replace(/^\s*\{[^}]*\}/, "") : s;
      return "```" + lang.toLowerCase() + "\n" + body.replace(/^\n/, "").replace(/\n\s*$/, "") + "\n```";
    }
    if (base === "thebibliography") return this.bibliography(s);
    if (base === "proof") {
      const head = `*Proof${opt ? " " + this.inline(opt) : ""}.* `;
      const body = this.blocks(s);
      return `::: {.proof}\n${head}${/^(\$\$|:::|```|- |\d+\. )/.test(body) ? "\n\n" : ""}${body}${/(\$\$|:::|```)$/.test(body) ? "\n\n∎" : " ∎"}\n:::`;
    }
    const thm = this.theorems.get(base);
    if (thm) {
      let n = "";
      if (thm.numbered && !name.endsWith("*")) {
        this.c.thm[thm.counter] = (this.c.thm[thm.counter] || 0) + 1;
        const top = this.c.sec[0] && /\[(section|chapter)\]/.test(thm.counter) ? `${this.c.sec[0]}.` : "";
        n = top + this.c.thm[thm.counter];
      }
      const lab = /\\label\{([^}]*)\}/.exec(s);
      if (lab) s = s.replace(lab[0], "");
      const id = lab ? this.labelId(lab[1], "thm") : null;
      if (lab) this.setLabel(lab[1], { n, id, kind: thm.title });
      const body = this.blocks(s);
      const head = `**${thm.title}${n ? " " + n : ""}${opt ? ` (${this.inline(opt).trim()})` : ""}.** `;
      return `::: {${id ? "#" + id + " " : ""}.theorem${base !== "theorem" ? " ." + base : ""}}\n${head}${/^(\$\$|:::|```|- |\d+\. )/.test(body) ? "\n\n" : ""}${body}\n:::`;
    }
    if (DRAWN.test(`\\begin{${base}}`)) return "*[A figure drawn in LaTeX (" + base + "), which this reader does not render. The authors' own rendering, if the version carries one, has it.]*";
    if (!/^(center|flushleft|flushright|minipage|small|footnotesize|scriptsize|large|landscape|adjustbox|multicols|samepage|spacing|singlespace|doublespace|onehalfspace|frame|framed|mdframed|tcolorbox|otherlanguage|acknowledgments|acknowledgements|acks|ack|appendices|subappendices|sloppypar|raggedright|raggedleft|footnotesize|normalsize|keywords)$/.test(base)) this.miss(`env:${base}`);
    if (/^(acknowledgments|acknowledgements|acks|ack)$/.test(base)) return `## Acknowledgments {.unnumbered}\n\n${this.blocks(s)}`;
    if (base === "keywords") { this.keywords = this.inline(s).split(/[,;·]|\\sep/).map((x) => plain(x).trim()).filter(Boolean); return ""; }
    if (base === "appendices" || base === "subappendices") { this.appendix = true; this.c.sec = this.c.sec.map(() => 0); }
    return this.blocks(s);
  }

  display(name, body) {
    const base = name.replace(/\*$/, "");
    const starred = !name || name.endsWith("*") || base === "displaymath";
    const labels = [];
    let tex = body.trim();
    const tagged = (row, numbered) => {
      const ls = []; row = row.replace(/\\label\s*\{([^}]*)\}/g, (_, k) => (ls.push(k), ""));
      let tag = null;
      if (/\\(nonumber|notag)(?![A-Za-z])/.test(row)) row = row.replace(/\\(nonumber|notag)(?![A-Za-z])/g, "");
      else if (/\\tag\*?\s*\{/.test(row)) tag = row.match(/\\tag\*?\s*\{([^}]*)\}/)[1];
      else if (numbered && row.trim()) { tag = String(++this.c.eq); row += ` \\tag{${tag}}`; }
      for (const k of ls) labels.push([k, tag]);
      return row;
    };
    if (/^(align|gather|multline|flalign|alignat|xalignat|eqnarray|dmath)$/.test(base)) {
      let lead = "";
      if (/alignat/.test(base)) { const [n, e] = reqArg(tex, 0); lead = `{${n}}`; tex = tex.slice(e); }
      // always the starred form: Temml numbers an unstarred align by CSS counters of its own, which would not
      // match LaTeX's numbering or \nonumber; every number here is an explicit \tag
      const rows = splitTop(tex, "\\\\").map((r) => tagged(r, !starred && base !== "multline")).filter((r, k, a) => r.trim() || k < a.length - 1);
      if (base === "multline" && !starred && !labels.some(([, t]) => t)) {
        const ls = labels.splice(0); const tag = String(++this.c.eq); rows[rows.length - 1] += ` \\tag{${tag}}`; for (const [k] of ls) labels.push([k, tag]);
      }
      const envName = base === "eqnarray" ? "array" : base === "multline" || base === "dmath" ? "gather" : base === "xalignat" ? "alignat" : base;
      tex = envName === "array" ? `\\begin{array}{rcl}${rows.join("\\\\")}\\end{array}` : `\\begin{${envName}*}${lead}${rows.join("\\\\")}\\end{${envName}*}`;
      if (envName === "array" && !starred) tex = rows.some((r) => /\\tag/.test(r)) ? `\\begin{aligned}${rows.map((r) => r.replace(/&\s*([=<>]|\\[lg]eq|\\approx|\\sim|\\equiv)\s*&/, "&$1 ")).join("\\\\")}\\end{aligned}` : tex;
    } else tex = tagged(tex, !starred);
    tex = fixMath(tex).replace(/\s*\n\s*/g, " ").trim();
    if (!tex) return "";
    const id = labels.length ? this.labelId(labels[0][0], "eq") : null;
    for (const [k, tag] of labels) this.setLabel(k, { n: tag ?? "", id, kind: "equation" });
    const math = `$$${tex}$$`;
    return id ? `::: {#${id} .equation}\n${math}\n:::` : math;
  }

  list(kind, s) {
    const items = []; let d = 0, env = 0, last = -1;
    for (let j = 0; j < s.length; j++) {
      const c = s[j];
      if (c === "\\") {
        if (s.startsWith("\\begin{", j)) env++;
        else if (s.startsWith("\\end{", j)) env--;
        else if (!d && !env && s.startsWith("\\item", j) && !isLetter(s[j + 5])) { if (last >= 0) items.push(s.slice(last, j)); last = j + 5; j += 4; continue; }
        j++; continue;
      }
      if (c === "{") d++; else if (c === "}") d--;
    }
    if (last >= 0) items.push(s.slice(last));
    let n = 0;
    return items.map((it) => {
      const [label, e] = optArg(it, 0);
      const body = this.blocks(label !== null ? it.slice(e) : it).trim();
      const mark = kind === "enumerate" || kind === "compactenum" ? `${++n}. ` : "- ";
      const head = label !== null ? (kind === "description" ? `**${this.inline(label).trim()}** ` : `${this.inline(label).trim()} `) : "";
      const pad = " ".repeat(mark.length);
      const lines = (head + body).split("\n");
      return mark + lines[0] + lines.slice(1).map((l) => "\n" + (l ? pad + l : "")).join("");
    }).join("\n");
  }

  image(path) {
    const p = path.trim().replace(/^\.\//, "");
    for (const dir of this.graphicspath) for (const ext of ["", ...IMG_EXT]) {
      const cand = dir + p + ext;
      if (this.exists(cand) && (ext || IMG_EXT.some((x) => cand.toLowerCase().endsWith(x)))) return cand;
    }
    for (const dir of this.graphicspath) for (const ext of [".pdf", ".eps", ""]) if (this.exists(dir + p + ext)) return dir + p + ext;
    return p;
  }

  figure(s) {
    const n = ++this.c.fig, panels = []; let caption = "", label = null;
    const subLabels = [];
    const re = /\\(begin\{(subfigure|subtable|minipage)\}|subfloat|subcaptionbox|includegraphics|caption|label|begin\{(tikzpicture|pgfpicture|axis|picture)\})/g;
    let m, sub = 0;
    while ((m = re.exec(s))) {
      let i = re.lastIndex;
      if (m[2]) {                                       // a subfigure: its images, its caption, its label
        const [inner, after] = findEnd(s, i, m[2]); re.lastIndex = after;
        let body = inner; const [, e0] = optArg(body, 0); body = body.slice(e0);
        if (m[2] !== "minipage" || /\\caption/.test(body)) { const [, e1] = reqArg(body, 0); body = body.slice(e1); }
        else { const [, e1] = reqArg(body, 0); body = body.slice(e1); }
        const imgs = [...body.matchAll(/\\includegraphics\*?\s*(?:\[[^\]]*\])?\s*\{([^}]*)\}/g)].map((x) => x[1]);
        const cap = /\\(?:sub)?caption\*?\s*(?:\[[^\]]*\])?\s*\{/.exec(body);
        const capText = cap ? group(body, cap.index + cap[0].length - 1)[0] : "";
        const lab = /\\label\{([^}]*)\}/.exec(body);
        if (m[2] === "minipage" && !cap) { imgs.forEach((p) => panels.push({ path: this.image(p), label: "" })); if (lab) label ??= lab[1]; continue; }
        const letter = String.fromCharCode(97 + sub++);
        imgs.forEach((p, k) => panels.push({ path: this.image(p), label: k === 0 ? `(${letter}) ${this.inline(capText.replace(/\\label\{[^}]*\}/g, "")).trim()}`.trim() : `(${letter})` }));
        if (lab) subLabels.push([lab[1], letter]);
        continue;
      }
      if (m[3]) { const [, after] = findEnd(s, i, m[3]); re.lastIndex = after; panels.push({ drawn: true }); continue; }
      if (m[1] === "subfloat" || m[1] === "subcaptionbox") {
        const [cap, e1] = m[1] === "subfloat" ? optArg(s, i) : reqArg(s, i);
        const [content, e2] = reqArg(s, e1); re.lastIndex = e2;
        const letter = String.fromCharCode(97 + sub++);
        const lab = /\\label\{([^}]*)\}/.exec((cap || "") + content);
        const imgs = [...content.matchAll(/\\includegraphics\*?\s*(?:\[[^\]]*\])?\s*\{([^}]*)\}/g)].map((x) => x[1]);
        imgs.forEach((p) => panels.push({ path: this.image(p), label: `(${letter}) ${this.inline((cap || "").replace(/\\label\{[^}]*\}/g, "")).trim()}`.trim() }));
        if (lab) subLabels.push([lab[1], letter]);
        continue;
      }
      if (m[1] === "includegraphics") {
        if (s[i] === "*") i++;
        const [, e1] = optArg(s, i); const [p, e2] = reqArg(s, e1); re.lastIndex = e2;
        panels.push({ path: this.image(p), label: "" }); continue;
      }
      if (m[1] === "caption") {
        if (s[i] === "*") i++;
        const [, e1] = optArg(s, i); const [c, e2] = reqArg(s, e1); re.lastIndex = e2;
        const lab = /\\label\{([^}]*)\}/.exec(c); if (lab) label ??= lab[1];
        caption = this.inline(c.replace(/\\label\{[^}]*\}/g, "")).replace(/\s+/g, " ").trim(); continue;
      }
      if (m[1] === "label") { const [l, e] = reqArg(s, i); re.lastIndex = e; label ??= l; }
    }
    const id = label ? this.labelId(label, "fig") : this.uid(`fig-${n}`);
    if (label) this.setLabel(label, { n: String(n), id, kind: "figure" });
    for (const [k, letter] of subLabels) this.setLabel(k, { n: `${n}${letter}`, id, kind: "figure" });
    const alt = (t) => t.replace(/[[\]]/g, "\\$&");
    const shown = panels.filter((p) => !p.drawn);
    const lines = shown.map((p) => `![${alt(shown.length === 1 && !p.label ? plain(caption) : p.label)}](${p.path.replace(/ /g, "%20")})`);
    const drawn = panels.some((p) => p.drawn) ? "\n\n*[Drawn in LaTeX: not rendered by this reader.]*" : "";
    if (!shown.length) return `::: {#${id} .figure}\n**Figure ${n}.** ${caption}${drawn}\n:::`;
    return `::: {#${id}}\n${lines.join("\n")}${drawn}\n\n**Figure ${n}.**${caption ? " " + caption : ""}\n:::`;
  }

  table(s) {
    const capM = /\\caption\*?\s*(?:\[[^\]]*\])?\s*\{/.exec(s);
    const capTex = capM ? group(s, capM.index + capM[0].length - 1)[0] : "";
    const lab = /\\label\{([^}]*)\}/.exec(s);
    const tab = /\\begin\{(tabular\*?|tabularx|tabulary|longtable|array)\}/.exec(s);
    const hasCaption = !!capM;
    const n = hasCaption ? ++this.c.tab : 0;
    const id = lab ? this.labelId(lab[1], "tab") : hasCaption ? this.uid(`tab-${n}`) : null;
    if (lab) this.setLabel(lab[1], { n: String(n), id, kind: "table" });
    const caption = hasCaption ? `**Table ${n}.** ${this.inline(capTex.replace(/\\label\{[^}]*\}/g, "")).replace(/\s+/g, " ").trim()}` : "";
    if (!tab) return `::: {${id ? "#" + id + " " : ""}.table}\n${caption}\n\n${this.blocks(s.replace(/\\caption\*?\s*(\[[^\]]*\])?\s*\{/, "\\iffalse{"))}\n:::`;
    let [inner] = findEnd(s, tab.index + tab[0].length, tab[1]);
    const nargs = { "tabular*": 2, tabularx: 2, tabulary: 2 }[tab[1]] ?? 1;
    let spec = "";
    for (let k = 0; k < nargs; k++) { const [o, e0] = optArg(inner, 0); if (o !== null) inner = inner.slice(e0); const [a, e] = reqArg(inner, 0); spec = a; inner = inner.slice(e); }
    const aligns = [];
    spec = spec.replace(/\*\{(\d+)\}\{([^}]*)\}/g, (_, k, x) => x.repeat(+k)).replace(/[@!<>]\{[^}]*\}/g, "").replace(/\{[^}]*\}/g, "");
    for (const ch of spec) if (/[lcrpmbXSLCR]/.test(ch)) aligns.push(ch === "r" || ch === "R" ? "r" : ch === "c" || ch === "C" || ch === "S" ? "c" : "l");
    inner = inner.replace(/\\(hline|toprule|midrule|bottomrule|endhead|endfirsthead|endfoot|endlastfoot|addlinespace|hdashline|tabularnewline)(\[[^\]]*\])?/g, " ")
      .replace(/\\(cline|cmidrule)(\([^)]*\))?\s*\{[^}]*\}/g, " ").replace(/\\(rowcolor|cellcolor)(\[[^\]]*\])?\{[^}]*\}/g, " ");
    const rows = splitTop(inner, "\\\\").map((r) => r.replace(/^\s*\[[^\]]*\]/, "")).filter((r) => r.trim())
      .map((r) => splitTop(r, "&").flatMap((cell) => {
        const mc = /^\s*\\multicolumn\s*\{(\d+)\}\s*\{[^}]*\}\s*\{/.exec(cell);
        if (mc) { const [t] = group(cell, mc.index + mc[0].length - 1); return [this.cell(t), ...Array(+mc[1] - 1).fill("")]; }
        const mr = /^\s*\\multirow\s*\{[^}]*\}\s*\{[^}]*\}\s*\{/.exec(cell);
        if (mr) return [this.cell(group(cell, mr.index + mr[0].length - 1)[0])];
        return [this.cell(cell)];
      }));
    if (!rows.length) return caption;
    const w = Math.max(...rows.map((r) => r.length));
    const line = (r) => `| ${[...r, ...Array(w - r.length).fill("")].map((x) => x || " ").join(" | ")} |`;
    const sep = `|${Array.from({ length: w }, (_, k) => ({ l: ":--", c: ":-:", r: "--:" })[aligns[k] || "l"]).join("|")}|`;
    const md = [line(rows[0]), sep, ...rows.slice(1).map(line)].join("\n");
    return hasCaption || id ? `${md}\n\n: ${caption}${id ? ` {#${id}}` : ""}` : md;
  }
  cell(t) { return this.inline(t).replace(/\s+/g, " ").replace(/\|/g, "\\|").trim(); }

  bibliography(s) {
    const parts = s.split(/\\bibitem/).slice(1);
    for (const p of parts) {
      const [, e0] = optArg(p, 0); const [key, e1] = reqArg(p, e0);
      const text = this.inline(p.slice(e1).replace(/\\newblock/g, " ")).replace(/\s+/g, " ").trim();
      if (key.trim()) this.bibitems.push({ id: key.trim(), text });
    }
    return this.refs();
  }

  /* inline: text, inline math, commands */
  inline(s) {
    let out = "", i = 0;
    while (i < s.length) {
      const c = s[i];
      if (c === "\\") {
        const n = s[i + 1];
        if (n === undefined) break;
        if (!isLetter(n)) {
          i += 2;
          if (n === "\\") { const [, j] = optArg(s, i); i = j; out += " "; continue; }
          if (n === "(") { const e = s.indexOf("\\)", i); out += this.mathInline(s.slice(i, e < 0 ? s.length : e)); i = e < 0 ? s.length : e + 2; continue; }
          if (n === "[") { const e = s.indexOf("\\]", i); out += " " + this.display("", s.slice(i, e < 0 ? s.length : e)).replace(/^::: \{[^}]*\}\n|\n:::$/g, "") + " "; i = e < 0 ? s.length : e + 2; continue; }
          if (ACCENT[n]) { const [a, j] = reqArg(s, i); out += this.accent(a, n); i = j; continue; }
          out += { "&": "&", "%": "%", "$": "\\$", "#": "\\#", "_": "\\_", "{": "{", "}": "}", ",": "\u2009", ";": " ", ":": " ", ">": " ", "!": "", " ": " ", "-": "", "/": "", "@": "", "|": "‖", "\n": " ", "\t": " " }[n] ?? "";
          continue;
        }
        const name = s.slice(i + 1).match(/^[A-Za-z]+/)[0];
        let j = i + 1 + name.length; const star = s[j] === "*"; if (star) j++;
        const [text, e] = this.command(name, star, s, j);
        out += text; i = e;
        continue;
      }
      if (c === "$") {
        if (s[i + 1] === "$") { const e = s.indexOf("$$", i + 2); out += ` $$${this.mathBody(s.slice(i + 2, e < 0 ? s.length : e))}$$ `; i = e < 0 ? s.length : e + 2; continue; }
        const e = mathEnd(s, i + 1);
        // 3$\times$3: Pandoc does not close math on a $ followed by a digit, so put an invisible joiner between
        out += this.mathInline(s.slice(i + 1, e)) + (/\d/.test(s[e + 1] || "") ? "\u2060" : ""); i = e + 1; continue;
      }
      if (c === "{") {
        const [inner, e] = group(s, i); i = e;
        const d = /^\s*\\([A-Za-z]+)(?![A-Za-z])\s*/.exec(inner);
        if (d && DECL[d[1]]) { out += this.wrap(DECL[d[1]], inner.slice(d[0].length)); continue; }
        out += this.inline(inner); continue;
      }
      if (c === "}") { i++; continue; }
      if (c === "~") { out += "\u00a0"; i++; continue; }
      if (c === "`") { if (s[i + 1] === "`") { out += "“"; i += 2; } else { out += "‘"; i++; } continue; }
      if (c === "'") { if (s[i + 1] === "'") { out += "”"; i += 2; } else { out += "’"; i++; } continue; }
      if (c === '"' && s[i + 1] === "`") { out += "„"; i += 2; continue; }
      if (/[*_[\]@|#^<]/.test(c)) { out += "\\" + c; i++; continue; }
      if (c === "\n" || c === "\t") { out += " "; i++; continue; }
      out += c; i++;
    }
    return out;
  }
  mathBody(t) { return fixMath(t.replace(/\\label\s*\{[^}]*\}/g, "")).replace(/\s*\n\s*/g, " ").trim(); }
  mathInline(t) { const b = this.mathBody(t); return b ? `$${b}$` : ""; }
  accent(arg, mark) {
    const base = arg === "\\i" ? "i" : arg === "\\j" ? "j" : plain(this.inline(arg));
    return base ? (base[0] + ACCENT[mark] + base.slice(1)).normalize("NFC") : "";
  }
  wrap(name, inner) {
    if (name === "texttt") return "`" + plain(this.inline(inner)).replace(/`/g, "'") + "`";
    const t = this.inline(inner); const [a, b] = WRAP[name];
    const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(t);
    return m[2] ? `${m[1]}${a}${m[2]}${b}${m[3]}` : t;
  }
  cite(name, s, i) {
    const [o1, e1] = optArg(s, i); const [o2, e2] = optArg(s, e1);
    const [keysTex, e3] = reqArg(s, o2 !== null ? e2 : e1);
    const keys = keysTex.split(",").map((k) => k.trim()).filter(Boolean);
    const pre = o2 !== null ? o1 : null, post = o2 !== null ? o2 : o1;
    const ref = (k) => (/[^\p{L}\p{N}_]$/u.test(k) ? `@{${k}}` : `@${k}`);
    const P = (t) => (t ? this.inline(t).trim() : "");
    if (name === "nocite") return ["", e3];
    if (/^(citet|Citet|textcite|Textcite|citealt|Citealt|citeauthor|Citeauthor|citenum)$/.test(name))
      return [keys.map(ref).join(", ") + (post ? ` [${P(post)}]` : ""), e3];
    if (/^(citeyear|citeyearpar)$/.test(name)) return [`[${keys.map((k) => "-@" + k).join("; ")}]`, e3];
    const body = keys.map((k, x) => `${x === 0 && pre ? P(pre) + " " : ""}${ref(k)}${x === keys.length - 1 && post ? ", " + P(post) : ""}`).join("; ");
    return [/^(footcite|footcitetext)$/.test(name) ? `^[[${body}]]` : `[${body}]`, e3];
  }

  command(name, star, s, i) {
    if (WRAP[name] || name === "texttt") { const [a, e] = reqArg(s, i); return [this.wrap(name, a), e]; }
    if (DECL[name]) return ["", i];                                   // a declaration outside a group: its effect is lost
    if (KEEP.has(name)) { const [args, e] = adjacentGroups(s, i); return [args.length ? this.inline(args[args.length - 1]) : "", e]; }
    if (name in SYMBOL) { const e = s[i] === "{" && s[i + 1] === "}" ? i + 2 : i; return [SYMBOL[name], e]; }
    if (ACCENT[name] && name.length === 1 && (s[i] === "{" || / [A-Za-z]/.test(s.slice(i, i + 2)))) { const [a, e] = reqArg(s, i); return [this.accent(a, name), e]; }
    if (/^(cite|citep|citet|Cite|Citep|Citet|citealt|citealp|Citealt|Citealp|citeauthor|Citeauthor|citeyear|citeyearpar|citenum|parencite|Parencite|textcite|Textcite|autocite|Autocite|footcite|footcitetext|nocite|supercite|smartcite)$/.test(name)) return this.cite(name, s, i);
    if (/^(ref|eqref|autoref|cref|Cref|pageref|nameref|subref|vref|cpageref|labelcref)$/.test(name)) {
      const [k, e] = reqArg(s, i); return [`\u0001${name}\u0002${k}\u0001`, e];
    }
    if (name === "begin") {
      const [env, e0] = reqArg(s, i); const [inner, e] = findEnd(s, e0, env.trim());
      if (MATH_ENVS.test(env.trim())) return [" " + this.display(env.trim(), inner).replace(/^::: \{[^}]*\}\n|\n:::$/g, "") + " ", e];
      return [this.inline(inner.replace(/^\s*(\[[^\]]*\])?(\{[^}]*\})?/, "").replace(/(\\\\|&)/g, " ")), e];
    }
    if (name === "end") { const [, e] = reqArg(s, i); return ["", e]; }
    if (name === "label") {
      const [k, e] = reqArg(s, i);
      if (this.pending) { this.setLabel(k, this.pending); this.pending = null; }
      else if (this.ctx && !this.labels.has(k.trim())) this.setLabel(k, this.ctx);
      return ["", e];
    }
    if (name === "footnote") { const [, e0] = optArg(s, i); const [t, e] = reqArg(s, e0); return [`^[${this.inline(t).trim()}]`, e]; }
    if (name === "footnotetext") { const [, e0] = optArg(s, i); const [t, e] = reqArg(s, e0); return [`^[${this.inline(t).trim()}]`, e]; }
    if (name === "url" || name === "nolinkurl") { const [u, e] = reqArg(s, i); return [`<${u.trim().replace(/\\([%#&_~])/g, "$1")}>`, e]; }
    if (name === "href") { const [u, e1] = reqArg(s, i); const [t, e2] = reqArg(s, e1); return [`[${this.inline(t)}](${u.trim().replace(/\\([%#&_~])/g, "$1").replace(/[ ()]/g, encodeURIComponent)})`, e2]; }
    if (name === "doi") { const [d, e] = reqArg(s, i); const x = d.trim(); return [`[doi:${x.replace(/_/g, "\\_")}](https://doi.org/${x})`, e]; }
    if (name === "verb") { const delim = s[i]; const e = s.indexOf(delim, i + 1); return ["`" + s.slice(i + 1, e < 0 ? s.length : e) + "`", e < 0 ? s.length : e + 1]; }
    if (name === "ensuremath") { const [t, e] = reqArg(s, i); return [this.mathInline(t), e]; }
    if (name === "includegraphics") { const [, e1] = optArg(s, i); const [p, e2] = reqArg(s, e1); return [`![](${this.image(p).replace(/ /g, "%20")})`, e2]; }
    if (name === "captionof") {
      const [type, e0] = reqArg(s, i); const [, e1] = optArg(s, e0); const [t, e] = reqArg(s, e1);
      const kind = /table/.test(type) ? "table" : "figure", n = kind === "table" ? ++this.c.tab : ++this.c.fig;
      const id = this.uid(`${kind === "table" ? "tab" : "fig"}-${n}`);
      this.pending = { n: String(n), id, kind };
      return [`[]{#${id}}**${kind === "table" ? "Table" : "Figure"} ${n}.** ${this.inline(t).trim()}`, e];
    }
    if (name === "caption") { const [, e1] = optArg(s, i); const [t, e2] = reqArg(s, e1); return [this.inline(t), e2]; }
    if (name === "graphicspath") { const [g, e] = reqArg(s, i); this.graphicspath = ["", ...[...g.matchAll(/\{([^}]*)\}/g)].map((x) => x[1].replace(/^\.\//, ""))]; return ["", e]; }
    if (name === "item") { const [o, e] = optArg(s, i); return [o !== null ? `**${this.inline(o)}** ` : "• ", e]; }
    if (name === "iffalse") { const k = s.indexOf("\\fi", i); return ["", k < 0 ? s.length : k + 3]; }
    if (name === "fi" || name === "ifpdf" || name === "else") return ["", i];
    if (name === "unit" || name === "si") { const [, e0] = optArg(s, i); const [u, e] = reqArg(s, e0); return [this.mathInline(`\\mathrm{${u.replace(/\\per\b/g, "/").replace(/\\([a-z]+)/g, (_, w) => UNITS[w] ?? w)}}`), e]; }
    if (name === "SI" || name === "qty") { const [, e0] = optArg(s, i); const [v, e1] = reqArg(s, e0); const [u, e] = reqArg(s, e1); return [this.mathInline(`${v}\\,\\mathrm{${u.replace(/\\per\b/g, "/").replace(/\\([a-z]+)/g, (_, w) => UNITS[w] ?? w)}}`), e]; }
    if (name === "num") { const [, e0] = optArg(s, i); const [v, e] = reqArg(s, e0); return [this.mathInline(v.replace(/e(-?\d+)/, "\\times 10^{$1}")), e]; }
    if (DROP.has(name)) { return ["", s[i] === "{" && s[i + 1] === "}" ? i + 2 : i]; }
    if (name in DROP_ARGS) {
      let e = i; const [, e0] = optArg(s, e); e = e0;
      for (let k = 0; k < DROP_ARGS[name]; k++) { const [, e1] = reqArg(s, e); e = e1; const [, e2] = optArg(s, e); e = e2; }
      if (name === "resizebox" || name === "scalebox" || name === "rotatebox" || name === "adjustbox") { const [t, e1] = reqArg(s, e); return [this.inline(t), e1]; }
      return ["", e];
    }
    // anything else: the text of its last argument
    const [args, e] = adjacentGroups(s, i);
    this.miss(name);
    return [args.length ? this.inline(args[args.length - 1]) : "", e];
  }

  resolve(md) {
    return md.replace(/\u0001(\w+)\u0002([^\u0001]*)\u0001/g, (_, kind, keys) => keys.split(",").map((k) => {
      const r = this.labels.get(k.trim());
      if (!r) { this.miss(`ref:${k.trim()}`); return "??"; }
      const n = r.n;
      const link = (t) => (r.id ? `[${t}](#${r.id})` : t);
      if (kind === "eqref") return link(`(${n})`);
      if (/^(autoref|cref|Cref|vref|labelcref)$/.test(kind)) {
        let word = r.kind === "equation" ? "Eq." : KIND[r.kind] || r.kind;
        if (kind === "cref" && word !== "Eq.") word = word.toLowerCase();
        return link(r.kind === "equation" ? `${word} (${n})` : `${word} ${n}`);
      }
      return link(n);
    }).join(", "));
  }
}
// What LaTeX accepts in math and Temml does not: an accent on an unbraced command (\hat\mathbf{x}).
const fixMath = (t) => t.replace(/\$([^$]*)\$/g, "\\($1\\)").replace(/\\(hat|bar|tilde|vec|dot|ddot|widehat|widetilde|overline|underline|check|breve|acute|grave|mathring|overrightarrow)\s*(\\[A-Za-z]+(?:\s*\{(?:[^{}]|\{[^{}]*\})*\})?)/g, "\\$1{$2}");
const UNITS = { metre: "m", meter: "m", second: "s", kilogram: "kg", gram: "g", kelvin: "K", ampere: "A", mole: "mol", candela: "cd", hertz: "Hz", newton: "N",
  pascal: "Pa", joule: "J", watt: "W", volt: "V", ohm: "Ω", tesla: "T", electronvolt: "eV", kilo: "k", mega: "M", giga: "G", milli: "m", micro: "µ", nano: "n",
  centi: "c", squared: "^2", cubed: "^3", celsius: "°C", degree: "°", percent: "\\%", liter: "L", litre: "L", hour: "h", minute: "min", day: "d", angstrom: "Å" };

function tableChunks(s) {                       // one table environment holding several tables, each with its caption
  const tabs = [...s.matchAll(/\\begin\{(tabular\*?|tabularx|tabulary|longtable)\}/g)];
  const caps = [...s.matchAll(/\\caption\*?\s*(\[[^\]]*\])?\s*\{/g)];
  if (tabs.length < 2 || caps.length < 2) return [s];
  const ends = caps.map((m) => {               // a caption keeps the \label after it, unless another table starts first
    const e = group(s, m.index + m[0].length - 1)[1];
    const rest = s.slice(e), l = /\\label\{[^}]*\}/.exec(rest), t = /\\begin\{(tabular|center)|\\caption/.exec(rest);
    return l && (!t || l.index < t.index) ? e + l.index + l[0].length : e;
  });
  const above = caps[0].index < tabs[0].index;
  const cuts = above ? caps.slice(1).map((m) => m.index) : ends.slice(0, -1);
  const out = []; let last = 0;
  for (const c of cuts) { out.push(s.slice(last, c)); last = c; }
  out.push(s.slice(last));
  return out;
}
function removeCommands(s, re) {         // each \name[…]{…} the regex finds, arguments and all
  let out = "", last = 0, m;
  while ((m = re.exec(s))) {
    let i = re.lastIndex; const [, e0] = optArg(s, i); i = e0;
    const k = skipWs(s, i); if (s[k] !== "{") continue;
    const [, e] = group(s, k); out += s.slice(last, m.index); last = e; re.lastIndex = e;
  }
  return out + s.slice(last);
}
function authorsOf(tex, conv) {
  const out = [];
  for (const m of tex.matchAll(/\\author\s*(?:\[[^\]]*\])?\s*\{/g)) {
    const [body] = group(tex, m.index + m[0].length - 1);
    const parts = body.replace(/\\(And|AND|qquad|quad)(?![A-Za-z])|\\hspace\*?\s*\{[^}]*\}/g, "\\and ").split(/\\and(?![A-Za-z])/);
    for (const part of parts) {
      let t = part.replace(/\\IEEEauthorblockA\s*\{[\s\S]*$/, "").replace(/\\(thanks|footnotemark|footnote|inst|textsuperscript|affiliation|email|orcid)(?![A-Za-z])\s*(\[[^\]]*\])?\s*(\{(?:[^{}]|\{[^{}]*\})*\})?/g, "");
      t = splitTop(t, "\\\\")[0];
      const name = plain(conv.inline(t)).replace(/[\s,]+$/, "").replace(/\s+/g, " ").trim();
      if (name) out.push(...name.split(/\s*,\s*(?:and\s+)?|\s+and\s+/).filter((x) => x && /[A-Za-z\p{L}]/u.test(x)));
    }
  }
  return out;
}

export function latexToMarkdown(tex, opts = {}) {
  const conv = new Converter(opts);
  conv.bblName = opts.bbl || null;
  let s = includeFiles(stripComments(tex), conv.read);
  const macros = new Map();
  s = toggles(s);
  s = takeDefinitions(s, macros, conv.theorems);
  s = expandMacros(s, macros);
  const b = s.indexOf("\\begin{document}");
  const pre = b >= 0 ? s.slice(0, b) : "";
  let body = b >= 0 ? findEnd(s, b + "\\begin{document}".length, "document")[0] : s;
  const gp = /\\graphicspath\s*\{/.exec(pre); if (gp) conv.command("graphicspath", false, pre, gp.index + gp[0].length - 1);
  conv.chapters = /\\chapter\*?\s*[{[]/.test(body);
  // the front matter: title and authors come from the record; the abstract stays in the text
  const front = pre + body.slice(0, Math.max(0, body.search(/\\maketitle|\\section|\\begin\{abstract\}/)));
  const tm = /\\title\s*(?:\[[^\]]*\])?\s*\{/.exec(front) || /\\title\s*(?:\[[^\]]*\])?\s*\{/.exec(body);
  const title = tm ? plain(conv.inline(group(tm.input, tm.index + tm[0].length - 1)[0].replace(/\\\\/g, " "))).replace(/\s+/g, " ").trim() : "";
  const authors = authorsOf(front || body, conv);
  body = removeCommands(body, /\\(title|author|date|affiliation|affil|address|institute|email|keywords|thanks)(?![A-Za-z])\*?/g);
  let md = conv.blocks(body);
  if (!conv.refsPlaced && (conv.bibFiles.length || conv.bibitems.length || /\[@|@[A-Za-z]/.test(md))) md += "\n\n" + conv.refs();
  md = conv.resolve(md);
  return { md, title, authors, abstract: conv.resolve(conv.abstract), keywords: conv.keywords, bibitems: conv.bibitems.map((r) => ({ ...r, text: conv.resolve(r.text) })), bibFiles: conv.bibFiles, unknown: Object.fromEntries(conv.unknown) };
}

/* ── BibTeX ── */
const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const CSL_TYPE = { article: "article-journal", inproceedings: "paper-conference", conference: "paper-conference", book: "book", inbook: "chapter",
  incollection: "chapter", phdthesis: "thesis", mastersthesis: "thesis", thesis: "thesis", techreport: "report", report: "report", manual: "report",
  misc: "article", online: "webpage", electronic: "webpage", www: "webpage", unpublished: "manuscript", proceedings: "book", dataset: "dataset", software: "software" };

function bibValue(s, i, strings) {        // a field's value: {…}, "…", a number or a @string name, joined with #
  let out = "";
  for (;;) {
    i = skipWs(s, i);
    if (s[i] === "{") { const [v, e] = group(s, i); out += v; i = e; }
    else if (s[i] === '"') { let d = 0, j = i + 1; for (; j < s.length; j++) { if (s[j] === "\\") { j++; continue; } if (s[j] === "{") d++; else if (s[j] === "}") d--; else if (s[j] === '"' && !d) break; } out += s.slice(i + 1, j); i = j + 1; }
    else { const m = /^[A-Za-z0-9_\-:.]+/.exec(s.slice(i)); if (!m) break; out += strings[m[0].toLowerCase()] ?? m[0]; i += m[0].length; }
    const k = skipWs(s, i); if (s[k] !== "#") return [out, k]; i = k + 1;
  }
  return [out, i];
}
function bibFields(body, strings) {
  const f = {}; let i = 0;
  while (i < body.length) {
    const m = /^[\s,]*([A-Za-z][A-Za-z0-9_\-:.]*)\s*=\s*/.exec(body.slice(i));
    if (!m) break;
    i += m[0].length; const [v, e] = bibValue(body, i, strings); f[m[1].toLowerCase()] = v; i = e;
  }
  return f;
}
const texPlain = (t) => plain(new Converter().inline(t || "")).replace(/\s+/g, " ").trim();
function bibNames(t) {
  return t.split(/\s+and\s+(?![^{]*\})/).map((n) => n.trim()).filter(Boolean).map((n) => {
    if (/^\{[\s\S]*\}$/.test(n) && group(n, 0)[1] === n.length) return { literal: texPlain(n.slice(1, -1)) };
    if (n === "others") return { literal: "others" };
    const parts = splitTop(n, ",").map((x) => x.trim());
    if (parts.length >= 2) return { family: texPlain(parts[0]), given: texPlain(parts[parts.length - 1]) };
    const words = []; let d = 0, cur = "";
    for (const ch of n) { if (ch === "{") d++; if (ch === "}") d--; if (/\s/.test(ch) && !d) { if (cur) words.push(cur); cur = ""; } else cur += ch; }
    if (cur) words.push(cur);
    let k = words.length - 1; while (k > 0 && /^[a-z]/.test(words[k - 1])) k--;
    return { family: texPlain(words.slice(k).join(" ")), given: texPlain(words.slice(0, k).join(" ")) };
  });
}
export function parseBib(text) {
  const out = [], strings = Object.fromEntries(Object.keys(MONTHS).map((m) => [m, m]));
  const src = stripComments(text);
  let i = 0;
  while ((i = src.indexOf("@", i)) >= 0) {
    const m = /^@\s*([A-Za-z]+)\s*([{(])/.exec(src.slice(i, i + 40));
    if (!m) { i++; continue; }
    const type = m[1].toLowerCase(), open = i + m[0].length - 1;
    let body, end;
    if (m[2] === "{") [body, end] = group(src, open);
    else { const e = src.indexOf(")\n", open); body = src.slice(open + 1, e < 0 ? src.length : e); end = e < 0 ? src.length : e + 1; }
    i = end;
    if (type === "comment" || type === "preamble") continue;
    if (type === "string") { const f = bibFields(body, strings); for (const [k, v] of Object.entries(f)) strings[k] = v; continue; }
    const comma = body.indexOf(",");
    const id = body.slice(0, comma < 0 ? body.length : comma).trim();
    if (!id) continue;
    const f = bibFields(comma < 0 ? "" : body.slice(comma + 1), strings);
    const csl = { id, type: CSL_TYPE[type] || "article" };
    if (f.title) csl.title = texPlain(f.title);
    if (f.author) csl.author = bibNames(f.author);
    if (f.editor) csl.editor = bibNames(f.editor);
    const container = f.journal || f.journaltitle || f.booktitle || (type === "misc" && f.howpublished && !/\\url|http/.test(f.howpublished) ? f.howpublished : "");
    if (container) csl["container-title"] = texPlain(container);
    const date = f.date || f.year;
    if (date) {
      const dm = /(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/.exec(date);
      const mo = f.month ? MONTHS[f.month.toLowerCase().slice(0, 3)] || parseInt(f.month, 10) : dm?.[2] && +dm[2];
      csl.issued = dm ? { "date-parts": [[+dm[1], ...(mo ? [mo] : []), ...(dm[3] ? [+dm[3]] : [])]] } : { literal: texPlain(date) };
    }
    for (const [k, c] of [["volume", "volume"], ["number", "issue"], ["publisher", "publisher"], ["school", "publisher"], ["institution", "publisher"], ["edition", "edition"], ["note", "note"], ["address", "publisher-place"]]) if (f[k] && !csl[c]) csl[c] = texPlain(f[k]);
    if (f.pages) csl.page = f.pages.replace(/\s*-+\s*/g, "–");
    const doi = f.doi ? f.doi.replace(/^https?:\/\/(dx\.)?doi\.org\//i, "").trim() : "";
    if (doi) csl.DOI = doi;
    let url = f.url ? f.url.trim() : "";
    const ep = f.eprint && /arxiv/i.test(f.archiveprefix || f.eprinttype || "arxiv") ? f.eprint.trim() : "";
    if (ep) { url ||= `https://arxiv.org/abs/${ep}`; if (!csl["container-title"]) csl["container-title"] = `arXiv:${ep}`; }
    if (url) csl.URL = url;
    out.push({ id, csl, ...(doi ? { doi } : {}), ...(url ? { url } : {}) });
  }
  return out;
}
