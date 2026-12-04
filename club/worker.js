// club/worker.js — club.mino.mobi. Serves the static site, plus:
//
//   GET  /api/club     the PUBLIC part only: the club's name, its members (the
//                      club's Bluesky list + its host, with names and avatars,
//                      all public already) and where its private space is.
//                      Cached 60 s.
//   POST /api/club     { token } → the whole club: current book, everyone's
//                      progress, every note. `token` is a DELEGATION TOKEN the
//                      signed-in member's own PDS minted for the club's space
//                      (via auth.mino.mobi). Redeeming it at the space host is
//                      the membership check: a stranger's is refused. Single-use,
//                      so each request brings its own. Never cached.
//   GET  /n/<did>/<rkey>  one note's page, for links shared on the public
//                      timeline: the app with a link card saying which chapter the
//                      note is about (from `?c=`, which the sharer chose to
//                      publish) and never a word of it. The page itself shows the
//                      note only to a member who has read that far.
//   GET  /card.png     the club's link card as a PNG (card.js, drawn with resvg):
//                      the club's name, how many are on its list, and the book
//                      and schedule IF the host published them (the public
//                      `listing` record). `?c=` adds a note link's chapter.
//   GET  /             the app, with a link card naming the book (when listed)
//                      and pointing og:image at /card.png.
//   POST /api/blob     { token, repo, cid, mime } → one picture or voice note
//                      from a member's repo in the space, verified against its
//                      CID. Media in a space is not on the public blob endpoint.
//
// Tokens travel in request bodies, never URLs, so they stay out of logs. The
// worker holds no session and stores nothing; it never writes. Posting happens
// in the browser, through the shared sign-in, into the poster's own space repo.
import { CLUB, SPACE, NSID, roster, pdsOf, parseNoteLink, validListing, milestones, schedulePoint, rangeName } from './club.js';
import { openReader, readClub, readBlob } from './space.js';
import { cardModel, cardSvg, SERIF } from './card.js';
import { Resvg, initWasm } from '@resvg/resvg-wasm';
import resvgWasm from '@resvg/resvg-wasm/index_bg.wasm';
import fontRegular from './fonts/CrimsonText-Regular.ttf';
import fontBold from './fonts/CrimsonText-Bold.ttf';
import fontItalic from './fonts/CrimsonText-Italic.ttf';
import fontMono from './fonts/JetBrainsMono-400.ttf';

const API = 'https://public.api.bsky.app/xrpc';
const TTL = 60;
const json = (body, status = 200, extra = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...extra } });

async function j(url, ms = 8000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms), headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`);
  return r.json();
}

/** The host's public listing (the book and schedule, by the host's choice), or null. */
async function readListing() {
  try {
    const pds = pdsOf(await j(`https://plc.directory/${CLUB.owner}`, 5000));
    if (!pds) return null;
    const r = await j(`${pds}/xrpc/com.atproto.repo.getRecord?repo=${encodeURIComponent(CLUB.owner)}&collection=${NSID.listing}&rkey=self`, 5000);
    return validListing(r.value, SPACE) ? r.value : null;
  } catch { return null; }    // none published (404), or the PDS is down: the card goes without
}

