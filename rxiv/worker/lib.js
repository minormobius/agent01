/* worker/lib.js: the pure half of the link-card worker (worker/card.js), which may export nothing but its handler: a
   Workers module's named exports are entrypoints. Which paths name a paper, and the tags a card is, from the records.
   Tested in node by test/rxiv.selftest.mjs (3c). */

export const NS = "com.minomobi.rxiv";
export const ORIGIN = "https://rxiv.mino.mobi";
const RESERVED = new Set(["at", "list", "following", "spec", "lexicons", "mirror", "css", "js", "vendor", "worker", "tools", "test"]);

export const DID_RE = /^did:(plc:[a-z2-7]{24}|web:[a-z0-9.-]{1,253})$/;
const HANDLE_RE = /^(?=.{3,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/i;
const RKEY_RE = /^(?!\.{1,2}$)[A-Za-z0-9._:~-]{1,512}$/;
export const CID_RE = /^b[a-z2-7]{20,100}$/;

/* the paper a path names, or null: /<actor>/<slug>[/v<n>[/doc/<path>]], /at/<did>/<ns>.paper/<rkey>, /at/<did>/<ns>.version/<slug>-v<n> */
export function target(pathname) {
  let parts;
  try { parts = pathname.split("/").filter(Boolean).map(decodeURIComponent); } catch { return null; }
  if (parts[0] === "at") {
    const [, did, col, rkey] = parts;
    if (parts.length !== 4 || !DID_RE.test(did || "") || !RKEY_RE.test(rkey || "")) return null;
    if (col === `${NS}.paper`) return { actor: did, slug: rkey, n: null };
    const m = col === `${NS}.version` && rkey.match(/^(.+)-v(\d{1,4})$/);
    return m ? { actor: did, slug: m[1], n: +m[2] } : null;
  }
  const [actor, slug, v, doc] = parts;
  if (parts.length < 2 || RESERVED.has(actor) || !(DID_RE.test(actor) || HANDLE_RE.test(actor)) || !RKEY_RE.test(slug)) return null;
  if (parts.length === 2) return { actor: actor.toLowerCase().startsWith("did:") ? actor : actor.toLowerCase(), slug, n: null };
  const m = /^v(\d{1,4})$/.exec(v);
  if (!m || (parts.length > 3 && doc !== "doc")) return null; // source/, review.json, rxiv.pdf: not pages with a card
  return { actor: actor.startsWith("did:") ? actor : actor.toLowerCase(), slug, n: +m[1] };
}

const ENT = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ENT[c]);
// text from a record, plain: no control characters, TeX dollars and Markdown marks dropped, whitespace folded, cut
export function plainText(s, max) {
  if (typeof s !== "string") return "";
  const t = s.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\$([^$]*)\$/g, "$1").replace(/[*_`#>]/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\s+/g, " ").trim();
  return t.length > max ? t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…" : t;
}

/* the card, from the paper record (and the version record on a version's page), as tag values */
export function cardOf({ paper, version, did, pds, handle, path }) {
  const P = paper || {}, V = version || {};
  const title = plainText(V.title || P.title, 300);
  if (!title) return null;
  const authors = (Array.isArray(V.authors) ? V.authors : Array.isArray(P.authors) ? P.authors : [])
    .map((a) => plainText(a?.name, 120)).filter(Boolean).slice(0, 20);
  const description = plainText(P.summary, 400) || plainText(V.abstract, 400) || (authors.length ? `A paper by ${authors.join(", ")}.` : "A paper on rxiv.");
  const cid = P.thumbnail?.ref?.$link;
  const image = typeof cid === "string" && CID_RE.test(cid) ? `${pds}/xrpc/com.atproto.sync.getBlob?did=${encodeURIComponent(did)}&cid=${cid}` : "";
  const date = plainText(V.createdAt || P.updatedAt || P.createdAt, 40).slice(0, 10);
  return { title, description, image, authors, date: /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "", url: ORIGIN + path, by: handle || did, version: V.version ? +V.version : null };
}

// the tags this worker owns: they replace whatever the page carried
export function cardTags(c) {
  const title = `${c.title}${c.version ? ` (v${c.version})` : ""} · rxiv`;
  return [
    `<meta name="description" content="${esc(c.description)}">`,
    `<meta property="og:site_name" content="rxiv">`,
    `<meta property="og:type" content="article">`,
    `<meta property="og:title" content="${esc(title)}">`,
    `<meta property="og:description" content="${esc(c.description)}">`,
    `<meta property="og:url" content="${esc(c.url)}">`,
    ...(c.image ? [`<meta property="og:image" content="${esc(c.image)}">`, `<meta property="og:image:alt" content="${esc(c.title)}">`] : []),
    `<meta name="twitter:card" content="${c.image ? "summary_large_image" : "summary"}">`,
    `<meta name="twitter:title" content="${esc(title)}">`,
    `<meta name="twitter:description" content="${esc(c.description)}">`,
    ...(c.image ? [`<meta name="twitter:image" content="${esc(c.image)}">`] : []),
  ].join("\n");
}
// for a page that carries none (the app's fallback): what Google Scholar and Zotero read
export function citationTags(c) {
  return [
    `<meta name="citation_title" content="${esc(c.title)}">`,
    ...c.authors.map((a) => `<meta name="citation_author" content="${esc(a)}">`),
    ...(c.date ? [`<meta name="citation_publication_date" content="${c.date.replaceAll("-", "/")}">`] : []),
    `<meta name="citation_publisher" content="rxiv (com.minomobi.rxiv)">`,
  ].join("\n");
}

