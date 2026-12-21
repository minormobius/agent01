// club/club.js — the book club's rules, pure: no DOM, no network.
// Imported by the worker (roster, assembling the club from members' records)
// and by the page (the spoiler gate), and held to answers by club.selftest.mjs.
//
// Everything is public atproto records in each member's own repo:
//   com.minomobi.club.book      the host's: what the club is reading
//   com.minomobi.club.progress  a member's chapter, rkey = the book's rkey
//   com.minomobi.club.note      a member's note, on a chapter or general
// Anyone can write those collections; only the roster's records are gathered.

/** The club. Membership is the Bluesky list plus the owner (who may also be on it).
 *  The list ("Long Sun Crew", 2026-12-03) belongs to bskybookclub.bsky.social, an
 *  account the host and huwupy co-moderate, so either can change who is in. */
export const CLUB = {
  name: 'Long Sun Crew',
  list: 'at://did:plc:ccds3muuxcfbvgwzbd24e5n6/app.bsky.graph.list/3n3s2o3lj5h26',
  owner: 'did:plc:7zre4plmd5jllccww575j6sb',
};

/**
 * What to change so the space's members match the roster. The host is the
 * space's authority and is never put or removed. An empty list (only the host
 * left) removes nobody: a list emptied by accident, or a failed read, must not
 * lock the whole club out. `current` is the space's member DIDs.
 */
export function memberDiff(rosterDids, current, host = CLUB.owner) {
  const want = new Set(rosterDids.filter((d) => d && d !== host));
  const have = new Set(current.filter((d) => d && d !== host));
  return {
    add: [...want].filter((d) => !have.has(d)),
    remove: want.size ? [...have].filter((d) => !want.has(d)) : [],
  };
}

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
export function validBook(r) {
  if (!r || !str(r.title, 300) || !(r.author === undefined || str(r.author, 300)) || !Number.isInteger(r.chapters) || r.chapters < 1 || r.chapters > 1000 || !str(r.createdAt, 64)) return false;
  if (r.chapterLabels !== undefined && !(Array.isArray(r.chapterLabels) && r.chapterLabels.length <= r.chapters && r.chapterLabels.every((l) => typeof l === 'string' && l.length <= 100))) return false;
  if (r.schedule !== undefined && !(Array.isArray(r.schedule) && r.schedule.length <= 200 && r.schedule.every((m) => Number.isInteger(m.chapter) && m.chapter >= 1 && m.chapter <= r.chapters && /^\d{4}-\d{2}-\d{2}$/.test(m.by)))) return false;
  return true;
}
export function validProgress(r) { return !!r && str(r.book, 512) && nat(r.chapter) && str(r.updatedAt, 64); }
// a blob as listRecords returns it: { $type: 'blob', ref: { $link: cid }, mimeType, size }
// (in JSON, from listRecords); the Spaces SDK hands records over decoded, where
// `ref` is a CID object, so its string form is the CID too.
export const blobCid = (b) => {
  if (!b || typeof b !== 'object') return null;
  const r = b.ref;
  if (typeof r?.$link === 'string') return r.$link;
  if (r && typeof r === 'object' && r.constructor !== Object && typeof r.toString === 'function') { const s = r.toString(); return /^b[a-z2-7]{20,}$/.test(s) ? s : null; }
  return typeof b.cid === 'string' ? b.cid : null;
};
const isBlob = (b, kind, max) => !!blobCid(b) && typeof b.mimeType === 'string' && b.mimeType.startsWith(kind + '/') && (b.size === undefined || (Number.isInteger(b.size) && b.size <= max));
export function validNote(r) {
  if (!r || !str(r.book, 512) || !str(r.createdAt, 64) || !(r.chapter === undefined || nat(r.chapter))) return false;
  if (r.text !== undefined && typeof r.text !== 'string') return false;
  if ((r.text || '').length > 3000) return false;
  if (r.images !== undefined && !(Array.isArray(r.images) && r.images.length <= 4 && r.images.every((i) => i && isBlob(i.image, 'image', 2000000) && typeof i.alt === 'string' && i.alt.length <= 2000))) return false;
  if (r.audio !== undefined && !(r.audio && isBlob(r.audio.blob, 'audio', 5000000) && Number.isInteger(r.audio.durationMs) && r.audio.durationMs >= 0 && r.audio.durationMs <= 600000)) return false;
  // threads and quotes, in app.bsky.feed.post's shape: reply.{root,parent}.uri, and the quoted note's uri
  const ref = (x) => !!x && typeof x.uri === 'string' && x.uri.length <= 512 && x.uri.startsWith('at:');
  if (r.reply !== undefined && !(r.reply && ref(r.reply.root) && ref(r.reply.parent))) return false;
  if (r.quote !== undefined && !ref(r.quote)) return false;
  return !!((r.text || '').trim() || r.images?.length || r.audio);   // a note says something
}

