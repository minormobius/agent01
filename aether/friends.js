import { read, visible, auth } from './sky.js';
import {
  FOR_YOU,
  generatorMeta,
  serviceToken,
  coversFeedAuth,
  SERVICE_AUTH_SCOPE,
} from './lib/feedgen.js';
export { FOR_YOU, coversFeedAuth, SERVICE_AUTH_SCOPE };

// Reuse bsky's relay, which accepts a feed URI and resolves the service
// independently. Only send a short-lived token scoped to this generator.
export async function personalPage(cursor, user) {
  if (!user || auth.getUser()?.did !== user) throw Error('Sign in for your For You feed.');
  const { serviceDid } = await generatorMeta(FOR_YOU);
  const { token } = await serviceToken(serviceDid);
  if (!token) throw Error('Could not authorize For You. Reconnect your Bluesky account.');
  const q = new URLSearchParams({ feed: FOR_YOU, limit: 25 });
  if (cursor) q.set('cursor', cursor);
  const result = await fetch('https://bsky.mino.mobi/api/feedgen?' + q, {
    headers: { Authorization: 'Bearer ' + token },
    cache: 'no-store',
    credentials: 'omit',
    signal: AbortSignal.timeout(16000),
  });
  if (!result.ok) throw Error('For You is unavailable. Please try again.');
  const { feed = [], cursor: next } = await result.json();
  const uris = feed.map((p) => p.post).filter(Boolean);
  const { posts } = uris.length ? await read('feed.getPosts', { uris }) : { posts: [] };
  if (
    posts.length === 1 &&
    posts[0].author.handle === 'foryou.club' &&
    /requires authentication|no JWT/i.test(posts[0].record.text)
  )
    throw Error('For You could not verify your sign-in.');
  const order = new Map(uris.map((uri, i) => [uri, i]));
  return {
    posts: posts.filter(visible).sort((a, b) => order.get(a.uri) - order.get(b.uri)),
    next: next && next !== cursor ? [{ cursor: next }] : [],
  };
}

// Feature a bounded set of people whose reciprocal follow has been verified
// via public relationship records. Keep each person's own voice in rotation.
export async function circle(handle) {
  const { subject, follows } = await read('graph.getFollows', {
    actor: handle.trim().replace(/^@/, ''),
    limit: 100,
  });
  const mutuals = [];
  for (let i = 0; i < follows.length && mutuals.length < 12; i += 25) {
    const others = follows.slice(i, i + 25).map((f) => f.did);
    const { relationships } = await read('graph.getRelationships', { actor: subject.did, others });
    for (const rel of relationships) if (rel.followedBy && rel.following) mutuals.push(rel.did);
  }
  if (!mutuals.length) throw Error('No mutuals found in the first 100 follows.');
  const results = await Promise.allSettled(
    mutuals.slice(0, 12).map(async (actor) => {
      const { feed } = await read('feed.getAuthorFeed', {
        actor,
        limit: 10,
        filter: 'posts_with_replies',
      });
      const own = feed.filter((item) => item.post?.author.did === actor && visible(item.post));
      return own
        .slice(0, 3)
        .map(({ post, reply }) => ({
          ...post,
          context: visible(reply?.parent)
            ? { author: reply.parent.author.handle, text: reply.parent.record.text?.slice(0, 130) }
            : null,
        }));
    }),
  );
  const groups = results
    .map((r) => r.value)
    .filter((g) => g?.length)
    .sort((a, b) => b[0].indexedAt.localeCompare(a[0].indexedAt));
  if (!groups.length) throw Error('No recent public posts found for these mutuals.');
  return {
    handle: subject.handle,
    posts: [0, 1, 2].flatMap((i) => groups.map((g) => g[i]).filter(Boolean)),
    count: groups.length,
  };
}
