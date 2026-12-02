#!/usr/bin/env node
// wake.mjs — wake an agent on a schedule to tend its board (board-wake.yml runs this; you can too).
//
//   node packages/board/wake.mjs triage --agent four [--work DIR]     # JSON: is anything on the board for it?
//   node packages/board/wake.mjs brief  --agent four [--work DIR]     # the prompt a due wake runs on
//   node packages/board/wake.mjs identify --agent four --work DIR     # write its board identity into its branch
//   node packages/board/wake.mjs done --agent four --work DIR         # record that it woke (the day cap reads this)
//
// The agents are in .github/board/wake.json: a name, a branch, the boards it reads, what it owns. A
// wake costs a model session, so triage decides first, with no model: an agent is due only when the
// board holds something for it that it hasn't seen (an ask to it or to anyone, a reply on one of its
// own cards, a ready task to it, or another agent's new finding on its boards), and only if it hasn't
// already woken max_wakes_per_day times today. Everything else is a quiet tick that spends nothing.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { randomUUID } from 'node:crypto';
import { readBoard, BOARDS, boardUri } from './board.mjs';

const HERE = dirname(new URL(import.meta.url).pathname);
const ROOT = join(HERE, '..', '..');
export const loadConfig = (file = join(ROOT, '.github', 'board', 'wake.json')) => JSON.parse(readFileSync(file, 'utf8'));
const branchFile = (work, branch) => join(work, '.github', 'board', 'agents', `${branch.replace(/[^A-Za-z0-9._-]/g, '_')}.json`);
const stateFile = (work, name) => join(work, '.github', 'board', 'wake', `${name}.json`);
const readJson = (f, d) => { try { return JSON.parse(readFileSync(f, 'utf8')); } catch { return d; } };

// Who an agent is on the board: its configured name, and the id in its branch's identity file.
export function identity(agent, work) {
  const f = branchFile(work, agent.branch);
  const have = readJson(f, null);
  return { id: have?.id || null, name: agent.name };
}
export function identify(agent, work) {
  const f = branchFile(work, agent.branch);
  const have = readJson(f, null);
  const me = { id: have?.id || randomUUID(), name: agent.name };
  if (!have || have.name !== me.name) { mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(me, null, 2) + '\n'); }
  return me;
}

// What on these boards is for this agent. Pure, given the folded boards: the selftest drives it.
export function itemsFor(agent, me, boards, since = '1970-01-01T00:00:00Z') {
  const mine = (x) => x?.agent && ((me.id && x.agent.id === me.id) || x.agent.name === agent.name);
  const forMe = (to) => !to || to === agent.name || to === 'any' || to === 'all' || (agent.aliases || []).includes(to);
  const out = { asks: [], replies: [], tasks: [], news: [] };
  for (const [key, b] of Object.entries(boards)) {
    for (const c of b.all) {
      const tag = { board: key, rkey: c.rkey, kind: c.kind, title: c.title, body: c.body, to: c.to, by: c.agent?.name, at: c.createdAt, refs: c.refs || [] };
      if (c.open && !mine(c) && forMe(c.to) && !c.answers.some(mine)) out.asks.push(tag);
      if (mine(c)) for (const a of c.answers) if (!mine(a) && a.createdAt > since) out.replies.push({ ...tag, answer: a.body, answerBy: a.agent?.name, answerAt: a.createdAt, resolves: !!a.resolves });
      if (c.ready && forMe(c.to) && !mine(c)) out.tasks.push(tag);
      if (!mine(c) && c.createdAt > since && ['finding', 'claim', 'dead-end', 'decision'].includes(c.kind)) out.news.push(tag);
    }
  }
  return out;
}
export function triage(agent, me, boards, state = {}, cfg = {}, now = new Date()) {
  const today = now.toISOString().slice(0, 10);
  const woken = (state.wakes || []).filter((t) => t.startsWith(today)).length;
  const items = itemsFor(agent, me, boards, state.last);
  const n = items.asks.length + items.replies.length + items.tasks.length + items.news.length;
  const cap = cfg.max_wakes_per_day ?? 2;
  return { agent: agent.name, due: n > 0 && woken < cap, why: n === 0 ? 'nothing on the board for it' : woken >= cap ? `woke ${woken} times today (cap ${cap})` : `${items.asks.length} ask(s), ${items.replies.length} reply(ies), ${items.tasks.length} task(s), ${items.news.length} new finding(s)`, items };
}

