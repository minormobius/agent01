#!/usr/bin/env node
// backup.mjs — copy the museum threads into the archive account's repo.
// Node only, needs network. Run by .github/workflows/museum-backup.yml.
//
//   node packages/museum/backup.mjs --dry-run                 # survey: what would be copied, how big. No sign-in
//   MUSEUM_HANDLE=… MUSEUM_PASSWORD=… [MUSEUM_DID=did:…] \
//     node packages/museum/backup.mjs [--max-items 300] [--max-mb 400] [--media image|all] [--keep-deleted]
//   MUSEUM_PDS=http://localhost:2583 points the archive side at another PDS (tests)
//
// Idempotent and resumable: an item's record key is its source's DID+rkey, an
// item whose source CID is unchanged is skipped, and the budgets stop a run
// cleanly so the next one carries on. Reads come from each author's own PDS (the
// record and the blob bytes, CID-checked), never from a CDN rendition.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { NSID, rkeyFor, uriFor, blobRefs, itemRecord, optedOut, decide, sourceState, rawCid, exhibits, orders, INDEX_NSID, FEEDS } from './museum.js';

const FEED_SERVICE = 'did:web:b.mino.mobi';   // b's worker answers getFeedSkeleton for museum-* feeds

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : d; };
const DRY = process.argv.includes('--dry-run');
const MAX_ITEMS = Number(arg('--max-items', 300));
const MAX_BYTES = Number(arg('--max-mb', 400)) * 1e6;
const MAX_BLOB = Number(arg('--max-blob-mb', 50)) * 1e6;
// images (and captions) by default; video is ~90% of the bytes, so it is opt-in
const MEDIA = arg('--media', 'image');
const wanted = (mime) => MEDIA === 'all' || !/^video\//.test(mime || '');
const HONOUR_DELETES = !process.argv.includes('--keep-deleted');
const UA = { 'User-Agent': 'mino.mobi museum backup (+https://github.com/minormobius/agent01)' };
const here = new URL('.', import.meta.url);
const { collections } = JSON.parse(readFileSync(new URL('collections.json', here)));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function json(url, init = {}, tries = 4) {
  for (let i = 0; ; i++) {
    const r = await fetch(url, { ...init, headers: { ...UA, ...(init.headers || {}) } });
    if (r.ok) return r.json();
    if (i + 1 >= tries || !(r.status === 429 || r.status >= 500)) throw Object.assign(new Error(`${r.status} ${url.split('?')[0]}`), { status: r.status, body: await r.json().catch(() => ({})) });
    await sleep(1000 * 2 ** i);
  }
}

// ── what is in the museum ────────────────────────────────────────────────────
async function threadUris(root) {
  const uris = [root];
  let cursor;
  do {
    const q = new URLSearchParams({ target: root, collection: 'app.bsky.feed.post', path: '.reply.root.uri', limit: '100' });
    if (cursor) q.set('cursor', cursor);
    const page = await json('https://constellation.microcosm.blue/links?' + q);
    for (const l of page.linking_records) uris.push(`at://${l.did}/${l.collection}/${l.rkey}`);
    cursor = page.cursor;
  } while (cursor);
  return uris;
}
async function hydrate(uris) {
  const out = new Map();
  for (let i = 0; i < uris.length; i += 25) {
    const q = uris.slice(i, i + 25).map((u) => 'uris=' + encodeURIComponent(u)).join('&');
    for (const p of (await json('https://public.api.bsky.app/xrpc/app.bsky.feed.getPosts?' + q)).posts) out.set(p.uri, p);
  }
  return out;
}
const quoteOf = (rec) => {
  const e = rec?.embed, u = e?.$type === 'app.bsky.embed.record' ? e.record?.uri : e?.$type === 'app.bsky.embed.recordWithMedia' ? e.record?.record?.uri : null;
  return u && /\/app\.bsky\.feed\.post\//.test(u) ? u : null;
};