export const NSID = { book: 'com.minomobi.club.book', progress: 'com.minomobi.club.progress', note: 'com.minomobi.club.note', listing: 'com.minomobi.club.listing' };

// ── the public listing: the one thing about the club the host makes public ───
// The book and its schedule live in the private space. If the host chooses, a
// copy of just those (title, author, chapters, part names, deadlines) goes in a
// PUBLIC record in the host's own repo, rkey `self`, and the club's link card
// draws it. Never notes, never anyone's progress.
export const LISTING_SCOPE = `repo:${NSID.listing}`;
const BOOK_FIELDS = ['title', 'author', 'chapters', 'chapterLabels', 'schedule', 'createdAt'];
export function listingOf(book, space) {
  const rec = { $type: NSID.listing, space };
  for (const k of BOOK_FIELDS) if (book?.[k] !== undefined) rec[k] = book[k];
  rec.updatedAt = new Date().toISOString();
  return rec;
}
export const validListing = (r, space) => !!r && r.space === space && validBook(r);
/** Does the published listing still say what the book says? */
export const listingCurrent = (listing, book) => !!listing && !!book && BOOK_FIELDS.every((k) => JSON.stringify(listing[k] ?? null) === JSON.stringify(book[k] ?? null));
// ── the club's space (atproto Spaces) ────────────────────────────────────────
// A member space with the host as its authority. The key names the club.
export const SPACE_TYPE = 'com.minomobi.club.space';
export const SKEY = 'bskybc';
export const SPACE = `at:space/${CLUB.owner}/${SPACE_TYPE}/${SKEY}`;
// Permissions, in the canonical form @atproto/oauth-scopes prints, because the
// authorization server compares them exactly with the ceiling declared in
// workers/auth/src/oauth/scope.ts (SPACE_SCOPES). Collections are named: the
// space type's lexicon is not published, so a bare space:<type> grant would
// carry no write targets.
export const SPACE_SCOPE = `space:${SPACE_TYPE}?authority=*&collection=${NSID.book}&collection=${NSID.note}&collection=${NSID.progress}`;
// The host's grant repeats the collections on purpose. The authorization
// server's consent page must fetch the space type's declaration (its lexicon)
// for any space: grant that names no collections, and ours is unpublished:
// a bare `?manage=create&manage=update` failed with "Unable to retrieve space
// declarations" (2026-12-03). Naming them makes the lookup optional.
export const MANAGE_SCOPE = `${SPACE_SCOPE}&manage=create&manage=update`;
// uploads ride on blob: scopes; a note with pictures or a voice note needs them
export const MEDIA_SCOPE = 'blob:image/* blob:audio/*';
// what a member signs in with. The host additionally needs MANAGE_SCOPE (asked
// once, when creating the club or adding members) and, to move the club's old
// public records into the space, repo: on the three collections (PUBLIC_SCOPE).
export const SCOPE = `atproto ${SPACE_SCOPE} ${MEDIA_SCOPE}`;
export const PUBLIC_SCOPE = `repo:${NSID.book} repo:${NSID.progress} repo:${NSID.note}`;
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
    .map((n) => ({
      uri: n.uri, author: n.did, chapter: n.value.chapter ?? null, text: n.value.text || '', createdAt: n.value.createdAt,
      // media stays on the author's PDS; the page fetches it from there by CID
      images: (n.value.images || []).map((i) => ({ cid: blobCid(i.image), mime: i.image.mimeType, alt: i.alt, w: i.aspectRatio?.width || null, h: i.aspectRatio?.height || null })),
      audio: n.value.audio ? { cid: blobCid(n.value.audio.blob), mime: n.value.audio.blob.mimeType, durationMs: n.value.audio.durationMs } : null,
      reply: n.value.reply ? { root: n.value.reply.root.uri, parent: n.value.reply.parent.uri } : null,
      quote: n.value.quote?.uri || null,
    }));
  return { book, progress: [...latest.values()], notes: ns };
}

