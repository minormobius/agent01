// club.selftest.mjs — node club/club.selftest.mjs
// The roster, assembling the club from members' records, the spoiler gate, the
// record shapes, the lexicons, and the sign-in scope.
import { readFileSync, readdirSync } from 'node:fs';
import { CLUB, NSID, SCOPE, roster, pdsOf, gate, standings, assemble, rkeyOf, validBook, validProgress, validNote, parseSchedule, schedulePoint, chapterName, cleanTitle, authorFrom, milestones, rangeName, discussion, expectedChapter, SPACE, SPACE_SCOPE, MANAGE_SCOPE, PUBLIC_SCOPE, memberDiff, canSee, chapterFor, sectionEnd, parseNoteLink, noteLink, focus } from './club.js';

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.error('✗ ' + m); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m} (got ${JSON.stringify(a)})`);
const here = new URL('.', import.meta.url).pathname;

// roster: the host is a member though not on the list, first and once
ok(roster(['did:plc:a', 'did:plc:b']).join() === `${CLUB.owner},did:plc:a,did:plc:b`, 'the host leads the roster though not on the list');
ok(roster([CLUB.owner, 'did:plc:a', 'did:plc:a', null]).join() === `${CLUB.owner},did:plc:a`, 'each member once; blanks dropped');
ok(pdsOf({ service: [{ id: '#atproto_pds', serviceEndpoint: 'https://x.host' }] }) === 'https://x.host', 'the PDS comes from the DID document');

// assembling the club from raw records
const H = CLUB.owner, A = 'did:plc:a', X = 'did:plc:stranger';
const now = '2026-12-02T00:00:00Z';
const bookUri = (rk) => `at://${H}/${NSID.book}/${rk}`;
const books = [
  { uri: bookUri('3aaa'), value: { title: 'Old book', chapters: 10, createdAt: now } },
  { uri: bookUri('3bbb'), value: { title: 'Frankenstein', author: 'Mary Shelley', chapters: 24, createdAt: now } },
  { uri: bookUri('3ccc'), value: { title: '', chapters: 5, createdAt: now } },          // invalid: no title
];
const cur = bookUri('3bbb');
const progress = [
  { did: A, uri: `at://${A}/${NSID.progress}/3bbb`, value: { book: cur, chapter: 7, updatedAt: '2026-12-02T01:00:00Z' } },
  { did: A, uri: `at://${A}/${NSID.progress}/3aaa`, value: { book: bookUri('3aaa'), chapter: 9, updatedAt: now } },   // another book
  { did: H, uri: `at://${H}/${NSID.progress}/3bbb`, value: { book: cur, chapter: 99, updatedAt: now } },             // past the end
  { did: X, uri: `at://${X}/${NSID.progress}/3bbb`, value: { book: cur, chapter: 3, updatedAt: now } },              // not a member
];
const notes = [
  { did: A, uri: `at://${A}/${NSID.note}/1`, value: { book: cur, chapter: 3, text: 'three', createdAt: now } },
  { did: H, uri: `at://${H}/${NSID.note}/2`, value: { book: cur, text: 'general', createdAt: now } },
  { did: X, uri: `at://${X}/${NSID.note}/3`, value: { book: cur, chapter: 1, text: 'spam from a stranger', createdAt: now } },
  { did: A, uri: `at://${A}/${NSID.note}/4`, value: { book: bookUri('3aaa'), chapter: 1, text: 'old book', createdAt: now } },
  { did: A, uri: `at://${A}/${NSID.note}/5`, value: { book: cur, chapter: 30, text: 'past the last chapter', createdAt: now } },
  { did: A, uri: `at://${A}/${NSID.note}/6`, value: { book: cur, text: '', createdAt: now } },
];
const c = assemble({ members: [H, A], books, progress, notes });
ok(c.book && c.book.title === 'Frankenstein' && c.book.rkey === '3bbb', "the current book is the host's newest valid one");
ok(c.progress.length === 2 && c.progress.find((p) => p.did === A).chapter === 7, "progress counts only the current book's, from members");
ok(c.progress.find((p) => p.did === H).chapter === 24, 'progress past the end is clamped to the last chapter');
ok(c.notes.map((n) => n.text).sort().join('|') === 'general|three', 'notes: current book only, members only, valid only');
ok(!c.notes.some((n) => n.author === X), "a stranger's records are never gathered");
ok(assemble({ members: [H], books: [{ uri: `at://${A}/${NSID.book}/3zzz`, value: books[1].value }].filter(() => false) }).book === null, 'no book: nothing else assembles');
ok(rkeyOf(cur) === '3bbb', 'rkeyOf');

