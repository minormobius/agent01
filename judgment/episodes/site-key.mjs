// A site is the URL the person posted, normalised: minomobi.com folds into mino.mobi, www and
// index.html drop, query and hash drop. Each page is its own site (the person counts the pages of a
// series separately). Truncated display text ("temperley-li...") is not a URL and is dropped.
export const siteKey = (u) => {
  if (!u || /\.\.\.$|…/.test(u) || /bsky\.app/i.test(u)) return null;
  let x; try { x = new URL(u.startsWith('http') ? u : 'https://' + u); } catch { return null; }
  const h = x.hostname.replace(/^www\./, '').replace(/minomobi\.com$/i, 'mino.mobi').toLowerCase();
  if (!/(^|\.)mino\.mobi$/.test(h)) return null;
  const p = x.pathname.replace(/index\.html?$/i, '').replace(/\/+$/, '').toLowerCase();
  return h + p;
};