/** Every source: Map uri → { view, ctx }, thread posts first, in thread order. */
async function survey() {
  const sources = new Map();
  for (const col of collections) {
    for (const ch of col.chapters) {
      const uris = await threadUris(ch.root);
      const views = await hydrate(uris);
      const quoted = [];
      for (const u of uris) {
        const v = views.get(u);
        if (!v) continue;                                // deleted, or the AppView will not serve it
        if (!sources.has(u) || sources.get(u).ctx.role !== 'thread') sources.set(u, { view: v, ctx: { collection: col.key, chapter: ch.n, role: 'thread' } });
        const q = quoteOf(v.record);
        if (q) quoted.push([q, u]);
      }
      const qviews = await hydrate([...new Set(quoted.map(([q]) => q))].filter((q) => !sources.has(q)));
      for (const [q, via] of quoted) {
        if (sources.has(q) || !qviews.get(q)) continue;
        sources.set(q, { view: qviews.get(q), ctx: { collection: col.key, chapter: ch.n, role: 'quoted', via } });
      }
      console.log(`${col.key} ch.${ch.n}: ${uris.length} thread posts (${views.size} served), ${new Set(quoted.map(([q]) => q)).size} quoted`);
    }
  }
  return sources;
}

// ── the source side: each author's own PDS ───────────────────────────────────
const pdsCache = new Map();
async function pdsOf(did) {
  if (!pdsCache.has(did)) {
    pdsCache.set(did, (async () => {
      const doc = did.startsWith('did:web:') ? await json(`https://${did.slice(8)}/.well-known/did.json`) : await json(`https://plc.directory/${did}`);
      return (doc.service || []).find((s) => s.id === '#atproto_pds' || String(s.id).endsWith('#atproto_pds'))?.serviceEndpoint || null;
    })().catch(() => null));
  }
  return pdsCache.get(did);
}
async function sourceNow(uri) {
  const [, , did, , rkey] = uri.split('/');
  const pds = await pdsOf(did);
  if (!pds) return { state: 'unreachable' };
  try {
    const r = await fetch(`${pds}/xrpc/com.atproto.repo.getRecord?repo=${did}&collection=app.bsky.feed.post&rkey=${rkey}`, { headers: UA });
    return sourceState(r.status, await r.json().catch(() => ({})));
  } catch { return { state: 'unreachable' }; }
}
async function sourceBlob(did, ref) {
  const pds = await pdsOf(did);
  const r = await fetch(`${pds}/xrpc/com.atproto.sync.getBlob?did=${did}&cid=${ref.cid}`, { headers: UA });
  if (!r.ok) throw new Error(`blob ${r.status}`);
  const bytes = new Uint8Array(await r.arrayBuffer());
  if (rawCid(createHash('sha256').update(bytes).digest()) !== ref.cid) throw new Error('bytes do not match their CID');
  return bytes;
}

