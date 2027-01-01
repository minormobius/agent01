"""Four old changes attain 333, 334, 337 and 429. Six also buy 383 and 484."""

import json
from pathlib import Path

import long_straight_anytwo429 as control
from long_straight_19 import circle
from long_straight_growth145 import audit
from long_straight_pair523 import crossing, hinges, reflected_inputs, tri, five
from long_straight_region429 import S
from check import I, Q, add, sub

ROWS = json.loads(Path(__file__).with_suffix('.json').read_text())
ARM = {330, 410, 509}
MOVED = ARM | {558}
TARGET = {333, 334, 337, 429}
COUNTS = {(): (18711, 617, 11781, 18526),
          (439, 484): (30726, 771, 11864, 18680),
          (439, 452): (30726, 890, 11976, 18792)}


def arm(y, lo, hi, *, scale=1):
    den = 2048*scale
    assert scale > 0 and Q % den == 0 and -1900*scale <= lo <= hi <= -1663*scale
    t = I(-hi*(Q//den), -lo*(Q//den))
    u, v = (sub(y[j], y[190]) for j in (231, 84))
    y[330] = add(y[190], circle(u, v, 1, t, -1))
    for i, j, k in [(410, 190, 331), (509, 231, 508)]:
        roots = five.roots(y, j, 330, k)
        assert roots and five.norm2(sub(roots[1], roots[-1])).lo > 0
        y[i] = roots[1]


def placement(base, original, sides, lo, hi):
    q, h = base
    y, f = q[:617], h[:847]
    es = tri.edges(f)
    assert MOVED <= S and S.isdisjoint(sides)
    assert {(84, 190, 231), (190, 231, 330)} <= set(f)
    assert {tuple(sorted(e)) for e in es if not ARM.isdisjoint(e)} == {
        (190, 330), (231, 330), (330, 410), (330, 509),
        (190, 410), (331, 410), (231, 509), (508, 509)}
    for i in (*sides, 558):
        anchors = sorted({j for e in es if i in e for j in e}-{i})
        assert len(anchors) == 3 and (MOVED | set(sides)).isdisjoint(anchors)
        if i == 558:
            assert anchors == [183, 337, 559] and all(q[j] is original[j] for j in anchors)
            tri.reflected(y, i, anchors, es)
            y[i] = original[i]
        else:
            y = tri.reflected(y, i, anchors, es)
    arm(y, lo, hi)
    assert {i for i in range(617) if y[i] is not q[i]} == MOVED | set(sides)
    assert all(five.norm2(sub(y[i], q[i])).lo > 0 for i in MOVED | set(sides))
    control.local(y, f, ROWS, set(h[847:1232]))
    for i in sides:
        control.extra(y, f, i)
    assert all(ARM.isdisjoint(g) for g in f[847:])
    assert all(ARM.isdisjoint(row[1:4]) for row in ROWS if row[0] == 'B')
    return y, f


def verify(bases, original):
    reflected_inputs(bases, original)
    for index, base in enumerate(bases):
        for sides, (pairs, boxes, overlap, fine) in COUNTS.items():
            print('sheet', index, 'additional reflections', sides)
            p, g = placement(base, original, sides, -1809, -1789)
            counts = tri.identify6(p, g)
            need = TARGET | ({383, 484} if sides else set())
            assert {t for t, n in counts.items() if n == 7} == set(range(232)) | need
            changed = MOVED | set(sides) | set(range(617, len(p)))
            assert tri.check_pairs(p, g, changed) == (pairs, boxes)
            assert audit(p, g) == (overlap-2*index, fine-2*index, 58, 0)
            # All coordinates except ARM are independent of the old turn.
            for lo in range(-1900, -1680, 10):
                y = p.copy()
                arm(y, lo, lo+10)
                assert all(five.norm2(sub(y[i], base[0][i])).lo > 0 for i in ARM)
                tri.check_pairs(y, g, ARM)
            print('continuous cover passed', -1900, -1680)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, h = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, h))[-1])
    verify(hinges.previous.growth.verify(patch), patch[0])
