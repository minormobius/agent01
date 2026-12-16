// Use the same feed ranking, thread traversal and live transport as /bsky.
import { FEEDS, loadFeed, getThread, authorFeed, authorMedia, notifications } from './lib/sources.js';
import { JetstreamClient, eventUri, KIND } from './packages/atproto/jetstream.js';
import { read, visible } from './sky.js';
export { FEEDS, notifications };

function postView(p) {
  const { uri, cid, record, author, counts, viewEmbed, labels, level } = p;
  return { uri, cid, record, author, embed: viewEmbed, labels, level, ...counts };
}
export async function conversation(uri) {
  const { ancestors, replies } = await getThread(uri, { depth: 5, parentHeight: 12 });
  return {
    parents: ancestors.filter(visible).map(postView),
    children: replies.filter(visible).map(postView),
  };
}
export async function page(source) {
  const { actor, media, generator } = source;
  const load = generator ? loadFeed : media ? authorMedia : authorFeed;
  let cursor = source.cursor;
  // An entire page may be filtered. Try the next page in that case.
  for (let i = 0; i < 3; i++) {
    const data = await load(generator || actor, { cursor, limit: 25 });
    const posts = data.posts.filter(visible).map(postView);
    cursor = data.cursor === cursor ? undefined : data.cursor;
    if (posts.length || !cursor || i === 2)
      return { posts, next: cursor ? [{ ...source, cursor }] : [] };
  }
}

// Only the AppView responses enter the reader. Commit records by themselves
// have neither moderation labels nor usable media links. Batch small bursts
// and allow the indexer a moment to catch up before fetching.
export function watch(dids, receive, status) {
  if (!dids.length) return;
  const pending = new Map(),
    allowed = new Set(dids);
  let timer,
    closed = false;
  function schedule() {
    if (!timer && !closed && pending.size) timer = setTimeout(flush, 2200);
  }
  async function flush() {
    const entries = [...pending].slice(0, 25);
    const missing = new Map(entries);
    entries.forEach(([uri]) => pending.delete(uri));
    try {
      const { posts } = await read('feed.getPosts', { uris: [...missing.keys()] });
      if (closed) return;
      posts.forEach((p) => missing.delete(p.uri));
      receive(posts.filter((p) => visible(p) && allowed.has(p.author.did) && !p.record.reply));
    } catch {
      /* Retry newly indexed posts below. */
    }
    for (const [uri, tries] of missing) if (tries < 2) pending.set(uri, tries + 1);
    timer = null;
    schedule();
  }
  const stream = new JetstreamClient({
    dids,
    collections: ['app.bsky.feed.post'],
    kinds: [KIND.commit],
    onConnect: () => {
      if (!closed) status(true);
    },
    onDisconnect: () => {
      if (!closed) status(false);
    },
    onEvent(e) {
      const uri = eventUri(e);
      if (
        closed ||
        !uri ||
        !allowed.has(e.did) ||
        e.operation !== 'create' ||
        e.collection !== 'app.bsky.feed.post'
      )
        return;
      if (pending.size < 150) pending.set(uri, 0);
      schedule();
    },
  });
  stream.connect();
  return () => {
    closed = true;
    stream.close();
    clearTimeout(timer);
  };
}
