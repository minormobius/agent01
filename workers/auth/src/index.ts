/**
 * mino-auth — Shared OAuth BFF for *.mino.mobi sites.
 *
 * Handles ATProto OAuth (PKCE + DPoP + PAR + private_key_jwt)
 * and proxies DPoP-bound PDS operations for static frontends.
 */

import { startOAuth, handleOAuthCallback, refreshOAuthToken } from './oauth/flow.js';
import { getClientPublicJWK } from './oauth/keypair.js';
import { createDPoPProof, deserializeDPoPKeyPair } from './oauth/jwt.js';
import { METADATA_SCOPE } from './oauth/scope.js';

export interface Env {
  DB: D1Database;
  OAUTH_CLIENT_ID: string;
}

// --- Origin allowlist ---

// Sites that authenticate through this worker. The `*.mino.mobi` wildcard
// check below covers anything we forget, but list explicit origins so a
// reader can see who's actually using the worker.
const ALLOWED_ORIGINS = [
  'https://minomobi.com',
  'https://www.minomobi.com',
  'https://mino.mobi',
  'https://mega.mino.mobi',
  'https://bakery.mino.mobi',
  'https://b.mino.mobi',
  'https://photo.mino.mobi',
  'https://labglass.minomobi.com',
  'https://zoom.mino.mobi',
  'https://g.mino.mobi',
  'https://read.mino.mobi',
  'https://cards.mino.mobi',
  'https://wave.mino.mobi',
  'https://wiki.mino.mobi',
  'https://music.mino.mobi',
  'https://sweat.mino.mobi',
  'https://answers.mino.mobi',
  'https://org.mino.mobi',
  'https://cluster.mino.mobi',
  'https://os.mino.mobi',
  'https://games.mino.mobi',
  'https://io.mino.mobi',
  'https://hoop.mino.mobi',
  'https://aub.mino.mobi',
  'https://rant.mino.mobi',
  'https://farm.mino.mobi',
  'https://farm-next.mino.mobi',   // the testing table — petition experiments, same save, same scopes
  'https://loop.mino.mobi',
  'https://cad.mino.mobi',         // the browser CAD — saves parts to the designer's own repo
  'https://club.mino.mobi',        // the book club — books, progress and chapter notes in each member's repo
  'https://parts.mino.mobi',       // communities of CAD parts — mounted at cad.mino.mobi/parts/ today (zone domain ceiling); kept for the day it gets its own host
];

function isAllowedOrigin(origin: string | null): boolean {
  if (!origin) return false;
  if (ALLOWED_ORIGINS.includes(origin)) return true;
  // Wildcard: any *.mino.mobi
  try {
    const url = new URL(origin);
    return url.hostname.endsWith('.mino.mobi') || url.hostname === 'mino.mobi' || url.hostname === 'minomobi.com';
  } catch {
    return false;
  }
}

function corsHeaders(origin: string | null): Record<string, string> {
  const allowed = isAllowedOrigin(origin) ? origin! : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowed,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Credentials': 'true',
    'Access-Control-Max-Age': '86400',
  };
}

function jsonResponse(data: unknown, status = 200, origin: string | null = null): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(origin),
    },
  });
}

function errorResponse(message: string, status = 400, origin: string | null = null): Response {
  return jsonResponse({ error: message }, status, origin);
}

// --- Session helpers ---

const SESSION_TTL_DAYS = 30;

// Name of the cross-subdomain SSO cookie. Scoped to .mino.mobi so a session
// minted on any one site (e.g. the homepage) is recognised on every *.mino.mobi
// subdomain without a re-login. The cookie is the SSO transport; the Bearer
// header (localStorage token) remains as a fallback for the same-origin site
// that just logged in and for any origin outside the .mino.mobi registrable
// domain (e.g. labglass.minomobi.com), which the cookie can't reach.
const SESSION_COOKIE = 'mino_session';

function generateSessionToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function getCookie(request: Request, name: string): string | null {
  const header = request.headers.get('Cookie');
  if (!header) return null;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() === name) return part.slice(eq + 1).trim();
  }
  return null;
}

// Bearer header first (the site that just logged in, and cross-registrable-domain
// origins), then the .mino.mobi SSO cookie (every other subdomain).
function getSessionToken(request: Request): string | null {
  const auth = request.headers.get('Authorization');
  if (auth?.startsWith('Bearer ')) return auth.slice(7);
  return getCookie(request, SESSION_COOKIE);
}

function sessionCookie(token: string): string {
  const maxAge = SESSION_TTL_DAYS * 24 * 60 * 60;
  return `${SESSION_COOKIE}=${token}; Domain=.mino.mobi; Path=/; Max-Age=${maxAge}; Secure; HttpOnly; SameSite=Lax`;
}

function clearedSessionCookie(): string {
  return `${SESSION_COOKIE}=; Domain=.mino.mobi; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=Lax`;
}

async function getSession(db: D1Database, token: string): Promise<{
  sessionId: string; did: string; handle: string; pdsUrl: string; oauthScope: string | null;
} | null> {
  const row = await db.prepare(
    `SELECT session_id, did, handle, pds_url, oauth_scope
     FROM sessions WHERE session_id = ? AND expires_at > datetime('now')`
  ).bind(token).first();
  if (!row) return null;
  return {
    sessionId: row.session_id as string,
    did: row.did as string,
    handle: row.handle as string,
    pdsUrl: row.pds_url as string,
    oauthScope: row.oauth_scope as string | null,
  };
}

// --- Get a usable PDS access token for proxied operations ---

// Cached in the session row until a minute before it expires (see
// refreshOAuthToken: refreshing per request is what used to kill sessions).
// `force` after a PDS says the token is bad.
async function getPdsAccessToken(env: Env, sessionId: string, force = false): Promise<{
  accessToken: string;
  did: string;
  pdsUrl: string;
  dpopKeyPair: { privateKey: CryptoKey; publicJWK: JsonWebKey };
} | null> {
  return refreshOAuthToken(env, sessionId, { force });
}

// --- Router ---

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const origin = request.headers.get('Origin');

    // CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(origin) });
    }

    try {
      // --- Client metadata (dynamic) ---
      if (path === '/client-metadata.json' && request.method === 'GET') {
        return await handleClientMetadata(env);
      }

      // --- OAuth flow ---
      if (path === '/oauth/start' && request.method === 'POST') {
        return await handleOAuthStart(request, env, origin);
      }
      if (path === '/oauth/callback' && request.method === 'GET') {
        return await handleCallback(request, env);
      }

      // --- Session management ---
      if (path === '/api/me' && request.method === 'GET') {
        return await handleGetMe(request, env, origin);
      }
      if (path === '/api/refresh' && request.method === 'POST') {
        return await handleRefresh(request, env, origin);
      }
      if (path === '/api/logout' && request.method === 'POST') {
        return await handleLogout(request, env, origin);
      }

      // --- PDS proxy ---
      if (path.startsWith('/pds/') && (request.method === 'POST' || request.method === 'GET')) {
        return await handlePdsProxy(request, env, path, origin);
      }

      // --- Health ---
      if (path === '/health') {
        return jsonResponse({ ok: true, service: 'mino-auth' });
      }

      return errorResponse('Not found', 404, origin);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Internal error';
      console.error('Request error:', message);
      return errorResponse(message, 500, origin);
    }
  },
};

// --- Route handlers ---

