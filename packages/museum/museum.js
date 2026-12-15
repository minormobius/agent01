// museum.js — pure: what a museum item is, and what a run should do. No network.
//
// An item is ONE public post, copied: the original record verbatim, its blobs
// re-uploaded byte for byte into the archive's repo. A blob's CID is the hash of
// its bytes, so the same bytes uploaded anywhere get the same CID, and the
// verbatim record's refs stay valid in the archive's repo unchanged. That is what
// makes "verbatim" possible at all: nothing in the copied post is rewritten except
// a blob we could not copy, which is replaced by a marker that says why.

export const NSID = 'com.minomobi.museum.item';
export const MISSING = `${NSID}#missingBlob`;

/** The archive's record key for a source post: its DID and rkey, joined (reversible, collision-free). */
export function rkeyFor(uri) {
  const m = /^at:\/\/(did:[a-z]+:[A-Za-z0-9._:%-]+)\/app\.bsky\.feed\.post\/([A-Za-z0-9._:~-]+)$/.exec(String(uri));
  if (!m) throw new Error(`not a post uri: ${uri}`);
  const key = `${m[1]}:${m[2]}`;
  if (key.length > 512 || !/^[A-Za-z0-9._:~-]+$/.test(key)) throw new Error(`no record key for ${uri}`);
  return key;
}
export function uriFor(rkey) {
  const i = rkey.lastIndexOf(':');
  return `at://${rkey.slice(0, i)}/app.bsky.feed.post/${rkey.slice(i + 1)}`;
}

/** Every blob ref in a record, wherever it sits: [{ cid, mimeType, size, path }]. */
export function blobRefs(value, path = '') {
  if (!value || typeof value !== 'object') return [];
  if (value.$type === 'blob' && value.ref && typeof value.ref.$link === 'string') {
    return [{ cid: value.ref.$link, mimeType: value.mimeType, size: value.size, path }];
  }
  return Object.entries(value).flatMap(([k, v]) => blobRefs(v, path ? `${path}.${k}` : k));
}

/** The record with each blob whose CID is in `missing` (Map cid → reason) swapped for a marker. */
export function withoutBlobs(value, missing) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((v) => withoutBlobs(v, missing));
  if (value.$type === 'blob' && value.ref && missing.has(value.ref.$link)) {
    return { $type: MISSING, cid: value.ref.$link, mimeType: value.mimeType, size: value.size, reason: missing.get(value.ref.$link) };
  }
  return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, withoutBlobs(v, missing)]));
}

/**
 * The item record.
 *   src: { uri, cid, record, author: { did, handle, displayName } }
 *   ctx: { collection, chapter, role: 'thread'|'quoted', via (the thread post that quoted it) }
 */
export function itemRecord(src, ctx, missing = new Map(), capturedAt = new Date().toISOString()) {
  const rec = {
    $type: NSID,
    source: { uri: src.uri, cid: src.cid },
    author: { did: src.author.did, ...(src.author.handle ? { handle: src.author.handle } : {}), ...(src.author.displayName ? { displayName: String(src.author.displayName).slice(0, 640) } : {}) },
    collection: ctx.collection,
    role: ctx.role,
    post: withoutBlobs(src.record, missing),
    capturedAt,
  };
  if (Number.isInteger(ctx.chapter)) rec.chapter = ctx.chapter;
  if (ctx.via) rec.via = ctx.via;
  return rec;
}

/** Authors who asked apps not to show them to logged-out viewers are not republished. */
export const optedOut = (author) => (author?.labels || []).some((l) => l.val === '!no-unauthenticated' && l.src === author.did);

/**
 * What to do with one source, given the archived copy (or none) and what the
 * source PDS says now: 'create' | 'update' (the author edited it, new CID) |
 * 'skip' | 'remove' (the author deleted it, or it was taken down) | 'keep'
 * (unreachable or deactivated: an archive outlives an outage).
 *   now: { state: 'ok', cid } | { state: 'deleted' } | { state: 'takendown' } | { state: 'deactivated' } | { state: 'unreachable' }
 */
export function decide(archived, now, { honourDeletes = true } = {}) {
  if (now.state === 'ok') return !archived ? 'create' : archived.source?.cid === now.cid ? 'skip' : 'update';
  if (!archived) return 'skip';
  if ((now.state === 'deleted' || now.state === 'takendown') && honourDeletes) return 'remove';
  return 'keep';
}

