// museum.selftest.mjs — the pure half of the backup. node packages/museum/museum.selftest.mjs
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { NSID, MISSING, rkeyFor, uriFor, blobRefs, withoutBlobs, itemRecord, optedOut, decide, sourceState, rawCid } from './museum.js';
let passes = 0, fails = 0;
const ok = (c, m) => { if (c) passes++; else { fails++; console.error('✗ ' + m); } };
const eq = (a, b, m) => ok(JSON.stringify(a) === JSON.stringify(b), `${m} (got ${JSON.stringify(a)})`);

// record keys: reversible, valid, and refuse what is not a post
const U = 'at://did:plc:mssgex5rqek4wc66wgvzztbc/app.bsky.feed.post/3mfrqrq2jdk2x';
eq(rkeyFor(U), 'did:plc:mssgex5rqek4wc66wgvzztbc:3mfrqrq2jdk2x', 'the record key is the DID and rkey');
eq(uriFor(rkeyFor(U)), U, 'and turns back into the uri');
eq(uriFor(rkeyFor('at://did:web:art.example.com/app.bsky.feed.post/3abc')), 'at://did:web:art.example.com/app.bsky.feed.post/3abc', 'a did:web round-trips too');
let threw = false; try { rkeyFor('at://did:plc:x/app.bsky.feed.like/3abc'); } catch { threw = true; }
ok(threw, 'a like is not a post');

// CIDs: the same bytes get the CID a PDS gives them (a known one: the empty blob)
eq(rawCid(createHash('sha256').update(new Uint8Array()).digest()), 'bafkreihdwdcefgh4dqkjv67uzcmw7ojee6xedzdetojuzjevtenxquvyku', 'raw CIDv1 of the empty bytes');

// blobs anywhere in a record, and the marker that replaces one not copied
const img = (c, mime = 'image/jpeg', size = 100) => ({ $type: 'blob', ref: { $link: c }, mimeType: mime, size });
const post = { $type: 'app.bsky.feed.post', text: 'a work', createdAt: '2026-03-01T00:00:00Z',
  embed: { $type: 'app.bsky.embed.recordWithMedia', record: { record: { uri: 'at://did:plc:a/app.bsky.feed.post/1', cid: 'x' } },
    media: { $type: 'app.bsky.embed.images', images: [{ alt: 'one', image: img('bafkreione') }, { alt: 'two', image: img('bafkreitwo') }] } } };
eq(blobRefs(post).map((b) => `${b.cid}@${b.path}`), ['bafkreione@embed.media.images.0.image', 'bafkreitwo@embed.media.images.1.image'], 'blobs found where they sit');
const vid = { $type: 'app.bsky.feed.post', text: 'v', createdAt: 'x', embed: { $type: 'app.bsky.embed.video', video: img('bafkreivid', 'video/mp4', 9e7), captions: [{ lang: 'en', file: img('bafkreicap', 'text/vtt', 10) }] } };
const stripped = withoutBlobs(vid, new Map([['bafkreivid', 'video is not copied in an images-only run']]));
eq(stripped.embed.video, { $type: MISSING, cid: 'bafkreivid', mimeType: 'video/mp4', size: 9e7, reason: 'video is not copied in an images-only run' }, 'a blob not copied becomes a marker that says why');
eq(stripped.embed.captions[0].file.$type, 'blob', 'and only that one: its captions stay a real blob');
eq(blobRefs(stripped).map((b) => b.cid), ['bafkreicap'], 'the copied record then references only what the archive holds');
eq(withoutBlobs(post, new Map()), post, 'with nothing missing the post is copied verbatim');

// the item
const it = itemRecord({ uri: U, cid: 'bafyrei1', record: post, author: { did: 'did:plc:mssgex5rqek4wc66wgvzztbc', handle: 'norvid-studies.bsky.social', displayName: 'norvid' } }, { collection: 'simcluster-art-projects', chapter: 1, role: 'thread' }, new Map(), '2026-12-15T00:00:00Z');
eq([it.$type, it.source.uri, it.author.handle, it.role, it.chapter, it.post.text], [NSID, U, 'norvid-studies.bsky.social', 'thread', 1, 'a work'], 'an item says what, whose, where and how');
ok(!('via' in it), 'a thread post has no via');

// who is not republished
ok(optedOut({ did: 'did:plc:a', labels: [{ src: 'did:plc:a', val: '!no-unauthenticated' }] }), 'an author who asked logged-out apps not to show them is skipped');
ok(!optedOut({ did: 'did:plc:a', labels: [{ src: 'did:plc:mod', val: '!no-unauthenticated' }] }) && !optedOut({ did: 'did:plc:a' }), 'only when they set it themselves');

// what a run does
const have = { source: { cid: 'c1' } };
eq([decide(null, { state: 'ok', cid: 'c1' }), decide(have, { state: 'ok', cid: 'c1' }), decide(have, { state: 'ok', cid: 'c2' })], ['create', 'skip', 'update'], 'new, unchanged, edited');
eq([decide(have, { state: 'deleted' }), decide(have, { state: 'takendown' })], ['remove', 'remove'], "the author's deletion and a takedown are honoured");
eq([decide(have, { state: 'deleted' }, { honourDeletes: false }), decide(have, { state: 'deactivated' }), decide(have, { state: 'unreachable' })], ['keep', 'keep', 'keep'], 'an outage, a deactivated account, or --keep-deleted keeps the copy');
eq(decide(null, { state: 'deleted' }), 'skip', 'nothing to remove when nothing was copied');
eq([sourceState(200, { cid: 'c', value: {} }).state, sourceState(400, { error: 'RecordNotFound' }).state, sourceState(400, { error: 'RepoTakendown' }).state, sourceState(400, { error: 'RepoDeactivated' }).state, sourceState(502, {}).state],
  ['ok', 'deleted', 'takendown', 'deactivated', 'unreachable'], "a PDS's answers, read");

// the lexicon names the same things the code writes
const lex = JSON.parse(readFileSync(new URL('lexicons/com.minomobi.museum.item.json', import.meta.url)));
eq(lex.id, NSID, 'the lexicon is the collection');
ok(Object.keys(it).every((k) => k === '$type' || k in lex.defs.main.record.properties), 'every field the item carries is in the lexicon');
ok(lex.defs.main.record.required.every((k) => k in it), 'and every required field is carried');
ok(Object.keys(stripped.embed.video).every((k) => k === '$type' || k in lex.defs.missingBlob.properties), 'the marker matches #missingBlob');
const col = JSON.parse(readFileSync(new URL('collections.json', import.meta.url)));
ok(col.collections.every((c) => c.chapters.every((ch) => rkeyFor(ch.root))), 'every chapter root is a post');

console.log(fails ? `✗ ${fails} failed, ${passes} passed` : `✓ museum selftest: ${passes} passed`);
process.exit(fails ? 1 : 0);
