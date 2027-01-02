"""Force 566 and reduce 426,567,569 with four old changes to three supports."""

from collections import defaultdict
from itertools import combinations
from pathlib import Path
import sys
import tempfile

import long_straight_frame567 as frame
import long_straight_local426 as local
import long_straight_turn567 as rotation
from long_straight_solo569 import G, MOVED, bands, fan_cost, free, gain, keep, sets, seven, six, tri, turn
from check import I

REGION = frame.REGION | local.REGION | {131, 498, 173, 468, 127, 392, 600}
JOB = keep.ITEMS[569]
A = (204, 311, 531, 530, 310)
B = (175, 345, 566, 567, 346)
ARCS = {531: [(-13, 27), None], 566: [(-1464, -1059), (-16, 292)],
        534: [(-124, 103)]*2, 569: [(-52, 2), None]}
FINAL = [{345, 566, 567, 569}, {345, 566, 568, 569}, {346, 405, 566, 567}]


def screen(base):
    # The four free-fan exclusions from solo569 and front426, and
    # two projected ones from solo569. They require only star 569.
    assert len(REGION) == 183 and len(frame.REGION) == 155
    gaps = [free.support(six.prev.trim(JOB, drop)) for drop in
            [{532, 533}, {310, 530}, {343, 407}, {178, 343}]]
    for edge in (keep.P, keep.F):
        gaps.append((six.PROJECTION[edge[2]] | free.support(JOB))-set(edge[2:4]))
    assert set.union(*gaps) <= G
    rules = six.prev.pins(base, six.DATA['pins'], six.LARGE, six.LARGE)
    assert six.LARGE <= G and sets.last.screen(base) == {414, 535, 572}
    rules.append((313, {206, 207, 415, 535}))
    # screen stops at the first subset meeting every obligation.
    # Fill unused places and check the new triggers too.
    initial = six.prev.screen(gaps, rules, REGION, 4, frame.REGION)
    assert len(initial) == 32
    forced = defaultdict(list)
    for i, group in rules:
        forced[i].append(group)
    live = set()
    for a in initial:
        for b in combinations(sorted(frame.REGION-set(a)), 4-len(a)):
            e = set(a+b)
            if len(e & G) < 3 or len((e & local.REGION)-frame.relay.MOVED) < 3:
                continue
            if any(e.isdisjoint(row) for i in b for row in forced[i]):
                continue
            live.add(tuple(sorted(e)))
    assert len(live) == 15106
    out = sets.filter_disk(base, sorted(live), allowed=REGION, expected=4504)
    assert len(out) == 133
    out = [set(e) for e in out if set(e) <= G or MOVED <= set(e)]
    assert len(out) == 131
    return out


def remove(cases, target):
    assert target in cases, sorted(target)
    cases.remove(target)


def extend(base, cases, bits, pair, wing):
    # Enlarge seven earlier exclusions by dropping all extraneous
    # positions simultaneously in the old projections. The recorded
    # 569 fan covers do not read any dropped position.
    def omit(edge, indices, count):
        main = {edge[i] for i in indices}
        used = free.support(JOB) | set(edge)
        hits = [e for e in cases if main <= e and (e-main).isdisjoint(used)]
        assert len(hits) == count
        drop = set.union(*hits)-main
        assert used <= G-drop
        for e in hits:
            remove(cases, e)
        return drop

    for edge, count, spans in [(A, 38, [(-13, 27), None]),
                               (B, 33, [(-1464, -1100), (-16, 262)])]:
        drop = omit(edge, (2, 3), count)
        six.project(base, edge, G-drop, bits, pair, ranges={edge[2]: spans})
    for edge, lo, hi in [((204, 205, 311, 531, 530, 532, 533), -147, 3),
                         ((206, 205, 312, 415, 313, 533, 532), -33, 8),
                         ((175, 176, 345, 566, 567, 569, 568), -6, 97)]:
        o, j, a, b, k, c, m = edge
        drop = omit(edge, (2, 3, 5), 5)
        seven.project(base, edge, G-drop, lo, hi, bits, wing, positive=a == 311)
        if a != 312:
            seven.project(base, (j, o, a, c, m, b, k), G-drop, -hi, -lo, bits, wing,
                          positive=True)
    for (edge, t, lo, hi, step), count in zip(seven.TURNS[:2], (4, 5), strict=True):
        assert t == 569
        drop = omit(edge, (2, 3, 5), count)
        seven.project(base, edge, G-drop, lo, hi, bits, wing)
    assert len(cases) == 36
    print('remaining after seven projections', len(cases))