async function handleClientMetadata(env: Env): Promise<Response> {
  const publicJWK = await getClientPublicJWK(env.DB);
  const clientId = env.OAUTH_CLIENT_ID || 'https://auth.mino.mobi/client-metadata.json';

  const metadata = {
    client_id: clientId,
    client_name: 'mino.mobi',
    client_uri: 'https://auth.mino.mobi',
    redirect_uris: ['https://auth.mino.mobi/oauth/callback'],
    // The ceiling of everything any site can request. This is the enumerated
    // union of every collection written across the repo (see oauth/scope.ts),
    // plus transition:generic for the grandfathered sites (fluoddity, mmo) that
    // still ask for it by name. Logins MINT the narrower UNIFIED_SCOPE (no
    // transition:generic) by default; the auth server only grants what's
    // declared here, so this must remain a superset. (io.ticket is included
    // via WRITE_COLLECTIONS in scope.ts for the atproto tracker portal.)
    scope: METADATA_SCOPE,
    grant_types: ['authorization_code', 'refresh_token'],
    response_types: ['code'],
    token_endpoint_auth_method: 'private_key_jwt',
    token_endpoint_auth_signing_alg: 'ES256',
    dpop_bound_access_tokens: true,
    application_type: 'web',
    jwks: {
      keys: [publicJWK],
    },
  };

  return new Response(JSON.stringify(metadata, null, 2), {
    headers: {
      'Content-Type': 'application/json',
      // 60s, not an hour. This document is the scope ceiling, and authorization
      // servers (plus Cloudflare's own edge) cache it by this header — so an
      // hour meant: ship a new lexicon, deploy correctly, and watch logins keep
      // failing with `invalid_scope` for up to an hour afterwards, on a worker
      // whose live response already contained the collection. That is exactly
      // how the 2026-07-29 recovery looked: three of the four broken sites came
      // back immediately and the fourth stayed broken against a stale copy.
      // The document is ~3 KB and fetched about once per login flow per AS;
      // there is nothing to protect with a long TTL.
      'Cache-Control': 'public, max-age=60',
      'Access-Control-Allow-Origin': '*',
    },
  });
}

async function handleOAuthStart(request: Request, env: Env, origin: string | null): Promise<Response> {
  const body = await request.json() as { handle?: string; origin?: string; returnTo?: string; scope?: string };
  const handle = body.handle;
  if (!handle) return errorResponse('handle is required', 400, origin);

  // Origin from request body (the site initiating login) or from Origin header
  const requestOrigin = body.origin || origin;
  if (!requestOrigin || !isAllowedOrigin(requestOrigin)) {
    return errorResponse('Origin not allowed', 403, origin);
  }

  const result = await startOAuth(env, handle, requestOrigin, body.returnTo, body.scope);
  return jsonResponse(result, 200, origin);
}

async function handleCallback(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const error = url.searchParams.get('error');

  if (error) {
    const desc = url.searchParams.get('error_description') || error;
    // Redirect back with error
    return new Response(`OAuth error: ${desc}`, { status: 400 });
  }

  if (!code || !state) {
    return new Response('Missing code or state', { status: 400 });
  }

  const result = await handleOAuthCallback(env, code, state);

  // Create session
  const sessionToken = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();

  await env.DB.prepare(
    `INSERT INTO sessions (session_id, did, handle, pds_url, refresh_token, dpop_key_jwk, auth_method, oauth_scope, origin, created_at, expires_at)
     VALUES (?, ?, ?, ?, ?, ?, 'oauth', ?, ?, datetime('now'), ?)`
  ).bind(
    sessionToken,
    result.did,
    result.handle,
    result.pdsUrl,
    result.oauthRefreshToken,
    result.dpopKeySerialized,
    result.scope,
    result.origin,
    expiresAt,
  ).run();

  // Redirect back to the originating site with the session token. Two transports:
  //   1. The ?__auth_session= param — the client lib stores it in localStorage
  //      (same-origin fallback, and the only path for origins outside .mino.mobi).
  //   2. The Set-Cookie below — a .mino.mobi domain cookie that every *.mino.mobi
  //      subdomain sees, giving single sign-on across the whole property.
  // Build the URL properly rather than by string concatenation. A hash-routed
  // site returns to something like `https://board.mino.mobi/#/b/3kabc`, and
  // appending `?__auth_session=…` to that puts the token INSIDE the fragment:
  //
  //   https://board.mino.mobi/#/b/3kabc?__auth_session=TOKEN
  //
  // location.search is then empty, so the client lib never sees the token and
  // never stores it — the session survives only on the .mino.mobi cookie, and
  // dies outright wherever that cookie is blocked. Worse, the site reads its
  // own route out of the fragment and gets `3kabc?__auth_session=TOKEN` as the
  // record key. Setting a searchParam keeps the fragment where it belongs.
  const returnUrl = result.returnTo || result.origin;
  let redirectUrl: string;
  try {
    const u = new URL(returnUrl);
    u.searchParams.set('__auth_session', sessionToken);
    redirectUrl = u.toString();
  } catch {
    // Not a parseable absolute URL — fall back to the old behaviour rather
    // than dropping the user somewhere they did not come from.
    const separator = returnUrl.includes('?') ? '&' : '?';
    redirectUrl = `${returnUrl}${separator}__auth_session=${encodeURIComponent(sessionToken)}`;
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: redirectUrl,
      'Set-Cookie': sessionCookie(sessionToken),
    },
  });
}

