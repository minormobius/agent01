// club/space.js — the club's private space, read the way a sync service reads it.
// Worker-side (bundled by wrangler with @atproto/lex-space); node runs it too.
//
// The club lives in a MEMBER SPACE (atproto Spaces, public beta 2026-12-01):
//   at:space/<host DID>/com.minomobi.club.space/<SKEY>
// Each member's book/progress/note records sit in THEIR OWN repo in that space,
// on their own PDS. Nothing is public: reading anyone else's records takes a
// space credential, which the space host (the host's PDS) issues in exchange for
// a DELEGATION TOKEN minted by a member's own PDS for the signed-in member.
//
// Delegation tokens are SINGLE-USE (a second exchange is refused: "delegation
// token has already been used"), so every request to the worker carries a fresh
// one and the worker keeps nothing between requests.
//
// So the worker never holds a session. A signed-in member's page asks its PDS
// (through auth.mino.mobi) for a delegation token and hands it here; the token
// proves membership (the space host refuses a stranger's: "Space not found"),
// and the reader uses it to read every writer's repo. Writers who are not on the
// roster are ignored, exactly as with public records: anyone can write into a
// space repo of their own, but only the roster's are gathered.
// ── workerd: Request refuses redirect:'error' ────────────────────────────────
// @atproto-labs/did-resolver (and its fetch helpers) build
// `new Request(url, { redirect: 'error' })`, and workerd throws on CONSTRUCTING
// that ("Invalid redirect value, must be one of follow or manual"), before any
// fetch is called, so no fetch wrapper can reach it. Found by running this
// module in workerd (wrangler dev); node accepts it, which is why node tests
// passed. Where (and only where) the runtime refuses, Request is replaced by a
// subclass that maps 'error' to 'manual'. A 3xx then fails the libraries' own
// response-must-be-OK checks, which is what 'error' meant.
(() => {
  try { new Request('https://example.invalid/', { redirect: 'error' }); return; } catch { /* workerd */ }
  const Base = globalThis.Request;
  const fix = (init) => (init && init.redirect === 'error' ? { ...init, redirect: 'manual' } : init);
  globalThis.Request = class Request extends Base {
    constructor(input, init) { super(input, fix(init)); }
  };
})();

import { l } from '@atproto/lex';
import { SpaceReader } from '@atproto/lex-space';
import { CLUB, SPACE, SPACE_TYPE, NSID, assemble } from './club.js';

// The space type, as the SDK wants it. Collections are left undeclared on
// purpose: club.js validates records itself (validBook/validNote/...), and the
// SDK's per-record `valid` flag would only restate that.
export const clubSpace = l.space('any', SPACE_TYPE, []);

const WANT = new Set([NSID.book, NSID.note, NSID.progress]);   // not `listing`: that one is public, in the host's own repo

/**
 * fetch, made safe for Cloudflare Workers. The SDK's DID resolver asks for
 * `redirect: 'error'`, which workerd refuses outright ("Invalid redirect value,
 * must be one of follow or manual"); found by running this module in workerd
 * (wrangler dev), not in node, where it works. 'manual' plus refusing any 3xx
 * is what 'error' means.
 */
export function workerFetch(input, init) {
  const wantsError = init?.redirect === 'error' || (input instanceof Request && input.redirect === 'error');
  if (!wantsError) return fetch(input, init);
  const req = new Request(input, { ...init, redirect: 'manual' });
  return fetch(req).then((res) => {
    if (res.status >= 300 && res.status < 400) throw new TypeError(`unexpected redirect from ${new URL(req.url).host}`);
    return res;
  });
}

/** A reader over the club's space, credentialed by `token`. */
export function openReader(token, { space = SPACE, didResolver, fetch: f = workerFetch } = {}) {
  return SpaceReader.openSpace(clubSpace, space, {
    delegationTokenProvider: async () => token,
    fetch: f,
    ...(didResolver ? { didResolver } : {}),
  });
}

/**
 * Every roster member's club records in the space, assembled (current book,
 * progress, notes; see club.js `assemble`). `members` is the roster (list +
 * host). Throws when the token does not grant access.
 */
export async function readClub(reader, members, { space = SPACE, owner = CLUB.owner } = {}) {
  await reader.authorize();
  const roster = new Set(members);
  const books = [], progress = [], notes = [];
  const writers = [];
  // a writer entry is { repo, repoRev, data, … }; a removed one carries no repoRev
  for await (const w of reader.writers()) if (w.repoRev && !String(w.$type || '').endsWith('#repoRemoved') && roster.has(w.repo)) writers.push(w.repo);
  await Promise.all(writers.map(async (repo) => {
    for await (const r of reader.records({ repo })) {
      if (!WANT.has(r.collection)) continue;
      const item = { did: repo, uri: `${space}/${repo}/${r.collection}/${r.rkey}`, value: r.value };
      if (r.collection === NSID.book) { if (repo === owner) books.push(item); }
      else if (r.collection === NSID.progress) progress.push(item);
      else notes.push(item);
    }
  }));
  return { ...assemble({ members, books, progress, notes }), writers };
}

/** A blob referenced by a member's records in the space, verified against its CID. */
export async function readBlob(reader, repo, cid) {
  const { body } = await reader.getBlob({ repo, cid });
  return body;
}
