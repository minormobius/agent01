import { AuthClient } from './packages/oauth-client/auth.js';
import { linkFacets } from './coin/compose.js';

export const auth = new AuthClient();
export const trusted = location.protocol === 'https:' && /(^|\.)mino\.mobi$/.test(location.hostname);
export const featured = await fetch('featured.json').then((r) => r.json());
export const topics = {
  Discover: [
    'martinrak.bsky.social',
    'jabisanzphotography.com',
    'shotsbyliam.bsky.social',
    'apod.shinyakato.dev',
  ],
  Landscapes: ['martinrak.bsky.social', 'jabisanzphotography.com', 'shotsbyliam.bsky.social'],
  Astronomy: ['apod.shinyakato.dev', 'esa.int', 'stsci.edu'],
  Paintings: ['abierstadt.bsky.social', 'casparfriedrich.bsky.social', 'ivanaivazovski.bsky.social'],
  Bluesky: ['bsky.app'],
};
export async function read(method, params) {
  const q = new URLSearchParams();
  for (const [key, val] of Object.entries(params)) {
    for (const v of [val].flat()) if (v) q.append(key, v);
  }
  const response = await fetch('https://public.api.bsky.app/xrpc/app.bsky.' + method + '?' + q, {
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw Error('Bluesky could not load this request. Try again.');
  return response.json();
}
export const visible = (p) =>
  p?.record &&
  ![...(p.labels || []), ...(p.author?.labels || [])].some((l) =>
    ['!hide', '!warn', '!no-unauthenticated', 'porn', 'sexual', 'nudity', 'graphic-media'].includes(
      l.val,
    ),
  );
export async function timeline(sources) {
  const pages = await Promise.allSettled(
    sources.map(({ actor, cursor }) =>
      read('feed.getAuthorFeed', { actor, cursor, filter: 'posts_no_replies', limit: 15 }),
    ),
  );
  if (pages.every((p) => p.status === 'rejected'))
    throw Error('Bluesky is unreachable. Try refreshing the feed.');
  const next = [],
    posts = [];
  pages.forEach(({ value }, i) => {
    if (!value) return;
    if (value.cursor) next.push({ ...sources[i], cursor: value.cursor });
    for (const item of value.feed) if (visible(item.post)) posts.push(item.post);
  });
  posts.sort((a, b) => b.indexedAt.localeCompare(a.indexedAt));
  return { next, posts };
}
export const ref = ({ uri, cid }) => ({ uri, cid });
export const scope = 'atproto repo:app.bsky.feed.post repo:app.bsky.feed.like repo:app.bsky.feed.repost';
export async function publish(text, parent, quote) {
  const record = {
    $type: 'app.bsky.feed.post',
    text,
    createdAt: new Date().toISOString(),
    facets: linkFacets(text),
  };
  if (quote) record.embed = { $type: 'app.bsky.embed.record', record: ref(quote) };
  else if (parent)
    record.reply = { root: parent.record.reply?.root || ref(parent), parent: ref(parent) };
  return auth.pds.createRecord(record.$type, record);
}
