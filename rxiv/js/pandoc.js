/* pandoc.js: Pandoc's Markdown, the subset scientific papers use, to HTML. No DOM, no dependencies; runs in a
   browser and in node (rxiv.selftest.mjs holds it to the papers it renders).

   Blocks: ATX headings with {#id .class}; paragraphs; fenced divs (:::, nested); fenced code; pipe tables with
   ": caption {#tab-1}"; bullet and ordered lists, nested; block quotes; rules; footnote definitions; implicit
   figures (an image alone in a paragraph) and figure divs (::: {#fig-1} holding images and a caption).
   Inlines: emphasis, strong, ~~strike~~, ^sup^, ~sub~, `code`, $math$ and $$display$$, links and images with
   attributes, [spans]{.class}, citations ([@key], [-@key], [see @a, p. 3; @b], @key), footnotes ([^n], ^[inline]),
   <autolinks>, backslash escapes, smart dashes.

   Raw HTML is never passed through: every source on the network is untrusted, so it is escaped. Link targets are
   limited to http(s), mailto, fragments and relative paths.

   render(md, opts) → { html, toc, figures, cited, notes }
     opts.math(tex, display)        → html for math (default: the TeX, escaped, in a <code>)
     opts.cite(items, mode)         → html for one citation cluster; items [{key, prefix, suffix, suppressAuthor}],
                                      mode 'paren' | 'intext' (default: the keys)
     opts.bibliography(keys)        → html for the bibliography, placed in ::: {#refs} or at the end
     opts.src(path)                 → URL for an image path (default: as written)
     opts.href(url)                 → URL for a link (to rewrite links between a paper's own documents)
*/

const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);

/* pandoc's auto identifier: lowercase, drop everything but alphanumerics, _ - . and spaces, spaces to hyphens,
   nothing before the first letter */
export function slugify(text) {
  const s = text.toLowerCase().replace(/[^\p{L}\p{N}_\-. ]+/gu, "").trim().replace(/\s+/g, "-").replace(/^[^\p{L}]+/u, "");
  return s || "section";
}

/* {#id .class key=value key="value"} */
export function parseAttr(s) {
  const a = { id: "", classes: [], kv: {} };
  const re = /#([^\s}]+)|\.([^\s}.]+)|([A-Za-z_][\w-]*)=(?:"([^"]*)"|'([^']*)'|([^\s}]+))|(\S+)/g;
  let m;
  while ((m = re.exec(s))) {
    if (m[1]) a.id = m[1];
    else if (m[2]) a.classes.push(m[2]);
    else if (m[3]) a.kv[m[3]] = m[4] ?? m[5] ?? m[6];
    else if (m[7] && m[7] !== "-") a.classes.push(m[7]); // ::: name is a class; {-} is unnumbered
  }
  return a;
}
const attrHtml = (a, extra = []) => {
  const cls = [...a.classes, ...extra].filter((c) => /^[\w-]+$/.test(c));
  return (a.id ? ` id="${esc(a.id)}"` : "") + (cls.length ? ` class="${esc(cls.join(" "))}"` : "");
};

export function safeUrl(u) {
  const t = String(u).trim();
  if (/^(https?:|mailto:)/i.test(t)) return t;
  if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return t.startsWith("at://") ? t : "#"; // javascript:, data:, … refused
  return t; // relative, fragment
}

/* ───────────────────────── inlines ───────────────────────── */

// a citation key: pandoc's rule, letters/digits/_ then internal punctuation
const KEY = String.raw`[\p{L}\p{N}_][\p{L}\p{N}_:.#$%&\-+?<>~/]*`;
const BRACED = String.raw`\{[^{}\s]+\}`;
const KEY_END = /[:.#$%&\-+?<>~/]+$/u; // trailing punctuation is not part of a key

function findClose(s, i, open, close) {
  // index of the bracket matching s[i] === open, skipping code spans, math and escapes
  let depth = 0;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (c === "\\") { j++; continue; }
    if (c === "`") { const k = s.indexOf("`", j + 1); if (k > 0) { j = k; continue; } }
    if (c === open) depth++;
    else if (c === close && --depth === 0) return j;
  }
  return -1;
}

