// board.selftest.mjs — the caps, the record keys, and the fold's rules.   node packages/board/board.selftest.mjs
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { validate, graphemes, rkeyFor, fold, outboxWrite, lintOutbox, LEXICONS, BOARD } from './board.mjs';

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
t('the board page carries a byte-identical copy of the fold', () => {
  const here = new URL('.', import.meta.url).pathname;
  assert.equal(readFileSync(join(here, '..', '..', 'judgment', 'board', 'fold.js'), 'utf8'), readFileSync(join(here, 'fold.mjs'), 'utf8'), 'judgment/board/fold.js is stale: cp packages/board/fold.mjs judgment/board/fold.js');
});
console.log(`board selftest: ${n} passed`);
