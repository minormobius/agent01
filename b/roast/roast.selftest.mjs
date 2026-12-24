// node b/roast/roast.selftest.mjs — the mean year in review, on planted data.
import assert from 'node:assert/strict';
import { roast, fractionWords, median, longestThread, signatureWord, pick } from './roast.js';
import { normalise } from './feed.js';

let n = 0;
const ok = (c, m) => { assert.ok(c, m); n++; };
const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; };

eq(fractionWords(263 / 1300), 'about one in five', 'the picture: 263 of ~1300 is about one in five');
eq(fractionWords(0.5), 'about half', 'half');
eq(fractionWords(0.7), 'about two in three', 'two in three');
eq(fractionWords(0.01), 'fewer than one in twenty', 'rare');
eq(median([0, 1, 5, 9]), 3, 'median of an even list');
eq(median([]), 0, 'median of nothing');
ok(pick('a', [1, 2, 3]) === pick('a', [1, 2, 3]), 'captions are stable for a handle');

const ME = 'did:plc:me', YOU = 'did:plc:you';
const T0 = Date.UTC(2026, 0, 1);
const H = 3600e3;
let k = 0;
const post = (o) => ({ uri: `at://${ME}/app.bsky.feed.post/${++k}`, text: 'hello there', at: T0 + k * 10 * H, likes: 0, reposts: 0, replies: 0, quotes: 0, isReply: false, parentUri: null, parentDid: null, parentHandle: null, hasMedia: false, isQuote: false, ...o });

const posts = [];
for (let i = 0; i < 40; i++) posts.push(post({ likes: i % 5 === 0 ? 0 : 3, text: `the lighthouse again ${i}` }));
const flop = post({ text: 'A long and heartfelt essay about the economics of lighthouses, written with great care and attention.'.repeat(2), likes: 0 });
posts.push(flop);
const banger = post({ likes: 500, isReply: true, parentDid: YOU, parentUri: `at://${YOU}/app.bsky.feed.post/x`, parentHandle: 'you.bsky.social', text: 'lol' });
posts.push(banger);
for (let i = 0; i < 6; i++) posts.push(post({ isReply: true, parentDid: YOU, parentUri: `at://${YOU}/app.bsky.feed.post/y${i}`, parentHandle: 'you.bsky.social', likes: 1 }));
// a self thread of five
let parent = post({ text: 'thread 1/5', likes: 9 }); posts.push(parent);
for (let i = 2; i <= 5; i++) { const p = post({ text: `thread ${i}/5`, isReply: true, parentDid: ME, parentUri: parent.uri, likes: i === 5 ? 0 : 2 }); posts.push(p); parent = p; }
// late-night posts at 2am UTC
for (let i = 0; i < 6; i++) posts.push(post({ at: Date.UTC(2026, 3, 1 + i, 2), likes: 1 }));

eq(longestThread(posts).length, 5, 'the self thread is five long');
eq(longestThread(posts).last.text, 'thread 5/5', 'and ends where it ends');
eq(signatureWord(posts).word, 'lighthouse', 'the signature word is the one in the most posts, past stopwords');

const { stats, cards } = roast({ handle: 'me.bsky.social', did: ME, year: 2026, now: Date.UTC(2026, 11, 3), posts,
  reposts: 120, likesGiven: { n: 5000, capped: true }, followers: 800, hourOf: (ms) => new Date(ms).getUTCHours() });
const by = Object.fromEntries(cards.map((c) => [c.key, c]));

eq(stats.zero, posts.filter((p) => p.likes === 0).length, 'zero-like posts counted');
eq(by.zero.big, String(stats.zero), 'the zero card shows that count');
ok(/^That's about one in/.test(by.zero.caption), 'and says it as a fraction, like the picture');
eq(by.flop.post.uri, flop.uri, 'the flop is the hardest-worked zero-like original');
eq(by.best.big, '500', 'the best post is the most liked');
ok(/reply to @you\.bsky\.social/.test(by.best.caption), 'and the roast notices it was a reply');
eq(by.target.big, '7', 'replied to the same account seven times');
ok(by.thread && by.thread.big === '5', 'the longest thread');
ok(/Nobody made it to the end/.test(by.thread.caption), 'whose last post got nothing');
ok(by.late && Number(by.late.big) >= 6, 'late-night posts counted in the given clock');
eq(by.likes.big, '5,000+', 'capped likes say so');
ok(!/take far more/.test(by.likes.caption), 'a capped count never claims you give less than you get');
ok(by.reposts.caption.length > 10, 'reposts card');
eq(cards.at(-1).key, 'verdict', 'the verdict comes last');
eq(cards[0].key, 'volume', 'volume comes first');

for (const c of cards) {
  for (const f of ['title', 'big', 'caption']) {
    ok(typeof c[f] === 'string' && c[f].length && !/undefined|NaN|null|Infinity/.test(c[f]), `${c.key}.${f} is clean: ${c[f]}`);
  }
}

// nothing posted
const empty = roast({ handle: 'q', did: ME, year: 2026, posts: [] });
eq(empty.cards.map((c) => c.key), ['silence'], 'an empty year is one card, not a page of zeroes');

// normalise: reposts, pins and other authors are not your posts
const item = (o) => ({ post: { uri: `at://${ME}/app.bsky.feed.post/z`, author: { did: ME }, indexedAt: '2026-05-01T00:00:00Z', likeCount: 4, quoteCount: -1, record: { text: 'hi', createdAt: '2026-05-01T00:00:00Z' } }, ...o });
eq(normalise(item({ reason: { $type: 'app.bsky.feed.defs#reasonRepost' } }), ME), null, 'a repost is not a post');
eq(normalise(item({}), YOU), null, "someone else's post is not yours");
eq(normalise(item({}), ME).quotes, 0, 'a -1 count from the AppView is clamped to 0');
const future = item({}); future.post.record.createdAt = '2027-01-01T00:00:00Z';
eq(normalise(future, ME).at, Date.parse('2026-05-01T00:00:00Z'), 'a future-dated post reads at its index time');
const reply = item({ reply: { parent: { author: { handle: 'you.bsky.social' } } } }); reply.post.record.reply = { parent: { uri: `at://${YOU}/app.bsky.feed.post/p` } };
const r = normalise(reply, ME);
ok(r.isReply && r.parentDid === YOU && r.parentHandle === 'you.bsky.social', 'a reply knows whom it answers');

console.log(`✓ roast selftest: ${n} passed`);