// the spoiler gate
const N = [
  { author: A, chapter: null, text: 'g', createdAt: '1' }, { author: A, chapter: 1, text: 'c1', createdAt: '2' },
  { author: A, chapter: 7, text: 'c7', createdAt: '3' }, { author: A, chapter: 10, text: 'c10', createdAt: '4' }, { author: H, chapter: 20, text: 'mine', createdAt: '5' },
];
ok(gate(N, 0).shown.map((n) => n.text).join() === 'g' && gate(N, 0).hiddenTotal === 4, 'not started: only general talk shows');
const g7 = gate(N, 7);
ok(g7.shown.map((n) => n.text).join() === 'g,c1,c7' && g7.hidden.map((h) => h.chapter).join() === '10,20', 'at chapter 7: 7 is open, 10 and 20 are counted, not shown');
ok(gate(N, 3, H).shown.some((n) => n.text === 'mine'), 'your own notes always show');
ok(gate(N, 24).hiddenTotal === 0, 'finished: every note open');
const st = standings([{ author: 'a', chapter: 30 }, { author: 'b', chapter: 4 }, { author: 'c', chapter: 'x' }], 24);
ok(st.rows[0].chapter === 24 && st.rows.length === 2 && st.slowest === 4 && st.finished === 1, 'standings clamp, skip junk, find the slowest');

// records
ok(validBook({ title: 'F', chapters: 24, createdAt: now }) && !validBook({ title: 'F', chapters: 0, createdAt: now }), 'book shape');
ok(validProgress({ book: 'at://x', chapter: 0, updatedAt: now }) && !validProgress({ book: 'at://x', chapter: -1, updatedAt: now }), 'progress shape');
ok(validNote({ book: 'at://x', text: 'hi', createdAt: now }) && validNote({ book: 'at://x', text: 'hi', chapter: 3, createdAt: now }) && !validNote({ book: 'at://x', text: '', createdAt: now }), 'note shape (chapter optional)');

// lexicons match the collections, and the sign-in asks for exactly those
const lex = readdirSync(here + 'lexicons').map((f) => JSON.parse(readFileSync(here + 'lexicons/' + f, 'utf8')));
ok(lex.map((l) => l.id).sort().join() === Object.values(NSID).sort().join(), 'one lexicon per collection, no others');
ok(lex.every((l) => l.lexicon === 1 && l.defs.main.type === 'record'), 'all three are records');
const scopeTs = readFileSync(here + '../workers/auth/src/oauth/scope.ts', 'utf8');
ok(SCOPE === `atproto ${SPACE_SCOPE} blob:image/* blob:audio/*`, "a member signs in with the club's space grant and media uploads, and nothing else");
ok(SPACE === 'at:space/did:plc:7zre4plmd5jllccww575j6sb/com.minomobi.club.space/bskybc', "the club's space: the host's DID, the club type, key bskybc");
ok(SPACE_SCOPE === 'space:com.minomobi.club.space?authority=*&collection=com.minomobi.club.book&collection=com.minomobi.club.note&collection=com.minomobi.club.progress', 'the space grant names its collections, sorted (the canonical form)');
ok(MANAGE_SCOPE === 'space:com.minomobi.club.space?authority=*&collection=com.minomobi.club.book&collection=com.minomobi.club.note&collection=com.minomobi.club.progress&manage=create&manage=update', 'the host may create and update the space (canonical form)');
// a space: grant naming no collections makes the consent page fetch the type's
// unpublished lexicon and fail ("Unable to retrieve space declarations")
ok([SPACE_SCOPE, MANAGE_SCOPE].every((s) => /[?&]collection=/.test(s)), 'every space grant the club asks for names its collections (else consent fails)');
// the authorization server compares space: grants as exact strings with the ceiling
const ceilingSpace = [...scopeTs.matchAll(/'(com\.minomobi\.club\.space\?[^']+)'/g)].map((m) => 'space:' + m[1]);
ok(ceilingSpace.includes(SPACE_SCOPE) && ceilingSpace.includes(MANAGE_SCOPE), 'the auth ceiling declares both space grants verbatim (else sign-in fails at PAR)');
ok(PUBLIC_SCOPE.split(' ').every((t) => scopeTs.includes(`'${t.slice(5)}'`)), 'the ceiling still declares the public club collections (the host needs them to move old records in)');
ok(/'image\/\*'/.test(scopeTs.replace(/\s/g, '')) || scopeTs.includes("'image/*'"), "the auth ceiling declares image uploads");
ok(scopeTs.includes("'audio/*'"), "the auth ceiling declares audio uploads (else a voice note fails at PAR)");
ok(Object.values(NSID).every((n) => scopeTs.includes(`'${n}'`)), "the auth worker's ceiling declares every club collection (else sign-in fails at PAR)");
ok(readFileSync(here + 'auth.js', 'utf8') === readFileSync(here + '../packages/oauth-client/auth.js', 'utf8'), 'auth.js is a byte-identical copy of packages/oauth-client/auth.js');

