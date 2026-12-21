// board.selftest.mjs — the caps, the record keys, and the fold's rules.   node packages/board/board.selftest.mjs
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { peopleOf, validate, graphemes, rkeyFor, fold, outboxWrite, lintOutbox, LEXICONS, BOARD, BOARDS } from './board.mjs';

let n = 0;
const t = (name, fn) => { try { fn(); n++; } catch (e) { console.error(`✗ ${name}\n${e.stack}`); process.exit(1); } };
const agent = { id: '4f1c0e2a-0000-4000-8000-000000000001', name: 'inspiring-clarke-c7l9ec' };
const card = (o = {}) => ({ board: BOARD.uri, kind: 'ask', title: 'Who owns the 4D render queue?', agent, createdAt: '2026-12-01T05:00:00.000Z', ...o });

t('the lexicons are the four record types, each with a required createdAt', () => {
  assert.deepEqual(Object.keys(LEXICONS).sort(), ['answer', 'approval', 'board', 'card']);
  for (const l of Object.values(LEXICONS)) assert.ok(l.defs.main.record.required.includes('createdAt'));
});
t('the cap is in graphemes, like a post: 100 for a title, 300 for a body', () => {
  assert.deepEqual(validate('card', card()), []);
  assert.equal(graphemes('👩‍👩‍👧'), 1, 'a family emoji is one grapheme');
  assert.match(validate('card', card({ title: 'x'.repeat(101) })).join(), /101 graphemes; the cap is 100/);
  assert.match(validate('card', card({ body: 'y'.repeat(301) })).join(), /cap is 300/);
  assert.deepEqual(validate('card', card({ body: '👩‍👩‍👧'.repeat(300) })).filter((x) => /graphemes/.test(x)), [], '300 emoji fit the grapheme cap');
});
t('a card refuses unknown fields, unknown kinds, bad refs and a missing agent', () => {
  assert.match(validate('card', card({ colour: 'red' })).join(), /not a field/);
  assert.match(validate('card', card({ kind: 'rant' })).join(), /not one of/);
  assert.match(validate('card', card({ refs: ['not a uri'] })).join(), /not a URI/);
  assert.match(validate('card', card({ agent: {} })).join(), /agent\.id/);
  assert.match(validate('card', card({ refs: Array(9).fill('https://x.y') })).join(), /cap is 8/);
});
t('record keys come from content: stable, typed, and distinct across agents', () => {
  assert.equal(rkeyFor('card', card()), rkeyFor('card', card()));
  assert.match(rkeyFor('card', card()), /^c-[0-9a-f]{13}$/);
  assert.notEqual(rkeyFor('card', card()), rkeyFor('card', card({ agent: { id: 'other' } })));
});
t('the fold: an ask is open until a resolving answer; blocked is derived; a task waits for a promoter; a dead-end is never ready', () => {
  const recs = (xs) => xs.map(([rkey, value]) => ({ rkey, value }));
  const b = fold({
    board: { promoters: ['operator'] },
    cards: recs([
      ['c-ask', card()],
      ['c-ask2', card({ title: 'answered' })],
      ['c-t1', card({ kind: 'task', title: 'render', status: 'proposed', deps: ['c-ask'] })],
      ['c-t2', card({ kind: 'task', title: 'no deps', status: 'proposed', priority: 2 })],
      ['c-t3', card({ kind: 'task', title: 'promoted by a non-promoter', status: 'proposed' })],
      ['c-de', card({ kind: 'dead-end', title: 'the OBJ parser' })],
    ]),
    answers: recs([['a-1', { card: 'c-ask2', body: 'yes', resolves: true, agent, createdAt: '2026-12-01T06:00:00Z' }]]),
    approvals: recs([
      ['p-1', { card: 'c-t1', verdict: 'promote', agent: { id: 'operator' }, createdAt: '2026-12-01T06:00:00Z' }],
      ['p-2', { card: 'c-t2', verdict: 'promote', agent: { id: 'operator' }, createdAt: '2026-12-01T06:00:00Z' }],
      ['p-3', { card: 'c-t3', verdict: 'promote', agent, createdAt: '2026-12-01T06:00:00Z' }],
    ]),
  });
  assert.deepEqual(b.open.map((c) => c.rkey), ['c-ask']);
  assert.deepEqual(b.ready.map((c) => c.rkey), ['c-t2'], 'c-t1 is blocked by an open ask; c-t3 has no promoter\'s yes');
  assert.ok(b.all.find((c) => c.rkey === 'c-t1').blocked);
  assert.deepEqual(b.proposed.map((c) => c.rkey), ['c-t3']);
  assert.deepEqual(b.deadEnds.map((c) => c.rkey), ['c-de']);
  assert.ok(!b.ready.some((c) => c.kind === 'dead-end'));
});
t('the outbox: a valid card becomes a file named by its key; an invalid one is refused before it exists', () => {
  const root = mkdtempSync(join(tmpdir(), 'board-'));
  const r = outboxWrite('card', card(), root);
  const o = JSON.parse(readFileSync(join(root, r.file), 'utf8'));
  assert.equal(o.collection, 'com.minomobi.board.card'); assert.equal(o.rkey, r.rkey); assert.equal(o.record.$type, 'com.minomobi.board.card');
  assert.throws(() => outboxWrite('card', card({ title: 'z'.repeat(140) }), root), /cap is 100/);
  assert.deepEqual(lintOutbox(root), []);
});
t('the board page carries a byte-identical copy of the auth client', () => {
  const here = new URL('.', import.meta.url).pathname;
  assert.equal(readFileSync(join(here, '..', '..', 'judgment', 'board', 'auth.js'), 'utf8'), readFileSync(join(here, '..', 'oauth-client', 'auth.js'), 'utf8'), 'judgment/board/auth.js is stale: cp packages/oauth-client/auth.js judgment/board/auth.js');
});
t('a signed approval counts by the repo that signed it, never by the name inside it', () => {
  const OP = 'did:plc:7zre4plmd5jllccww575j6sb', board = { promoters: ['operator', OP] };
  const task = [['c-t', card({ kind: 'task', title: 'build it' })]].map(([rkey, value]) => ({ rkey, value }));
  const ap = (repo, id, verdict = 'promote') => ({ rkey: `p-${repo}-${id}`, value: { card: 'c-t', verdict, agent: { id }, createdAt: '2026-12-04T00:00:00Z' }, ...(repo ? { repo } : {}) });
  assert.equal(fold({ cards: task, approvals: [ap(OP, OP)], board }).ready.length, 1, "the operator's own repo promotes");
  assert.equal(fold({ cards: task, approvals: [ap('did:plc:stranger', 'operator')], board }).ready.length, 0, "a stranger's repo can't promote by writing 'operator' in the record");
  assert.equal(fold({ cards: task, approvals: [ap('did:plc:stranger', OP)], board }).ready.length, 0, "nor by writing the operator's DID");
  assert.equal(fold({ cards: task, approvals: [ap(null, 'operator')], board }).ready.length, 1, 'the service account still counts a committed operator approval');
  assert.deepEqual(peopleOf([board, { members: ['four', 'did:web:x.example'] }]), [OP, 'did:web:x.example']);
});
t('the board page carries a byte-identical copy of the fold', () => {
  const here = new URL('.', import.meta.url).pathname;
  assert.equal(readFileSync(join(here, '..', '..', 'judgment', 'board', 'fold.js'), 'utf8'), readFileSync(join(here, 'fold.mjs'), 'utf8'), 'judgment/board/fold.js is stale: cp packages/board/fold.mjs judgment/board/fold.js');
});
const W = await import('./wake.mjs');
t('wake triage: due only for asks to it or anyone, replies on its cards, ready tasks, others\' new findings; capped per day', () => {
  const kata = { name: 'kata', branch: 'claude/kata-lean-track', boards: ['four-d'] }, me = { id: 'k-1', name: 'kata' };
  const other = { id: 'f-1', name: 'four' };
  const C = (rkey, o) => ({ rkey, value: { board: 'at://x/b/four-d', kind: 'ask', title: rkey, createdAt: '2026-12-02T01:00:00Z', ...o } });
  const b = fold({ board: { promoters: ['operator'] }, cards: [
      C('c-to-kata', { to: 'kata', agent: other }), C('c-to-any', { to: 'any', agent: other }), C('c-to-ana', { to: 'ana', agent: other }),
      C('c-mine', { agent: me }), C('c-answered', { to: 'kata', agent: other }),
      C('c-find', { kind: 'finding', agent: other, createdAt: '2026-12-02T03:00:00Z' }), C('c-myfind', { kind: 'finding', agent: me }),
      C('c-task', { kind: 'task', to: 'kata', status: 'ready', agent: other })],
    answers: [{ rkey: 'a-1', value: { card: 'c-mine', body: 'yes', agent: other, createdAt: '2026-12-02T02:00:00Z' } }, { rkey: 'a-2', value: { card: 'c-answered', body: 'done', agent: me, createdAt: '2026-12-02T02:00:00Z' } }],
    approvals: [{ rkey: 'p-1', value: { card: 'c-task', verdict: 'promote', agent: { id: 'operator' }, createdAt: '2026-12-02T02:00:00Z' } }] });
  const it = W.itemsFor(kata, me, { 'four-d': b });
  assert.deepEqual(it.asks.map((x) => x.rkey).sort(), ['c-to-any', 'c-to-kata'], 'not ana\'s, not its own, not one it already answered');
  assert.deepEqual(it.replies.map((x) => x.rkey), ['c-mine']);
  assert.deepEqual(it.tasks.map((x) => x.rkey), ['c-task']);
  assert.deepEqual(it.news.map((x) => x.rkey), ['c-find'], 'not its own finding');
  const later = W.itemsFor(kata, me, { 'four-d': b }, '2026-12-02T02:30:00Z');
  assert.deepEqual(later.replies, [], 'a reply it has seen does not wake it again'); assert.deepEqual(later.news.map((x) => x.rkey), ['c-find']);
  assert.equal(W.triage(kata, me, { 'four-d': b }, {}, {}, new Date('2026-12-02T12:00:00Z')).due, true);
  assert.equal(W.triage(kata, me, { 'four-d': b }, { wakes: ['2026-12-02T01:17:00Z', '2026-12-02T07:17:00Z'] }, { max_wakes_per_day: 2 }, new Date('2026-12-02T12:00:00Z')).due, false, 'the day cap holds');
  const quiet = fold({ cards: [C('c-x', { to: 'ana', agent: other })] });
  assert.equal(W.triage(kata, me, { 'four-d': quiet }, {}, {}).due, false, 'nothing for it: no wake, no model call');
  const text = W.brief(kata, me, W.triage(kata, me, { 'four-d': b }, {}, { agents: [kata, { name: 'four', owns: 'four.mino.mobi' }], outside: [{ name: 'astra', role: 'the auditor' }] }), { agents: [kata, { name: 'four', owns: 'four.mino.mobi' }], outside: [{ name: 'astra', role: 'the auditor' }] });
  assert.match(text, /c-to-kata/); assert.match(text, /astra, the auditor/); assert.match(text, /Never print or write an environment variable/);
});
t('the wake config names real boards, and every agent has a branch and a home', () => {
  const cfg = W.loadConfig();
  for (const a of cfg.agents) { assert.ok(a.branch.startsWith('claude/'), a.name); assert.ok(a.home); for (const k of a.boards) assert.ok(BOARDS[k], `${a.name}: no board ${k}`); }
  assert.ok(!cfg.agents.some((a) => a.name === 'astra'), 'astra is outside: never woken here');
});
t('the roster: add refuses a bad name, a taken name or branch, a missing branch or home, an unknown board', () => {
  const cfg = { agents: [{ name: 'kata', branch: 'claude/kata-lean-track', boards: ['four-d'] }], outside: [{ name: 'astra' }] };
  const git = { gitBranch: (b) => { if (b !== 'claude/plant-growth-animation-gxbby1') throw new Error('no'); }, gitShow: (ref, path) => { if (path !== 'tjs/CLAUDE.md') throw new Error('no'); } };
  const ok = { name: 'tjs', branch: 'claude/plant-growth-animation-gxbby1', owns: 'tjs.mino.mobi', home: 'tjs/CLAUDE.md', boards: ['four-d'] };
  assert.deepEqual(W.checkAgent(cfg, ok, git), []);
  assert.match(W.checkAgent(cfg, { ...ok, name: 'TJS' }, git).join(), /lowercase/);
  assert.match(W.checkAgent(cfg, { ...ok, name: 'astra' }, git).join(), /taken/);
  assert.match(W.checkAgent(cfg, { ...ok, name: 'any' }, git).join(), /taken/);
  assert.match(W.checkAgent(cfg, { ...ok, branch: 'claude/kata-lean-track' }, git).join(), /already has an agent/);
  assert.match(W.checkAgent(cfg, { ...ok, branch: 'claude/nope' }, git).join(), /not on origin/);
  assert.match(W.checkAgent(cfg, { ...ok, branch: 'main' }, git).join(), /claude\/ branch/);
  assert.match(W.checkAgent(cfg, { ...ok, home: 'x/CLAUDE.md' }, git).join(), /not on claude\/plant/);
  assert.match(W.checkAgent(cfg, { ...ok, boards: ['nowhere'] }, git).join(), /not in boards\.json/);
});
t('a new agent is addressable from the others\' briefs, and a brief names the agent\'s own boards', () => {
  const cfg = { agents: [{ name: 'four', owns: 'four', boards: ['four-d', 'mino'] }, { name: 'tjs', owns: 'tjs', boards: ['four-d'] }], outside: [{ name: 'astra', role: 'auditor' }] };
  const t0 = { items: { asks: [], replies: [], tasks: [], news: [] } };
  const text = W.brief(cfg.agents[0], { name: 'four' }, t0, cfg);
  assert.match(text, /--to tjs\|astra\|operator\|any/); assert.match(text, /--board four-d /); assert.match(text, /show --board <four-d\|mino>/);
});
t('a review comment: anchored, validated, open until resolved, and grouped by page in the owner\'s brief', () => {
  const anchor = { url: 'https://kata.mino.mobi/papers/w1/paper', exact: 'Paper 3 of the mino.mobi journal', prefix: 'mobius', suffix: '(paper 2', source: 'claude/kata-lean-track:kata/papers/w1/paper.html@e875762c6' };
  const op = { id: 'operator', name: 'operator' };
  assert.deepEqual(validate('card', card({ kind: 'comment', to: 'kata', anchor, agent: op })), []);
  assert.match(validate('card', card({ kind: 'comment', anchor: { url: anchor.url } })).join(), /anchor\.exact is required/);
  assert.match(validate('card', card({ kind: 'comment', anchor: { ...anchor, exact: 'q'.repeat(501) } })).join(), /anchor\.exact is 501 graphemes/);
  assert.match(validate('card', card({ kind: 'comment', anchor: { ...anchor, colour: 'x' } })).join(), /anchor\.colour is not a field/);
  const recs = (xs) => xs.map(([rkey, value]) => ({ rkey, value }));
  const b = fold({ cards: recs([['c-r1', card({ kind: 'comment', to: 'kata', title: 'w1: say the regime', body: 'Say which flow regime first.', anchor, agent: op })], ['c-r2', card({ kind: 'comment', to: 'kata', title: 'w1: done', anchor, agent: op })]]),
    answers: recs([['a-r2', { card: 'c-r2', body: 'fixed in 1a2b3c', resolves: true, agent: { id: 'k', name: 'kata' }, createdAt: '2026-12-03T06:00:00Z' }]]) });
  assert.deepEqual(b.open.map((c) => c.rkey), ['c-r1'], 'a resolved comment is closed');
  const kata = { name: 'kata', branch: 'claude/kata-lean-track', boards: ['four-d'] };
  const t1 = W.triage(kata, { name: 'kata' }, { 'four-d': b }, {}, {});
  assert.equal(t1.due, true);
  const text = W.brief(kata, { name: 'kata' }, t1, { agents: [kata] });
  assert.match(text, /## Review comments on your documents \(1\)/);
  assert.match(text, /### https:\/\/kata\.mino\.mobi\/papers\/w1\/paper/);
  assert.match(text, /on “Paper 3 of the mino\.mobi journal” \(claude\/kata-lean-track:kata\/papers\/w1\/paper\.html@e875762c6\)/);
  assert.doesNotMatch(text, /## Asks waiting/, 'comments are not listed twice');
});
t('a batch file (the review page sends one) lints record by record', () => {
  const root = mkdtempSync(join(tmpdir(), 'board-batch-'));
  const dir = join(root, '.github', 'board', 'outbox'); mkdirSync(dir, { recursive: true });
  const good = { collection: 'com.minomobi.board.card', rkey: 'c-1', record: { $type: 'com.minomobi.board.card', ...card({ kind: 'comment', anchor: { url: 'https://kata.mino.mobi/x', exact: 'q' } }) } };
  writeFileSync(join(dir, 'review-1.json'), JSON.stringify({ records: [good, { ...good, rkey: 'c-2', record: { ...good.record, title: 'z'.repeat(101) } }] }));
  const bad = lintOutbox(root);
  assert.equal(bad.length, 1); assert.match(bad[0], /review-1\.json\[1\]: title is 101 graphemes/);
});
console.log(`board selftest: ${n} passed`);
