/* cite.js: citations and the bibliography for a version, from its bibliography file. No DOM.

   A bibliography file is {"references": [com.minomobi.rxiv.defs#reference, …]} or a bare CSL-JSON array. Each entry
   has an id (the key the source cites), and a formatted `text`, a `csl` item, or both. Three styles:
     author-year   Tangherlini (1963); (Ehrenfest 1918; Nieto 1979, p. 3)
     numeric       [1]; [1, 4]
     label         the key itself: [Ka1], or F1 in running text

   makeCiter(entries, style, fmtInline) → { isKey, cite(items, mode), bibliography(keys) }
   fmtInline renders a short piece of markdown (for `text`, which may carry *emphasis*). */

import { esc } from "./pandoc.js";

export function normalize(json) {
  const list = Array.isArray(json) ? json : json.references || [];
  return list.map((r) => (r.csl || r.text || r.checked !== undefined ? r : { id: r.id, csl: r, doi: r.DOI, url: r.URL }));
}

const family = (a) => a.family || a.literal || a.name || "";
function authorsShort(csl) {
  const A = csl?.author || csl?.editor || [];
  if (!A.length) return csl?.["container-title"] || csl?.publisher || "";
  if (A.length === 1) return family(A[0]);
  if (A.length === 2) return `${family(A[0])} and ${family(A[1])}`;
  return `${family(A[0])} et al.`;
}
const year = (csl) => csl?.issued?.["date-parts"]?.[0]?.[0] ?? csl?.issued?.literal ?? "n.d.";

function authorsLong(A = []) {
  const name = (a) => (a.literal ? a.literal : `${a.family || ""}${a.given ? ", " + a.given : ""}`);
  if (!A.length) return "";
  if (A.length > 10) return A.slice(0, 7).map(name).join(", ") + ", et al.";
  if (A.length === 1) return name(A[0]);
  return A.slice(0, -1).map(name).join(", ") + ", and " + name(A[A.length - 1]);
}

/* a CSL item as a Chicago-ish author-date entry, in HTML */
export function formatCsl(c) {
  const parts = [];
  const who = authorsLong(c.author || c.editor);
  parts.push(`${esc(who || c.publisher || "")}${who && !/\.$/.test(who) ? "." : ""} ${esc(String(year(c)))}.`);
  if (c.title) {
    const book = /book|thesis|report/.test(c.type || "");
    parts.push(book ? `<em>${esc(c.title)}</em>.` : `“${esc(c.title)}.”`);
  }
  const cont = c["container-title"];
  let tail = "";
  if (cont) tail += `<em>${esc(cont)}</em>`;
  if (c.volume) tail += ` ${esc(c.volume)}`;
  if (c.issue) tail += ` (${esc(c.issue)})`;
  if (c.page) tail += `${cont || c.volume ? ": " : "pp. "}${esc(c.page)}`;
  if (!cont && c.publisher && /book|thesis|report/.test(c.type || "")) tail += esc(c.publisher);
  if (tail) parts.push(tail + ".");
  return parts.join(" ");
}

const CHECK = {
  read: "read",
  abstract: "abstract read",
  index: "record confirmed",
  cited: "seen only as a citation",
  memory: "not yet looked up",
};

export function makeCiter(entries, style = "author-year", fmtInline = esc) {
  const byId = new Map(entries.map((e) => [e.id, e]));
  const order = [];
  const num = (k) => { if (!order.includes(k)) order.push(k); return order.indexOf(k) + 1; };
  const link = (k, label) => `<a href="#ref-${esc(k)}" class="cite">${label}</a>`;
  const isKey = (k) => byId.has(k);

  function one(it, mode) {
    const e = byId.get(it.key);
    if (!e) return `<span class="cite missing" title="not in the bibliography">${esc(it.key)}?</span>`;
    const pre = it.prefix ? esc(it.prefix) + " " : "", suf = it.suffix ? ", " + esc(it.suffix) : "";
    if (style === "label") return pre + link(it.key, esc(it.key)) + suf;
    if (style === "numeric") return pre + link(it.key, String(num(it.key))) + suf;
    const a = esc(authorsShort(e.csl) || it.key), y = esc(String(e.csl ? year(e.csl) : ""));
    if (mode === "intext") return `${a} (${link(it.key, y || esc(it.key))}${suf})`;
    return pre + (it.suppressAuthor ? link(it.key, y) : `${a} ${link(it.key, y)}`) + suf;
  }

  function cite(items, mode) {
    const inner = items.map((it) => one(it, mode));
    const keys = esc(items.map((x) => x.key).join(" "));
    if (mode === "intext") {
      if (style === "author-year") return `<span class="citation" data-cites="${keys}">${inner.join("; ")}</span>`;
      return `<span class="citation" data-cites="${keys}">${inner.join(", ")}</span>`;
    }
    const [o, c] = style === "author-year" ? ["(", ")"] : ["[", "]"];
    return `<span class="citation" data-cites="${keys}">${o}${inner.join(style === "author-year" ? "; " : ", ")}${c}</span>`;
  }

  function bibliography(cited) {
    let keys = cited.filter(isKey);
    if (style === "author-year") keys.sort((a, b) => (authorsShort(byId.get(a).csl) + year(byId.get(a).csl)).localeCompare(authorsShort(byId.get(b).csl) + year(byId.get(b).csl)));
    else if (style === "numeric") keys.sort((a, b) => num(a) - num(b));
    else keys.sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
    if (!keys.length) return "";
    const items = keys.map((k) => {
      const e = byId.get(k);
      const body = e.csl && !e.text ? formatCsl(e.csl) : fmtInline(e.text || k);
      const doi = e.doi || e.csl?.DOI, url = e.url || e.csl?.URL;
      const links = [doi ? `<a href="https://doi.org/${esc(doi)}" target="_blank" rel="noopener">doi:${esc(doi)}</a>` : "", !doi && url ? `<a href="${esc(url)}" target="_blank" rel="noopener">link</a>` : "", e.uri ? `<a href="/${esc(e.uri.replace("at://", "at/"))}">on rxiv</a>` : ""].filter(Boolean).join(" ");
      const lbl = style === "label" ? `<span class="ref-label">[${esc(k)}]</span> ` : style === "numeric" ? `<span class="ref-label">[${num(k)}]</span> ` : "";
      const checked = e.checked ? `<span class="checked checked-${esc(e.checked)}" title="how far the authors checked this source">${esc(CHECK[e.checked] || e.checked)}</span>` : "";
      const note = e.note ? `<div class="ref-note">${fmtInline(e.note)}</div>` : "";
      return `<li id="ref-${esc(k)}" class="ref">${lbl}${body} ${links} ${checked}${note}</li>`;
    });
    return `<ol class="bib bib-${esc(style)}">\n${items.join("\n")}\n</ol>`;
  }

  return { isKey, cite, bibliography };
}