// ── a club announcement post → a book with parts and deadlines ───────────────
// The real one (2026-11-30): Litany of the Long Sun = Nightside + Lake.
const POST = `𝔽ℝ𝕀𝔼ℕ𝔻𝕊 𝕆𝔽 𝔹𝕆𝕆𝕂 ℂ𝕃𝕌𝔹

It is yet again time to read Gene Wolfe. In this episode, we dive into The Book of the Long Sun, starting with Litany:

Nightside
Ch 3 by Dec 11
Ch 7 by Dec 18
Ch 11 by Dec 25
Ch 13 by Jan 1

Lake
Ch 4 by Jan 8
Ch 7 by Jan 15
Ch 10 by Jan 22
Ch 13 by Jan 29

#bskybc`;
const L = parseSchedule(POST, '2026-11-30T21:19:56.829Z', { title: cleanTitle('Litany of the Long Sun (The Book of the Long Sun #1-2)'), author: 'Gene Wolfe' });
ok(L && L.title === 'Litany of the Long Sun' && L.author === 'Gene Wolfe', 'title from the link card, parenthetical dropped');
ok(L.chapters === 26 && L.chapterLabels.length === 26 && L.chapterLabels[0] === 'Nightside 1' && L.chapterLabels[13] === 'Lake 1', 'two parts of 13, numbered across the book');
ok(L.schedule.map((m) => `${m.chapter}@${m.by}`).join() === '3@2026-12-11,7@2026-12-18,11@2026-12-25,13@2027-01-01,17@2027-01-08,20@2027-01-15,23@2027-01-22,26@2027-01-29', 'eight deadlines; "Lake ch 4" is chapter 17; January rolls into 2027');
ok(validBook({ ...L, createdAt: now }), 'the parsed book is a valid book record');
ok(!validBook({ ...L, createdAt: now, schedule: [{ chapter: 27, by: '2027-01-01' }] }) && !validBook({ ...L, createdAt: now, schedule: [{ chapter: 3, by: 'Dec 11' }] }), 'a deadline past the end, or not a date, is refused');
ok(parseSchedule('no deadlines here\njust words', now) === null, 'a post with no "Ch N by" lines is not a schedule');
const one = parseSchedule('Ch 5 by Mar 3\nCh 10 by Mar 10', '2027-02-01T00:00:00Z', { title: 'X' });
ok(one.chapters === 10 && !one.chapterLabels && one.schedule[1].by === '2027-03-10', 'a book without parts: plain chapter numbers');
ok(authorFrom(POST) === 'Gene Wolfe' && authorFrom('time to read Ursula K. Le Guin again') === 'Ursula K. Le Guin' && authorFrom('nothing') === '', 'the author an announcement names, without the full stop after it');
ok(chapterName(L, 17) === 'Lake 4' && chapterName({ chapters: 5 }, 2) === 'chapter 2' && chapterName(L, 0) === 'not started', 'chapter names');
const sp = schedulePoint(L.schedule, '2026-12-19');
ok(sp.due.chapter === 7 && sp.next.chapter === 11, 'on Dec 19: Nightside 7 was due, Nightside 11 is next');
ok(schedulePoint(L.schedule, '2026-12-11').next.chapter === 3, 'a deadline is still "next" on its own day');
ok(schedulePoint(L.schedule, '2027-02-01').next === null, 'after the last deadline there is no next');