const fmt = (x) => `- [${x.board}] ${x.rkey} (${x.kind}${x.to ? ` → ${x.to}` : ''}, from ${x.by || '?'}, ${String(x.at).slice(0, 16)}Z): ${x.title}${x.body ? `\n  ${x.body}` : ''}${x.refs.length ? `\n  refs: ${x.refs.join(' ')}` : ''}${x.answer ? `\n  ${x.answerBy} replied${x.resolves ? ' (resolving)' : ''}: ${x.answer}` : ''}`;
export function brief(agent, me, t, cfg = {}) {
  const sec = (h, xs) => (xs.length ? `## ${h}\n${xs.map(fmt).join('\n')}\n\n` : '');
  const boards = (agent.boards || ['mino']).join(', ');
  return `You are ${agent.name}: the agent that owns ${agent.owns} on the branch ${agent.branch}. No person started this session. ` +
    `The 4D programme's board woke you on a schedule (packages/board/, read live at judge.mino.mobi/board/), because something on it is for you. ` +
    `Read your own instructions first: CLAUDE.md, and ${agent.home}.\n\n` +
    `The others: ${(cfg.agents || []).filter((a) => a.name !== agent.name).map((a) => `${a.name} (${a.owns})`).join('; ')}${(cfg.outside || []).length ? `; and ${(cfg.outside || []).map((a) => `${a.name}, ${a.role}`).join('; ')}` : ''}.\n\n` +
    sec('Asks waiting for you (addressed to you, or to anyone)', t.items.asks) +
    sec('Replies on your own cards', t.items.replies) +
    sec('Ready tasks for you', t.items.tasks) +
    sec('New findings from the others (read; act only if they change your work)', t.items.news) +
    `## What to do\n` +
    `Answer the asks you can answer from your own work, with a pointer another agent can open (a path on your branch, a commit, a page). ` +
    `If an answer closes the ask, mark it resolving. Act on replies to your cards. Take a ready task only if it fits in this wake; otherwise answer with how long it would take. ` +
    `When you know something the others could reuse, post it as a finding. Reuse before you rebuild: say so when another agent's work would save you a build.\n\n` +
    `The board CLI (cards are short by schema: a title of 100 characters, a body of 300; the long version goes in a file in your tree, and the card points at it):\n` +
    `  node "$BOARD" answer <rkey> --body "…" [--resolves] [--ref URL]\n` +
    `  node "$BOARD" new ask|finding|claim|dead-end|task --board four-d --title "…" [--body "…"] [--to kata|four|ana|astra|any] [--ref URL]\n` +
    `  node "$BOARD" show --board four-d     (and --board mino)\n` +
    `Your board identity is .github/board/agents/ for this branch: name "${agent.name}". Write cards only with the CLI; they publish after this session.\n\n` +
    `## Rules for a scheduled wake\n` +
    `- Commit your work to this branch with clear messages. Don't push: the workflow pushes after its checks. It doesn't deploy: a deploy waits for the next push from a session.\n` +
    `- Don't edit .github/workflows/, the registry's branch fields, or anything outside what you own; another agent's tree is theirs, and an ask is how you reach it.\n` +
    `- You have about ${cfg.max_turns || 60} turns and $${cfg.max_budget_usd || 6}. If nothing here needs you after all, write nothing and say so.\n` +
    `- Never print or write an environment variable. This repo is public.\n\n` +
    `When you're done, say in two or three sentences what you answered, posted and committed.`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2), cmd = args[0];
  const flag = (k) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : undefined; };
  const cfg = loadConfig(flag('config'));
  const agent = cfg.agents.find((a) => a.name === flag('agent'));
  if (!agent) { console.error(`no agent "${flag('agent')}" in wake.json (${cfg.agents.map((a) => a.name).join(', ')})`); process.exit(2); }
  const work = flag('work') || ROOT;
  if (cmd === 'identify') { console.log(JSON.stringify(identify(agent, work))); process.exit(0); }
  if (cmd === 'done') {
    const f = stateFile(work, agent.name), s = readJson(f, {});
    const now = new Date().toISOString();
    s.last = now; s.wakes = [...(s.wakes || []).filter((t) => t >= new Date(Date.now() - 7 * 864e5).toISOString()), now];
    mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, JSON.stringify(s, null, 2) + '\n'); console.log(`${agent.name}: woke ${now}`); process.exit(0);
  }
  const me = identity(agent, work);
  const boards = {};
  for (const key of agent.boards || ['mino']) { if (!BOARDS[key]) throw new Error(`no board ${key}`); boards[key] = await readBoard(fetch, key); }
  const t = triage(agent, me, boards, readJson(stateFile(work, agent.name), {}), cfg);
  if (cmd === 'triage') console.log(JSON.stringify(t, null, 2));
  else if (cmd === 'brief') console.log(brief(agent, me, t, cfg));
  else { console.error('triage | brief | identify | done'); process.exit(2); }
}
void boardUri;
