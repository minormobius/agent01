"""Minimum support for 569 alone, allowing arbitrary moves outside G."""

from itertools import combinations
from pathlib import Path
import sys
import tempfile

from long_straight_front426 import G, five, free, gain, keep, last, sets, seven, six, tri
from long_straight_six426 import bands, fan_cost, turn

MOVED = {346, 405, 567}


def fit(base, sign=-1):
    q, h = base
    p, g = q[:617], h[:847]
    assert MOVED <= G
    assert {t for t in g if not MOVED.isdisjoint(t)} == {
        (171, 175, 346), (171, 346, 405), (171, 347, 405),
        (175, 346, 567), (175, 566, 567)}
    p[567] = five.point(p, 175, 566, 567, 1, -69897461)
    p[346] = five.roots(p, 175, 567, 171)[1]
    for _ in range(3):
        p[346] = seven.refine(p[346], p[175], p[567], p[171])
    p[405] = five.roots(p, 171, 346, 347)[sign]
    for _ in range(3):
        p[405] = seven.refine(p[405], p[171], p[346], p[347])
    assert all(five.norm2(five.sub(q[i], p[i])).lo > 0 for i in MOVED)
    assert all(p[i] is q[i] for i in set(range(617))-MOVED)
    return p, g


def attain(base):
    p, h = fit(base)
    p.append(five.point(p, 569, 345, 176, -1, -2756347))
    p.append(five.point(p, 568, 569, 176, -1, -95932380))
    p.append(five.point(p, 310, 426, 203, -1, 4781316))
    p.append(five.point(p, 426, 309, 203, -1, 62035225))
    p.append(five.point(p, 569, 617, 345, -1, -81877883))
    p.append(five.roots(p, 569, 621, 618)[1])
    p.append(five.point(p, 426, 620, 309, -1, -37515266))
    p.append(five.roots(p, 426, 623, 619)[-1])
    h.extend([(345, 569, 617), (568, 569, 618), (310, 426, 619), (309, 426, 620),
              (569, 617, 621), (569, 621, 622), (569, 618, 622),
              (426, 620, 623), (426, 623, 624), (426, 619, 624)])
    counts = tri.identify6(p, h)
    assert {i for i, n in counts.items() if n == 7} == set(range(232)) | {426, 569}
    assert tri.check_pairs(p, h, MOVED | set(range(617, 625))) == (12735, 324)
    return p, h


def gaps(base, bits, old, fan):
    job = keep.ITEMS[569]
    out = []
    for drop in [{532, 533}, {310, 530}, {343, 407}]:
        print('569 omitted, visits', sorted(drop), fan_cost(base, 569, drop, bits, fan))
        out.append(free.support(six.prev.trim(job, drop)))
    for edge in [keep.P, keep.F]:
        support = six.PROJECTION[edge[2]] | free.support(job)
        six.project(base, edge, support, bits, old)
        six.fan_cover(base, edge, job, bits, fan)
        out.append(support-set(edge[2:4]))
    assert set.union(*out) <= G
    return out


def screen(base, requirements):
    # Check the 313 implication of the earlier screen.
    assert last.screen(base) == {414, 535, 572}
    assert {206, 207, 415, 535} <= G
    left = set()
    for n, initial, pins, count in [(1, 27, 3, 0), (2, 3478, 227, 2), (3, 222160, 8316, 56)]:
        live = [e for e in combinations(sorted(G), n)
                if all(not gap.isdisjoint(e) for gap in requirements)
                and (313 not in e or not {206, 207, 415, 535}.isdisjoint(e))]
        assert len(live) == initial
        final = sets.filter_disk(base, live, allowed=G, expected=pins)
        assert len(final) == count
        left.update(final)
    return left


def families(base, live, bits, old, fan):
    for edge, span in [((204, 311, 531, 530, 310), [(-13, 27), None]),
                       ((175, 345, 566, 567, 346), [(-1464, -1100), (-16, 262)])]:
        pair = set(edge[2:4])
        cases = {e for e in live if pair <= set(e)}
        omit = set().union(*cases)-pair
        assert len(cases) == (25 if 531 in pair else 24)
        six.project(base, edge, G-omit, bits, old, ranges={edge[2]: span})
        for sign, segment in zip((1, -1), span, strict=True):
            if segment is None:
                continue
            more = [(175, 567, 569, 617, 619)] if edge[2] == 566 and sign == 1 else []
            cost = sum(fan_cost(turn(base, edge, lo, hi, sign), 569, omit, bits, fan, more)
                       for lo, hi in bands(*segment, 8))
            print('turn, sign, 569 visits', edge[2], sign, cost)
        live -= cases


def wings(base, bits, wing, fan):
    for e, lo, hi, step, sign in [((204, 205, 311, 531, 530, 532, 533), -147, 3, 8, 1),
                                  ((206, 205, 312, 415, 313, 533, 532), -33, 8, 8, -1),
                                  ((175, 176, 345, 566, 567, 569, 568), -6, 97, 1, -1)]:
        o, j, a, b, k, c, m = e
        seven.project(base, e, G, lo, hi, bits, wing, positive=sign == 1)
        if a != 312:
            # Reverse the axis to prove the other sign too.
            seven.project(base, (j, o, a, c, m, b, k), G, -hi, -lo, bits, wing, positive=True)
        cost = 0
        for l, r in bands(lo, hi, step):
            if a == 312:
                p, h = keep.turn(base, e[:5], l, r)
            else:
                p, h = turn(base, e[:5], l, r, 1)
            p[c] = five.roots(p, j, a, m)[sign]
            for _ in range(3):
                p[c] = seven.refine(p[c], p[j], p[a], p[m])
            cost += fan_cost((p, h), 569, {b} if a == 312 else set(), bits, fan)
        print('two wings, 569 visits', a, cost)


def verify(bases, bits):
    a, b = bases
    for sheet in bases:
        attain(sheet)
    assert a[1][:1232] == b[1][:1232]
    for i in G:
        assert all((x.lo, x.hi) == (y.lo, y.hi)
                   for x, y in zip(a[0][i], b[0][i], strict=True))
    with tempfile.TemporaryDirectory() as tmp:
        old, fan, wing = [Path(tmp)/s for s in ('old', 'fan', 'wing')]
        for mod, exe in [(six, old), (free, fan), (seven, wing)]:
            tri.compile_cover(Path(mod.__file__).with_suffix('.cpp'), exe, bits)
        requirements = gaps(a, bits, old, fan)
        live = screen(a, requirements)
        families(a, live, bits, old, fan)
        # Five earlier exclusions use only old faces or the 569 fan.
        prior = {(313, 534, 535), (534, 572, 573), (314, 534, 535),
                 (313, 415, 534), (344, 407, 568)}
        assert seven.REGION <= G and prior <= set(map(tuple, six.DATA['B']))
        assert live-prior == {(311, 531, 532), (312, 415, 533), (345, 566, 569),
                              tuple(sorted(MOVED))}
        wings(a, bits, wing, fan)
        print('unique triple', sorted(MOVED))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    verify(gain.run(), 44 if '--fine' in sys.argv else 40)
