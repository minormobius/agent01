// club.selftest.mjs — node club/club.selftest.mjs
// The roster, the readiness verdict, the spoiler gate, and the record shapes.
import { readFileSync, readdirSync } from 'node:fs';
import { CLUB, roster, readiness, pdsOf, gate, standings, validBook, validProgress, validNote } from './club.js';
import { SAMPLE_BOOK, SAMPLE_NOTES } from './sample.js';

let fails = 0, passes = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.error('✗ ' + m); } };
const here = new URL('.', import.meta.url).pathname;

// roster: the owner is a member though not on the list, first and once
ok(roster(['did:plc:a', 'did:plc:b']).join() === `${CLUB.owner},did:plc:a,did:plc:b`, 'the host leads the roster though not on the list');
ok(roster([CLUB.owner, 'did:plc:a', 'did:plc:a', null]).join() === `${CLUB.owner},did:plc:a`, 'each member once; blanks dropped');

// readiness: server AND key
const doc = (kem) => ({ verificationMethod: [{ id: 'did:plc:x#atproto' }, ...(kem ? [{ id: 'did:plc:x#atproto_kem' }] : [])], service: [{ id: '#atproto_pds', serviceEndpoint: 'https://shiitake.us-east.host.bsky.network' }] });
const spacesHealth = { version: 'x', spacesMigration: { total: 1 } };
ok(readiness({ health: spacesHealth, didDoc: doc(true) }).state === 'ready', 'spaces server + published key = ready');
ok(readiness({ health: spacesHealth, didDoc: doc(false) }).state === 'key', 'spaces server, no key yet = waiting for the key');
ok(readiness({ health: { version: '0.4' }, didDoc: doc(true) }).state === 'server', 'a server without Spaces is the blocker even with a key');
ok(readiness({ health: null, didDoc: doc(false) }).state === 'key', 'an unreachable host does not claim the server is old');
ok(readiness({ error: '404' }).state === 'unknown', 'an unresolvable DID is unknown, never ready');
ok(pdsOf(doc(false)) === 'https://shiitake.us-east.host.bsky.network', 'the PDS comes from the DID document');

// the spoiler gate
const g0 = gate(SAMPLE_NOTES, 0);
ok(g0.shown.every((n) => n.chapter == null) && g0.hiddenTotal === SAMPLE_NOTES.filter((n) => n.chapter != null).length, 'not started: only general talk shows');
const g7 = gate(SAMPLE_NOTES, 7);
ok(g7.shown.every((n) => n.chapter == null || n.chapter <= 7) && g7.hidden.every((h) => h.chapter > 7), 'at chapter 7: nothing from 8 on is shown');
ok(g7.shown.some((n) => n.chapter === 7), 'the chapter you are on is open');
ok(gate(SAMPLE_NOTES, SAMPLE_BOOK.chapters).hiddenTotal === 0, 'finished: every note open');
ok(gate([{ author: 'me', chapter: 20, text: 'x' }], 3, 'me').shown.length === 1, 'your own notes always show');
ok(g7.shown.map((n) => n.chapter ?? -1).every((c, i, a) => i === 0 || a[i - 1] <= c), 'notes in chapter order');

const st = standings([{ author: 'a', chapter: 30 }, { author: 'b', chapter: 4 }, { author: 'c', chapter: 'x' }], 24);
ok(st.rows[0].chapter === 24 && st.rows.length === 2 && st.slowest === 4 && st.finished === 1, 'standings clamp, skip junk, find the slowest');

// records
const now = '2026-12-01T00:00:00Z';
ok(validBook({ title: 'F', chapters: 24, createdAt: now }) && !validBook({ title: 'F', chapters: 0, createdAt: now }), 'book shape');
ok(validProgress({ book: 'at://x', chapter: 0, updatedAt: now }) && !validProgress({ book: 'at://x', chapter: -1, updatedAt: now }), 'progress shape');
ok(validNote({ book: 'at://x', text: 'hi', createdAt: now }) && validNote({ book: 'at://x', text: 'hi', chapter: 3, createdAt: now }) && !validNote({ book: 'at://x', text: '', createdAt: now }), 'note shape (chapter optional)');

// lexicons parse, are marked draft, and the space type is a space
const lex = readdirSync(here + 'lexicons').map((f) => JSON.parse(readFileSync(here + 'lexicons/' + f, 'utf8')));
ok(lex.length === 4 && lex.every((l) => l.lexicon === 1 && /^com\.minomobi\.club\./.test(l.id) && /DRAFT/.test(l.description)), 'four draft lexicons in com.minomobi.club.*');
ok(lex.find((l) => l.id === 'com.minomobi.club.space').defs.main.type === 'space', 'the club is a space type');

console.log(fails ? `✗ ${fails} failed, ${passes} passed` : `✓ club selftest: ${passes} passed`);
process.exit(fails ? 1 : 0);