/* a math span starting at s[i] === "$": [tex, display, end] or null (pandoc's tex_math_dollars rule) */
function mathAt(s, i) {
  if (s[i + 1] === "$") {
    const k = s.indexOf("$$", i + 2);
    return k > i + 2 ? [s.slice(i + 2, k), true, k + 2] : null;
  }
  if (!s[i + 1] || /\s/.test(s[i + 1])) return null;
  for (let j = i + 1; j < s.length; j++) {
    if (s[j] === "\\") { j++; continue; }
    if (s[j] === "$") {
      if (/\s/.test(s[j - 1]) || /\d/.test(s[j + 1] || "")) return null;
      return [s.slice(i + 1, j), false, j + 1];
    }
  }
  return null;
}

/* the inside of [...] as a citation cluster, or null: "see @a, p. 3; -@b" */
function parseCluster(inner) {
  if (!new RegExp(String.raw`(^|[\s;\[])-?@(${BRACED}|${KEY})`, "u").test(inner)) return null;
  const items = [];
  for (const part of inner.split(";")) {
    const m = part.match(new RegExp(String.raw`^(.*?)(-?)@(${BRACED}|${KEY})(.*)$`, "su"));
    if (!m) return null;
    let key = m[3], suffix = m[4];
    if (key[0] === "{") key = key.slice(1, -1);
    else { const t = key.match(KEY_END); if (t) { key = key.slice(0, -t[0].length); suffix = t[0] + suffix; } }
    items.push({ key, prefix: m[1].trim(), suffix: suffix.trim().replace(/^,\s*/, ""), suppressAuthor: m[2] === "-" });
  }
  return items;
}

class Inline {
  constructor(ctx) { this.ctx = ctx; }