// ── run ──────────────────────────────────────────────────────────────────────
const sources = await survey();
const optOut = [...sources].filter(([, s]) => optedOut(s.view.author));
for (const [u] of optOut) sources.delete(u);
const all = [...sources.values()];
const blobs = all.flatMap((s) => blobRefs(s.view.record));
const uniq = new Map(blobs.map((b) => [b.cid, b]));
const bytes = [...uniq.values()].filter((b) => wanted(b.mimeType) && b.size <= MAX_BLOB).reduce((t, b) => t + (b.size || 0), 0);
const big = [...uniq.values()].filter((b) => b.size > MAX_BLOB);
console.log(`\n${all.length} posts to keep (${all.filter((s) => s.ctx.role === 'thread').length} in the threads, ${all.filter((s) => s.ctx.role === 'quoted').length} quoted works) from ${new Set(all.map((s) => s.view.author.did)).size} authors`);
console.log(`${uniq.size} blobs; this run's media (${MEDIA}) copies ${(bytes / 1e6).toFixed(1)} MB; ${big.length} over the ${MAX_BLOB / 1e6} MB blob cap (${(big.reduce((t, b) => t + b.size, 0) / 1e6).toFixed(1)} MB) would be kept as markers`);
const kinds = {}; for (const b of uniq.values()) kinds[b.mimeType] = (kinds[b.mimeType] || 0) + 1;
console.log('by type:', JSON.stringify(kinds));
console.log(`${optOut.length} posts skipped: their authors ask apps not to show them to logged-out viewers`);
// the feed index: what the museum shows, in each order
const threadPosts = all.filter((s) => s.ctx.role === 'thread').map((s) => ({ uri: s.view.uri, record: s.view.record, likes: s.view.likeCount || 0 })).sort((a, b) => String(a.record.createdAt).localeCompare(String(b.record.createdAt)));
const works = new Map(all.filter((s) => s.ctx.role === 'quoted').map((s) => [s.view.uri, { likes: s.view.likeCount || 0 }]));
const ex = exhibits(threadPosts, works);
const index = { builtAt: new Date().toISOString(), collections: collections.map((c) => c.key), orders: orders(ex) };
console.log(`${ex.length} exhibits for the feeds (${ex.filter((e) => works.has(e.uri)).length} quoted works, ${ex.filter((e) => !works.has(e.uri)).length} posted straight into the thread)`);
if (DRY) {
  const by = {}; for (const b of uniq.values()) { const k = (b.mimeType || '?').split('/')[0]; by[k] = by[k] || { n: 0, mb: 0, max: 0 }; by[k].n++; by[k].mb += (b.size || 0) / 1e6; by[k].max = Math.max(by[k].max, (b.size || 0) / 1e6); }
  for (const [k, v] of Object.entries(by)) console.log(`  ${k}: ${v.n} blobs, ${v.mb.toFixed(1)} MB, largest ${v.max.toFixed(1)} MB`);
  const posts = all.filter((s) => blobRefs(s.view.record).length === 0).length;
  console.log(`  ${posts} posts carry no blob at all (text, links, quotes)`);
  process.exit(0);
}

const { MUSEUM_HANDLE: handle, MUSEUM_PASSWORD: password, MUSEUM_DID: expect } = process.env;
if (!handle || !password) { console.error('museum: no MUSEUM_HANDLE / MUSEUM_PASSWORD'); process.exit(1); }
const home = process.env.MUSEUM_PDS || await pdsOf((await json(`https://public.api.bsky.app/xrpc/com.atproto.identity.resolveHandle?handle=${encodeURIComponent(handle)}`)).did);
const session = await json(`${home}/xrpc/com.atproto.server.createSession`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ identifier: handle, password }) }, 1);
if (expect && session.did !== expect) { console.error(`museum: signed in as ${session.did}, expected ${expect}; refusing`); process.exit(1); }
const me = session.did, auth = { authorization: `Bearer ${session.accessJwt}` };
console.log(`\nsigned in as ${session.handle} (${me}) on ${home}`);

// the feeds first: cheap, and they should not wait on a budget
const call = (m, body) => json(`${home}/xrpc/${m}`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify(body) }, 3);
const getRec = (collection, rkey) => fetch(`${home}/xrpc/com.atproto.repo.getRecord?repo=${me}&collection=${collection}&rkey=${rkey}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
{
  const body = new TextEncoder().encode(JSON.stringify(index));
  const up = await json(`${home}/xrpc/com.atproto.repo.uploadBlob`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body }, 3);
  await call('com.atproto.repo.putRecord', { repo: me, collection: INDEX_NSID, rkey: 'self', validate: false, record: { $type: INDEX_NSID, builtAt: index.builtAt, collections: index.collections, exhibits: ex.length, index: up.blob } });
  for (const [rkey, f] of Object.entries(FEEDS)) {
    const cur = (await getRec('app.bsky.feed.generator', rkey))?.value;
    if (cur && cur.did === FEED_SERVICE && cur.displayName === f.name && cur.description === f.description) continue;
    await call('com.atproto.repo.putRecord', { repo: me, collection: 'app.bsky.feed.generator', rkey, record: { $type: 'app.bsky.feed.generator', did: FEED_SERVICE, displayName: f.name, description: f.description, createdAt: cur?.createdAt || new Date().toISOString() } });
    console.log(`feed ${rkey} published: https://bsky.app/profile/${me}/feed/${rkey}`);
  }
  console.log(`index: ${ex.length} exhibits (${(body.length / 1e3).toFixed(0)} KB)`);
}

