"""Four moves attain 413, 292 and 305. Keeping 291 narrows the support to two."""

import json
from pathlib import Path
import sys

import long_straight_block413 as prev
from long_straight_block413 import free, six, tri, latest, circle
from long_straight_seven413 import refine
from check import I, Q, add, sub, dot, norm2

DATA = json.loads(Path(__file__).with_suffix('.json').read_text())
REGION = prev.REGION | set().union(*(set(x) for r in DATA['pins'] for x in r[2:]))
COST4 = {434, 435, 550, 551}


def attain(base):
    q, h = base
    p, f = q[:617], h[:847]
    point = latest.fit.box_point
    roots = six.five.roots
    assert {r for r in f if not COST4.isdisjoint(r)} == {
        (105, 290, 550), (105, 291, 551), (105, 550, 551),
        (107, 292, 434), (107, 293, 435), (107, 434, 435)}
    p[434] = point(p, 107, 292, 434, 1, 87890625)
    p[435] = roots(p, 107, 434, 293)[-1]
    p[551] = point(p, 105, 291, 551, -1, 15625000)
    p[550] = roots(p, 105, 551, 290)[-1]
    assert all(norm2(sub(p[j], q[j])).lo > 0 for j in COST4)

    def put(i, j, value):
        f.append(tuple(sorted((i, j, len(p)))))
        p.append(value)

    put(304, 413, point(p, 304, 413, 198, 1, 6952433))
    put(305, 413, point(p, 305, 413, 198, 1, -2569983))
    put(413, 617, point(p, 413, 617, 304, 1, 82198707))
    put(413, 618, roots(p, 413, 619, 618)[-1])
    f.append((413, 619, 620))
    put(305, 542, point(p, 305, 542, 199, -1, -27715018))
    put(305, 618, roots(p, 305, 618, 621)[1])
    f.append((305, 621, 622))
    put(292, 385, point(p, 292, 385, 106, -1, -25007944))
    put(292, 434, point(p, 292, 434, 107, -1, 8727398))
    put(292, 623, roots(p, 292, 623, 624)[-1])
    f.append((292, 624, 625))
    counts = tri.identify6(p, f)
    assert {i for i, n in counts.items() if n == 7} == set(range(232)) | {292, 305, 413}
    assert tri.check_pairs(p, f, COST4 | set(range(617, len(p)))) == (15291, 380)


def gaps_for(t):
    # Each proof for a pivot used no reference positions of the moving
    # triple except the angle origin, which just parametrizes a full circle.
    gaps = []
    for a, (_, _, _, v, _, c, _) in prev.AXES.items():
        x, rows = prev.contacts(a, 210)
        support = set(prev.DATA['axes'][str(a)]) | free.support((x, rows, None))
        if a == 305:
            support |= free.support((prev.FANS[t], prev.DATA[str(t)], None))
        gaps.append(support-{a, v, c})
    return gaps


def screen(base, gaps, bits, wings, fan):
    q, h = base
    es = tri.edges(h[:847])
    rules = six.prev.pins(base, DATA['pins'], REGION, prev.REGION)
    gaps = gaps.copy()
    x = prev.ITEM[0]
    for i in (1, 2, 3, 4):
        groups = DATA[str(i)]
        support = free.support((x, groups, None))
        p = q
        if i == 1:
            anchors = [106, 107, 434]
            p = tri.reflected(q, 292, anchors, es)
            for _ in range(3):
                p[292] = refine(p[292], *(p[k] for k in anchors))
            rules.append((292, (support | set(anchors))-{292}))
        else:
            gaps.append(support)
        result = free.visit((p, h), x, groups, bits, fan)
        assert result is not None
        print('413 variant, visits', i, result[0])

    anchors = [105, 106, 551]
    p = tri.reflected(q, 291, anchors, es)
    for _ in range(3):
        p[291] = refine(p[291], *(p[k] for k in anchors))
    prev.project((p, h), 292, bits, wings, reflected291=True)
    rules.append((291, (set(prev.DATA['axes']['292']) | set(anchors))-{291, 292, 385, 434}))

    p = tri.reflected(q, 305, [198, 199, 542], es)
    assert {(198, 304, 413), (198, 305, 413)} <= set(h[:847])
    assert 1000*dot(sub(p[305], p[198]), sub(p[304], p[198])).hi < -530*Q
    rules.append((305, {198, 199, 542, 304}))

    assert all(i not in support and support <= REGION for i, support in rules)
    for t in (292, 305):
        # At budget four the 77 already consume the entire allowance.
        sets = six.prev.screen(gaps+gaps_for(t), rules, REGION, 4, prev.REGION)
        assert sets == list(map(tuple, DATA['quad'])) and len(sets) == 3
        assert all(len(r) == 4 for r in sets) and set(sets[-1]) == COST4
    return gaps, rules


def lose291(base, bits, pair, one, fan, *, allowed_region=REGION):
    q, h = base
    # Leave 434 and 435 entirely free throughout this argument.
    assert COST4 <= allowed_region <= REGION
    allowed = allowed_region-{434, 435}
    axis = (105, 291, 551, 550, 290)
    six.project(base, axis, allowed, bits, pair, ranges={551: [None, (-3, 78)]},
                negative=[(283, 362), (283, 362)])

    def turn(chart, lo, hi):
        assert lo < hi and lo*hi >= 0 and Q % 2048 == 0
        z = I(min(abs(lo), abs(hi))*(Q//2048), max(abs(lo), abs(hi))*(Q//2048))
        p = q[:617]
        p[551] = add(q[105], circle(sub(q[291], q[105]), sub(q[551], q[105]),
                                     chart, z, -1 if hi <= 0 else 1))
        return p

    # Neither fan test needs the reconstructed 550.
    allowed = allowed-{550}
    x, groups = prev.ITEM[0], DATA['551']
    assert free.support((x, groups, None)) <= allowed
    for lo, hi in [(-3, 0), (0, 78)]:
        result = free.visit((turn(1, lo, hi), h), x, groups, bits, fan)
        assert result is not None
        print('413 on positive 551 chart', lo, hi, result[0])
    job = [291, 385, 106, 291, 551, 105], DATA['291']
    visits = [prev.exclude(turn(-1, i, min(i+10, 362)), h, 291, bits, one,
                           job=job, allowed=allowed) for i in range(283, 362, 10)]
    print('291 on negative 551 chart', visits)


def verify(bases, gaps, bits, wings, one, fan, pair, *, allowed_region=REGION):
    assert len(REGION) == 122 and REGION.isdisjoint(prev.WAIVED)
    (q, f), (p, h) = bases
    assert f[:1232] == h[:1232]
    for j in REGION:
        assert all((u.lo, u.hi) == (v.lo, v.hi) for u, v in zip(q[j], p[j], strict=True))
    for base in bases:
        assert 291 in latest.gain.centers(base[1])
        attain(base)
    result = screen(bases[0], gaps, bits, wings, fan)
    lose291(bases[0], bits, pair, one, fan, allowed_region=allowed_region)
    return result


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    bases = latest.build(latest.gain.run(), 8)
    prev.verify(bases, 44 if '--fine' in sys.argv else 40,
                4 if '--parallel' in sys.argv else 1, continuation=verify)
