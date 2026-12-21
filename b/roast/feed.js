// feed.js — one year of an account, from public endpoints. Browser and node.
//
// Posts come from app.bsky.feed.getAuthorFeed (posts_with_replies), because it
// is the one read that carries like counts WITH the posts. The repo has no
// counts at all: a like is someone else's record. Paging back through a year
// is one call per 100 posts (a 20-a-day account: ~70 calls).
//
// Likes GIVEN come from the account's own repo (listRecords on
// app.bsky.feed.like, newest first), stopping at the year's start. Capped,
// since a heavy liker has tens of thousands, and the cap is reported (`5,000+`).

const API = 'https://public.api.bsky.app/xrpc';
export const MAX_FEED_PAGES = 250;    // 25k posts in a year is plenty
export const MAX_LIKE_PAGES = 250;    // 25k likes, then "25,000+"

async function get(url, signal, tries = 4) {
  for (let i = 0; ; i++) {
    const r = await fetch(url, { signal });
    if (r.ok) return r.json();
    if (i + 1 >= tries || !(r.status === 429 || r.status >= 500)) {
      const body = await r.json().catch(() => ({}));
      throw new Error(body.message || `${r.status} from ${new URL(url).host}`);
    }
    await new Promise((res) => setTimeout(res, 600 * 2 ** i));
  }
}

const did = (uri) => String(uri || '').split('/')[2] || null;

/** One feed item → a normalised post, or null for a repost / pin / someone else's post. */
export function normalise(item, self) {
  if (item.reason) return null;                              // reposts and the pinned slot
  const p = item.post, rec = p?.record || {};
  if (!p || p.author?.did !== self) return null;
  const embed = rec.embed || {};
  const types = [embed.$type, embed.media?.$type].filter(Boolean).join(' ');
  const parentUri = rec.reply?.parent?.uri || null;
  const at = Date.parse(rec.createdAt || p.indexedAt);
  const indexed = Date.parse(p.indexedAt || rec.createdAt);
  return {
    uri: p.uri,
    text: rec.text || '',
    at: Number.isFinite(indexed) && indexed < at ? indexed : at,   // a future-dated createdAt reads at index time
    likes: Math.max(0, p.likeCount || 0),
    reposts: Math.max(0, p.repostCount || 0),
    replies: Math.max(0, p.replyCount || 0),
    quotes: Math.max(0, p.quoteCount || 0),
    isReply: !!parentUri,
    parentUri,
    parentDid: did(parentUri),
    parentHandle: item.reply?.parent?.author?.handle || null,
    hasMedia: /images|video|gallery/.test(types),
    isQuote: /record/.test(types),
  };
}

/**
 * The year's posts and reposts. onPage({ posts, reposts, oldest }) after each page.
 * Returns { posts, reposts, truncated }.
 */
export async function yearOfPosts(actor, self, year, { signal, onPage } = {}) {
  const start = Date.UTC(year, 0, 1), end = Date.UTC(year + 1, 0, 1);
  const posts = [], seen = new Set();
  let reposts = 0, cursor = '', pages = 0, oldest = Infinity;
  while (pages < MAX_FEED_PAGES) {
    const d = await get(`${API}/app.bsky.feed.getAuthorFeed?actor=${encodeURIComponent(actor)}&filter=posts_with_replies&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`, signal);
    pages++;
    for (const item of d.feed || []) {
      if (item.reason?.$type === 'app.bsky.feed.defs#reasonPin') continue;
      const sortAt = Date.parse(item.reason?.indexedAt || item.post?.indexedAt);
      if (Number.isFinite(sortAt)) oldest = Math.min(oldest, sortAt);
      if (item.reason?.$type === 'app.bsky.feed.defs#reasonRepost') { if (sortAt >= start && sortAt < end) reposts++; continue; }
      const p = normalise(item, self);
      if (p && p.at >= start && p.at < end && !seen.has(p.uri)) { seen.add(p.uri); posts.push(p); }
    }
    onPage?.({ posts: posts.length, reposts, oldest });
    cursor = d.cursor;
    if (!cursor || !(d.feed || []).length || oldest < start) return { posts, reposts, truncated: false };
  }
  return { posts, reposts, truncated: true };
}

/** Likes the account gave this year, counted from its own repo. { n, capped } */
export async function likesGiven(pdsUrl, self, year, { signal } = {}) {
  const start = Date.UTC(year, 0, 1), end = Date.UTC(year + 1, 0, 1);
  let n = 0, cursor = '';
  for (let page = 0; page < MAX_LIKE_PAGES; page++) {
    const d = await get(`${pdsUrl}/xrpc/com.atproto.repo.listRecords?repo=${encodeURIComponent(self)}&collection=app.bsky.feed.like&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`, signal);
    const recs = d.records || [];
    for (const r of recs) {
      const t = Date.parse(r.value?.createdAt);
      if (t >= start && t < end) n++;
    }
    const last = Date.parse(recs.at(-1)?.value?.createdAt);
    cursor = d.cursor;
    if (!cursor || !recs.length || last < start) return { n, capped: false };
  }
  return { n, capped: true };
}