const archived = new Map();
let cursor;
do {
  const page = await json(`${home}/xrpc/com.atproto.repo.listRecords?repo=${me}&collection=${NSID}&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
  for (const r of page.records) archived.set(r.uri.split('/').pop(), r.value);
  cursor = page.records.length ? page.cursor : null;
} while (cursor);
console.log(`${archived.size} items already in the archive`);

const tally = { create: 0, update: 0, skip: 0, remove: 0, keep: 0, failed: 0, blobs: 0, missing: 0 };
let spent = 0, done = 0;
const work = [...new Set([...sources.keys(), ...[...archived.keys()].map(uriFor)])];
for (const uri of work) {
  if (done >= MAX_ITEMS || spent >= MAX_BYTES) { console.log(`budget reached (${done} items, ${(spent / 1e6).toFixed(1)} MB); the next run carries on`); break; }
  const rkey = rkeyFor(uri), have = archived.get(rkey), src = sources.get(uri);
  const now = await sourceNow(uri);
  let act = decide(have, now, { honourDeletes: HONOUR_DELETES });
  if (act === 'create' && !src) act = 'skip';
  if (act === 'skip' && MEDIA === 'all' && JSON.stringify(have?.post || {}).includes('images-only')) act = 'update';   // fill in the video                   // still exists, but no longer in a museum thread
  tally[act]++;
  if (act === 'skip' || act === 'keep') continue;
  if (act === 'remove') {
    await json(`${home}/xrpc/com.atproto.repo.deleteRecord`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ repo: me, collection: NSID, rkey }) });
    console.log(`removed ${uri} (${now.state})`); done++; continue;
  }
  try {
    const record = now.value, did = uri.split('/')[2], missing = new Map();
    for (const ref of blobRefs(record)) {
      if (!wanted(ref.mimeType)) { missing.set(ref.cid, 'video is not copied in an images-only run'); continue; }
      if (ref.size > MAX_BLOB) { missing.set(ref.cid, `over the ${MAX_BLOB / 1e6} MB cap`); continue; }
      try {
        const body = await sourceBlob(did, ref);
        const up = await json(`${home}/xrpc/com.atproto.repo.uploadBlob`, { method: 'POST', headers: { ...auth, 'content-type': ref.mimeType || 'application/octet-stream' }, body }, 3);
        if (up.blob?.ref?.$link !== ref.cid) throw new Error('the archive gave it another CID');
        spent += body.length; tally.blobs++;
      } catch (e) { missing.set(ref.cid, String(e.message).slice(0, 200)); }
    }
    tally.missing += missing.size;
    const view = src?.view, ctx = src?.ctx || { collection: have.collection, chapter: have.chapter, role: have.role, via: have.via };
    const item = itemRecord({ uri, cid: now.cid, record, author: view?.author || have.author }, ctx, missing);
    await json(`${home}/xrpc/com.atproto.repo.putRecord`, { method: 'POST', headers: { ...auth, 'content-type': 'application/json' }, body: JSON.stringify({ repo: me, collection: NSID, rkey, record: item, validate: false }) }, 3);
    done++;
    if (done % 25 === 0) console.log(`  ${done} written, ${(spent / 1e6).toFixed(1)} MB`);
    await sleep(250);
  } catch (e) { tally.failed++; console.log(`failed ${uri}: ${e.message}`); }
}
console.log('\n' + JSON.stringify(tally));
