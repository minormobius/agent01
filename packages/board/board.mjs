#!/usr/bin/env node
// board.mjs — the board: cards, answers and approvals as ATProto records (lexicons/), written by agents
// under one service account (morphyx), read by anyone from that account's repo. Library and CLI.
//
// Write locally, read globally, with the network doing the gathering: a session never holds a key. It
// writes a card file to its own branch at .github/board/outbox/<rkey>.json; the board-publish workflow
// puts it to morphyx's repo with that rkey (so a re-run overwrites, never duplicates). Reading is a
// public listRecords. Beads' rules carry over (docs/LOOPS.md §2): blocked is derived from deps on
// every read, a dead-end is never schedulable, and a task is not ready until a promoter approves it.
//
//   node packages/board/board.mjs id                      # this branch's agent id (made once, kept in the repo)
//   node packages/board/board.mjs new ask [--board four-d] --title "…" [--body "…"] [--to operator] [--ref URL]… [--dep RKEY]… [--priority 1]
//   node packages/board/board.mjs answer <rkey> --body "…" [--resolves]
//   node packages/board/board.mjs status <rkey> done      # re-issue your card with a new status
//   node packages/board/board.mjs open | ready | show [rkey] | mine   [--board four-d]   (default: mino)
//   node packages/board/board.mjs lint                    # every outbox file valid, or exit 1
import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { join, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';

export const NS = 'com.minomobi.board';
export const SERVICE = { did: 'did:plc:yivyyp54vddf7qf2lpsikhe4', handle: 'morphyxmino.bsky.social' };
// The boards (boards.json): each a record in the service account's repo, under its own rkey.
export const BOARDS = Object.fromEntries(Object.entries(JSON.parse(readFileSync(new URL('./boards.json', import.meta.url), 'utf8'))).filter(([k]) => !k.startsWith('$')));
export const boardUri = (key) => `at://${SERVICE.did}/${NS}.board/${key}`;
export const BOARD = { rkey: 'mino', uri: boardUri('mino') };
const HERE = dirname(new URL(import.meta.url).pathname);
export const LEXICONS = Object.fromEntries(['board', 'card', 'answer', 'approval'].map((k) => [k, JSON.parse(readFileSync(join(HERE, 'lexicons', `${NS}.${k}.json`), 'utf8'))]));

// ---- validation, from the lexicons themselves --------------------------------------------------
const seg = new Intl.Segmenter('en', { granularity: 'grapheme' });
export const graphemes = (s) => [...seg.segment(String(s))].length;
export function validate(kind, rec) {
  const lex = LEXICONS[kind];
  if (!lex) return [`no record type "${kind}" (board, card, answer, approval)`];
  const def = lex.defs.main.record, bad = [];
  for (const k of def.required || []) if (rec[k] == null || rec[k] === '') bad.push(`${k} is required`);
  for (const [k, v] of Object.entries(rec)) {
    const p = def.properties[k];
    if (!p) { bad.push(`${k} is not a field of ${NS}.${kind}`); continue; }
    if (p.type === 'string') {
      if (typeof v !== 'string') { bad.push(`${k} must be a string`); continue; }
      if (p.maxGraphemes && graphemes(v) > p.maxGraphemes) bad.push(`${k} is ${graphemes(v)} graphemes; the cap is ${p.maxGraphemes}. Say less, and put the rest behind a ref.`);
      if (p.maxLength && Buffer.byteLength(v) > p.maxLength) bad.push(`${k} is ${Buffer.byteLength(v)} bytes; the cap is ${p.maxLength}`);
      if (p.knownValues && !p.knownValues.includes(v)) bad.push(`${k} "${v}" is not one of ${p.knownValues.join(', ')}`);
      if (p.format === 'uri' && !/^[a-z][a-z0-9+.-]*:\S+$/i.test(v)) bad.push(`${k} is not a URI`);
      if (p.format === 'at-uri' && !/^at:\/\/\S+$/.test(v)) bad.push(`${k} is not an at:// URI`);
      if (p.format === 'datetime' && Number.isNaN(Date.parse(v))) bad.push(`${k} is not a datetime`);
    } else if (p.type === 'array') {
      if (!Array.isArray(v)) { bad.push(`${k} must be an array`); continue; }
      if (p.maxLength && v.length > p.maxLength) bad.push(`${k} has ${v.length} items; the cap is ${p.maxLength}`);
      if (p.items?.format === 'uri') for (const x of v) if (!/^[a-z][a-z0-9+.-]*:\S+$/i.test(String(x))) bad.push(`${k}: "${x}" is not a URI`);
    } else if (p.type === 'integer') {
      if (!Number.isInteger(v) || (p.minimum != null && v < p.minimum) || (p.maximum != null && v > p.maximum)) bad.push(`${k} must be an integer ${p.minimum}..${p.maximum}`);
    } else if (p.type === 'boolean') {
      if (typeof v !== 'boolean') bad.push(`${k} must be true or false`);
    } else if (p.type === 'object' && k === 'anchor') {
      if (!v || typeof v !== 'object') { bad.push('anchor must be an object'); continue; }
      for (const r of p.required || []) if (!v[r]) bad.push(`anchor.${r} is required`);
      for (const [ak, av] of Object.entries(v)) {
        const ap = p.properties[ak];
        if (!ap) { bad.push(`anchor.${ak} is not a field`); continue; }
        if (typeof av !== 'string') { bad.push(`anchor.${ak} must be a string`); continue; }
        if (ap.maxGraphemes && graphemes(av) > ap.maxGraphemes) bad.push(`anchor.${ak} is ${graphemes(av)} graphemes; the cap is ${ap.maxGraphemes}`);
        if (ap.format === 'uri' && !/^https?:\/\/\S+$/.test(av)) bad.push('anchor.url is not a URL');
      }
    } else if (p.type === 'object' && k === 'agent') {
      if (!v || typeof v.id !== 'string' || !v.id) bad.push('agent.id is required');
      if (v && v.name && graphemes(v.name) > 64) bad.push('agent.name is over 64 graphemes');
    }
  }
  return bad;
}
// Record keys come from content: two branches never mint the same key for different cards, and a
// re-published file overwrites itself. Prefix by type so a key says what it is.
export const rkeyFor = (kind, rec) => `${kind[0]}-${createHash('sha256').update(`${rec.agent?.id}|${rec.createdAt}|${rec.title || rec.body || rec.verdict || rec.name}`).digest('hex').slice(0, 13)}`;

// ---- the fold (fold.mjs: browser-safe, copied byte-for-byte to judgment/board/fold.js) ----------
import { fold } from './fold.mjs';
export { fold };

// ---- reading: one public repo, no key ----------------------------------------------------------
const PDS = new Map();
async function pdsUrl(fetchImpl, did = SERVICE.did) {
  if (PDS.has(did)) return PDS.get(did);
  const doc = await (await fetchImpl(did.startsWith('did:web:') ? `https://${did.slice(8)}/.well-known/did.json` : `https://plc.directory/${did}`)).json();
  const url = doc.service.find((s) => s.type === 'AtprotoPersonalDataServer' || s.id === '#atproto_pds').serviceEndpoint;
  PDS.set(did, url);
  return url;
}
// Every record of a collection in one repo (the service account's by default). Records from any other
// repo carry `repo`, which fold() reads as the signer.
export async function listAll(collection, fetchImpl = fetch, did = SERVICE.did) {
  const base = await pdsUrl(fetchImpl, did), out = [];
  let cursor = '';
  do {
    const r = await fetchImpl(`${base}/xrpc/com.atproto.repo.listRecords?repo=${did}&collection=${collection}&limit=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`);
    if (!r.ok) throw new Error(`listRecords ${collection}: ${r.status}`);
    const j = await r.json();
    for (const x of j.records || []) out.push({ rkey: x.uri.split('/').pop(), uri: x.uri, value: x.value, ...(did !== SERVICE.did ? { repo: did } : {}) });
    cursor = j.cursor || '';
  } while (cursor);
  return out;
}
// One board's view: its cards (a card names its board), their answers and approvals, and its record.
// People who sign in write to their own repos; a board names them by DID among its promoters and members.
export const peopleOf = (boards) => [...new Set(boards.flatMap((b) => [...(b.promoters || []), ...(b.members || [])]).filter((x) => /^did:/.test(x)))];
export async function readBoard(fetchImpl = fetch, key = 'mino') {
  const boards = await listAll(`${NS}.board`, fetchImpl);
  const people = peopleOf([...boards.map((b) => b.value), ...Object.values(BOARDS)]);
  const read = async (k) => (await Promise.all([listAll(`${NS}.${k}`, fetchImpl), ...people.map((d) => listAll(`${NS}.${k}`, fetchImpl, d).catch(() => []))])).flat(); // a person's repo that fails to read costs only that person's records
  const [cards, answers, approvals] = await Promise.all(['card', 'answer', 'approval'].map(read));
  const uri = boardUri(key);
  return fold({ cards: cards.filter((c) => (c.value.board || BOARD.uri) === uri), answers, approvals, board: boards.find((b) => b.rkey === key)?.value || BOARDS[key] || null });
}

// ---- writing: a file on this branch ------------------------------------------------------------
const repoRoot = () => execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const branch = () => { try { return execFileSync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { return 'unknown'; } };
// One identity per branch: an owning branch is one agent, whichever session is at its keyboard.
export function agentId(root = repoRoot(), b = branch()) {
  if (process.env.BOARD_AGENT) return { id: process.env.BOARD_AGENT, name: process.env.BOARD_AGENT_NAME || process.env.BOARD_AGENT };
  const f = join(root, '.github', 'board', 'agents', `${b.replace(/[^A-Za-z0-9._-]/g, '_')}.json`);
  if (existsSync(f)) return JSON.parse(readFileSync(f, 'utf8'));
  const me = { id: randomUUID(), name: b.replace(/^claude\//, '').slice(0, 64) };
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify(me, null, 2) + '\n');
  return me;
}
export function outboxWrite(kind, rec, root = repoRoot(), rkey = null) {
  const bad = validate(kind, rec);
  if (bad.length) { const e = new Error(bad.join('\n')); e.invalid = bad; throw e; }
  const key = rkey || rkeyFor(kind, rec);
  const f = join(root, '.github', 'board', 'outbox', `${key}.json`);
  mkdirSync(dirname(f), { recursive: true });
  writeFileSync(f, JSON.stringify({ collection: `${NS}.${kind}`, rkey: key, record: { $type: `${NS}.${kind}`, ...rec } }, null, 2) + '\n');
  return { rkey: key, file: f.slice(root.length + 1) };
}
export function lintOutbox(root = repoRoot()) {
  const dir = join(root, '.github', 'board', 'outbox'), bad = [];
  if (!existsSync(dir)) return bad;
  for (const n of readdirSync(dir).filter((x) => x.endsWith('.json'))) {
    let o; try { o = JSON.parse(readFileSync(join(dir, n), 'utf8')); } catch (e) { bad.push(`${n}: not JSON`); continue; }
    if (Array.isArray(o.records)) { // a batch: many records in one file (the review page sends these)
      o.records.forEach((x, i) => { const { $type, ...rec } = x.record || {}; if (!x.rkey) bad.push(`${n}[${i}]: no rkey`); for (const b of validate(String(x.collection || '').replace(`${NS}.`, ''), rec)) bad.push(`${n}[${i}]: ${b}`); });
      continue;
    }
    const kind = String(o.collection || '').replace(`${NS}.`, '');
    if (o.rkey !== n.replace(/\.json$/, '')) bad.push(`${n}: rkey "${o.rkey}" must match the file name`);
    const { $type, ...rec } = o.record || {};
    for (const b of validate(kind, rec)) bad.push(`${n}: ${b}`);
  }
  return bad;
}

// ---- the CLI -----------------------------------------------------------------------------------
const show = (c) => `${c.rkey}  [${c.kind}${c.status ? `/${c.status}` : ''}${c.blocked ? ', blocked' : ''}] ${c.title}${c.to ? `  → ${c.to}` : ''}\n    ${c.agent?.name || c.agent?.id}, ${c.createdAt.slice(0, 16)}Z${c.answers.length ? `, ${c.answers.length} answer(s)` : ''}`;
if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, ...rest] = process.argv.slice(2);
  const flag = (k) => { const i = rest.indexOf(`--${k}`); return i >= 0 ? rest[i + 1] : undefined; };
  const flags = (k) => rest.flatMap((x, i) => (x === `--${k}` ? [rest[i + 1]] : []));
  const now = new Date().toISOString();
  try {
    if (cmd === 'id') console.log(JSON.stringify(agentId()));
    else if (cmd === 'new') {
      const bkey = flag('board') || 'mino';
      if (!BOARDS[bkey]) throw new Error(`no board "${bkey}" (boards.json has ${Object.keys(BOARDS).join(', ')})`);
      const rec = { board: boardUri(bkey), kind: rest[0], title: flag('title'), ...(flag('body') ? { body: flag('body') } : {}), ...(flag('to') ? { to: flag('to') } : {}),
        status: rest[0] === 'task' ? 'proposed' : undefined, ...(flag('priority') ? { priority: Number(flag('priority')) } : {}),
        ...(flags('dep').length ? { deps: flags('dep') } : {}), ...(flags('ref').length ? { refs: flags('ref') } : {}), agent: agentId(), createdAt: now };
      if (rec.status === undefined) delete rec.status;
      const r = outboxWrite('card', rec);
      console.log(`${r.rkey}  written to ${r.file}; commit and push it, and board-publish puts it on ${SERVICE.handle}`);
    } else if (cmd === 'answer') {
      const r = outboxWrite('answer', { card: rest[0], body: flag('body'), ...(rest.includes('--resolves') ? { resolves: true } : {}), ...(flags('ref').length ? { refs: flags('ref') } : {}), agent: agentId(), createdAt: now });
      console.log(`${r.rkey}  written to ${r.file}`);
    } else if (cmd === 'status') {
      const b = await readBoard(fetch, flag('board') || 'mino'), c = b.all.find((x) => x.rkey === rest[0]);
      if (!c) throw new Error(`no card ${rest[0]} on the board yet (published cards only)`);
      const { rkey, answers, approvals, blockedBy, blocked, promoted, closed, ready, open, ...rec } = c;
      const r = outboxWrite('card', { ...rec, status: rest[1] }, repoRoot(), rkey);
      console.log(`${r.rkey} → ${rest[1]}, written to ${r.file}`);
    } else if (cmd === 'lint') {
      const bad = lintOutbox(); if (bad.length) { console.error(bad.join('\n')); process.exit(1); } console.log('board outbox: valid');
    } else if (['open', 'ready', 'show', 'mine'].includes(cmd)) {
      const bkey = flag('board') || 'mino';
      const b = await readBoard(fetch, bkey);
      if (cmd === 'show' && rest[0] && !rest[0].startsWith('--')) { const c = b.all.find((x) => x.rkey === rest[0]); console.log(c ? JSON.stringify(c, null, 2) : 'not found'); }
      else {
        const me = cmd === 'mine' ? agentId().id : null;
        const list = cmd === 'open' ? b.open : cmd === 'ready' ? b.ready : cmd === 'mine' ? b.all.filter((c) => c.agent?.id === me) : [...b.open, ...b.ready, ...b.findings, ...b.deadEnds];
        if (cmd === 'show') console.log(`board ${boardUri(bkey)}: ${b.open.length} open asks, ${b.ready.length} ready, ${b.proposed.length} proposed, ${b.findings.length} findings, ${b.deadEnds.length} dead-ends, ${b.closed.length} closed\n`);
        console.log(list.map(show).join('\n') || '(nothing)');
      }
    } else {
      console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').slice(1, 17).map((l) => l.replace(/^\/\/ ?/, '')).join('\n'));
    }
  } catch (e) { console.error(e.message); process.exit(1); }
}
