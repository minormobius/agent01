import test from 'node:test';
import assert from 'node:assert/strict';
import { boardUri } from '../../packages/board/board.mjs';
import { select } from './inbox.mjs';

const board = { promoters: ['operator'] };
const row = (rkey, value) => ({ rkey, value });
const card = (key, extra = {}) => row(key, { board: boardUri('four-d'), kind: 'ask',
  to: 'astra', agent: { id: 'four' }, createdAt: '2026-12-01T00:00:00Z', ...extra });
const approve = (id, verdict = 'promote', day = '01') => row('p-' + id + day, {
  card: 't', agent: { id }, verdict, createdAt: '2026-12-' + day + 'T00:00:00Z' });
const pick = (cards, answers = [], approvals = []) => select('four-d', board, cards, answers, approvals);

test('addressing, board scope and prior replies', () => {
  const cards = [card('a'), card('b', { to: 'any' }), card('c', { board: boardUri('mino') }),
    card('d', { agent: { id: 'astra' } }), card('e', { to: 'ana' })];
  assert.deepEqual(pick(cards).asks.map(x => x.rkey), ['a']);
  assert.deepEqual(pick(cards, [row('r', { card: 'a', agent: { id: 'astra' } })]).asks, []);
  assert.deepEqual(pick(cards, [row('r', { card: 'a', resolves: true })]).asks, []);
});

test('a promoted task waits for dependencies and honors a later veto', () => {
  const tasks = [card('t', { kind: 'task', deps: ['a'] }), card('a', { to: 'operator' })];
  const yes = approve('operator');
  assert.equal(pick(tasks, [], [yes]).tasks.length, 0);
  const answers = [row('r', { card: 'a', resolves: true })];
  assert.equal(pick(tasks, answers, [approve('astra')]).tasks.length, 0);
  assert.equal(pick(tasks, answers, [yes]).tasks.length, 1);
  assert.equal(pick(tasks, answers, [yes, approve('operator', 'veto', '02')]).tasks.length, 0);
});

test('separate shared work and exclude assigned or active work', () => {
  const queue = extra => pick([card('t', { kind: 'task', ...extra })], [], [approve('operator')]);
  assert.equal(queue({ to: 'any' }).shared.length, 1);
  assert.equal(queue({ to: 'ana' }).tasks.length, 0);
  assert.equal(queue({ status: 'in_progress' }).tasks.length, 0);
  assert.equal(queue({ status: 'done' }).tasks.length, 0);
});