// ── milestones: the stretches, their names, the discussion, the pace ─────────
const LB = { ...L, createdAt: '2026-12-02T00:00:00Z' };
const MS = milestones(LB);
ok(MS.map((m) => `${m.start}-${m.end}`).join() === '1-3,4-7,8-11,12-13,14-17,18-20,21-23,24-26', 'eight stretches cover the book with no gap');
ok(MS.map((m) => rangeName(LB, m.start, m.end)).join('|') === 'Nightside 1–3|Nightside 4–7|Nightside 8–11|Nightside 12–13|Lake 1–4|Lake 5–7|Lake 8–10|Lake 11–13', 'stretches named within their part');
ok(rangeName(LB, 12, 15) === 'Nightside 12 – Lake 2' && rangeName({ chapters: 9 }, 4, 7) === 'chapters 4–7', 'a range across parts, and in a plain book');
ok(milestones({ chapters: 10, schedule: [{ chapter: 4, by: '2027-01-01' }] }).map((m) => `${m.start}-${m.end}:${m.by}`).join() === '1-4:2027-01-01,5-10:null', 'chapters past the last deadline form an undated stretch');
ok(milestones({ chapters: 5 }).length === 1, 'no schedule: one stretch');
const DN = [
  { author: A, chapter: 2, text: 'in 1-3', createdAt: '1' }, { author: A, chapter: 5, text: 'in 4-7', createdAt: '2' },
  { author: A, text: 'general', createdAt: '3' }, { author: H, chapter: 20, text: 'host ahead', createdAt: '4' },
];
const D3 = discussion(LB, DN, 3, H);
ok(D3.general.length === 1 && D3.sections[0].open && D3.sections[0].notes.length === 1, 'through chapter 3: the first stretch is open');
ok(!D3.sections[1].open && D3.sections[1].locked === 1 && D3.sections[1].notes.length === 0, 'mid-stretch is not enough: 4-7 stays locked at chapter 3');
ok(!discussion(LB, DN, 6, H).sections[1].open && discussion(LB, DN, 7, H).sections[1].open, 'a stretch opens on its last chapter, not before');
ok(D3.sections[5].notes.length === 1 && D3.sections[5].locked === 0, 'your own notes show even in a locked stretch');
ok(expectedChapter(LB, '2026-12-02') === 0 && expectedChapter(LB, '2026-12-11') === 3 && expectedChapter(LB, '2027-02-01') === 26, 'pace: 0 on the day it was set, on each deadline exactly, done after the last');
ok(Math.abs(expectedChapter(LB, '2026-12-14') - (3 + 4 * 3 / 7)) < 1e-9, 'pace: linear between deadlines');
ok(expectedChapter({ chapters: 5, createdAt: now }, '2027-01-01') === null, 'no schedule, no pace');
ok(readFileSync(here + 'typeahead.js', 'utf8') === readFileSync(here + '../packages/oauth-client/typeahead.js', 'utf8'), 'typeahead.js is a byte-identical copy of packages/oauth-client/typeahead.js');

