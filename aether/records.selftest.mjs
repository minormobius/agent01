import assert from 'node:assert/strict';
import { parts, previewOf, tileAddress, webAddress } from './records.js';

const film = {
  playlist: 'https://video.bsky.app/watch/a/b/playlist.m3u8',
  thumbnail: 'https://video.bsky.app/watch/a/b/thumbnail.jpg',
};
const record = {
  uri: 'at://did:plc:abc/app.bsky.feed.post/key',
  author: { handle: 'friend.example' },
  value: { text: 'A film' },
  embeds: [film],
};
const visible = (p) => !p.labels?.length;
const still = { images: [{ thumb: 'https://example.com/picture' }] };
const mixed = { record: { text: 'Across the water' }, embed: { media: still, record: { record } } };
const split = parts(mixed, visible);
assert.equal(split.media, still);
assert.equal(split.quote.record, record.value);
assert.equal(split.quote.embed, film);
const preview = previewOf(mixed, visible);
assert.equal(preview.thumbnail, still.images[0].thumb);
assert.match(preview.caption, /Video.*@friend.example/);
const simple = { record: { text: '' }, embed: { record } };
assert.equal(previewOf(simple, visible).thumbnail, film.thumbnail);
assert.equal(parts(simple, visible).quote.uri, record.uri);
const blocked = { record: { text: '' }, embed: { record: { ...record, labels: [{ val: '!hide' }] } } };
assert.equal(parts(blocked, visible).quote, undefined);
assert.equal(previewOf(blocked, visible).thumbnail, undefined);
assert.equal(previewOf(blocked, visible).text, '');
assert.equal(
  parts({ embed: { record: { $type: 'app.bsky.embed.record#viewNotFound' } } }, visible).quote,
  undefined,
);

const tile = (s) => tileAddress(webAddress(s));
for (const s of [
  '//example.net',
  'javascript:noop()',
  'data:text/html,x',
  'https://user@site.example',
  'http://example.net',
])
  assert.equal(tile(s), null);
assert.equal(tile('https://example.net/a?b=2#chapter'), 'https://example.net/a?b=2#chapter');
assert.equal(tile('https://youtu.be/ABCDEFGHIJK'), 'https://www.youtube-nocookie.com/embed/ABCDEFGHIJK');
assert.equal(tile('https://vimeo.com/1234'), 'https://player.vimeo.com/video/1234');
console.log('Quote, poster and Webtile checks passed');