// ── chapters with names, and a schedule ──────────────────────────────────────
/** "Nightside 3" for chapter 3 of a book whose labels say so; "chapter 3" otherwise. */
export function chapterName(book, n) {
  if (!n) return 'not started';
  const l = book?.chapterLabels?.[n - 1];
  return l || `chapter ${n}`;
}

/**
 * Where the schedule stands on `today` (YYYY-MM-DD): the milestone that was due
 * most recently (`due`, what everyone should have read by now) and the next
 * one (`next`). Milestones are { chapter, by }.
 */
export function schedulePoint(schedule, today) {
  const ms = [...(schedule || [])].sort((a, b) => a.by.localeCompare(b.by));
  let due = null, next = null;
  for (const m of ms) { if (m.by < today) due = m; else { next = m; break; } }
  return { due, next };
}

const MONTHS = { jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6, jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12 };
const PLAIN = (s) => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
/**
 * Read a club announcement post into a book:
 *
 *   Nightside               ← a part: a line with no "by"
 *   Ch 3 by Dec 11          ← a milestone in that part
 *   ...
 *   Lake
 *   Ch 4 by Jan 8
 *
 * A part runs to its last milestone's chapter; chapters are numbered across
 * the whole book ("Lake ch. 4" = chapter 17 when Nightside has 13). Dates take
 * the post's year and roll into the next year when the month goes backwards.
 * Returns null when no milestone is found.
 */
export function parseSchedule(text, postedAt, { title = '', author = '' } = {}) {
  const lines = String(text || '').split('\n').map((l) => PLAIN(l).trim()).filter(Boolean);
  const MS = /^ch(?:apter)?\.?\s*(\d+)\s+by\s+([a-z]{3})[a-z]*\.?\s+(\d{1,2})\b/i;
  const parts = [];
  let cur = null;
  for (const l of lines) {
    const m = MS.exec(l);
    if (m) {
      if (!cur) { cur = { name: '', milestones: [] }; parts.push(cur); }
      cur.milestones.push({ ch: +m[1], mon: MONTHS[m[2].toLowerCase()], day: +m[3] });
    } else if (l.length <= 40 && !/[.:!?#@]$|https?:/.test(l) && !/^#/.test(l)) {
      cur = { name: l, milestones: [] }; parts.push(cur);
    }
  }
  const real = parts.filter((p) => p.milestones.length && p.milestones.every((m) => m.mon));
  if (!real.length) return null;
  let year = new Date(postedAt || Date.now()).getUTCFullYear(), lastMon = 0, offset = 0;
  const labels = [], schedule = [];
  for (const p of real) {
    const n = Math.max(...p.milestones.map((m) => m.ch));
    for (let i = 1; i <= n; i++) labels.push(p.name ? `${p.name} ${i}` : `chapter ${offset + i}`);
    for (const m of p.milestones) {
      if (m.mon < lastMon) year++;
      lastMon = m.mon;
      schedule.push({ chapter: offset + m.ch, by: `${year}-${String(m.mon).padStart(2, '0')}-${String(m.day).padStart(2, '0')}` });
    }
    offset += n;
  }
  const book = { title: title || real.map((p) => p.name).filter(Boolean).join(' + ') || 'untitled', chapters: offset, schedule };
  if (real.some((p) => p.name)) book.chapterLabels = labels;
  if (author) book.author = author;
  return book;
}

/** A book title from a link card's title: "Litany of the Long Sun (The Book of the Long Sun #1-2)" → "Litany of the Long Sun". */
export const cleanTitle = (t) => String(t || '').replace(/\s*\([^)]*\)\s*$/, '').replace(/\s+by\s+.+$/i, '').trim();