// ── pictures and voice notes ─────────────────────────────────────────────────
const IMG = { $type: 'blob', ref: { $link: 'bafkreiimage' }, mimeType: 'image/jpeg', size: 400000 };
const AUD = { $type: 'blob', ref: { $link: 'bafkreiaudio' }, mimeType: 'audio/webm', size: 240000 };
ok(validNote({ book: 'at://x', text: '', images: [{ image: IMG, alt: 'a map of the Whorl' }], createdAt: now }), 'a picture alone is a note');
ok(validNote({ book: 'at://x', audio: { blob: AUD, durationMs: 42000 }, createdAt: now }), 'a voice note alone is a note');
ok(!validNote({ book: 'at://x', text: '  ', createdAt: now }), 'blank text with nothing attached is not a note');
ok(!validNote({ book: 'at://x', text: 'x', images: Array(5).fill({ image: IMG, alt: '' }), createdAt: now }), 'at most four pictures');
ok(!validNote({ book: 'at://x', text: 'x', images: [{ image: { ...IMG, mimeType: 'audio/webm' }, alt: '' }], createdAt: now }), 'a picture must be an image');
ok(!validNote({ book: 'at://x', text: 'x', images: [{ image: { ...IMG, size: 3000000 }, alt: '' }], createdAt: now }), 'a picture over 2 MB is refused');
ok(!validNote({ book: 'at://x', audio: { blob: { ...AUD, mimeType: 'image/png' }, durationMs: 1 }, createdAt: now }) && !validNote({ book: 'at://x', audio: { blob: AUD, durationMs: 700000 }, createdAt: now }), 'a voice note must be audio, at most ten minutes');
const withMedia = assemble({ members: [H, A], books, notes: [{ did: A, uri: `at://${A}/${NSID.note}/m`, value: { book: cur, chapter: 2, text: '', images: [{ image: IMG, alt: 'map', aspectRatio: { width: 4, height: 3 } }], audio: { blob: AUD, durationMs: 9000 }, createdAt: now } }] });
const mn = withMedia.notes[0];
ok(mn && mn.images[0].cid === 'bafkreiimage' && mn.images[0].alt === 'map' && mn.images[0].w === 4 && mn.audio.cid === 'bafkreiaudio' && mn.audio.mime === 'audio/webm' && mn.audio.durationMs === 9000, 'pictures and voice notes reach the page as CIDs on the author\'s PDS');

// threads and quotes: Bluesky's shape, and never a spoiler
{
  const B = { chapters: 26, schedule: [{ chapter: 3, by: '2026-12-11' }, { chapter: 7, by: '2026-12-18' }, { chapter: 26, by: '2027-01-29' }] };
  const base = { book: 'at:space/x/book/1', createdAt: '2026-12-03T00:00:00Z', text: 'hi' };
  const ref = (uri) => ({ uri });
  ok(validNote({ ...base, reply: { root: ref('at:space/a'), parent: ref('at:space/b') }, quote: ref('at:space/c') }), 'a note may reply and quote');
  ok(!validNote({ ...base, reply: { root: ref('at:space/a') } }), 'a reply needs both root and parent');
  ok(!validNote({ ...base, quote: { uri: 'https://evil' } }), 'a quote must point at an at: URI');
  eq(chapterFor(3, undefined, 20), 20, 'a reply quoting chapter 20 is filed at 20');
  eq(chapterFor(undefined, undefined), undefined, 'general talk stays general');
  eq(sectionEnd(B, 5), 7, 'chapter 5 opens with the stretch ending at 7');
  const N = (o) => ({ author: 'did:plc:a', text: 't', createdAt: '2026-12-03T00:00:0' + (o.t || 0) + 'Z', chapter: null, reply: null, quote: null, ...o });
  const root = N({ uri: 'r', chapter: 3, t: 1 });
  const safe = N({ uri: 's', chapter: 3, t: 2, reply: { root: 'r', parent: 'r' } });
  const deep = N({ uri: 'd', chapter: 20, t: 3, reply: { root: 'r', parent: 's' } });
  const orphan = N({ uri: 'o', chapter: 3, t: 4, reply: { root: 'gone', parent: 'gone' } });
  const D = discussion(B, [deep, orphan, safe, root], 3, 'did:plc:me');
  const s1 = D.sections[0];
  eq(s1.notes.map((n) => n.uri), ['r', 'o'], 'replies file under their root; a reply whose root is gone stands alone');
  eq(s1.notes[0].replies.map((n) => n.uri), ['s'], 'a reader at chapter 3 sees the safe reply');
  eq([s1.notes[0].hiddenReplies, s1.notes[0].hiddenUntil], [1, 26], 'and the chapter-20 reply is held back, saying until when');
  eq(discussion(B, [deep, safe, root], 26, null).sections[0].notes[0].replies.length, 2, 'past chapter 26 the whole thread shows');
  ok(discussion(B, [deep, root], 3, 'did:plc:a').sections[0].notes[0].replies.length === 1, 'your own reply always shows to you');
  ok(canSee(B, N({ chapter: null }), 0) && !canSee(B, N({ chapter: 5 }), 3) && canSee(B, N({ chapter: 5 }), 7), 'canSee gates a quoted note by its stretch');
  const asm = assemble({ members: ['did:plc:a'], books: [{ uri: 'at:space/x/book/1', value: { title: 'T', author: 'A', chapters: 26, createdAt: '2026-12-01T00:00:00Z' } }],
    notes: [{ did: 'did:plc:a', uri: 'n1', value: { ...base, reply: { root: ref('at:space/r'), parent: ref('at:space/p') }, quote: ref('at:space/q') } }] });
  eq([asm.notes[0].reply, asm.notes[0].quote], [{ root: 'at:space/r', parent: 'at:space/p' }, 'at:space/q'], 'assemble carries reply and quote as URIs');
  const noteLex = lex.find((l) => l.id === NSID.note);
  ok(noteLex.defs.main.record.properties.reply && noteLex.defs.main.record.properties.quote, 'the note lexicon declares reply and quote');
}