/** A source PDS's answer to getRecord, as a state. */
export function sourceState(status, body) {
  if (status === 200 && body?.cid) return { state: 'ok', cid: body.cid, value: body.value };
  const err = `${body?.error || ''} ${body?.message || ''}`;
  if (/RepoTakendown|takendown/i.test(err)) return { state: 'takendown' };
  if (/RepoDeactivated|deactivated|RepoSuspended/i.test(err)) return { state: 'deactivated' };
  if (status === 400 && /RecordNotFound|Could not locate record/i.test(err)) return { state: 'deleted' };
  return { state: 'unreachable' };
}

// ── CIDs for raw blobs: CIDv1, raw codec (0x55), sha2-256, base32 lower ─────────
const B32 = 'abcdefghijklmnopqrstuvwxyz234567';
function base32(bytes) {
  let out = '', bits = 0, acc = 0;
  for (const b of bytes) { acc = (acc << 8) | b; bits += 8; while (bits >= 5) { out += B32[(acc >>> (bits - 5)) & 31]; bits -= 5; } }
  if (bits) out += B32[(acc << (5 - bits)) & 31];
  return out;
}
/** The CID a PDS gives these bytes; `digest` is their sha-256. */
export const rawCid = (digest) => 'b' + base32(new Uint8Array([0x01, 0x55, 0x12, 0x20, ...digest]));

// ── the museum as a feed: exhibits, and the orders to walk them in ────────────
// A thread post is a FILING. What it files is the exhibit: the post it quotes
// (the work, by its artist), or, if it quotes nothing, the post itself when it
// carries the work (pictures, video, a link card). Talk in between (text only,
// no quote) is not an exhibit. A work filed twice is shown once, at its first
// filing. The feed points at the ORIGINAL posts, so a deleted work simply drops
// out of it: the feed needs no copy and honours deletion by construction.
export const INDEX_NSID = 'com.minomobi.museum.index';
export const FEEDS = {
  'museum-walk': { order: 'walk', name: 'Simcluster Museum', description: 'The simcluster art projects threads as one museum, walked in the order the works were filed, oldest first. Every work by its own artist.' },
  'museum-new': { order: 'new', name: 'Museum: new arrivals', description: 'The simcluster museum, the latest filings first.' },
  'museum-loved': { order: 'loved', name: 'Museum: most loved', description: 'The simcluster museum, the most-liked works first.' },
  'museum-shuffle': { order: 'shuffle', name: 'Museum: shuffle', description: 'The simcluster museum in a random order, a new one every day.' },
};

const quoted = (rec) => {
  const e = rec?.embed, u = e?.$type === 'app.bsky.embed.record' ? e.record?.uri : e?.$type === 'app.bsky.embed.recordWithMedia' ? e.record?.record?.uri : null;
  return u && /\/app\.bsky\.feed\.post\//.test(u) ? u : null;
};
const carriesWork = (rec) => /app\.bsky\.embed\.(images|video|external)|app\.bsky\.embed\.recordWithMedia/.test(rec?.embed?.$type || '');

/**
 * Exhibits from the thread posts, in thread order.
 *   thread: [{ uri, record, likes }] sorted by filing (createdAt)
 *   works:  Map uri → { likes } of the quoted posts the museum holds
 * → [{ uri, filed, likes }]
 */
export function exhibits(thread, works) {
  const out = [], seen = new Set();
  for (const t of thread) {
    const q = quoted(t.record);
    let uri = null, likes = 0;
    if (q && works.has(q)) { uri = q; likes = works.get(q).likes || 0; }
    else if (!q && carriesWork(t.record)) { uri = t.uri; likes = t.likes || 0; }
    if (!uri || seen.has(uri)) continue;
    seen.add(uri);
    out.push({ uri, filed: t.record.createdAt, likes });
  }
  return out;
}

/** The orders the index stores. Shuffle is made at read time (it changes daily). */
export function orders(ex) {
  const walk = ex.map((e) => e.uri);
  const loved = ex.map((e, i) => [e, i]).sort((a, b) => b[0].likes - a[0].likes || a[1] - b[1]).map(([e]) => e.uri);
  return { walk, new: [...walk].reverse(), loved };
}

/** A seeded Fisher–Yates (mulberry32), so every page of one day's shuffle agrees. */
export function shuffle(list, seed) {
  let s = [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 0x9e3779b1) >>> 0, 0x811c9dc5);
  const rand = () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/** The feed's post list for a generator rkey, from the index: null if not a museum feed. */
export function feedUris(index, rkey, day) {
  const f = FEEDS[rkey];
  if (!f || !index?.orders) return null;
  return f.order === 'shuffle' ? shuffle(index.orders.walk || [], day) : index.orders[f.order] || [];
}
