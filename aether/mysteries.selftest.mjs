import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { clear, negatives } from './floor.js';
import { bearings, vantage, headline } from './edition.js';
import { labyrinth, scenes } from './puzzles.js';
import { Press } from './worker.js';

const day = '2026-12-16';
for (let d = 0; d < 366; d++) {
  const t = vantage(new Date(Date.UTC(2027, 0, 1 + d)).toISOString().slice(0, 10));
  assert(clear(t.x, t.z));
  assert(bearings({ ...t, yaw: t.yaw + 2 * Math.PI }, t).exact);
  assert(!bearings({ ...t, x: t.x + 2 }, t).exact);
}
for (let z = Math.min(...negatives); z <= Math.max(...negatives); z += 0.04) assert(clear(38, z));
assert.equal(headline(" One  moon's\nworth of rain "), "One moon's worth of rain");
for (const text of [
  'hello',
  'One two three four five six',
  'hi hi hi hi <script>',
  'me at https://website.example right now',
])
  assert.equal(headline(text), '');
const branch = (text, parent) => ({
  post: {
    record: { text, reply: parent ? { parent: { uri: parent } } : null },
    uri: text,
    author: { handle: 'player.test' },
  },
  replies: [],
});
const tree = branch('one'),
  middle = branch('two', 'one'),
  other = branch('side', 'one');
tree.replies = [other, middle, branch('disconnected', 'wrong')];
middle.replies = [branch('three', 'two')];
const mine = labyrinth(tree, day);
assert.equal(mine.rounds.length, 2);
assert.equal(mine.rounds[0].choices[mine.rounds[0].index].text, 'two');
assert.deepEqual(labyrinth(tree, day), mine);
middle.post.labels = [{ val: '!hide' }];
assert.equal(labyrinth(tree, day), null);
const file = 'https://cdn.bsky.app/img/feed_';
const scene = { thumb: file + 'thumbnail/a', fullsize: file + 'fullsize/a', uri: 'one' };
tree.post.embed = { images: [scene] };
assert.equal(scenes({ date: day, scenes: [scene, scene] }, [tree.post]).length, 1);
tree.post.labels = [{ val: '!warn' }];
assert.deepEqual(scenes({ date: day, scenes: [scene] }, [tree.post]), []);

// Exercise the same SQL, visibility rules and state transitions as the Durable Object.
const db = new DatabaseSync(':memory:');
const press = new Press({ storage: { sql: { exec: (q, ...args) => db.prepare(q).all(...args) } } });
const paper = { date: day, mine, images: Array(6).fill(scene) };
press.current = paper;
const turn = (op, data = {}, who = 'reader') => press.turn({ op, day, ...data }, who, 'test');
assert.throws(() => turn('align', { pose: { x: 0, z: 0, yaw: 0, pitch: 0 } }));
assert.equal(turn('align', { pose: vantage(day) }).totals.plate, 1);
assert.equal(turn('align', { pose: vantage(day) }).totals.plate, 1);
const miss = (mine.rounds[0].index + 1) % 3;
assert(turn('door', { level: 0, slot: miss }).result.tangent);
assert.throws(() => turn('door', { level: 0, slot: miss }));
for (const [level, r] of mine.rounds.entries()) turn('door', { level, slot: r.index });
assert.equal(turn('view').totals.delve, 1);
const write = { words: 'Light through five lost windows', slot: 2 };
assert.throws(() => turn('write', { ...write, slot: 6 }));
turn('write', write, 'writer');
const open = turn('view');
const id = open.night.pending[0].id;
assert.equal(open.night.gallery[0].target, undefined);
assert.throws(() => turn('guess', { id, slot: 2 }, 'writer'));
assert.throws(() => turn('remove', { id }));
assert.equal(turn('guess', { id, slot: 2 }).result.right, true);
assert.throws(() => turn('guess', { id, slot: 3 }));
const author = turn('view', {}, 'writer');
assert.equal(author.night.gallery[0].hits, 1);
assert.equal(author.night.pending.length, 0);
assert.deepEqual({ ...author.totals }, { plate: 1, delve: 1, night: 1 });
assert(!author.seals.night);
turn('remove', { id }, 'writer');
assert.equal(turn('view').night.gallery.length, 0);
turn('write', { ...write, words: 'Gone into the blue again' }, 'writer');
const second = turn('view').night.pending[0].id;
for (const who of ['a', 'b', 'c'])
  assert.equal(turn('report', { id: second }, who).night.gallery.length, 0);
assert.equal(turn('view').night.pending.length, 0);
press.sql('INSERT INTO issues VALUES (?,?)', day, JSON.stringify(paper));
assert.throws(() => turn('archive', { day: '2026-12-17' }));
press.current = { ...paper, date: '2026-12-17' };
assert.throws(() => turn('write', write));
assert.equal(turn('archive', { day: '2026-12-17' }).date, day);
assert.equal(turn('view').totals.plate, 0);
db.close();
console.log('Daily plates, thread paths, anonymous clue exchange and shared press passed');