// one note by link: the public sees where it is, never what it says
{
  const B = { chapters: 26, schedule: [{ chapter: 3, by: '2026-12-11' }, { chapter: 7, by: '2026-12-18' }, { chapter: 26, by: '2027-01-29' }] };
  const SP = 'at:space/did:plc:h/com.minomobi.club.space/bskybc';
  const N = (o) => ({ author: 'did:plc:a', text: 't', createdAt: '2026-12-03T00:00:00Z', chapter: null, reply: null, quote: null, ...o });
  eq(parseNoteLink('/n/did:plc:abc123/3lxyz'), { did: 'did:plc:abc123', rkey: '3lxyz' }, 'a note link parses');
  eq(parseNoteLink('/n/evil/3lxyz'), null, 'a link must name a DID');
  eq(parseNoteLink('/'), null, 'the front page is not a note');
  const root = N({ uri: `${SP}/did:plc:a/com.minomobi.club.note/r1`, chapter: 5, text: 'Silk sees the Outsider' });
  eq(noteLink(B, root), 'https://club.mino.mobi/n/did:plc:a/r1?c=7', 'the link names the stretch it is in, not its words');
  ok(!noteLink(B, root).includes(root.text), 'and never the text');
  const reply = N({ uri: `${SP}/did:plc:b/com.minomobi.club.note/r2`, author: 'did:plc:b', chapter: 5, reply: { root: root.uri, parent: root.uri } });
  const later = N({ uri: `${SP}/did:plc:b/com.minomobi.club.note/r3`, author: 'did:plc:b', chapter: 20, reply: { root: root.uri, parent: root.uri } });
  const notes = [root, reply, later];
  eq(focus(B, notes, 'nope', 26).state, 'missing', 'a deleted note says so');
  const L = focus(B, notes, reply.uri, 3);
  eq([L.state, L.need], ['locked', 7], 'a reader at 3 following a link to a chapter-5 reply must read through 7');
  ok(!JSON.stringify(L).includes('"replies"'), 'a locked focus carries no thread');
  const O = focus(B, notes, reply.uri, 7);
  eq([O.state, O.thread.uri, O.target], ['open', root.uri, reply.uri], 'at 7 the link opens the whole thread, from its root');
  eq([O.thread.replies.length, O.thread.hiddenReplies], [1, 1], 'and the chapter-20 reply stays held back');
  eq(focus(B, notes, later.uri, 7).state, 'locked', 'a link straight to the chapter-20 reply stays locked at 7');
  eq(focus(B, notes, root.uri, 3, 'did:plc:a').state, 'open', 'your own thread always opens for you');
  eq(focus(B, notes, root.uri, 3, null).state, 'locked', 'the same link, as a reader at your place (the page offers this as a preview on your own note)');
eq(focus(B, notes, later.uri, 3, 'did:plc:b').state, 'locked', "your reply under someone else's locked note stays locked: opening it would show their note");
}