/** The author an announcement names: "time to read Gene Wolfe." → "Gene Wolfe". */
export function authorFrom(text) {
  const m = /\bread ([A-Z][A-Za-z'’-]+(?: (?:[A-Z]\.|[A-Z][A-Za-z'’-]+)){1,3})/.exec(PLAIN(String(text || '')));
  return m ? m[1].replace(/ [A-Z]\.$/, '') : '';
}

// ── milestones: the organising principle ────────────────────────────────────
/**
 * The book cut into the stretches the schedule sets: [{ i, start, end, by }].
 * A stretch runs from the chapter after the previous deadline through this one.
 * Chapters past the last deadline form a final undated stretch. A book with no
 * schedule is one stretch.
 */
export function milestones(book) {
  if (!book) return [];
  const ms = [...(book.schedule || [])].filter((m) => m.chapter >= 1 && m.chapter <= book.chapters).sort((a, b) => a.chapter - b.chapter);
  const out = [];
  let start = 1;
  for (const m of ms) { if (m.chapter < start) continue; out.push({ i: out.length, start, end: m.chapter, by: m.by }); start = m.chapter + 1; }
  if (start <= book.chapters) out.push({ i: out.length, start, end: book.chapters, by: null });
  return out;
}

/** "Nightside 1–3", "Nightside 12 – Lake 4", "chapters 4–7", "Lake 13". */
export function rangeName(book, a, b) {
  const la = chapterName(book, a), lb = chapterName(book, b);
  if (a === b) return la;
  const pa = /^(.*?)\s*(\d+)$/.exec(la), pb = /^(.*?)\s*(\d+)$/.exec(lb);
  if (pa && pb && pa[1] === pb[1]) return `${pa[1] === 'chapter' ? 'chapters' : pa[1]} ${pa[2]}–${pb[2]}`;
  return `${la} – ${lb}`;
}

/**
 * Notes grouped by milestone. A note on chapter c lives in the stretch that
 * contains c. A stretch opens once you have read through its LAST chapter, so
 * nothing in it can spoil what you have not read. A note with no chapter is
 * general talk. Your own notes always show.
 */
export function discussion(book, notes, mine, me = null) {
  const ms = milestones(book);
  const general = [], sections = ms.map((m) => ({ ...m, name: rangeName(book, m.start, m.end), open: mine >= m.end, notes: [], locked: 0 }));
  const byTime = (a, b) => String(a.createdAt).localeCompare(String(b.createdAt));
  const byUri = new Map(notes.map((n) => [n.uri, n]));
  // A reply files under its root; one whose root is gone stands on its own.
  const rootOf = (n) => (n.reply && n.reply.root !== n.uri && byUri.has(n.reply.root) ? n.reply.root : null);
  const threads = new Map();
  for (const n of notes) { const r = rootOf(n); if (r) { if (!threads.has(r)) threads.set(r, []); threads.get(r).push(n); } }
  const withThread = (t) => {
    const all = (threads.get(t.uri) || []).sort(byTime);
    const seen = all.filter((n) => canSee(book, n, mine, me));
    const hidden = all.filter((n) => !seen.includes(n));
    return { ...t, replies: seen, hiddenReplies: hidden.length, hiddenUntil: hidden.length ? Math.min(...hidden.map((n) => sectionEnd(book, n.chapter))) : null };
  };
  for (const n of [...notes].sort(byTime)) {
    if (rootOf(n)) continue;
    if (!Number.isInteger(n.chapter)) { general.push(withThread(n)); continue; }
    const s = sections.find((x) => n.chapter >= x.start && n.chapter <= x.end);
    if (!s) continue;
    if (s.open || (me && n.author === me)) s.notes.push(withThread(n)); else s.locked++;
  }
  return { general, sections };
}

/** The last chapter of the stretch holding `chapter`: what a reader must reach to see it. */
export function sectionEnd(book, chapter) {
  if (!Number.isInteger(chapter)) return 0;
  return milestones(book).find((m) => chapter >= m.start && chapter <= m.end)?.end ?? chapter;
}

