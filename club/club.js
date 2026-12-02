// club/club.js — the book club's rules, pure: no DOM, no network.
// Imported by the worker (roster, assembling the club from members' records)
// and by the page (the spoiler gate), and held to answers by club.selftest.mjs.
//
// Everything is public atproto records in each member's own repo:
//   com.minomobi.club.book      the host's: what the club is reading
//   com.minomobi.club.progress  a member's chapter, rkey = the book's rkey
//   com.minomobi.club.note      a member's note, on a chapter or general
// Anyone can write those collections; only the roster's records are gathered.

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

export const NSID = { book: 'com.minomobi.club.book', progress: 'com.minomobi.club.progress', note: 'com.minomobi.club.note' };
export const SCOPE = `atproto repo:${NSID.book} repo:${NSID.progress} repo:${NSID.note}`;
export const rkeyOf = (uri) => String(uri || '').split('/').pop();

/**
 * The club as the page sees it, from raw records:
 *   books    [{ uri, value }]           from the HOST's repo only
 *   progress [{ did, uri, value }]      from every roster member
 *   notes    [{ did, uri, value }]      from every roster member
 * The current book is the host's newest valid one (TIDs sort by time). Progress
 * and notes count only for that book, only from members, only if well formed.
 */
export function assemble({ members, books = [], progress = [], notes = [] }) {
  const isMember = new Set(members);
  const valid = books.filter((b) => validBook(b.value)).sort((a, b) => (rkeyOf(a.uri) < rkeyOf(b.uri) ? 1 : -1));
  const book = valid[0] ? { uri: valid[0].uri, rkey: rkeyOf(valid[0].uri), ...valid[0].value } : null;
  if (!book) return { book: null, progress: [], notes: [] };
  const latest = new Map();
  for (const p of progress) {
    if (!isMember.has(p.did) || !validProgress(p.value) || p.value.book !== book.uri) continue;
    const had = latest.get(p.did);
    if (!had || String(p.value.updatedAt) > String(had.updatedAt)) latest.set(p.did, { did: p.did, chapter: Math.min(p.value.chapter, book.chapters), updatedAt: p.value.updatedAt });
  }
  const ns = notes
    .filter((n) => isMember.has(n.did) && validNote(n.value) && n.value.book === book.uri && (n.value.chapter === undefined || n.value.chapter <= book.chapters))
    .map((n) => ({ uri: n.uri, author: n.did, chapter: n.value.chapter ?? null, text: n.value.text, createdAt: n.value.createdAt }));
  return { book, progress: [...latest.values()], notes: ns };
}
