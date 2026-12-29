import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  catalog,
  field,
  warm,
  grow,
  remove,
  sum,
  recovery,
  onset,
} from '../../../public/vent/sea/neighborhoods/mouth/forest/swarm/web.mjs';
import {
  traverse,
  replay,
  count,
} from '../../../public/vent/sea/neighborhoods/mouth/forest/swarm/swim.mjs';
import {
  ground,
  sites,
  settings,
  renew,
  area,
  day,
  Jkg,
} from '../../../public/vent/sea/neighborhoods/mouth/forest/migration/model.mjs';
const close = (x, y, d = 0.00001) => assert(Math.abs(x - y) < d, x + ' versus ' + y);
const site = catalog[0];
assert.equal(site.seed, 976);
for (const oxygen of [1, 0.75]) {
  const prev = ground(sites[192], { ...settings, oxygen });
  const t = warm(site, { web: 'chain', oxygen });
  for (let q = 0; q < 12; q++) {
    renew(prev);
    const b = grow(t);
    close(b.live, prev.mass);
    close(b.allowed, prev.lim);
    remove(t, b.allowed);
    for (let i = 0; i < t.K.length; i++) {
      prev.krill[i] -= prev.left[i];
      close(t.K[i], prev.krill[i]);
    }
  }
}
const total = (t) => 0.1 * sum(t.K) + sum(t.D) + sum(t.L);
for (const web of ['chain', 'detritus', 'linked']) {
  const t = warm(site, { web, shock: 'vent', priority: 0.25 });
  for (let q = 0; q < 32; q++) {
    const begin = total(t),
      r = grow(t, q % 5 === 0),
      take = r.allowed * 0.87;
    close(r.oxygen, r.spare + r.filmGas + (r.respired * 1.428) / 0.48);
    assert(r.filmGas <= r.oxygen * 0.25 + 1e-6);
    if (web !== 'linked') assert.equal(r.via, 0);
    assert.throws(() => remove(t, r.allowed + 1));
    remove(t, take);
    close(begin + r.source, total(t) + 0.1 * take + r.buried + r.respired + (r.filmGas * 0.48) / 1.428);
    close(sum(t.spare), r.spare - take * 0.238);
  }
  const noCut = recovery(site, { web, drop: 0 });
  assert.equal(noCut.recovery, 1);
  assert(noCut.rows.every((x) => x.ratio === 1));
}
assert.equal(grow(field(site, { oxygen: 0 })).allowed, 0);
for (const [opts, q] of [
  [{ web: 'chain' }, 36],
  [{}, 27],
  [{ shock: 'vent' }, 44],
  [{ shock: 'vent', priority: 0.25 }, 29],
]) {
  const r = recovery(site, opts);
  assert.equal(r.recovery, q);
  assert.equal(r.rows.filter((b) => b.hit).length, 2);
  assert(r.rows.slice(0, onset).every((b) => b.ratio === 1));
  assert(r.rows.slice(onset + q + 1, onset + q + 5).every((b) => Math.abs(b.ratio - 1) <= 0.05));
}
const base = traverse();
assert.equal(base.paid, true);
assert.equal(base.log.length, 96 * 48);
close(base.distance, 4978.878471);
close(base.eaten, 134362.425562);
close(base.eaten - base.required, ((base.days - 20) * 1000 * day) / Jkg);
assert.equal(new Set(base.log.map((r) => r.id)).size, 96);
for (const r of [base.log[0], base.log[700], base.log.at(-1)]) {
  const f = replay(base.o, r);
  close(f.net, r.kg * 1000);
  close(f.before.thickness, r.depth);
  close(f.before.peak, r.peak);
  for (const row of f.frames) {
    close(sum(row.values) * area + row.net, r.live);
    assert(row.values.every((x) => x >= 0));
    assert(row.net <= Math.min(r.allowed, r.limit) + 1e-6);
  }
}
const passive = traverse({ swim: 0 });
assert(!passive.paid);
close(passive.depth, count);
assert(!traverse({ scent: 0 }, -1).paid);
const cut = traverse({ event: 'food', drop: 0.3 }, -1);
assert(cut.paid);
assert.equal(cut.log.filter((r) => r.hit).length, 192);
const first = cut.log[96 * onset];
close(replay(cut.o, first).net, first.kg * 1000);
assert(!traverse({ event: 'food', drop: 0.3, web: 'chain' }, -1).paid);
function read(name, n) {
  const url = new URL(
    '../../../public/vent/sea/neighborhoods/mouth/forest/swarm/' + name + '.csv',
    import.meta.url,
  );
  const [keys, ...rows] = readFileSync(url, 'utf8')
    .trim()
    .split('\n')
    .map((l) => l.split(','));
  assert.equal(rows.length, n);
  return rows.map((v) => Object.fromEntries(keys.map((k, i) => [k, v[i]])));
}
const data = read('recovery', 3840);
for (const [web, shock, priority, median, returned] of [
  ['chain', 'food', 1, 37, 64],
  ['linked', 'food', 1, 28, 64],
  ['linked', 'vent', 1, 44, 63],
  ['linked', 'vent', 0.25, 30, 64],
]) {
  const rows = data.filter(
    (r) =>
      r.web === web &&
      r.shock === shock &&
      +r.priority === priority &&
      +r.oxygen === 1 &&
      +r.drop === 0.5 &&
      +r.length === 2 &&
      +r.refuge === 0.15 &&
      +r.pressure === 0.125,
  );
  assert.equal(rows.length, 64);
  const a = rows
    .filter((r) => r.recovery_q)
    .map((r) => +r.recovery_q)
    .sort((x, y) => x - y);
  assert.equal(a.length, returned);
  close((a[Math.floor((a.length - 1) / 2)] + a[Math.floor(a.length / 2)]) / 2, median);
}
function check(rows, targets) {
  for (const [label, paid] of Object.entries(targets)) {
    const trials = rows.filter((r) => r.label === label);
    assert.equal(trials.length, 12);
    assert.equal(sum(trials.map((r) => +r.paid)), paid);
  }
}
check(read('routes', 277), {
  reference: 12,
  passive: 0,
  blind: 0,
  solitary: 12,
  mixing: 0,
  scatter: 0,
  food: 0,
});
check(read('cuts', 576), {
  food_30_chain_100: 0,
  food_30_detritus_100: 0,
  food_30_linked_100: 12,
  food_35_linked_100: 0,
  vent_30_linked_100: 6,
  vent_30_linked_25: 12,
});
console.log('Swarm, paired shocks, oxygen, carbon and hunter replay passed');