/** The roster with profiles: public data only. */
export async function buildRoster() {
  let cursor = '', items = [], list = null;
  do {
    const d = await j(`${API}/app.bsky.graph.getList?list=${encodeURIComponent(CLUB.list)}&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
    list = d.list; items.push(...(d.items || [])); cursor = d.cursor;
  } while (cursor && items.length < 2000);
  const listing = readListing();
  const dids = roster(items.map((i) => i.subject?.did));
  const profiles = new Map();
  for (let i = 0; i < dids.length; i += 25) {
    const d = await j(`${API}/app.bsky.actor.getProfiles?${dids.slice(i, i + 25).map((x) => 'actors=' + encodeURIComponent(x)).join('&')}`).catch(() => ({ profiles: [] }));
    for (const p of d.profiles || []) profiles.set(p.did, p);
  }
  return {
    club: { name: list?.name || CLUB.name, description: list?.description || '', list: CLUB.list, host: CLUB.owner, space: SPACE },
    listing: await listing,
    members: dids.map((did) => { const p = profiles.get(did) || {}; return { did, handle: p.handle || null, displayName: p.displayName || null, avatar: p.avatar || null, host: did === CLUB.owner }; }),
  };
}

// The space host answers a token it will not honour with these; the page
// shows "members only" for them rather than a raw error.
const DENIED = /space not found|not a member|forbidden|invalid.?delegation|already been used|expired/i;

async function privateClub(token) {
  const pub = await buildRoster();
  const reader = openReader(token);
  const club = await readClub(reader, pub.members.map((m) => m.did));
  return { ...pub, private: true, ...club, writers: undefined, checkedAt: new Date().toISOString() };
}

/** The public part, from the edge cache when it is fresh (the same entry GET /api/club serves). */
async function publicClub(origin, ctx) {
  const cache = caches.default, key = new Request(origin + '/api/club');
  let res = await cache.match(key);
  if (!res) {
    res = json({ ...(await buildRoster()), private: true, book: null, progress: [], notes: [], checkedAt: new Date().toISOString() }, 200, { 'cache-control': `public, max-age=${TTL}` });
    ctx.waitUntil(cache.put(key, res.clone()));
  }
  return res;
}

const today = () => new Date().toISOString().slice(0, 10);
/** Changes whenever the card would: a new listing, a new day, a new head count. */
function cardVersion(pub) {
  const s = `${pub.listing?.updatedAt || ''}|${today()}|${pub.members?.length || 0}`;
  let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 + s.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

let wasmReady = null;
async function renderCard(svg) {
  wasmReady ||= initWasm(resvgWasm);
  await wasmReady;
  const fontBuffers = [fontRegular, fontBold, fontItalic, fontMono].map((b) => new Uint8Array(b));
  return new Resvg(svg, { font: { fontBuffers, loadSystemFonts: false, defaultFontFamily: SERIF } }).render().asPng();
}

async function cardPng(url, ctx) {
  const cache = caches.default, key = new Request(url.toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  const pub = await (await publicClub(url.origin, ctx)).json();
  const c = parseInt(url.searchParams.get('c') || '', 10);
  const model = cardModel({ name: pub.club?.name || CLUB.name, readers: pub.members?.length || 0, book: pub.listing, today: today(), c: c > 0 && c < 10000 ? c : null });
  const png = await renderCard(cardSvg(model));
  const res = new Response(png, { headers: { 'content-type': 'image/png', 'cache-control': `public, max-age=${url.searchParams.has('v') ? 86400 : 3600}` } });
  ctx.waitUntil(cache.put(key, res.clone()));
  return res;
}

const attr = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** The app with its head rewritten: a link card, and <base href="/"> so a page served off `/` still finds its assets. */
async function withCard(req, url, env, { title, desc, image, alt, type = 'website', robots = false }) {
  const page = await env.ASSETS.fetch(new Request(url.origin + '/', { headers: req.headers }));
  const meta = `<base href="/"><meta name="description" content="${attr(desc)}"><meta property="og:type" content="${type}"><meta property="og:title" content="${attr(title)}"><meta property="og:description" content="${attr(desc)}"><meta property="og:url" content="${attr(url.origin + url.pathname + url.search)}"><meta property="og:image" content="${attr(image)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${attr(alt)}"><meta name="twitter:card" content="summary_large_image">${robots ? '<meta name="robots" content="noindex">' : ''}`;
  const res = new HTMLRewriter()
    .on('meta[name="description"], meta[property^="og:"], meta[name^="twitter:"]', { element(e) { e.remove(); } })
    .on('title', { element(e) { e.setInnerContent(title); } })
    .on('head', { element(e) { e.prepend(meta, { html: true }); } })
    .transform(page);
  return new Response(res.body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}

/** What the card says, as words, for crawlers and screen readers. */
function cardWords(pub) {
  const name = pub.club?.name || CLUB.name, b = pub.listing;
  if (!b) return { title: `${name} · a book club on Bluesky`, desc: 'A private book club on Bluesky: read to a shared schedule; each stretch\'s discussion opens once you\'ve read it.', alt: `${name}, a book club on Bluesky` };
  const { next } = schedulePoint(b.schedule, today());
  const st = next && milestones(b).find((s) => s.end === next.chapter);
  const when = st ? ` Next: ${rangeName(b, st.start, st.end)}, by ${st.by}.` : '';
  return {
    title: `${name} is reading ${b.title}`,
    desc: `${b.title}${b.author ? ` by ${b.author}` : ''}, ${b.chapters} chapters, ${(b.schedule || []).length} deadlines.${when} Members only; each stretch's discussion opens once you've read it.`,
    alt: `${b.title}${b.author ? ` by ${b.author}` : ''}: the reading schedule as a road, ${(b.schedule || []).map((m) => `chapter ${m.chapter} by ${m.by}`).join(', ')}`,
  };
}

async function homePage(req, url, env, ctx) {
  const pub = await (await publicClub(url.origin, ctx)).json().catch(() => ({}));
  const w = cardWords(pub);
  return withCard(req, url, env, { ...w, image: `${url.origin}/card.png?v=${cardVersion(pub)}` });
}

/** The app at /n/<did>/<rkey>: a card that spoils nothing, only the chapter the sharer put in the link. */
async function notePage(req, url, env, ctx) {
  const pub = await (await publicClub(url.origin, ctx)).json().catch(() => ({}));
  const name = pub.club?.name || CLUB.name;
  const c = parseInt(url.searchParams.get('c') || '', 10);
  const where = c > 0 && c < 10000 ? `chapter ${c}` : null;
  const title = where ? `Spoilers through ${where} · ${name}` : `A note in ${name}`;
  const desc = `A discussion in the book club's private space${pub.listing ? ` on ${pub.listing.title}` : ''}${where ? `, about ${where} and everything before it` : ''}. Members who have read that far can open it; nobody else sees a word.`;
  return withCard(req, url, env, { title, desc, type: 'article', robots: true, alt: `${title}: a locked note in a book club`, image: `${url.origin}/card.png?v=${cardVersion(pub)}${where ? `&c=${c}` : ''}` });
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname === '/api/club' && req.method === 'GET') {
      try { return await publicClub(url.origin, ctx); } catch (e) { return json({ error: String(e.message || e) }, 502); }
    }
    if (url.pathname === '/card.png' && req.method === 'GET') {
      try { return await cardPng(url, ctx); } catch (e) { return json({ error: String(e.message || e) }, 502); }
    }
    if ((url.pathname === '/' || url.pathname === '/index.html') && req.method === 'GET') {
      try { return await homePage(req, url, env, ctx); } catch { return env.ASSETS.fetch(req); }
    }
    if ((url.pathname === '/api/club' || url.pathname === '/api/blob') && req.method === 'POST') {
      let body;
      try { body = await req.json(); } catch { return json({ error: 'expected JSON' }, 400); }
      if (typeof body?.token !== 'string' || body.token.length < 20 || body.token.length > 8000) return json({ error: 'a delegation token is required' }, 400);
      try {
        if (url.pathname === '/api/club') return json(await privateClub(body.token), 200, { 'cache-control': 'no-store' });
        const { repo, cid } = body;
        if (!/^did:(plc|web):[a-zA-Z0-9._:%-]+$/.test(repo || '') || !/^b[a-z2-7]{20,}$/.test(cid || '')) return json({ error: 'repo and cid are required' }, 400);
        const bytes = await readBlob(openReader(body.token), repo, cid);
        const mime = /^(image|audio)\/[a-z0-9.+-]+$/i.test(body.mime || '') ? body.mime : 'application/octet-stream';
        return new Response(bytes, { headers: { 'content-type': mime, 'cache-control': 'private, max-age=3600', 'x-content-type-options': 'nosniff' } });
      } catch (e) {
        const msg = String(e?.message || e);
        return json({ error: DENIED.test(msg) ? 'members only' : msg, detail: msg.slice(0, 200) }, DENIED.test(msg) ? 403 : 502);
      }
    }
    if (req.method === 'GET' && parseNoteLink(url.pathname)) return notePage(req, url, env, ctx);
    return env.ASSETS.fetch(req);
  },
};
