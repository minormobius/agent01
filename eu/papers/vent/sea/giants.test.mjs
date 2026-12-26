import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { grow, feed, groups, yieldMg } from '../../../public/vent/sea/neighborhoods/mouth/giants/model.mjs';
import sources from '../../../public/vent/sea/neighborhoods/mouth/giants/sources.mjs';
import { parse } from '../../../public/vent/sea/neighborhoods/mouth/insulation/profile.mjs';

const close = (a, b, tol = 1e-7) => assert(Math.abs(a - b) < tol, a + ' vs ' + b);
const url = new URL('../../../public/vent/sea/neighborhoods/mouth/giants/trials.csv', import.meta.url);
const rows = parse(readFileSync(url, 'utf8'));
assert.equal(rows.length, 1440);
assert.equal(
  new Set(rows.map((r) => [r.feed, r.design, r.radius, r.k, r.leak, r.alk, r.wear].join('/'))).size,
  1440,
);
assert.equal(sources.length, 16);
close(sources[3].strength, 14.029643177287653);
for (const key of Object.keys(groups)) {
  const s = feed(key);
  close(s.W, 4 * s.q * (s.t - 4));
  assert.equal(s.codes.length, new Set(s.codes).size);
  for (const design of ['core', 'split']) {
    const cases = rows.filter((r) => r.feed === key && r.design === design);
    assert.equal(cases.length, 180);
    const wins = cases.filter((r) => r.reaches_30k);
    assert.equal(wins.length, design === 'core' ? { one: 0, three: 0, six: 24, all: 86 }[key] : 0);
    assert(
      wins.every((r) => r.alive_60 === 1 && r.live_m >= 60 && r.years_60 <= 30000 && r.safety_60 >= 2),
    );
    for (const leak of [0, 1]) {
      const t = grow({ feed: key, design, leak });
      let alive = true,
        prev = null;
      for (const p of t.points) {
        assert(p.safety >= 2 && p.margin >= -1e-6);
        assert(p.q <= s.q && p.topQ <= p.q + 1e-8);
        close(p.topQ, p.q * (1 - leak / 100) ** p.h);
        assert(p.topW <= s.W + 1e-8 && p.topT >= 4 && p.topT <= s.t + 1e-8);
        assert(p.out >= 4 && p.work + 4 * p.topQ * (p.out - 4) <= p.topW + 1e-7);
        assert(p.live ? alive && p.tipNet > 0 && p.metabolic > 0 : p.work === 0);
        alive = p.live;
        assert(p.potential <= 100.0869 && p.kgY > 0);
        close(p.repair + p.kgY, p.deposit);
        close(p.mixT, (p.out + 4) / 2);
        if (prev) {
          assert(p.years > prev.years);
          close(p.mass - prev.mass, p.kgM * 0.25);
        }
        prev = p;
      }
    }
  }
}
const t = grow(),
  p = t.points[240];
close(p.years, 21091.196, 0.01);
close(p.topT, 56.72, 0.01);
close(t.liveTop, 65.5);
close(p.wearLimit, 20.61, 0.01);
assert.equal(p.active, 150);
assert(p.live && p.baseSkin < 5 && p.work > 1.9 && p.work < 2);
const fine = grow({}, 0.0625);
close(p.years, fine.points[960].years, 0.01);
close(t.liveTop, fine.liveTop, 0.25);
close(t.top.h, fine.top.h, 0.25);
assert.equal(grow({ design: 'split' }).liveTop, 0.75);
assert.equal(grow({ feed: 'one' }).liveTop, 16);
assert.equal(grow({ leak: 0.2 }).liveTop, 59);
assert.equal(grow({ leak: 0.5 }).liveTop, 51.75);
assert.equal(grow({ alk: 0 }).top.h, 0);
assert.equal(grow({ wear: 25 }).stop, 'wear');
assert.equal(grow({ radius: 0.75 }).stop, 'load');
assert.equal(grow({ radius: 0.75 }).top.h, 57.75);
close(grow({ keep: 46 }).points[240].years * 2, p.years, 0.01);
assert.throws(() => yieldMg(2, 104));
assert.throws(() => grow({ keep: 101 }));
console.log(
  'Giant vents verified. Heat, pressure, mass, load, crown failure, height refinement and 1,440 comparisons.',
);
