import assert from 'node:assert/strict';
import { simulate, code } from '../../../public/vent/field/field.mjs';
import { opts } from '../../../public/vent/sea/case.mjs';
import library from '../../../public/vent/sea/responses.mjs';
import { prepare, plume, flow } from '../../../public/vent/sea/neighborhoods/plumes.mjs';
import { test } from '../../../public/vent/sea/neighborhoods/dye.mjs';
import { transport } from '../../../public/vent/sea/flow/model.mjs';
const seed = 976;
for (const distance of [0, 120, 180, 240, 'spread']) {
  for (const rotate of [null, 0]) {
    const twin = distance !== 'spread';
    const s = simulate({ ...opts, seed, twin, distance, longTail: true, rotate }, true, library);
    assert.equal(s.births.filter((b) => !b.y).length, 6);
    assert.equal(s.R.sites.length, 96);
    assert(s.sample.every((a) => a.surplusC > 0 && a.output <= s.R.watts && a.consumerError < 1e-6));
    assert(s.frames.every((row) => row.every((a, i) => a.height + s.R.sites[i].y < 30 && a.W > 0)));
    const p = prepare(s, 250, 48);
    const a = plume(p, { pressure: true, detail: true });
    assert(a.stats.qErr < 1e-9 && a.stats.bErr < 1e-10);
    assert.equal(new Set(a.lids.flatMap((l) => l.ids)).size, 96);
    if (twin) {
      for (const i of [0, 1]) {
        const q = test(p, a.field, seed, i);
        assert(q.arrived > 0 && q.arrived < 1 && q.err < 1e-8);
      }
    }
    if (!distance && rotate === null) {
      assert.equal(a.stats.plumes, 4);
      assert.equal(plume(p, { touch: 0 }).stats.plumes, 96);
      const east = s.frames[250].slice(48);
      assert.equal(east.filter((q) => q.strain === 2).length, 39);
      assert(Math.abs(transport(p.grid, a.field, 0.03, false).budget.at(-1).lifted - 0.6647720346) < 1e-8);
    }
    if (distance === 180 && rotate === null) {
      assert.equal(s.frames[250].slice(48).filter((a) => a.root >= 0 && a.root < 48).length, 27);
      assert(Math.abs(test(p, a.field, seed, 0).arrived - 0.1174128768) < 1e-8);
    }
  }
}
console.log('All interactive layouts and founding treatments passed.');
