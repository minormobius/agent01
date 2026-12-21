/* lexdoc.mjs: the lexicons as a reference page (/lexicons/), drawn from the JSON files themselves.

   prerender.mjs calls lexiconPage() with every lexicon in rxiv/lexicons/ and writes the result to lexicons/index.html,
   so the page is a function of the schemas and cannot drift from them (prerender --check fails while it is stale).
   One section per lexicon, one table per definition: field, type, whether it is required, its limits and known
   values, its description. A ref is a link to the definition it names. */

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
// a lexicon description is plain text with `code` in backticks and the odd bare URL
const prose = (s) => esc(s || "")
  .replace(/`([^`]+)`/g, "<code>$1</code>")
  .replace(/(^|[\s(])(https:\/\/[^\s)<]+[^\s)<.,;:])/g, '$1<a href="$2">$2</a>');

// an anchor for a definition: "#review", "#defs-author"; the main definition takes the lexicon's short name alone
const short = (nsid) => nsid.split(".").pop();
export const anchor = (nsid, def = "main") => (def === "main" ? short(nsid) : `${short(nsid)}-${def}`);

// where a ref goes: one of ours → this page; an atproto one → its lexicon on GitHub
const ATPROTO = "https://github.com/bluesky-social/atproto/blob/main/lexicons/";
function refLink(ref, here, known) {
  const [nsid, def = "main"] = ref.startsWith("#") ? [here, ref.slice(1)] : ref.split("#");
  const shown = ref.startsWith("#") ? ref : ref.replace(/#main$/, "");
  // one of ours: the lexicon's short name is enough (defs#author); the whole NSID is in the title
  if (known.has(nsid)) return `<a href="#${anchor(nsid, def)}" title="${esc(`${nsid}#${def}`)}"><code>${esc(nsid === here ? shown : `${short(nsid)}${def === "main" ? "" : "#" + def}`)}</code></a>`;
  if (nsid.startsWith("com.atproto.")) return `<a href="${ATPROTO}${nsid.split(".").join("/")}.json"><code>${esc(shown)}</code></a>`;
  return `<code>${esc(shown)}</code>`;
}

function typeOf(f, here, known) {
  switch (f.type) {
    case "ref": return refLink(f.ref, here, known);
    case "union": return f.refs.map((r) => refLink(r, here, known)).join(" | ") + (f.closed ? " (closed)" : "");
    case "array": return `array of ${typeOf(f.items, here, known)}`;
    case "string": return f.format ? `string <span class="lx-fmt">${esc(f.format)}</span>` : "string";
    case "blob": return "blob";
    default: return esc(f.type);
  }
}

// the limits, in words
function limits(f) {
  const out = [];
  const n = (x) => Number(x).toLocaleString("en-US");
  if (f.type === "array") {
    if (f.minLength !== undefined && f.maxLength !== undefined) out.push(`${n(f.minLength)} to ${n(f.maxLength)} items`);
    else if (f.maxLength !== undefined) out.push(`at most ${n(f.maxLength)} items`);
    else if (f.minLength !== undefined) out.push(`at least ${n(f.minLength)} item${f.minLength === 1 ? "" : "s"}`);
    return out.concat(f.items && f.items.type !== "ref" ? limits(f.items).map((l) => `each ${l}`) : []);
  }
  if (f.maxGraphemes !== undefined) out.push(`at most ${n(f.maxGraphemes)} characters`);
  if (f.maxLength !== undefined) out.push(`${n(f.maxLength)} bytes`);
  if (f.minLength !== undefined) out.push(`at least ${n(f.minLength)} bytes`);
  if (f.minimum !== undefined) out.push(`≥ ${n(f.minimum)}`);
  if (f.maximum !== undefined) out.push(`≤ ${n(f.maximum)}`);
  if (f.type === "blob") {
    if (f.accept && !(f.accept.length === 1 && f.accept[0] === "*/*")) out.push(f.accept.join(", "));
    if (f.maxSize) out.push(`at most ${f.maxSize >= 1e6 ? n(f.maxSize / 1e6) + " MB" : n(f.maxSize / 1e3) + " kB"}`);
  }
  if (f.const !== undefined) out.push(`always <code>${esc(JSON.stringify(f.const))}</code>`);
  if (f.default !== undefined) out.push(`default <code>${esc(JSON.stringify(f.default))}</code>`);
  return out;
}

function values(f) {
  const v = f.type === "array" ? f.items : f;
  if (v.enum) return `<div class="lx-vals">one of ${v.enum.map((x) => `<code>${esc(x)}</code>`).join(" ")}</div>`;
  if (v.knownValues) return `<div class="lx-vals">known values: ${v.knownValues.map((x) => `<code>${esc(x)}</code>`).join(" ")}</div>`;
  return "";
}

function fieldsTable(obj, here, known) {
  const req = new Set(obj.required || []);
  const rows = Object.entries(obj.properties || {}).map(([name, f]) => {
    const lim = limits(f);
    return `<tr><td><code class="lx-name">${esc(name)}</code>${req.has(name) ? ' <span class="lx-req">required</span>' : ""}</td>
