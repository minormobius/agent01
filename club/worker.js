// club/worker.js — club.mino.mobi. Serves the static site, plus:
//
//   /api/club   the club, assembled: the members (the club's Bluesky list + its
//               host), the host's current book, and every member's progress and
//               notes on it. Read straight from each member's own repo with
//               listRecords (public, unauthenticated); records from anyone not
//               on the roster are never gathered. Cached 60 s; ?fresh=1 skips the
//               cache (the page asks for that right after you post).
//
// The worker never writes. Posting happens in the browser, through the shared
// sign-in (auth.mino.mobi), into the poster's own repo.
import { CLUB, NSID, roster, pdsOf, assemble } from './club.js';

const API = 'https://public.api.bsky.app/xrpc';
const TTL = 60;
const MAX_PAGES = 20;                      // 2,000 records per member per collection

async function j(url, ms = 8000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms), headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`);
  return r.json();
}

async function listAll(pds, did, collection) {
  const out = [];
  let cursor = '';
  for (let page = 0; page < MAX_PAGES; page++) {
    const d = await j(`${pds.replace(/\/$/, '')}/xrpc/com.atproto.repo.listRecords?repo=${encodeURIComponent(did)}&collection=${collection}&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`).catch(() => null);
    if (!d) break;
    for (const r of d.records || []) out.push({ did, uri: r.uri, value: r.value });
    cursor = d.cursor;
    if (!cursor || !(d.records || []).length) break;
  }
  return out;
}

export async function buildClub() {
  let cursor = '', items = [], list = null;
  do {
    const d = await j(`${API}/app.bsky.graph.getList?list=${encodeURIComponent(CLUB.list)}&limit=100${cursor ? '&cursor=' + encodeURIComponent(cursor) : ''}`);
    list = d.list; items.push(...(d.items || [])); cursor = d.cursor;
  } while (cursor && items.length < 2000);
  const dids = roster(items.map((i) => i.subject?.did));
  const profiles = new Map();
  for (let i = 0; i < dids.length; i += 25) {
    const d = await j(`${API}/app.bsky.actor.getProfiles?${dids.slice(i, i + 25).map((x) => 'actors=' + encodeURIComponent(x)).join('&')}`).catch(() => ({ profiles: [] }));
    for (const p of d.profiles || []) profiles.set(p.did, p);
  }
  const pds = await Promise.all(dids.map((did) => (did.startsWith('did:web:') ? j(`https://${did.slice(8)}/.well-known/did.json`) : j(`https://plc.directory/${did}`)).then(pdsOf).catch(() => null)));
  const books = [], progress = [], notes = [];
  await Promise.all(dids.map(async (did, k) => {
    if (!pds[k]) return;
    const [b, p, n] = await Promise.all([
      did === CLUB.owner ? listAll(pds[k], did, NSID.book) : [],
      listAll(pds[k], did, NSID.progress),
      listAll(pds[k], did, NSID.note),
    ]);
    books.push(...b); progress.push(...p); notes.push(...n);
  }));
  const club = assemble({ members: dids, books, progress, notes });
  return {
    club: { name: list?.name || CLUB.name, description: list?.description || '', list: CLUB.list, host: CLUB.owner },
    // pds rides along so the page can fetch a member's pictures and voice notes from where they live
    members: dids.map((did, k) => { const p = profiles.get(did) || {}; return { did, handle: p.handle || null, displayName: p.displayName || null, avatar: p.avatar || null, host: did === CLUB.owner, pds: pds[k] || null }; }),
    ...club,
    checkedAt: new Date().toISOString(),
  };
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname === '/api/club') {
      const cache = caches.default, key = new Request(url.origin + '/api/club');
      let res = url.searchParams.has('fresh') ? null : await cache.match(key);
      if (!res) {
        try {
          res = new Response(JSON.stringify(await buildClub()), { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${TTL}` } });
          ctx.waitUntil(cache.put(key, res.clone()));
        } catch (e) {
          return new Response(JSON.stringify({ error: String(e.message || e) }), { status: 502, headers: { 'content-type': 'application/json' } });
        }
      }
      return res;
    }
    return env.ASSETS.fetch(req);
  },
};
