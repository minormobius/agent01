// AppView wraps a quote an extra time if the quoting post also has media.
// A quoted view uses value/embeds instead of the outer post's record/embed.
export function parts(post, visible) {
  const embed = post?.embed || post?.record?.embed;
  const media = embed?.media || embed;
  const record = embed?.record?.record || embed?.record;
  let quote;
  if (record?.author && record.value && record.uri?.includes('/app.bsky.feed.post/')) {
    const inner = { ...record, record: record.value, embed: record.embeds?.[0] };
    if (visible(inner)) quote = inner;
  }
  return { media, quote, record };
}

export function previewOf(p, visible) {
  const { media, quote } = parts(p, visible);
  const inner = parts(quote, visible).media;
  const picture = (m) => m?.images?.[0]?.thumb || m?.thumbnail || m?.external?.thumb;
  const video = !!(media?.playlist || inner?.playlist);
  return {
    thumbnail: picture(media) || picture(inner),
    text: [p?.record.text, media?.external?.title, quote?.record.text || inner?.external?.title]
      .filter(Boolean)
      .join(' · '),
    caption: [
      video ? '▶︎ Video' : media?.external ? '↗ Website' : '',
      quote ? '❝ @' + quote.author.handle : '',
    ]
      .filter(Boolean)
      .join('   '),
  };
}

export function webAddress(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value)) return null;
  try {
    const u = new URL(value);
    if (u.username || u.password) return null;
    return u;
  } catch {
    return null;
  }
}

// Use the provider's published player URL when the shared URL is a watch page.
export function tileAddress(u) {
  if (!u || u.protocol !== 'https:') return null;
  const host = u.hostname.replace(/^(www\.|m\.)/, '');
  const [, kind, slug] = u.pathname.split('/');
  let video;
  if (host === 'youtu.be') video = kind;
  if (host === 'youtube.com')
    video =
      kind === 'watch'
        ? u.searchParams.get('v')
        : ['shorts', 'live', 'embed'].includes(kind)
          ? slug
          : null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(video || '')) return 'https://www.youtube-nocookie.com/embed/' + video;
  if (host === 'vimeo.com' && /^\d+$/.test(kind)) return 'https://player.vimeo.com/video/' + kind;
  return u.href;
}
