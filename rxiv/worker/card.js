/* worker/card.js: link cards from the record.

   A link card (Bluesky's, or any other site's preview) is made by a crawler that fetches a URL and reads the og: tags in
   its HTML, without running JavaScript. rxiv is static: the only HTML on a paper's path is the page baked at deploy
   (this site's own papers) or the front page served as the app's fallback (everyone else's). So without this, a card
   is only as current as the last deploy, and a paper in any other repository gets the front page's card.

   This runs before the static files on paper paths. It serves the same file, and rewrites only its card: the title,
   description and image read from the paper record in the author's own repository (the version record too, on a
   /v<n> page). Nothing else on the page changes, and when the record cannot be read the page goes out as it was.

   Everything taken from a record is someone else's data: it is typed, cut to length and escaped before it reaches
   the page, and the image URL is built from a checked DID, PDS and CID, never copied. No bindings but the assets, no
   secrets, no storage: a card is a pure function of public records, cached for a few minutes. */

import { NS, ORIGIN, DID_RE, target, cardOf, cardTags, citationTags } from "./lib.js";

const PUBLIC_API = "https://public.api.bsky.app";
const PLC = "https://plc.directory";
const TTL = 300; // seconds a card is kept

/* ─── reading the network ─── */
async function getJson(url) {
  const r = await fetch(url, { headers: { accept: "application/json" }, signal: AbortSignal.timeout(4000) });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}
async function identify(actor) {
  const did = actor.startsWith("did:") ? actor : (await getJson(`${PUBLIC_API}/xrpc/com.atproto.identity.resolveHandle?handle=${encodeURIComponent(actor)}`)).did;
  if (!DID_RE.test(did || "")) throw new Error("no DID");
  const doc = await getJson(did.startsWith("did:plc:") ? `${PLC}/${did}` : `https://${did.slice(8)}/.well-known/did.json`);
  const svc = (doc.service || []).find((s) => s.id === "#atproto_pds" || s.id === `${did}#atproto_pds`);
  const pds = typeof svc?.serviceEndpoint === "string" ? svc.serviceEndpoint.replace(/\/+$/, "") : "";
  if (!/^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(pds)) throw new Error("no PDS");
  return { did, pds, handle: actor.startsWith("did:") ? null : actor };
}
const getRecord = (pds, did, col, rkey) =>
  getJson(`${pds}/xrpc/com.atproto.repo.getRecord?repo=${encodeURIComponent(did)}&collection=${col}&rkey=${encodeURIComponent(rkey)}`).then((r) => r.value);

async function readCard(t, path) {
  const id = await identify(t.actor);
  const [paper, version] = await Promise.all([
    getRecord(id.pds, id.did, `${NS}.paper`, t.slug),
    t.n ? getRecord(id.pds, id.did, `${NS}.version`, `${t.slug}-v${t.n}`).catch(() => null) : null,
  ]);
  return cardOf({ paper, version, ...id, path });
}

// a card per path, kept TTL seconds in the colo's cache (a burst of crawlers reads the PDS once)
async function cachedCard(t, path, ctx) {
  const key = new Request(`https://rxiv-card.invalid${path}`);
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit.json();
  const card = await readCard(t, path).catch(() => null);
  ctx.waitUntil(cache.put(key, new Response(JSON.stringify(card), { headers: { "content-type": "application/json", "cache-control": `max-age=${card ? TTL : 60}` } })));
  return card;
}

function rewrite(res, c, path) {
  let hasCitation = false;
  const drop = { element(el) { el.remove(); } };
  return new HTMLRewriter()
    .on("title", { element(el) { el.setInnerContent(`${c.title}${c.version ? ` (v${c.version})` : ""} · rxiv`); } })
    .on('meta[name="description"]', drop)
    .on('meta[property^="og:"]', drop)
    .on('meta[name^="twitter:"]', drop)
    .on('meta[name="citation_title"]', { element() { hasCitation = true; } })
    // the app's fallback names the front page as canonical: on a paper's path, that is wrong
    .on('link[rel="canonical"]', { element(el) { if (el.getAttribute("href") === `${ORIGIN}/`) el.setAttribute("href", ORIGIN + path); } })
    .on("head", { element(el) { el.onEndTag((end) => { end.before(cardTags(c) + "\n" + (hasCitation ? "" : citationTags(c) + "\n"), { html: true }); }); } })
    .transform(res);
}

export default {
  async fetch(request, env, ctx) {
    const res = await env.ASSETS.fetch(request);
    if (request.method !== "GET" || !res.ok || !(res.headers.get("content-type") || "").startsWith("text/html")) return res;
    const url = new URL(request.url);
    const t = target(url.pathname);
    if (!t) return res;
    const card = await cachedCard(t, url.pathname, ctx).catch(() => null);
    if (!card) return res;
    const out = rewrite(res, card, url.pathname);
    const headers = new Headers(out.headers);
    headers.set("x-rxiv-card", "from the record");
    return new Response(out.body, { status: out.status, headers });
  },
};
