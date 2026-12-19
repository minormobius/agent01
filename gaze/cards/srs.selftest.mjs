// node gaze/cards/srs.selftest.mjs — the spacing rules, with known answers.
import assert from 'node:assert/strict';
import { MIN, DAY, fresh, next, span, preview, queue, nextDue, pick } from './srs.js';

const t0 = 1_800_000_000_000;
let s = fresh(t0);
assert.deepEqual([s.ivl, s.ease, s.due], [0, 2.5, t0], 'a new card is due at once');

// good, good, good: 1 day, then 2.5, then 6.25
s = next(s, 'good', t0); assert.equal(s.ivl, 1); assert.equal(s.due, t0 + DAY);
s = next(s, 'good', s.due); assert.equal(s.ivl, 2.5);
s = next(s, 'good', s.due); assert.equal(s.ivl, 6.25); assert.equal(s.reps, 3);

// a miss sends it back to learning, costs ease, and counts as a lapse only once it had an interval
const lapsed = next(s, 'again', t0);
assert.deepEqual([lapsed.ivl, lapsed.due, lapsed.lapses, lapsed.ease], [0, t0 + MIN, 1, 2.3]);
assert.equal(next(fresh(t0), 'again', t0).lapses, 0, 'missing a new card is not a lapse');
assert.equal(next(lapsed, 'good', t0).ivl, 1, 'after a miss, good starts again at a day');
let low = fresh(t0); for (let i = 0; i < 12; i++) low = next(low, 'again', t0);
assert.equal(low.ease, 1.3, 'ease has a floor');

// hard while learning comes back in ten minutes; hard later grows slowly but always grows
assert.equal(next(fresh(t0), 'hard', t0).due, t0 + 10 * MIN);
assert.equal(next({ ...fresh(t0), ivl: 1 }, 'hard', t0).ivl, 2);
assert.equal(next({ ...fresh(t0), ivl: 10 }, 'hard', t0).ivl, 12);
// easy jumps
assert.equal(next(fresh(t0), 'easy', t0).ivl, 4);
assert.equal(next({ ...fresh(t0), ivl: 4 }, 'easy', t0).ivl, 4 * 2.5 * 1.3);
// the grades order the intervals
for (const ivl of [0, 1, 3, 20]) { const b = { ...fresh(t0), ivl }, d = g => next(b, g, t0).due; assert.ok(d('again') < d('hard') && d('hard') < d('good') && d('good') < d('easy'), `order at ${ivl}`); }
assert.throws(() => next(s, 'fine', t0));
// next() does not touch its argument
const frozen = Object.freeze({ ...fresh(t0), seen: Object.freeze(['a']) }); next(frozen, 'good', t0);

assert.deepEqual([span(MIN), span(10 * MIN), span(3 * 3600000), span(DAY), span(6.25 * DAY), span(60 * DAY), span(730 * DAY)], ['1 min', '10 min', '3 h', '1 d', '6 d', '2 mo', '2.0 y']);
assert.equal(span(DAY - 5 * MIN), '1 d', 'a day less a few minutes is a day, not 24 h');
assert.deepEqual(preview(fresh(t0), t0), { again: '1 min', hard: '10 min', good: '1 d', easy: '4 d' });

// the queue: due cards oldest first; nothing due but one learning card soon: show it; never the same twice running
const st = { a: { ...fresh(t0), due: t0 - 5 }, b: { ...fresh(t0), due: t0 - 9 }, c: { ...fresh(t0), ivl: 3, due: t0 + DAY } };
assert.deepEqual(queue(st, t0), ['b', 'a']);
assert.deepEqual(queue(st, t0, 'b'), ['a', 'b']);
assert.deepEqual(queue({ a: { ...fresh(t0), due: t0 + 5 * MIN }, c: st.c }, t0), ['a'], 'a learning card five minutes off is shown');
assert.deepEqual(queue({ a: { ...fresh(t0), due: t0 + 30 * MIN }, c: st.c }, t0), [], 'half an hour off is not');
assert.deepEqual(queue({ c: st.c }, t0), []);
assert.deepEqual(queue({ a: st.a }, t0, 'a'), ['a'], 'the only card may repeat');
assert.equal(nextDue(st), t0 - 9); assert.equal(nextDue({}), Infinity);

// pick: every example is shown before any comes round again
const ex = Array.from({ length: 6 }, (_, i) => ({ id: 'e' + i }));
let seen = [], order = [], r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
for (let i = 0; i < 18; i++) { const [e, nx] = pick(ex, seen, rnd); order.push(e.id); seen = nx; }
for (let i = 0; i + 6 <= 18; i++) assert.equal(new Set(order.slice(i, i + 6)).size, 6, 'six in a row are six different examples');
assert.equal(pick([{ id: 'only' }], ['only'])[0].id, 'only', 'a single example may repeat');
assert.ok(seen.length <= 8);

console.log('srs selftest: all passed');