<td class="lx-type">${typeOf(f, here, known)}${lim.length ? `<div class="lx-lim">${lim.join(" · ")}</div>` : ""}</td>
<td>${prose(f.description)}${values(f)}</td></tr>`;
  });
  if (!rows.length) return `<p class="small muted">No fields.</p>`;
  return `<div class="table-wrap"><table class="lx-table"><thead><tr><th>Field</th><th>Type</th><th>Meaning</th></tr></thead><tbody>
${rows.join("\n")}
</tbody></table></div>`;
}

function defSection(nsid, name, def, known) {
  const id = anchor(nsid, name);
  const title = name === "main" ? nsid : `${nsid}#${name}`;
  const head = `<h3 id="${id}"><a class="lx-self" href="#${id}">${esc(title)}</a> <span class="lx-kind">${esc(def.type)}</span></h3>`;
  if (def.type === "record") {
    const key = def.key === "tid" ? "a TID (time-ordered id)" : def.key === "any" ? "any string" : def.key?.startsWith("literal:") ? `always <code>${esc(def.key.slice(8))}</code>` : esc(def.key || "");
    return `${head}
<p>${prose(def.description)}</p>
<p class="small"><strong>Record key:</strong> ${key}.</p>
${fieldsTable(def.record, nsid, known)}`;
  }
  if (def.type === "object") return `${head}\n${def.description ? `<p>${prose(def.description)}</p>\n` : ""}${fieldsTable(def, nsid, known)}`;
  // a bare string, token or other: describe it in a line
  return `${head}\n<p>${prose(def.description)}</p><p class="small">${typeOf(def, nsid, known)}${limits(def).length ? " · " + limits(def).join(" · ") : ""}</p>${values(def)}`;
}

/* lexicons: [{ id, description, defs }] in the order to show them; intro: HTML placed after the heading */
export function lexiconPage(lexicons, intro = "") {
  const known = new Set(lexicons.map((l) => l.id));
  const toc = lexicons.map((l) => {
    const names = Object.keys(l.defs).filter((n) => n !== "main");
    return `<li><a href="#${anchor(l.id)}"><code>${esc(l.id)}</code></a>${names.length ? `: ${names.map((n) => `<a href="#${anchor(l.id, n)}">${esc(n)}</a>`).join(", ")}` : ""}</li>`;
  }).join("\n");
  const sections = lexicons.map((l) => {
    const main = l.defs.main;
    const rest = Object.entries(l.defs).filter(([n]) => n !== "main");
    return `<section class="lx" id="lex-${short(l.id)}">
<h2>${main ? "" : `<span id="${anchor(l.id)}"></span>`}${esc(l.id)}</h2>
<p class="small"><a href="/lexicons/${esc(l.id)}.json">${esc(l.id)}.json</a></p>
${main ? defSection(l.id, "main", main, known) : `<p>${prose(l.description)}</p>`}
${rest.map(([n, d]) => defSection(l.id, n, d, known)).join("\n")}
</section>`;
  }).join("\n");
  return `<div class="doc"><article class="paper lexicons">
<h1 class="p-title">The lexicons</h1>
${intro}
<h2>Contents</h2>
<ul class="lx-toc">
${toc}
</ul>
${sections}
<p class="small muted">This page is drawn from the lexicon files by <code>rxiv/tools/lexdoc.mjs</code> at every build, so it says what they say.
Where it and <a href="/spec/">the spec</a> disagree, the lexicon files are the schema and the spec is the explanation.</p>
</article></div>`;
}
