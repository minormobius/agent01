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
