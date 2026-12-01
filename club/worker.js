// club/worker.js — club.mino.mobi. Serves the static site, plus:
//
//   /api/roster   the club's members (the Bluesky list + the owner) with each
//                 one's Spaces readiness: whose server runs Spaces, whose key
//                 has been published. Built here rather than in the browser
//                 because a PDS's /xrpc/_health sends no CORS header, and one
//                 cached answer beats every visitor asking every member's host.
//                 Cached 10 minutes. Public data only; no sign-in, no secrets.
//
// When Spaces reach beta this worker grows the club's sync: it will hold a space
// credential and pull each member's space repo. Until then it stores nothing.
import { CLUB, roster, readiness, pdsOf } from './club.js';

const API = 'https://public.api.bsky.app/xrpc';
const TTL = 600;

async function j(url, ms = 8000) {
  const r = await fetch(url, { signal: AbortSignal.timeout(ms), headers: { accept: 'application/json' } });
  if (!r.ok) throw new Error(`${r.status} from ${new URL(url).host}`);
  return r.json();
}

export async function buildRoster() {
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
  const docs = await Promise.all(dids.map((did) => (did.startsWith('did:web:') ? j(`https://${did.slice(8)}/.well-known/did.json`) : j(`https://plc.directory/${did}`)).catch((e) => ({ error: e.message }))));
  const hosts = new Map();
  for (const d of docs) { const p = pdsOf(d); if (p) hosts.set(p, null); }
  await Promise.all([...hosts.keys()].map(async (h) => hosts.set(h, await j(`${h.replace(/\/$/, '')}/xrpc/_health`, 6000).catch(() => null))));
  const members = dids.map((did, k) => {
    const p = profiles.get(did) || {}, doc = docs[k], pds = pdsOf(doc);
    const r = readiness(doc.error ? { error: doc.error } : { health: pds ? hosts.get(pds) : undefined, didDoc: doc });
    return { did, handle: p.handle || null, displayName: p.displayName || null, avatar: p.avatar || null, owner: did === CLUB.owner, host: pds ? new URL(pds).host : null, ...r };
  });
  return {
    club: { name: list?.name || CLUB.name, description: list?.description || '', list: CLUB.list },
    members,
    ready: members.filter((m) => m.state === 'ready').length,
    checkedAt: new Date().toISOString(),
  };
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    if (url.pathname === '/api/roster') {
      const cache = caches.default, key = new Request(url.origin + '/api/roster');
      let res = await cache.match(key);
      if (!res) {
        try {
          res = new Response(JSON.stringify(await buildRoster()), { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${TTL}` } });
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