  render(s) {
    const { ctx } = this;
    let out = "", i = 0, text = "";
    const flush = () => { if (text) { out += smart(esc(text)); text = ""; } };
    const emit = (h) => { flush(); out += h; };
    while (i < s.length) {
      const c = s[i];
      // escapes
      if (c === "\\" && i + 1 < s.length) {
        const n = s[i + 1];
        if (n === "\n") { emit("<br>"); i += 2; continue; }
        if (/[\\`*_{}\[\]()#+\-.!$@^~|<>:"'&=]/.test(n)) { text += n; i += 2; continue; }
      }
      // code
      if (c === "`") {
        let n = 1; while (s[i + n] === "`") n++;
        const fence = "`".repeat(n), k = s.indexOf(fence, i + n);
        if (k > 0) {
          let code = s.slice(i + n, k).replace(/\n/g, " "); if (/^ .* $/.test(code)) code = code.slice(1, -1);
          let j = k + n, a = null;
          if (s[j] === "{") { const e = findClose(s, j, "{", "}"); if (e > 0) { a = parseAttr(s.slice(j + 1, e)); j = e + 1; } }
          emit(`<code${a ? attrHtml(a) : ""}>${esc(code)}</code>`); i = j; continue;
        }
      }
      // math
      if (c === "$") {
        const m = mathAt(s, i);
        if (m) { emit(ctx.math(m[0].trim(), m[1])); i = m[2]; continue; }
      }
      // autolinks
      if (c === "<") {
        const m = s.slice(i).match(/^<((?:https?:\/\/|mailto:)[^\s>]+)>/);
        if (m) { const u = safeUrl(m[1]); emit(`<a href="${esc(ctx.href(u))}">${esc(m[1].replace(/^mailto:/, ""))}</a>`); i += m[0].length; continue; }
      }
      // footnote reference and inline note
      if (c === "[" && s[i + 1] === "^") {
        const e = findClose(s, i, "[", "]");
        if (e > 0 && !/\s/.test(s.slice(i + 2, e))) { emit(ctx.noteRef(s.slice(i + 2, e))); i = e + 1; continue; }
      }
      if (c === "^" && s[i + 1] === "[") {
        const e = findClose(s, i + 1, "[", "]");
        if (e > 0) { emit(ctx.noteRef(null, s.slice(i + 2, e))); i = e + 1; continue; }
      }
      // images
      if (c === "!" && s[i + 1] === "[") {
        const r = this.link(s, i + 1);
        if (r) { emit(this.image(r)); i = r.end; continue; }
      }
      // links, spans, citation clusters
      if (c === "[") {
        const r = this.link(s, i);
        if (r) { emit(this.anchor(r)); i = r.end; continue; }
        const e = findClose(s, i, "[", "]");
        if (e > 0) {
          const inner = s.slice(i + 1, e);
          if (s[e + 1] === "{") {
            const ae = findClose(s, e + 1, "{", "}");
            if (ae > 0) { const a = parseAttr(s.slice(e + 2, ae)); emit(`<span${attrHtml(a)}>${this.render(inner)}</span>`); i = ae + 1; continue; }
          }
          const items = parseCluster(inner);
          if (items) { emit(ctx.citeHtml(items, "paren")); i = e + 1; continue; }
        }
      }
      // in-text citation: @key, not inside a word (emails), optionally followed by [locator]
      if (c === "@" && !/[\p{L}\p{N}_]/u.test(s[i - 1] || "")) {
        const m = s.slice(i + 1).match(new RegExp("^(?:" + BRACED + "|" + KEY + ")", "u"));
        if (m) {
          let key = m[0], len = key.length;
          if (key[0] === "{") key = key.slice(1, -1);     // @{key++}: Pandoc's form for a key ending in punctuation
          else { const t = key.match(KEY_END); if (t) { key = key.slice(0, -t[0].length); len = key.length; } }
          if (ctx.isKey(key)) {
            let j = i + 1 + len, suffix = "";
            if (s[j] === " " && s[j + 1] === "[") { const e = findClose(s, j + 1, "[", "]"); if (e > 0 && !parseCluster(s.slice(j + 2, e))) { suffix = s.slice(j + 2, e); j = e + 1; } }
            emit(ctx.citeHtml([{ key, prefix: "", suffix, suppressAuthor: false }], "intext")); i = j; continue;
          }
        }
      }
      // emphasis family
      if (c === "*" || c === "_") {
        const r = this.emph(s, i, c);
        if (r) { emit(r.html); i = r.end; continue; }
      }
      if (c === "~" && s[i + 1] === "~") {
        const k = s.indexOf("~~", i + 2);
        if (k > i + 2) { emit(`<del>${this.render(s.slice(i + 2, k))}</del>`); i = k + 2; continue; }
      }
      if ((c === "^" || c === "~") && s[i + 1] && !/\s/.test(s[i + 1])) {
        // ^sup^ and ~sub~: no unescaped spaces inside
        let k = i + 1;
        while (k < s.length && s[k] !== c && !(s[k] === " " && s[k - 1] !== "\\")) k += s[k] === "\\" ? 2 : 1;
        if (k < s.length && s[k] === c && k > i + 1) {
          const tag = c === "^" ? "sup" : "sub";
          emit(`<${tag}>${this.render(s.slice(i + 1, k).replace(/\\ /g, " "))}</${tag}>`); i = k + 1; continue;
        }
      }
      if (c === "\n") {
        if (/ {2,}$/.test(text)) { text = text.replace(/ +$/, ""); emit("<br>"); } else text += "\n";
        i++; continue;
      }
      text += c; i++;
    }
    flush();
    return out;
  }

  /* [text](url "title"){attr} starting at s[i] === "[" → { text, url, title, attr, end } */
  link(s, i) {
    const e = findClose(s, i, "[", "]");
    if (e < 0 || s[e + 1] !== "(") return null;
    const pe = findClose(s, e + 1, "(", ")");
    if (pe < 0) return null;
    const inside = s.slice(e + 2, pe).trim();
    const m = inside.match(/^<?([^\s>]*)>?(?:\s+(?:"([^"]*)"|'([^']*)'))?$/);
    if (!m) return null;
    let end = pe + 1, attr = { id: "", classes: [], kv: {} };
    if (s[end] === "{") { const ae = findClose(s, end, "{", "}"); if (ae > 0) { attr = parseAttr(s.slice(end + 1, ae)); end = ae + 1; } }
    return { text: s.slice(i + 1, e), url: m[1], title: m[2] ?? m[3] ?? "", attr, end };
  }

  anchor(r) {
    const u = this.ctx.href(safeUrl(r.url));
    const ext = /^https?:/.test(u) ? ' rel="noopener" target="_blank"' : "";
    return `<a href="${esc(u)}"${attrHtml(r.attr)}${r.title ? ` title="${esc(r.title)}"` : ""}${ext}>${this.render(r.text)}</a>`;
  }

  image(r) {
    const src = this.ctx.src(r.url);
    const alt = plain(r.text);
    const style = [r.attr.kv.width && `width:${cssLen(r.attr.kv.width)}`, r.attr.kv.height && `height:${cssLen(r.attr.kv.height)}`].filter(Boolean).join(";");
    return `<img src="${esc(src)}" alt="${esc(alt)}"${attrHtml({ ...r.attr, id: "" })}${style ? ` style="${esc(style)}"` : ""} loading="lazy">`;
  }

  emph(s, i, c) {
    const strong = s[i + 1] === c && s[i + 2] !== c;
    const n = strong ? 2 : 1, d = c.repeat(n);
    if (/\s/.test(s[i + n] || " ")) return null;
    // intraword underscores are literal
    if (c === "_" && /[\p{L}\p{N}]/u.test(s[i - 1] || "")) return null;
    for (let j = i + n; j < s.length; j++) {
      const ch = s[j];
      if (ch === "\\") { j++; continue; }
      if (ch === "`") { const k = s.indexOf("`", j + 1); if (k > 0) { j = k; continue; } }
      if (ch === "$") { const m = mathAt(s, j); if (m) { j = m[2] - 1; continue; } }
      if (ch === "[") { const k = findClose(s, j, "[", "]"); if (k > 0) { j = k; continue; } }
      if (s.startsWith(d, j) && !/\s/.test(s[j - 1])) {
        if (!strong && s[j + 1] === c) { // ** inside *…*: skip the pair
          const k = s.indexOf(c + c, j + 2); if (k > 0) { j = k + 1; continue; }
        }
        if (c === "_" && /[\p{L}\p{N}]/u.test(s[j + n] || "")) continue;
        const inner = s.slice(i + n, j);
        return { html: strong ? `<strong>${this.render(inner)}</strong>` : `<em>${this.render(inner)}</em>`, end: j + n };
      }
    }
    return null;
  }
}

const cssLen = (v) => (/^\d+(\.\d+)?(%|px|em|rem|in|cm|mm)?$/.test(v) ? v : "auto");
const smart = (h) => h.replace(/---/g, "—").replace(/--/g, "–").replace(/\.\.\./g, "…");

/* plain text of inline markdown, for alt text, ids and captions in indexes */
export function plain(s) {
  return String(s)
    .replace(/!\[([^\]]*)\]\([^)]*\)(\{[^}]*\})?/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)(\{[^}]*\})?/g, "$1")
    .replace(/\[([^\]]*)\]\{[^}]*\}/g, "$1")
    .replace(/[*_`]/g, "")
    .replace(/\\([^A-Za-z])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

/* ───────────────────────── blocks ───────────────────────── */

const RE = {
  heading: /^(#{1,6})\s+(.*?)\s*(?:\{([^}]*)\})?\s*#*\s*$/,
  div: /^(:{3,})\s*(?:\{([^}]*)\}|([\w-]+))?\s*:*\s*$/,
  divClose: /^(:{3,})\s*$/,
  fence: /^(`{3,}|~{3,})\s*\{?([^`}]*)\}?\s*$/,
  rule: /^ {0,3}([-*_])( *\1){2,} *$/,
  bullet: /^( {0,3})([-*+])( +|$)(.*)$/,
  ordered: /^( {0,3})(\d{1,9}|#)([.)])( +|$)(.*)$/,
  quote: /^ {0,3}> ?(.*)$/,
  tableRow: /^\s*\|.*\|\s*$/,
  tableSep: /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/,
  caption: /^(?:Table)?:\s+(.*)$/,
  noteDef: /^\[\^([^\]\s]+)\]:\s?(.*)$/,
};

export function render(md, opts = {}) {
  const ctx = {
    math: opts.math || ((tex, display) => `<code class="math${display ? " display" : ""}">${esc(tex)}</code>`),
    src: opts.src || ((p) => p),
    href: opts.href || ((u) => u),
    isKey: opts.isKey || (() => true),
    citeHtml: null,
    noteRef: null,
  };
  const cited = [];
  ctx.citeHtml = (items, mode) => {
    for (const it of items) if (!cited.includes(it.key)) cited.push(it.key);
    return opts.cite ? opts.cite(items, mode) : `<span class="citation">${mode === "paren" ? "[" : ""}${items.map((x) => esc(x.key)).join("; ")}${mode === "paren" ? "]" : ""}</span>`;
  };
  const notes = [], noteDefs = new Map();
  ctx.noteRef = (id, inlineText) => {
    const n = notes.length + 1;
    notes.push({ id, text: inlineText, n });
    return `<sup class="fn-ref" id="fnref-${n}"><a href="#fn-${n}">${n}</a></sup>`;
  };
  const inl = new Inline(ctx);
  const ids = new Map(), toc = [], figures = [];
  const uniqueId = (id) => { const k = ids.get(id) || 0; ids.set(id, k + 1); return k ? `${id}-${k}` : id; };
  let refsPlaced = false;

  const lines = String(md).replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n");

  function blocks(L, inList = false) {
    let out = "", i = 0;
    while (i < L.length) {
      const l = L[i];
      if (!l.trim()) { i++; continue; }

      // HTML comments are dropped (a generated source often opens with one)
      if (/^\s*<!--/.test(l)) { while (i < L.length && !L[i].includes("-->")) i++; i++; continue; }

      let m;
      if ((m = l.match(RE.fence))) {
        const fence = m[1], lang = m[2].trim().replace(/^\./, "").split(/\s+/)[0];
        const body = []; i++;
        while (i < L.length && !L[i].startsWith(fence)) body.push(L[i++]);
        i++;
        out += `<pre${lang ? ` class="lang-${esc(lang)}"` : ""}><code>${esc(body.join("\n"))}</code></pre>\n`;
        continue;
      }
      if ((m = l.match(RE.heading))) {
        const level = m[1].length, a = parseAttr(m[3] || "");
        if (!a.id) a.id = slugify(plain(m[2]));
        a.id = uniqueId(a.id);
        const html = inl.render(m[2]);
        toc.push({ level, id: a.id, text: plain(m[2]), classes: a.classes });
        out += `<h${level}${attrHtml(a)}>${html}</h${level}>\n`;
        i++; continue;
      }
      if ((m = l.match(RE.div)) && (m[2] !== undefined || m[3] !== undefined)) {
        const a = parseAttr(m[2] ?? m[3]);
        // collect to the matching close, counting nested opens
        const body = []; let depth = 1; i++;
        while (i < L.length) {
          const t = L[i];
          if (RE.div.test(t) && !RE.divClose.test(t)) depth++;
          else if (RE.divClose.test(t) && --depth === 0) break;
          body.push(t); i++;
        }
        i++;
        out += div(a, body);
        continue;
      }
      if (RE.rule.test(l)) { out += "<hr>\n"; i++; continue; }
      if ((m = l.match(RE.noteDef))) {
        const body = [m[2]]; i++;
        while (i < L.length && (/^ {4}/.test(L[i]) || (!L[i].trim() && /^ {4}/.test(L[i + 1] || "")))) body.push(L[i++].replace(/^ {4}/, ""));
        noteDefs.set(m[1], body.join("\n"));
        continue;
      }
      if (RE.quote.test(l)) {
        const body = [];
        while (i < L.length && (RE.quote.test(L[i]) || (L[i].trim() && body.length && !/^\s*$/.test(L[i - 1])))) {
          const q = L[i].match(RE.quote); body.push(q ? q[1] : L[i]); i++;
        }
        out += `<blockquote>\n${blocks(body)}</blockquote>\n`;
        continue;
      }
      if (RE.bullet.test(l) || RE.ordered.test(l)) { const r = list(L, i); out += r.html; i = r.end; continue; }

      // a table, with its caption above or below
      if (RE.tableRow.test(l) || (RE.caption.test(l) && RE.tableRow.test(L[i + 1] || "") ) || (RE.caption.test(l) && !L[i + 1]?.trim() && RE.tableRow.test(L[i + 2] || ""))) {
        // a caption runs to the next blank line
        const takeCaption = (k) => { const c = [L[k].match(RE.caption)[1]]; k++; while (k < L.length && L[k].trim() && !RE.tableRow.test(L[k])) c.push(L[k++].trim()); return [c.join("\n"), k]; };
        let cap = null;
        if (RE.caption.test(l)) { [cap, i] = takeCaption(i); while (!L[i].trim()) i++; }
        const rows = [];
        while (i < L.length && RE.tableRow.test(L[i])) rows.push(L[i++]);
        let j = i; while (j < L.length && !L[j].trim()) j++;
        if (!cap && RE.caption.test(L[j] || "") && j - i <= 1) [cap, i] = takeCaption(j);
        out += table(rows, cap);
        continue;
      }

      // paragraph
      const para = [];
      while (i < L.length && L[i].trim() && !(para.length && (startsBlock(L[i]) || (inList && (RE.bullet.test(L[i]) || RE.ordered.test(L[i])))))) para.push(L[i++]);
      out += paragraph(para.join("\n"));
    }
    return out;
  }

  function startsBlock(l) {
    return RE.heading.test(l) || RE.fence.test(l) || (RE.div.test(l) && /\S/.test(l.replace(/:/g, ""))) || RE.divClose.test(l) || RE.rule.test(l);
  }

  function paragraph(text) {
    const t = text.trim();
    // an image alone in a paragraph is a figure (implicit_figures)
    const m = t.match(/^!\[/);
    if (m) {
      const r = inl.link(t, 1);
      if (r && r.end === t.length) return figure(r.attr, [r], r.text);
    }
    // a display-math paragraph
    if (/^\$\$[\s\S]*\$\$$/.test(t) && t.indexOf("$$", 2) === t.length - 2) return `<div class="math-display">${ctx.math(t.slice(2, -2).trim(), true)}</div>\n`;
    return `<p>${inl.render(t)}</p>\n`;
  }

  function figure(a, imgs, caption) {
    const id = a.id ? uniqueId(a.id) : "";
    const panels = imgs.map((r) => ({ path: r.url, label: plain(r.text), live: r.attr.kv.live || "" }));
    figures.push({ id, caption: plain(caption || ""), panels });
    const many = imgs.length > 1;
    const one = (r, label) => {
      const img = inl.image(r);   // the alt text keeps the whole label
      const live = r.attr.kv.live ? ` <a class="live" href="${esc(safeUrl(r.attr.kv.live))}" target="_blank" rel="noopener">live ↗</a>` : "";
      return many ? `<div class="panel">${img}${label ? `<span class="panel-label">${inl.render(label)}</span>` : ""}${live}</div>` : img + live;
    };
    if (!many) return `<figure${attrHtml({ ...a, id })}>${one(imgs[0], imgs[0].text)}${caption ? `<figcaption>${inl.render(caption)}</figcaption>` : ""}</figure>\n`;
    // Consecutive panels whose labels share a head ("(a) A hose: cut at w = 0", "(a) A hose: side view") are a
    // row of their own: the head is printed once above them, and each panel keeps only its own part.
    const head = (t) => { const i = t.indexOf(": "); return i > 0 ? t.slice(0, i) : null; };
    const groups = [];
    for (const r of imgs) { const h = head(r.text); const g = groups[groups.length - 1];
      if (g && h !== null && g.head === h) g.rows.push(r); else groups.push({ head: h, rows: [r] }); }
    const body = groups.map((g) => g.rows.length > 1 && g.head !== null
      ? `<div class="panel-sub">${inl.render(g.head)}</div><div class="panel-grid n${Math.min(g.rows.length, 4)}">${g.rows.map((r) => one(r, r.text.slice(g.head.length + 2))).join("")}</div>`
      : `<div class="panel-grid n${Math.min(g.rows.length, 4)}">${g.rows.map((r) => one(r, r.text)).join("")}</div>`);
    // ungrouped single panels side by side stay one grid, as before
    const merged = groups.every((g) => g.rows.length === 1)
      ? `<div class="panel-grid n${Math.min(imgs.length, 4)}">${imgs.map((r) => one(r, r.text)).join("")}</div>` : body.join("");
    return `<figure${attrHtml({ ...a, id }, ["panels"])}>${merged}${caption ? `<figcaption>${inl.render(caption)}</figcaption>` : ""}</figure>\n`;
  }

  function div(a, body) {
    if (a.id === "refs") {
      refsPlaced = true;
      return `<div id="refs" class="references">${blocks(body)}\u0000REFS\u0000</div>\n`;
    }
    if (a.id.startsWith("fig-") || a.classes.includes("figure")) {
      // a figure div: images are panels (each alone on its line, or in a paragraph of images); the rest is caption
      const imgs = [], cap = [];
      for (const para of body.join("\n").split(/\n\s*\n/)) {
        const t = para.trim(); if (!t) continue;
        const found = []; let k = 0, ok = true;
        while (k < t.length) {
          if (/\s/.test(t[k])) { k++; continue; }
          if (t[k] === "!" && t[k + 1] === "[") { const r = inl.link(t, k + 1); if (r) { found.push(r); k = r.end; continue; } }
          ok = false; break;
        }
        if (ok && found.length) imgs.push(...found); else cap.push(t);
      }
      if (imgs.length) return figure(a, imgs, cap.join("\n\n"));
    }
    return `<div${attrHtml(a)}>\n${blocks(body)}</div>\n`;
  }

  function list(L, i) {
    const first = L[i], ordered = RE.ordered.test(first) && !RE.bullet.test(first);
    const startN = ordered ? parseInt(first.match(RE.ordered)[2], 10) : 1;
    const items = []; let loose = false, cur = null, sawBlank = false;
    while (i < L.length) {
      const l = L[i];
      const mb = l.match(RE.bullet), mo = l.match(RE.ordered);
      const marker = ordered ? (mo && !mb ? mo : null) : (mb && !RE.rule.test(l) ? mb : null);
      if (marker && (!cur || marker[1].length < cur.indent)) {
        if (sawBlank && cur) loose = true;
        const content = ordered ? marker[5] : marker[4];
        const indent = (ordered ? marker[1].length + marker[2].length + 1 + Math.max(1, marker[4].length) : marker[1].length + 1 + Math.max(1, marker[3].length));
        cur = { lines: [content], indent }; items.push(cur); sawBlank = false; i++; continue;
      }
      if (!l.trim()) { sawBlank = true; cur && cur.lines.push(""); i++; continue; }
      const indented = /^ {2,}/.test(l), lazy = !sawBlank && !RE.bullet.test(l) && !RE.ordered.test(l);
      if (cur && (indented || lazy)) {
        if (sawBlank) loose = true;
        const strip = Math.min(cur.indent, l.match(/^ */)[0].length);
        cur.lines.push(l.slice(strip)); sawBlank = false; i++; continue;
      }
      break;
    }
    const tag = ordered ? "ol" : "ul";
    const lis = items.map((it) => {
      while (it.lines.length && !it.lines[it.lines.length - 1].trim()) it.lines.pop();
      let h = blocks(it.lines, true);
      if (!loose) h = h.replace(/^<p>([\s\S]*?)<\/p>\n/, "$1\n");
      return `<li>${h.trim()}</li>`;
    }).join("\n");
    return { html: `<${tag}${ordered && startN !== 1 ? ` start="${startN}"` : ""}>\n${lis}\n</${tag}>\n`, end: i };
  }

  function table(rows, cap) {
    const cells = (r) => {
      const t = r.trim().replace(/^\|/, "").replace(/\|$/, "");
      const out = []; let cur = "", depth = 0;
      for (let k = 0; k < t.length; k++) {
        const c = t[k];
        if (c === "\\" && t[k + 1] === "|") { cur += "|"; k++; continue; }
        if (c === "`") { const e = t.indexOf("`", k + 1); if (e > 0) { cur += t.slice(k, e + 1); k = e; continue; } }
        if (c === "$") { const m = mathAt(t, k); if (m) { cur += t.slice(k, m[2]); k = m[2] - 1; continue; } }
        if (c === "[") depth++; if (c === "]") depth = Math.max(0, depth - 1);
        if (c === "|" && !depth) { out.push(cur.trim()); cur = ""; continue; }
        cur += c;
      }
      out.push(cur.trim());
      return out;
    };
    const sepAt = rows.findIndex((r) => RE.tableSep.test(r));
    const head = sepAt > 0 ? rows.slice(0, sepAt) : [];
    const body = sepAt >= 0 ? rows.slice(sepAt + 1) : rows;
    const align = sepAt >= 0 ? cells(rows[sepAt]).map((c) => (c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : c.startsWith(":") ? "left" : "")) : [];
    const td = (tag, c, k) => `<${tag}${align[k] ? ` style="text-align:${align[k]}"` : ""}>${inl.render(c)}</${tag}>`;
    let a = { id: "", classes: [], kv: {} }, capHtml = "";
    if (cap) {
      const m = cap.match(/^([\s\S]*?)\s*\{([^}]*)\}\s*$/);
      if (m) { a = parseAttr(m[2]); cap = m[1]; }
      capHtml = `<caption>${inl.render(cap)}</caption>`;
    }
    if (a.id) a.id = uniqueId(a.id);
    return `<div class="table-wrap"><table${attrHtml(a)}>${capHtml}${head.length ? `<thead>${head.map((r) => `<tr>${cells(r).map((c, k) => td("th", c, k)).join("")}</tr>`).join("")}</thead>` : ""}<tbody>${body.map((r) => `<tr>${cells(r).map((c, k) => td("td", c, k)).join("")}</tr>`).join("\n")}</tbody></table></div>\n`;
  }

  let html = blocks(lines);

  // footnotes, numbered in order of reference
  if (notes.length) {
    const items = notes.map((n) => {
      const text = n.text ?? noteDefs.get(n.id) ?? `(missing note ${n.id})`;
      const body = blocks(text.split("\n")).replace(/<\/p>\n$/, ` <a href="#fnref-${n.n}" class="fn-back">↩</a></p>\n`);
      return `<li id="fn-${n.n}">${body}</li>`;
    });
    html += `<section class="footnotes"><hr><ol>\n${items.join("\n")}\n</ol></section>\n`;
  }

  const bib = opts.bibliography ? opts.bibliography(cited) : "";
  if (refsPlaced) html = html.replace("\u0000REFS\u0000", bib);
  else if (bib) html += `<section id="refs" class="references"><h2>References</h2>${bib}</section>\n`;

  return { html, toc, figures, cited, notes: notes.length };
}