def mirrors(base, cases, bits, pair, wing):
    # Prior proofs for indices 0 and 2 used only old faces.
    # Indices 3,5,17,24 used 569. Case 12 used the 569 end of the bridge.
    assert keep.LARGER <= G
    for i in (0, 2, 3, 5, 12, 17, 24):
        remove(cases, keep.CASES[i])
    drop = {405, 537, 544, 603}
    for i, anchors in [(313, [206, 207, 415]), (314, [207, 208, 536])]:
        triple = {i, 534, 535}
        for j in drop:
            remove(cases, triple | {j})
        p = keep.reflect(base, i, anchors, G-triple-drop)
        if i == 313:
            six.project(p, (207, 314, 535, 534, 313), G-drop, bits, pair, empty=True)
        else:
            # The earlier 314 exclusion uses only 534 in the fan.
            assert free.support(JOB) <= G-drop-{314, 535}
            six.project(p, keep.P, G-drop, bits, pair, ranges={534: [(-77, 170)]*2})

    # The remote fourth move reads none of the frame or near-turn contacts.
    drop = {535, 537, 544, 603}
    assert (frame.LABELS | free.support(JOB)).isdisjoint(drop)
    for i in drop:
        remove(cases, MOVED | {i})
    cells = six.project(base, rotation.EDGE, G-{405}-drop, bits, pair,
                        ranges={567: [(-1444, 3), (18, 22)]})
    assert len(cells) == 61
    assert all(mask == 1 and (i < -1420 or i >= -30) or mask == 2
               for d, i, mask in cells)
    edge = (171, 175, 346, 405, 347, 567, 566)
    seven.project(base, edge, (G | rotation.EXTRA)-drop, -870, 77, bits, wing, positive=True)
    remove(cases, MOVED | {347})
    fixed = (G | rotation.EXTRA)-MOVED-{347}
    p = keep.reflect(base, 347, [171, 172, 466], fixed)
    seven.project(p, edge, G | rotation.EXTRA, -870, 77, bits, wing, empty=True)
    assert len(cases) == 16
    print('remaining after earlier cases, mirrors and frame', len(cases))


def fewer():
    # Free 532 and 533, including over the turn of 569.
    x, rows, _ = six.prev.trim(JOB, {532, 533})
    rows[1].extend([(569, 618, 59, 64, 179), (569, 618, 50, 59, 64)])
    rows[2].extend([(199, 305, 569, 617, 619), (206, 313, 569, 617, 619),
                    (206, 312, 569, 617, 619)])
    assert free.support((x, rows, None)) <= G-{532, 533}
    return x, rows, None


def chains(base, cases, bits, pair, two, fan):
    for y, x, low, high, total in [
            ((203, 204, 310, 426, 309), A, -6, 1, [15, 885, 39]),
            ((205, 204, 311, 532, 533), (204, 310, 530, 531, 311), -1, 7, [12, 848, 38])]:
        remove(cases, set(y[2:4]+x[2:4]))
        cells, stats = keep.pair_cells(base, y, x, bits, two, G, refine=y[2] == 311)
        assert stats == total
        assert all(dx == dy == 1 and low <= u < high for dx, u, dy, v, m in cells)
        if y[2] == 310:
            visits = sum(fan_cost(keep.turn(base, A, l, h), 569, {310, 426, 530}, bits, fan)
                         for l, h in [(-192, 0), (0, 32)])
        else:
            assert all(-1 <= v < 6 and m == 2 for dx, u, dy, v, m in cells)
            visits = 0
            for v in range(-1, 6):
                p = keep.turn(base, y, v*32, (v+1)*32)
                for u in range(-1, 7):
                    q = turn(p, x, u*32, (u+1)*32, -1)
                    visits += fan_cost(q, 569, {532}, bits, fan)
        print('chain', y[2], stats, visits)

    edge = (204, 205, 311, 531, 530)
    remove(cases, {311, 531, 532, 533})
    six.project(base, edge, G-{532, 533}, bits, pair, ranges={311: [(-147, 3), None]})
    visits = 0
    for l, h in bands(-147, 3, 8):
        p = turn(base, edge, l, h, 1)
        r = free.visit(p, *fewer()[:2], bits, fan)
        assert r is not None
        visits += r[0]
    print('311 and 531, visits', visits)
    drop = {312, 415, 532, 533}
    remove(cases, drop)
    visits = fan_cost(base, 569, drop, bits, fan, [(199, 305, 569, 617, 619)],
                      [(618, 620, 63, 64, 182), (618, 620, 50, 63, 64),
                       (618, 620, 59, 64, 179), (50, 64, 569, 619, 620),
                       (569, 620, 59, 64, 179), (64, 179, 569, 618, 620)])
    print('four positions free, visits', visits)
    assert len(cases) == 12


