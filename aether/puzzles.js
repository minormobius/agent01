import { hash } from './edition.js';
const ordered = (items, key) => items.slice().sort((a, b) => hash(key + a.uri) - hash(key + b.uri));
const safe = (p) =>
  p?.record &&
  ![...(p.labels || []), ...(p.author.labels || [])].some((l) =>
    ['!hide', '!warn', '!no-unauthenticated', 'porn', 'sexual', 'nudity', 'graphic-media'].includes(
      l.val,
    ),
  );
const postLink = (p) =>
  'https://bsky.app/profile/' + encodeURIComponent(p.author.handle) + '/post/' + p.uri.split('/').pop();

// Keep only connected, readable paths. An unavailable parent must never
// turn its children's replies into invented replies to the grandparent.
export function labyrinth(tree, day) {
  const nodes = [];
  function descend(t, parent) {
    const p = t.post;
    if (!safe(p) || !p.record.text?.trim() || (parent && p.record.reply?.parent.uri !== parent.uri))
      return [];
    const node = {
      uri: p.uri,
      text: p.record.text.trim(),
      handle: p.author.handle,
      url: postLink(p),
      parent: parent?.uri,
    };
    nodes.push(node);
    const paths = (t.replies || []).map((child) => descend(child, node));
    return [
      node,
      ...(paths.sort(
        (a, b) => b.length - a.length || String(a[0]?.uri).localeCompare(String(b[0]?.uri)),
      )[0] || []),
    ];
  }
  const path = descend(tree).reverse();
  if (path.length < 2 || nodes.length < 3) return null;
  const rounds = path.slice(0, -1).map((leaf, i) => {
    const answer = path[i + 1];
    const key = day + leaf.uri;
    const seen = new Set([leaf.text, answer.text]);
    const decoys = ordered(nodes, key)
      .filter((n) => {
        if (seen.has(n.text)) return false;
        seen.add(n.text);
        return true;
      })
      .slice(0, 2);
    const choices = ordered([answer, ...decoys], key + 'doors').map((n) => ({
      ...n,
      context: nodes.find((q) => q.uri === n.parent)?.text,
    }));
    return { leaf, choices, index: choices.findIndex((n) => n.uri === answer.uri) };
  });
  if (rounds.some((r) => r.choices.length < 2)) return null;
  return { rounds, root: path.at(-1), date: day };
}

export function scenes(digest, posts) {
  const ready = new Map(posts.filter(safe).map((p) => [p.uri, p]));
  const prints = [],
    authors = new Set();
  for (const s of ordered(digest.scenes || [], digest.date)) {
    const p = ready.get(s.uri);
    if (
      !p ||
      !s.thumb?.startsWith('https://cdn.bsky.app/img/feed_thumbnail/') ||
      !s.fullsize?.startsWith('https://cdn.bsky.app/img/feed_fullsize/')
    )
      continue;
    const image = (p.embed?.media || p.embed)?.images?.find((im) => im.thumb === s.thumb);
    if (!image || prints.some((q) => q.thumb === s.thumb)) continue;
    prints.push({
      thumb: s.thumb,
      fullsize: s.fullsize,
      alt: image.alt?.slice(0, 350) || '',
      handle: p.author.handle,
      url: postLink(p),
    });
  }
  const distinct = prints.filter((p) => !authors.has(p.handle) && authors.add(p.handle));
  return [...distinct, ...prints.filter((p) => !distinct.includes(p))].slice(0, 6);
}

async function get(url) {
  const r = await fetch(url, { signal: AbortSignal.timeout(9000) });
  if (!r.ok) throw Error('Source returned ' + r.status);
  return r.json();
}
const bisk = (file) => get('https://bisk.mino.mobi/data/' + file + '.json');
const appview = (method, q) => get('https://public.api.bsky.app/xrpc/app.bsky.feed.' + method + '?' + q);
export const latest = () => bisk('latest');

async function excavate(digest) {
  const uri = digest.delver?.atUri;
  if (!uri) return null;
  const { thread } = await appview(
    'getPostThread',
    new URLSearchParams({ uri, depth: 20, parentHeight: 0 }),
  );
  return labyrinth(thread, digest.date);
}
async function prints(digest) {
  const uris = [...new Set((digest.scenes || []).map((s) => s.uri))].slice(0, 50);
  const batches = [];
  for (let i = 0; i < uris.length; i += 25) {
    const q = new URLSearchParams();
    for (const uri of uris.slice(i, i + 25)) q.append('uris', uri);
    batches.push(
      appview('getPosts', q)
        .then((d) => d.posts)
        .catch(() => []),
    );
  }
  return scenes(digest, (await Promise.all(batches)).flat());
}

export async function issue(digest, previous) {
  const { date, postCount, weather } = digest;
  const [mine, images] = await Promise.all([excavate(digest).catch(() => null), prints(digest)]);
  const paper = {
    date,
    postCount,
    weather: weather?.label,
    words: weather?.distinctive?.map((s) => s.word) || [],
    mine,
    images,
    sceneDate: date,
  };
  // Thin days can borrow a complete puzzle from a labelled back issue.
  if (!mine || images.length < 6) {
    const past = new Date(date + 'T00:00:00Z');
    past.setUTCDate(past.getUTCDate() - 1);
    const old =
      previous ||
      (await bisk(past.toISOString().slice(0, 10))
        .then(async (d) => ({
          mine: mine ? null : await excavate(d).catch(() => null),
          images: images.length >= 6 ? [] : await prints(d),
          sceneDate: d.date,
        }))
        .catch(() => null));
    paper.mine ??= old?.mine;
    if (images.length < 6 && old?.images?.length === 6) {
      paper.images = old.images;
      paper.sceneDate = old.sceneDate;
    }
  }
  return paper;
}
