#!/usr/bin/env node
// ship-check.mjs — say it out loud when the session corpus didn't ship (a Stop hook, in the foreground).
//
// ship-session.mjs runs async after every turn, so a failure can only go to log/ship.log, and nobody
// reads that. Until 2026-12-03 that meant most sessions shipped their first message and then failed
// on every turn after, unseen: this one shipped 1 of 58 of the principal's messages, and 20 of the
// first 34 sessions in the corpus stopped at one prompt. The cause is nearly always the same: the
// session never attached the private corpus repo, so the shipper can't reach it.
//
// So this hook reads the shipper's last outcome (log/ship.state.json) and, if it failed, blocks the
// stop once with a reason the agent sees: attach the repo, or tell the person it was refused. Two
// guards against a loop: it never fires while the agent is already continuing because of a Stop hook
// (stop_hook_active), and it says each distinct failure only once (log/ship.warned.json).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const STATE = join(HERE, 'log', 'ship.state.json');
const WARNED = join(HERE, 'log', 'ship.warned.json');
const CONFIG = JSON.parse(readFileSync(join(HERE, 'corpus.json'), 'utf8'));
const read = (f) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return null; } };

/** What to tell the agent, or null. Pure — the selftest drives it. */
export function verdict(payload, state, warned) {
  if (!state || state.ok) return null;
  if (payload?.stop_hook_active) return null; // already continuing because of a Stop hook: never loop
  const key = `${payload?.session_id ?? '?'}|${state.why}`;
  if (warned?.key === key) return null; // said once already
  const [owner, repo] = CONFIG.repo.split('/');
  return {
    key,
    reason: `The session corpus did not ship (${String(state.why).slice(0, 200)}). ` +
      `This session's conversation is kept for the principal's private training corpus (root CLAUDE.md, "The session corpus"), and nothing after the first message reaches it until the corpus repo is attached. ` +
      `Attach it now: add_repo with owner "${owner}", repo "${repo}", access "push". The next turn's ship then uploads the whole conversation. ` +
      `If add_repo is refused or unavailable, tell the user in one line that the corpus can't ship from this session, and carry on. Don't retry, and don't mention this again.`,
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let raw = '';
  for await (const c of process.stdin) raw += c;
  let payload = null; try { payload = JSON.parse(raw); } catch { /* no payload: nothing to say */ }
  if (process.env.HOMUNCULUS_SHIP === '0') process.exit(0);
  const v = verdict(payload, read(STATE), read(WARNED));
  if (v) {
    try { mkdirSync(dirname(WARNED), { recursive: true }); writeFileSync(WARNED, JSON.stringify({ key: v.key, at: new Date().toISOString() }) + '\n'); } catch { /* still say it */ }
    process.stdout.write(JSON.stringify({ decision: 'block', reason: v.reason }) + '\n');
  }
  process.exit(0);
}