async function handleGetMe(request: Request, env: Env, origin: string | null): Promise<Response> {
  const token = getSessionToken(request);
  if (!token) return errorResponse('Not authenticated', 401, origin);

  const session = await getSession(env.DB, token);
  if (!session) return errorResponse('Session expired', 401, origin);

  return jsonResponse({
    did: session.did,
    handle: session.handle,
    scope: session.oauthScope,
  }, 200, origin);
}

async function handleRefresh(request: Request, env: Env, origin: string | null): Promise<Response> {
  const token = getSessionToken(request);
  if (!token) return errorResponse('Not authenticated', 401, origin);

  const session = await getSession(env.DB, token);
  if (!session) return errorResponse('Session expired', 401, origin);

  // Touch the session expiry
  const newExpiry = new Date(Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await env.DB.prepare(
    `UPDATE sessions SET expires_at = ? WHERE session_id = ?`
  ).bind(newExpiry, token).run();

  return jsonResponse({
    did: session.did,
    handle: session.handle,
    scope: session.oauthScope,
  }, 200, origin);
}

async function handleLogout(request: Request, env: Env, origin: string | null): Promise<Response> {
  const token = getSessionToken(request);
  // Always clear the SSO cookie, even if there's no server-side row to delete.
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...corsHeaders(origin),
    'Set-Cookie': clearedSessionCookie(),
  };
  if (token) {
    await env.DB.prepare('DELETE FROM sessions WHERE session_id = ?').bind(token).run();
  }
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers });
}

// --- PDS Proxy ---