// the space follows the list: add who joined, remove who left, never the host
{
  const H = CLUB.owner;
  const d = memberDiff([H, 'did:plc:a', 'did:plc:b'], ['did:plc:b', 'did:plc:gone', H], H);
  ok(JSON.stringify(d) === JSON.stringify({ add: ['did:plc:a'], remove: ['did:plc:gone'] }), 'memberDiff adds the new and removes the departed');
  ok(memberDiff([H], ['did:plc:a', 'did:plc:b'], H).remove.length === 0, 'an empty list removes nobody (an accident must not lock the club out)');
  ok(!memberDiff(['did:plc:a'], [H], H).remove.includes(H) && !memberDiff([H, 'did:plc:a'], [], H).add.includes(H), 'the host is never put or removed');
  ok(CLUB.list === 'at://did:plc:ccds3muuxcfbvgwzbd24e5n6/app.bsky.graph.list/3n3s2o3lj5h26', 'the club reads the Long Sun Crew list');
}
// ── the link card (card.js): what it may say, and that it fits ───────────────
{
  const { cardModel, cardSvg, stationName, parts, fitTitle, shortDate } = await import('./card.js');
  const { listingOf, validListing, listingCurrent, LISTING_SCOPE } = await import('./club.js');
  const book = { ...L, createdAt: '2026-12-02T00:00:00Z' };
  const m = cardModel({ name: 'Long Sun Crew', readers: 19, book, today: '2026-12-04' });
  eq(m.book.stations.map((s) => s.date).join(), 'Dec 11,Dec 18,Dec 25,Jan 1,Jan 8,Jan 15,Jan 22,Jan 29', 'the card has every deadline');
  eq(m.book.next, 'Next: Nightside 1–3, by Fri, Dec 11', 'and the next one, named');
  eq(cardModel({ name: 'x', book, today: '2026-12-29' }).book.next, 'Next: Nightside 12–13, by Fri, Jan 1', 'mid-schedule, the next deadline moves on');
  eq(cardModel({ name: 'x', book, today: '2027-02-01' }).book.next, 'Finished Fri, Jan 29', 'after the last deadline it says finished');
  eq(cardModel({ name: 'x', book, today: '2026-12-04', c: 5 }).c.label, 'Nightside 7', "a note link's chapter is shown as its stretch's end");
  eq(parts(book).map((p) => `${p.name}:${p.start}-${p.end}`).join(), 'Nightside:1-13,Lake:14-26', 'parts from chapter labels');
  eq([stationName(book, 3), stationName(book, 17), stationName({ chapters: 9 }, 4)].join(), 'N3,L4,ch 4', 'station names');
  eq(shortDate('2027-01-01'), 'Jan 1', 'dates read as calendar dates');
  const long = fitTitle('The Very Long and Winding Title of a Book That Goes On and On Past Any Reasonable Length at All', 1040);
  ok(long.lines.length <= 2 && long.size >= 44, 'a long title shrinks and wraps to two lines at most');
  const svg = cardSvg(cardModel({ name: 'Long <Sun> & Crew', readers: 19, book: { ...book, title: 'A "quoted" <title>' }, today: '2026-12-04', c: 7 }));
  ok(!/<title>|<Sun>/.test(svg) && svg.includes('&lt;title&gt;') && svg.includes('LONG &lt;SUN&gt; &amp; CREW'), 'the card escapes what it is given');
  const bare = cardSvg(cardModel({ name: 'Long Sun Crew', readers: 1, book: null, today: '2026-12-04', c: 7 }));
  ok(bare.includes('1 reader ·') && bare.includes('through chapter 7'), 'with nothing published, the card still names the club and a note link\'s chapter');
  const rec = listingOf({ ...book, uri: 'at:space/x', rkey: 'r' }, SPACE);
  ok(validListing(rec, SPACE) && !('uri' in rec) && !('rkey' in rec) && rec.$type === NSID.listing, 'a listing copies the book and nothing about where it lives in the space');
  ok(!validListing(rec, 'at:space/someone/else') && !validListing({ ...rec, chapters: 0 }, SPACE), 'a listing for another space, or a broken one, is ignored');
  ok(listingCurrent(rec, { ...book, uri: 'u' }) && !listingCurrent(rec, { ...book, schedule: book.schedule.slice(1) }), 'a changed schedule makes the listing stale');
  eq(LISTING_SCOPE, 'repo:com.minomobi.club.listing', 'the listing scope');
}

console.log(fails ? `✗ ${fails} failed, ${passes} passed` : `✓ club selftest: ${passes} passed`);
process.exit(fails ? 1 : 0);
