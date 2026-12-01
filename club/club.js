// club/club.js — the book club's rules, pure: no DOM, no network.
// Imported by the worker (roster, readiness) and by the page (spoiler gate),
// and held to answers by club.selftest.mjs.

/** The club. Membership is the Bluesky list plus the owner, who is not on it. */
export const CLUB = {
  name: 'Bsky Book Club',
  list: 'at://did:plc:7zre4plmd5jllccww575j6sb/app.bsky.graph.list/3kgxgxi27mj27',
  owner: 'did:plc:7zre4plmd5jllccww575j6sb',
};

/** Members in order: the owner first, then the list's order, each DID once. */
export function roster(listDids, owner = CLUB.owner) {
  const out = [], seen = new Set();
  for (const d of [owner, ...listDids]) if (d && !seen.has(d)) { seen.add(d); out.push(d); }
  return out;
}

/**
 * Is this member able to use Spaces yet? Two things must both be true:
 *  - their PDS runs a Spaces-enabled build (its /xrpc/_health carries
 *    `spacesMigration`), and
 *  - their DID document publishes the `#atproto_kem` key. Without it an
 *    account cannot sync space data (atproto spaces alpha notes, 2026-10).
 * Bluesky's own hosts publish keys in batches; a self-hosted PDS needs an update.
 */
export function readiness({ health, didDoc, error } = {}) {
  if (error) return { state: 'unknown', why: error };
  const kem = (didDoc?.verificationMethod || []).some((v) => String(v.id || '').endsWith('#atproto_kem'));
  // health: undefined = no PDS known, null = the host did not answer; neither says the server is old
  const server = health == null ? null : !!health.spacesMigration;
  if (server === false) return { state: 'server', why: 'their server does not run Spaces yet' };
  if (!kem) return { state: 'key', why: server ? 'server is ready; waiting for their key to be published' : 'waiting for their key to be published' };
  return { state: 'ready', why: 'ready for Spaces' };
}

export const pdsOf = (didDoc) => (didDoc?.service || []).find((s) => s.id === '#atproto_pds' || String(s.id).endsWith('#atproto_pds') || s.type === 'AtprotoPersonalDataServer')?.serviceEndpoint || null;

// ── the spoiler gate ─────────────────────────────────────────────────────────
// A note is about a chapter. You see notes on chapters you have reached; notes
// from further on are counted, not shown. A note with no chapter is general
// talk and always shows. Your own notes always show.
export function gate(notes, myChapter, me = null) {
  const shown = [], hidden = new Map();
  for (const n of notes) {
    const ch = Number.isInteger(n.chapter) ? n.chapter : null;
    if (ch === null || ch <= myChapter || (me && n.author === me)) shown.push(n);
    else hidden.set(ch, (hidden.get(ch) || 0) + 1);
  }
  shown.sort((a, b) => (a.chapter ?? -1) - (b.chapter ?? -1) || String(a.createdAt).localeCompare(String(b.createdAt)));
  return { shown, hidden: [...hidden].sort((a, b) => a[0] - b[0]).map(([chapter, count]) => ({ chapter, count })), hiddenTotal: [...hidden.values()].reduce((a, b) => a + b, 0) };
}

/** Where everyone is: members' progress, furthest first, with the club's slowest reader. */
export function standings(progress, chapters) {
  const rows = progress.filter((p) => Number.isInteger(p.chapter)).map((p) => ({ ...p, chapter: Math.max(0, Math.min(chapters, p.chapter)) }));
  rows.sort((a, b) => b.chapter - a.chapter);
  const slowest = rows.length ? Math.min(...rows.map((r) => r.chapter)) : 0;
  return { rows, slowest, finished: rows.filter((r) => r.chapter >= chapters).length };
}

// ── records (the shapes in club/lexicons/, checked) ──────────────────────────
const str = (x, max) => typeof x === 'string' && x.length > 0 && x.length <= max;
const nat = (x) => Number.isInteger(x) && x >= 0;
export function validBook(r) { return !!r && str(r.title, 300) && (r.author === undefined || str(r.author, 300)) && Number.isInteger(r.chapters) && r.chapters >= 1 && r.chapters <= 1000 && str(r.createdAt, 64); }
export function validProgress(r) { return !!r && str(r.book, 512) && nat(r.chapter) && str(r.updatedAt, 64); }
export function validNote(r) { return !!r && str(r.book, 512) && str(r.text, 3000) && (r.chapter === undefined || nat(r.chapter)) && str(r.createdAt, 64); }