async function handlePdsProxy(
  request: Request,
  env: Env,
  path: string,
  origin: string | null,
): Promise<Response> {
  const token = getSessionToken(request);
  if (!token) return errorResponse('Not authenticated', 401, origin);

  // Map proxy paths to XRPC methods
  // `repoScoped` says whether the method actually TAKES a `repo` parameter. It
  // used to be assumed: every GET without one had `repo=<did>` injected, and
  // every JSON POST too. Right for the repo.* methods, wrong for the other two
  // — `com.atproto.sync.getBlob` takes `did`, and
  // `com.atproto.server.getServiceAuth` takes `aud`/`lxm`/`exp` and no repo at
  // all. Sending a parameter a lexicon does not declare is at best noise and at
  // worst a validation failure on a strict PDS — the kind of fault that
  // surfaces as an unexplained "cannot mint a service token".
  const proxyRoutes: Record<string, { xrpc: string; method: string; needsAuth: boolean; repoScoped: boolean }> = {
    '/pds/repo/createRecord':  { xrpc: 'com.atproto.repo.createRecord', method: 'POST', needsAuth: true, repoScoped: true },
    '/pds/repo/putRecord':     { xrpc: 'com.atproto.repo.putRecord', method: 'POST', needsAuth: true, repoScoped: true },
    '/pds/repo/deleteRecord':  { xrpc: 'com.atproto.repo.deleteRecord', method: 'POST', needsAuth: true, repoScoped: true },
    // Batched writes (≤200 per call). Each write is still checked against the
    // session's repo: scope by the PDS, collection by collection — this widens
    // nothing, it just stops a 200-member list costing 200 round trips.
    '/pds/repo/applyWrites':   { xrpc: 'com.atproto.repo.applyWrites', method: 'POST', needsAuth: true, repoScoped: true },
    '/pds/repo/getRecord':     { xrpc: 'com.atproto.repo.getRecord', method: 'GET', needsAuth: true, repoScoped: true },
    '/pds/repo/listRecords':   { xrpc: 'com.atproto.repo.listRecords', method: 'GET', needsAuth: true, repoScoped: true },
    '/pds/repo/uploadBlob':    { xrpc: 'com.atproto.repo.uploadBlob', method: 'POST', needsAuth: true, repoScoped: false },
    // Takes `did`, not `repo`.
    '/pds/sync/getBlob':       { xrpc: 'com.atproto.sync.getBlob', method: 'GET', needsAuth: true, repoScoped: false },
    // Mints a short-lived service-auth JWT — `aud` + `lxm`, no repo. Used for
    // the Bluesky video service, and by bsky.mino.mobi to identify a reader to
    // a third-party feed generator.
    '/pds/server/getServiceAuth': { xrpc: 'com.atproto.server.getServiceAuth', method: 'GET', needsAuth: true, repoScoped: false },
    // atproto Spaces (2026-12-01). Every call goes to the session's own PDS,
    // which is where each belongs: writes land in the user's own repo in the
    // space (`repo` is a body field, filled like the repo.* methods); a
    // delegation token is minted by the user's PDS for an app to exchange at
    // the space host; and space management runs on the authority's own PDS,
    // i.e. the signed-in host's. The PDS checks each against the session's
    // space: grants, so these widen nothing a scope did not grant.
    '/pds/space/createRecord':       { xrpc: 'com.atproto.space.createRecord', method: 'POST', needsAuth: true, repoScoped: true },
    '/pds/space/putRecord':          { xrpc: 'com.atproto.space.putRecord', method: 'POST', needsAuth: true, repoScoped: true },
    '/pds/space/deleteRecord':       { xrpc: 'com.atproto.space.deleteRecord', method: 'POST', needsAuth: true, repoScoped: true },
    '/pds/space/getDelegationToken': { xrpc: 'com.atproto.space.getDelegationToken', method: 'GET', needsAuth: true, repoScoped: false },
    '/pds/space/listSpaces':         { xrpc: 'com.atproto.space.listSpaces', method: 'GET', needsAuth: true, repoScoped: false },
    '/pds/space/getSpace':           { xrpc: 'com.atproto.space.getSpace', method: 'GET', needsAuth: true, repoScoped: false },
    '/pds/space/createSpace':        { xrpc: 'com.atproto.space.createSpace', method: 'POST', needsAuth: true, repoScoped: false },
    '/pds/memberspace/putMembers':    { xrpc: 'com.atproto.memberspace.putMembers', method: 'POST', needsAuth: true, repoScoped: false },
    '/pds/memberspace/removeMembers': { xrpc: 'com.atproto.memberspace.removeMembers', method: 'POST', needsAuth: true, repoScoped: false },
    '/pds/memberspace/listMembers':   { xrpc: 'com.atproto.memberspace.listMembers', method: 'GET', needsAuth: true, repoScoped: false },
  };

  const route = proxyRoutes[path];
  if (!route) return errorResponse('Unknown PDS operation', 404, origin);

  // The session's access token + DPoP key (cached; a grant only when needed)
  let auth = await getPdsAccessToken(env, token);
  if (!auth) return errorResponse('Could not get PDS access token — session may need re-login', 401, origin);

  const pdsXrpcUrl = `${auth.pdsUrl}/xrpc/${route.xrpc}`;

  // Build DPoP proof for this specific PDS request
  const dpopProof = await createDPoPProof(
    auth.dpopKeyPair, route.method, pdsXrpcUrl, undefined, auth.accessToken
  );

  // Build the proxied request
  const pdsHeaders: Record<string, string> = {
    Authorization: `DPoP ${auth.accessToken}`,
    DPoP: dpopProof,
  };

  let pdsBody: BodyInit | null = null;

  if (route.method === 'POST') {
    if (route.xrpc === 'com.atproto.repo.uploadBlob') {
      // Blob upload: pass through raw body + content-type
      const contentType = request.headers.get('Content-Type') || 'application/octet-stream';
      pdsHeaders['Content-Type'] = contentType;
      pdsBody = await request.arrayBuffer();
    } else {
      // JSON body: read from client, inject repo=did only where it belongs
      const clientBody = await request.json() as Record<string, unknown>;
      if (route.repoScoped && !clientBody.repo) clientBody.repo = auth.did;
      pdsHeaders['Content-Type'] = 'application/json';
      pdsBody = JSON.stringify(clientBody);
    }
  }

  let pdsUrl = pdsXrpcUrl;
  if (route.method === 'GET') {
    // Forward query params from the client request
    const clientUrl = new URL(request.url);
    const params = new URLSearchParams(clientUrl.search);
    // Only where the method declares one — see repoScoped above.
    if (route.repoScoped && !params.has('repo')) params.set('repo', auth.did);
    pdsUrl = `${pdsXrpcUrl}?${params.toString()}`;
  }

  // Make the proxied request to the user's PDS
  let pdsRes = await fetch(pdsUrl, {
    method: route.method,
    headers: pdsHeaders,
    body: pdsBody,
  });

  // Handle DPoP nonce requirement from PDS
  if (pdsRes.status === 401) {
    const nonce = pdsRes.headers.get('DPoP-Nonce');
    if (nonce) {
      const retryProof = await createDPoPProof(
        auth.dpopKeyPair, route.method, pdsXrpcUrl, nonce, auth.accessToken
      );
      pdsHeaders['DPoP'] = retryProof;
      pdsRes = await fetch(pdsUrl, {
        method: route.method,
        headers: pdsHeaders,
        body: route.method === 'POST' ? pdsBody : undefined,
      });
    }
  }
  // Still 401 with a body (GETs only — a POST body has been consumed): the
  // cached access token is dead early (revoked, or the PDS restarted). Force
  // one grant and retry once, so a stale cache never surfaces as "expired".
  if (pdsRes.status === 401 && route.method === 'GET') {
    const fresh = await getPdsAccessToken(env, token, true);
    if (fresh) {
      auth = fresh;
      const nonce = pdsRes.headers.get('DPoP-Nonce') || undefined;
      pdsHeaders['Authorization'] = `DPoP ${auth.accessToken}`;
      pdsHeaders['DPoP'] = await createDPoPProof(auth.dpopKeyPair, route.method, pdsXrpcUrl, nonce, auth.accessToken);
      pdsRes = await fetch(pdsUrl, { method: route.method, headers: pdsHeaders });
    }
  }

  // Return PDS response to the client
  const responseHeaders: Record<string, string> = {
    ...corsHeaders(origin),
  };

  const contentType = pdsRes.headers.get('Content-Type');
  if (contentType) responseHeaders['Content-Type'] = contentType;

  return new Response(pdsRes.body, {
    status: pdsRes.status,
    headers: responseHeaders,
  });
}