/** May this reader see this note without being spoiled? Their own always; general talk always. */
export function canSee(book, n, mine, me = null) {
  return !!n && ((me && n.author === me) || !Number.isInteger(n.chapter) || mine >= sectionEnd(book, n.chapter));
}

/**
 * The chapter a new note is filed at: the latest of where it is posted, the
 * thread it answers, and the note it quotes. So a reply or a quote never lands
 * earlier than anything it carries, and can never spoil a reader who sees it.
 * Undefined when none is tied to a chapter (general talk).
 */
export function chapterFor(...chapters) {
  const c = chapters.filter(Number.isInteger);
  return c.length ? Math.max(...c) : undefined;
}

/** Where the schedule says a reader should be on `today` (YYYY-MM-DD), as a
 *  fractional chapter: linear between deadlines, from 0 on the day the book was set. */
export function expectedChapter(book, today) {
  const pts = [[String(book.createdAt || '').slice(0, 10), 0], ...milestones(book).filter((m) => m.by).map((m) => [m.by, m.end])].filter((p) => /^\d{4}-\d{2}-\d{2}$/.test(p[0]));
  if (pts.length < 2) return null;
  const t = Date.parse(today + 'T12:00:00Z');
  const ts = pts.map(([d, c]) => [Date.parse(d + 'T12:00:00Z'), c]);
  if (t <= ts[0][0]) return 0;
  for (let k = 1; k < ts.length; k++) {
    if (t <= ts[k][0]) { const [t0, c0] = ts[k - 1], [t1, c1] = ts[k]; return c0 + (c1 - c0) * ((t - t0) / Math.max(1, t1 - t0)); }
  }
  return ts.at(-1)[1];
}

// ── one note, by link: share a locked discussion on the public timeline ──────
// A link names the note and, optionally, the chapter it is on (`?c=`), which the
// sharer chose to say in public. It never carries a word of the note: the words
// live only in the space, and only a member who has read that far sees them.
export const ORIGIN = 'https://club.mino.mobi';

/** "/n/<did>/<rkey>" → { did, rkey }, else null. */
export function parseNoteLink(pathname) {
  const m = /^\/n\/(did:(?:plc|web):[a-zA-Z0-9._:%-]+)\/([a-zA-Z0-9._~:-]{1,64})\/?$/.exec(String(pathname || ''));
  return m ? { did: m[1], rkey: m[2] } : null;
}

/** The shareable link for a note: its stretch's last chapter rides along, so the card can say "spoilers through …". */
export function noteLink(book, n) {
  const [did, , rkey] = String(n.uri).split('/').slice(-3);
  const c = Number.isInteger(n.chapter) ? sectionEnd(book, n.chapter) : null;
  return `${ORIGIN}/n/${did}/${rkey}${c ? `?c=${c}` : ''}`;
}

/**
 * What a reader who followed a link to `uri` may see.
 *   { state: 'missing' }                       deleted, or not this club's
 *   { state: 'locked', need, note }            read through chapter `need` first
 *   { state: 'open', thread, target }          the whole thread, gated reply by reply
 * The thread is the note's whole conversation: a reply opens at its root.
 */
export function focus(book, notes, uri, mine, me = null) {
  const byUri = new Map(notes.map((n) => [n.uri, n]));
  const target = byUri.get(uri);
  if (!target) return { state: 'missing' };
  const root = (target.reply && byUri.get(target.reply.root)) || target;
  if (!canSee(book, root, mine, me) || !canSee(book, target, mine, me)) {
    const ch = chapterFor(root.chapter, target.chapter);
    return { state: 'locked', need: sectionEnd(book, ch), note: target };
  }
  // the root is visible to this reader, so their own discussion holds its thread, gated reply by reply
  const D = discussion(book, notes, mine, me);
  const thread = [...D.general, ...D.sections.flatMap((s) => s.notes)].find((t) => t.uri === root.uri);
  if (!thread) return { state: 'missing' };
  return { state: 'open', thread, target: uri };
}
