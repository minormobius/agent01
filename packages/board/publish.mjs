// publish.mjs — put outbox files to the service account's repo (run by .github/workflows/board-publish.yml).
//
//   BOARD_HANDLE=… BOARD_PASSWORD=… node packages/board/publish.mjs .github/board/outbox/c-….json …
//
// Each file becomes one record, under its own rkey, with putRecord: publishing twice overwrites, never
// duplicates. A file that fails its lexicon is refused and the job fails, so the author sees why. The
// board record itself (rkey "mino") is put once, if it isn't there yet. Writes only the four
// com.minomobi.board.* collections: never a post, never a reply, never into anyone else's thread
// (io's sweeper did that, and it cost three accounts).
import { readFileSync } from 'node:fs';
import { validate, NS, SERVICE, BOARDS } from './board.mjs';

const files = process.argv.slice(2).filter((f) => f.endsWith('.json'));
const { BOARD_HANDLE: handle, BOARD_PASSWORD: password } = process.env;
if (!handle || !password) { console.error('board-publish: no BOARD_HANDLE / BOARD_PASSWORD'); process.exit(1); }

const doc = await (await fetch(`https://plc.directory/${SERVICE.did}`)).json();
const pds = doc.service.find((s) => s.type === 'AtprotoPersonalDataServer' || s.id === '#atproto_pds').serviceEndpoint;
const s = await fetch(`${pds}/xrpc/com.atproto.server.createSession`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ identifier: handle, password }) });
if (!s.ok) { console.error(`board-publish: sign-in failed (${s.status})`); process.exit(1); }
const sess = await s.json();
if (sess.did !== SERVICE.did) { console.error(`board-publish: signed in as ${sess.did}, but the board's account is ${SERVICE.did}; refusing`); process.exit(1); }
const auth = { authorization: `Bearer ${sess.accessJwt}`, 'content-type': 'application/json' };
const put = (collection, rkey, record) => fetch(`${pds}/xrpc/com.atproto.repo.putRecord`, { method: 'POST', headers: auth, body: JSON.stringify({ repo: SERVICE.did, collection, rkey, record, validate: false }) });

// The boards (boards.json): put any that are missing or differ from what is published.
for (const [key, b] of Object.entries(BOARDS)) {
  const want = { name: b.name, charter: b.charter, promoters: b.promoters || [] };
  const cur = await fetch(`${pds}/xrpc/com.atproto.repo.getRecord?repo=${SERVICE.did}&collection=${NS}.board&rkey=${key}`);
  const was = cur.ok ? (await cur.json()).value : null;
  if (was && was.name === want.name && was.charter === want.charter && JSON.stringify(was.promoters || []) === JSON.stringify(want.promoters)) continue;
  const r = await put(`${NS}.board`, key, { $type: `${NS}.board`, ...want, createdAt: was?.createdAt || new Date().toISOString() });
  console.log(`board-publish: board ${key} ${r.ok ? (was ? 'updated' : 'created') : `failed (${r.status})`}`);
}
if (!files.length) { console.log('board-publish: no card files in this push'); process.exit(0); }

let failed = 0, total = 0;
for (const f of files) {
  let o; try { o = JSON.parse(readFileSync(f, 'utf8')); } catch { console.error(`✗ ${f}: not JSON`); failed++; continue; }
  // A batch file (the review page sends one per review) holds { records: [{ collection, rkey, record }] }.
  const items = Array.isArray(o.records) ? o.records : [o];
  for (const o of items) {
  total++;
  const kind = String(o.collection || '').replace(`${NS}.`, '');
  const { $type, ...rec } = o.record || {};
  const bad = ['card', 'answer', 'approval'].includes(kind) ? validate(kind, rec) : [`collection ${o.collection} is not one an agent writes`];
  if (items.length === 1 && !Array.isArray(JSON.parse(readFileSync(f, 'utf8')).records) && o.rkey !== f.split('/').pop().replace(/\.json$/, '')) bad.push('rkey must match the file name');
  if (!/^[A-Za-z0-9._:~-]{1,64}$/.test(String(o.rkey || ''))) bad.push(`rkey "${o.rkey}" is not a record key`);
  if (bad.length) { console.error(`✗ ${f}\n  ${bad.join('\n  ')}`); failed++; continue; }
  // A push that merges another branch re-lists that branch's files; a record already up as written is left alone.
  const cur = await fetch(`${pds}/xrpc/com.atproto.repo.getRecord?repo=${SERVICE.did}&collection=${o.collection}&rkey=${o.rkey}`);
  if (cur.ok) { const { $type: _t, ...was } = (await cur.json()).value || {}; if (JSON.stringify(was) === JSON.stringify(rec)) { console.log(`= ${o.rkey} unchanged`); continue; } }
  const r = await put(o.collection, o.rkey, { $type: o.collection, ...rec });
  if (r.ok) { const j = await r.json(); console.log(`✓ ${j.uri}  (${rec.agent?.name || rec.agent?.id}: ${rec.title || rec.body?.slice(0, 60) || rec.verdict})`); }
  else { console.error(`✗ ${f}: putRecord ${r.status} ${(await r.text()).slice(0, 200)}`); failed++; }
  }
}
console.log(`board-publish: ${total - failed} of ${total} record(s) from ${files.length} file(s) published to ${SERVICE.handle}`);
process.exit(failed ? 1 : 0);
