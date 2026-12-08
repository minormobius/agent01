/* net.js: where rxiv's records and blobs come from. The network first, the mirror where the network has nothing.

   Records live in their authors' repositories, on whatever PDS each author uses; rxiv has no server and no
   database. For the papers of this repository there is also the mirror (rxiv/mirror/, written by tools/pack.mjs):
   the same records and blobs, content-addressed, served beside the site. A record the network has wins; the
   mirror stands in for one not yet published, and the page says so. Blobs are fetched from wherever has them and
   accepted only if their bytes hash to the CID the record names, so where they came from does not matter.

   Identity and records: public endpoints only (public.api.bsky.app to resolve handles, plc.directory, each
   author's PDS). Backlinks (reviews of a version, versions of a paper): constellation.microcosm.blue. */

import { blobCid } from "./cid.js";

const PUBLIC_API = "https://public.api.bsky.app";
const PLC = "https://plc.directory";
const CONSTELLATION = "https://constellation.microcosm.blue";
export const NS = "com.minomobi.rxiv";
const MIRROR = "/mirror";
// a DID as a mirror directory: colons as underscores (Static Assets redirects a path with ":" in a loop)
export const mirrorDir = (did) => did.replaceAll(":", "_");

const cache = new Map();
const once = (k, f) => { if (!cache.has(k)) cache.set(k, f().catch((e) => { cache.delete(k); throw e; })); return cache.get(k); };
async function getJson(url) {
  const r = await fetch(url);
  if (!r.ok) { const e = new Error(`${r.status} ${url}`); e.status = r.status; try { e.body = await r.json(); } catch {} throw e; }
  return r.json();
}

export const mirrorIndex = () => once("mirror-index", () => getJson(`${MIRROR}/index.json`).catch(() => ({ papers: [] })));

/* handle or DID → { did, handle, pds } */
export function identify(actor) {
  actor = actor.replace(/^@/, "").trim();
  return once("id:" + actor, async () => {
    let did = actor, handle = null;
    if (!actor.startsWith("did:")) {
      handle = actor;
      const m = (await mirrorIndex()).handle === actor ? (await mirrorIndex()).repo : null;
      did = m || (await getJson(`${PUBLIC_API}/xrpc/com.atproto.identity.resolveHandle?handle=${encodeURIComponent(actor)}`)).did;
    }
    let doc;
    try {
      doc = did.startsWith("did:web:") ? await getJson(`https://${did.slice(8)}/.well-known/did.json`) : await getJson(`${PLC}/${did}`);
    } catch { return { did, handle, pds: null }; }
    const pds = doc.service?.find((s) => s.id === "#atproto_pds")?.serviceEndpoint || null;
    const aka = (doc.alsoKnownAs || []).find((a) => a.startsWith("at://"));
    return { did, handle: handle || (aka ? aka.slice(5) : null), pds };
  });
}

export function parseUri(uri) {
  const m = uri.match(/^at:\/\/([^/]+)\/([^/]+)\/([^/]+)$/);
  if (!m) throw new Error("not a record at-uri: " + uri);
  return { repo: m[1], collection: m[2], rkey: m[3] };
}

/* a record: { uri, cid, value, from: 'network' | 'mirror', mirrorCid? } */
export function getRecord(repo, collection, rkey) {
  return once(`rec:${repo}/${collection}/${rkey}`, async () => {
    const id = await identify(repo);
    const mirror = getJson(`${MIRROR}/${mirrorDir(id.did)}/${collection}/${rkey}.json`).catch(() => null);
    let live = null, err = null;
    if (id.pds) {
      try { live = await getJson(`${id.pds}/xrpc/com.atproto.repo.getRecord?repo=${id.did}&collection=${collection}&rkey=${encodeURIComponent(rkey)}`); }
      catch (e) { err = e; }
    }
    const m = await mirror;
    if (live) return { ...live, from: "network", mirrorCid: m?.cid, id };
    if (m) return { ...m, from: "mirror", id };
    throw err || new Error(`no record ${collection}/${rkey} in ${repo}`);
  });
}

/* every record of a collection in a repo, network and mirror merged by rkey (the network's wins) */
export async function listRecords(repo, collection) {
  const id = await identify(repo);
  const out = new Map();
  const idx = await mirrorIndex();
  if (collection === `${NS}.paper` && idx.repo === id.did)
    await Promise.all(idx.papers.map(async (p) => { const r = await getJson(`${MIRROR}/${mirrorDir(id.did)}/${collection}/${p.rkey}.json`).catch(() => null); if (r) out.set(p.rkey, { ...r, from: "mirror" }); }));
  if (id.pds) {
    let cursor = "";
    try {
      do {
        const r = await getJson(`${id.pds}/xrpc/com.atproto.repo.listRecords?repo=${id.did}&collection=${collection}&limit=100${cursor ? "&cursor=" + cursor : ""}`);
        for (const rec of r.records) out.set(parseUri(rec.uri).rkey, { ...rec, from: "network", mirrorCid: out.get(parseUri(rec.uri).rkey)?.cid });
        cursor = r.cursor || "";
      } while (cursor);
    } catch { /* an unreachable PDS lists what the mirror has */ }
  }
  return { id, records: [...out.values()] };
}

/* a blob's bytes, checked against its CID; the mirror first (it is local), then the author's PDS */
export function getBlob(did, cid) {
  return once("blob:" + cid, async () => {
    const tries = [`${MIRROR}/blobs/${cid}`];
    const id = await identify(did);
    if (id.pds) tries.push(`${id.pds}/xrpc/com.atproto.sync.getBlob?did=${did}&cid=${cid}`);
    for (const url of tries) {
      try {
        const r = await fetch(url); if (!r.ok) continue;
        const bytes = new Uint8Array(await r.arrayBuffer());
        if ((await blobCid(bytes)) === cid) return { bytes, from: url.startsWith(MIRROR) ? "mirror" : "network" };
      } catch {}
    }
    throw new Error(`blob ${cid} not found, or no copy hashed to its CID`);
  });
}

/* records elsewhere on the network that point at `target` through `path` of `collection` */
export async function backlinks(target, collection, path) {
  try {
    const r = await getJson(`${CONSTELLATION}/links?${new URLSearchParams({ target, collection, path, limit: "100" })}`);
    return r.linking_records || [];
  } catch { return []; }
}

/* a Bluesky list (app.bsky.graph.list, any purpose) and its members, from the public AppView: { list, members } */
export async function getList(uri) {
  const members = []; let list = null, cursor = "";
  do {
    const r = await getJson(`${PUBLIC_API}/xrpc/app.bsky.graph.getList?${new URLSearchParams({ list: uri, limit: "100", ...(cursor ? { cursor } : {}) })}`);
    list = r.list;
    for (const it of r.items) members.push({ did: it.subject.did, handle: it.subject.handle, name: it.subject.displayName });
    cursor = r.cursor || "";
  } while (cursor && members.length < 1000);
  return { list, members };
}
