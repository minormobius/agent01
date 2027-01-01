"""Direct all-pairs separation of both 145-single constructions."""

from itertools import combinations
from math import comb

from check import add, cross, dot, norm2, sub
from long_straight_slit import separated
import long_straight_return334 as dense
from long_straight_return334 import crossing


def audit(q, g):
    # The inner star is unchanged from the narrow fold. As in disk5,
    # x-a is a strictly positive multiple of r for all positive openings.
    assert {(4, 5, 30), (5, 30, 34), (5, 33, 34), (5, 24, 33)} <= set(g)
    a, x, y = (sub(q[i], q[5]) for i in (30, 33, 34))
    r = cross(add(a, x), y)
    assert norm2(r).lo > 0 and dot(r, cross(a, y)).lo > 0

    def delta(i, j):
        if (i, j) == (33, 30):
            return r
        if (i, j) == (30, 33):
            return tuple(-v for v in r)
        return sub(q[i], q[j])

    # On the second disk use a varying normal on this one pair.
    special = {(375, 618, 1008), (376, 480, 756)}
    boxes = [tuple((min(q[i][j].lo for i in u), max(q[i][j].hi for i in u))
                   for j in range(3)) for u in g]
    total = fine = partitions = rescaled = varying = 0
    for i, j in combinations(range(len(g)), 2):
        total += 1
        if any(h < c or d < l for (l, h), (c, d) in zip(boxes[i], boxes[j])):
            continue
        fine += 1
        u, v = g[i], g[j]
        if {u, v} == special:
            n = cross(sub(q[1008], q[375]), sub(q[756], q[376]))
            # The other two vertices have the same projections as 375
            # and 376 by exact orthogonality.
            for m in (376, 480):
                for k in (375, 618):
                    assert dot(n, sub(q[m], q[k])).lo > 0
            varying += 1
            partitions += 1
            continue
        common = sorted(set(u) & set(v))
        for mask in range(1 << len(common)):
            drop = {k for bit, k in enumerate(common) if mask >> bit & 1}
            left, right = set(u)-drop, set(v)-(set(common)-drop)
            assert separated([delta(b, c) for b in left for c in right]), (u, v, mask)
            partitions += 1
            rescaled += (30 in left and 33 in right) or (33 in left and 30 in right)
    assert total == comb(len(g), 2)
    print('all pairs, box overlaps, fine partitions, rescaled, varying',
          total, fine, partitions, rescaled, varying)
    return fine, partitions, rescaled, varying


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    patch = crossing.both(q, crossing.gains(*crossing.build(q, g))[-1])
    expected = [(23505, 35203, 58, 0), (23529, 35227, 58, 1)]
    for output, counts in zip(dense.verify(patch, 40), expected, strict=True):
        assert audit(*output) == counts