def joint(base, cloud, more, bits, fan):
    # Each entry in cloud encloses one band of 566 and its 567 root.
    # A successful test of the enclosing box certifies all of them.
    p, h = base
    q = p[:617]
    for j in (566, 567):
        q[j] = [I(min(x.lo for x in col), max(x.hi for x in col))
                for col in zip(*(r[j] for r in cloud), strict=True)]
    x, rows, _ = six.prev.trim(JOB, set())
    rows[2].extend(more)
    assert free.support((x, rows, None)) <= G
    r = free.visit((q, h), x, rows, bits, fan)
    if r is not None:
        return 1, r[0]
    n = len(cloud)//2
    assert n
    a, b = (joint(base, sub, more, bits, fan) for sub in (cloud[:n], cloud[n:]))
    return a[0]+b[0], a[1]+b[1]


def products(base, cases, bits, pair, fan):
    group = {530, 531, 532, 533, 534, 535, 566, 567, 568, 569}
    for edge in (A, B, keep.P, keep.F):
        drop = group-set(edge[2:4])
        six.project(base, edge, G-drop, bits, pair, ranges=ARCS)
    for i, j in combinations(sorted(group)[::2], 2):
        if (i, j) != (534, 568):
            remove(cases, {i, i+1, j, j+1})

    # With 532 and 533 omitted, sweep the two pairs on the 569 side.
    short = six.prev.trim(JOB, {532, 533})
    assert free.support(short) <= G-{532, 533, 535}
    six.fan_cover(base, keep.P, short, bits, fan, ranges=ARCS)
    six.fan_cover(base, keep.F, fewer(), bits, fan, ranges=ARCS)
    # Independent 531 and 569 turns.
    for l, r in [(-13, 0), (0, 27)]:
        six.fan_cover(turn(base, A, l, r, 1), keep.F, JOB, bits, fan, ranges=ARCS)

    for edge in (A, B):
        for sign, span in zip((1, -1), ARCS[edge[2]], strict=True):
            if span is None:
                continue
            more = [(175, 567, 569, 617, 619)] if edge == B and sign == 1 else []
            cloud = []
            short_cost = with534 = with531 = 0
            for lo, hi in bands(*span, 8):
                p = turn(base, edge, lo, hi, sign)
                cloud.append(p[0])
                short_cost += fan_cost(p, 569, {532, 533}, bits, fan, more)
                for l, r in [(-124, 0), (0, 103)]:
                    q = keep.turn(p, keep.P, l, r)
                    with534 += fan_cost(q, 569, {535}, bits, fan, more)
                if edge == B:
                    for l, r in [(-13, 0), (0, 27)]:
                        q = turn(p, A, l, r, 1)
                        with531 += fan_cost(q, 569, set(), bits, fan, more)
            print(edge[2], sign, 'with 532, 534, 531', short_cost, with534, with531)
            if edge == B:
                costs = [joint(turn(base, keep.F, i, i+1, 1), cloud, more, bits, fan)
                         for i in range(-52, 2)]
                print('566 and 569, root, boxes, visits', sign,
                      *[sum(col) for col in zip(*costs, strict=True)])
    assert cases == FINAL
    print('unresolved supports', [sorted(e) for e in cases])


def verify(bases, bits):
    a, b = bases
    assert a[1][:1232] == b[1][:1232]
    for i in REGION:
        assert all((u.lo, u.hi) == (v.lo, v.hi)
                   for u, v in zip(a[0][i], b[0][i], strict=True))
    cases = screen(a)
    assert cases == screen(b)
    with tempfile.TemporaryDirectory() as tmp:
        pair, wing, two, fan = [Path(tmp)/n for n in ('pair', 'wing', 'two', 'fan')]
        for mod, exe in [(six, pair), (seven, wing), (keep, two), (free, fan)]:
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
        extend(a, cases, bits, pair, wing)
        mirrors(a, cases, bits, pair, wing)
        chains(a, cases, bits, pair, two, fan)
        products(a, cases, bits, pair, fan)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
