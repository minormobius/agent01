// club.selftest.mjs — node club/club.selftest.mjs
// The roster, assembling the club from members' records, the spoiler gate, the
// record shapes, the lexicons, and the sign-in scope.
import { readFileSync, readdirSync } from 'node:fs';
import { CLUB, NSID, SCOPE, roster, pdsOf, gate, standings, assemble, rkeyOf, validBook, validProgress, validNote, parseSchedule, schedulePoint, chapterName, cleanTitle, authorFrom } from './club.js';

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.error('✗ ' + m); } };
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
ok(SCOPE === `atproto repo:${NSID.book} repo:${NSID.progress} repo:${NSID.note}`, 'the sign-in asks for the three club collections and nothing else');
const scopeTs = readFileSync(here + '../workers/auth/src/oauth/scope.ts', 'utf8');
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

console.log(fails ? `✗ ${fails} failed, ${passes} passed` : `✓ club selftest: ${passes} passed`);
process.exit(fails ? 1 : 0);
