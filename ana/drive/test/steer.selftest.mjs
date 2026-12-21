// STEER's selftest: the linkage closes, the joints do what the page says, and the Ackermann and cost claims hold.
import * as T from '../ed/js/steer.js';
let passes = 0, fails = 0;
const ok = (c, msg) => { if (c) { passes++; console.log(`  ✓ ${msg}`); } else { fails++; console.log(`  ✗ ${msg}`); } };
const deg = (x) => (x * 180) / Math.PI;
const dirs = Array.from({ length: 24 }, (_, i) => (i / 24) * 2 * Math.PI);

// 1. the linkage closes: every arm end sits in its slot, every way the stick points, both joints
{
  let worst = 0;
  for (const joint of ['cv', 'gimbal']) for (const lay of ['box', 'octa', 'trike', 'two']) {
    const R = T.rig(lay, { joint }); let prev = null;
    for (const t of dirs) for (const m of [0.3, 1]) { const sol = T.solve(R, T.plateFor([m * Math.cos(t), m * Math.sin(t)]), prev); prev = sol; worst = Math.max(worst, ...sol.map((w) => w.closure)); }
  }
  ok(worst < 1e-9, `the linkage closes: in all four cars, both joints, 48 stick positions each, every arm end sits in its slot to ${worst.toExponential(1)} m`);
}
// 2. which way the wheels turn: the plate moves against the stick, so front wheels turn with it and rear ones (octa) against
{
  const box = T.solve(T.rig('box'), T.plateFor([1, 0])), boxA = T.solve(T.rig('box'), T.plateFor([0, 1])), octa = T.solve(T.rig('octa'), T.plateFor([1, 0]));
  ok(box.every((w) => w.head[1] > 0.3 && Math.abs(w.head[2]) < 1e-9) && boxA.every((w) => w.head[2] > 0.3 && Math.abs(w.head[1]) < 1e-9) && octa[0].head[1] > 0.3 && octa[1].head[1] < -0.3,
    `stick right turns the box's front wheels right and no way ana (${deg(Math.asin(box[0].head[1])).toFixed(0)}°), stick ana turns them ana; the octa's rear wheel turns against its front (front ${deg(Math.asin(octa[0].head[1])).toFixed(0)}°, rear ${deg(Math.asin(octa[1].head[1])).toFixed(0)}°)`);
}
// 3. the joints: the CV joint never twists; the gimbal twists between the axes and not along them
{
  const cv = T.sweep(T.rig('box', { joint: 'cv' }), 0.8, 24), gb = T.sweep(T.rig('box', { joint: 'gimbal' }), 0.8, 24);
  const axes = gb.filter((s, i) => i % 6 === 0), diag = gb.filter((s, i) => i % 6 === 3);
  const g1 = T.knuckle('gimbal', [0.3, 0.3]);
  ok(Math.max(...cv.map((s) => s.twist)) < 1e-9 && Math.max(...axes.map((s) => s.twist)) < 1e-6 && Math.min(...diag.map((s) => s.twist)) > 0.05 && Math.abs(deg(T.twistOf(g1)) - 2.62) < 0.02,
    `the joints: the CV joint's twist is 0 (${Math.max(...cv.map((s) => s.twist)).toExponential(0)} rad) every way; the gimbal's is 0 steering straight right, left, ana or kata and ${deg(Math.min(...diag.map((s) => s.twist))).toFixed(1)}–${deg(Math.max(...diag.map((s) => s.twist))).toFixed(1)}° on the diagonals at 80% lock; 17° then 17° twists it ${deg(T.twistOf(g1)).toFixed(2)}°`);
}
// 4. Ackermann: arms aimed at the fixed plate's centre beat straight arms in every direction; worst on the diagonals;
//    a single steered wheel, or a mirrored front and rear, is exact
{
  const par = T.sweep(T.rig('box', { ack: 0 }), 0.8, 24), ack = T.sweep(T.rig('box', { ack: 1 }), 0.8, 24);
  const better = par.every((s, i) => ack[i].worst < s.worst * 0.6), diagWorst = ack[3].worst > ack[0].worst;
  const single = Math.max(...T.sweep(T.rig('trike'), 0.8, 12).map((s) => s.worst)), mirror = Math.max(...T.sweep(T.rig('octa'), 0.8, 12).map((s) => s.worst));
  ok(better && diagWorst && single < 0.001 && mirror < 0.001,
    `Ackermann: on the box's four front wheels, straight arms miss by ${deg(Math.min(...par.map((s) => s.worst))).toFixed(1)}–${deg(Math.max(...par.map((s) => s.worst))).toFixed(1)}°, arms at the fixed plate's centre by ${deg(Math.min(...ack.map((s) => s.worst))).toFixed(1)}–${deg(Math.max(...ack.map((s) => s.worst))).toFixed(1)}°, better every way and worst on the diagonals; one steered wheel (${deg(single).toFixed(2)}°) and the octa's mirrored pair (${deg(mirror).toFixed(2)}°) are exact`);
}
// 5. what it costs: a drum is far heavier to steer than a disc, and scrubs more in a turn
{
  const st = [0.8, 0];
  const run = (wheel) => { const R = T.rig('two', { wheel }), sol = T.solve(R, T.plateFor(st)), ft = T.fit(R, sol, st); return T.cost(R, sol, ft); };
  const disc = run('disc'), drum = run('drum');
  ok(drum.swivel > 3 * disc.swivel && drum.dragShare > 2 * disc.dragShare,
    `what it costs (two-drum car, 80% right): swivelling the front drum at a standstill takes ${drum.swivel.toFixed(0)} N·m against ${disc.swivel.toFixed(0)} for a thin disc; in the turn the drums scrub ${(drum.dragShare * 100).toFixed(1)}% of the weight against ${(disc.dragShare * 100).toFixed(1)}%`);
}
// 6. the cross-slide holds together: each pinion stays at one distance from its rack, each rack moves only along its
//    own axis, every post stays in its cup, and the plate never reaches a rack
{
  let gapSpread = 0, off = 0, depth = Infinity, clear = Infinity, roll = 0;
  for (const lay of ['box', 'octa', 'trike', 'two']) {
    const R = T.rig(lay), rest = T.mechanism(R, [0, 0]);
    for (const t of dirs) for (const m of [0.3, 1]) {
      const d = T.plateFor([m * Math.cos(t), m * Math.sin(t)]);
      T.mechanism(R, d).forEach((M, i) => M.parts.forEach((P, k) => {
        const P0 = rest[i].parts[k], mv = [P.rack.centre[1] - P0.rack.centre[1], P.rack.centre[2] - P0.rack.centre[2]];
        gapSpread = Math.max(gapSpread, Math.abs(P.pinion.gap - P0.pinion.gap), Math.hypot(...P.pinion.c.map((v, j) => v - P0.pinion.c[j])));
        off = Math.max(off, Math.abs(mv[1 - k]), Math.abs(mv[k] - d[k]));
        roll = Math.max(roll, Math.abs(P.pinion.ang * P.pinion.r + d[k]));
        depth = Math.min(depth, P.inCup); clear = Math.min(clear, P.clear);
      }));
    }
  }
  ok(gapSpread < 1e-12 && off < 1e-12 && roll < 1e-12 && depth > 0.04 && clear > 0.05,
    `the cross-slide holds together (all four cars, 48 stick positions): pinions fixed and each at one distance from its rack (spread ${gapSpread.toExponential(1)} m), racks move only along their own axis, teeth roll without slip, every post at least ${(depth * 1000).toFixed(0)} mm inside its cup, the plate ${(clear * 1000).toFixed(0)} mm clear of the racks`);
}
console.log(`${fails ? '✗' : '✓'} steer: ${passes} passed, ${fails} failed`);
if (fails) process.exit(1);
