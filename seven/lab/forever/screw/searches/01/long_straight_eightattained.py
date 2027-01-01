"""Three moves attain the four stars near 334. Combine with the five near 233."""

import long_straight_tip510 as previous
from long_straight_tip510 import crossing, tri, edges, last

five = tri.five
MOVED = {512, 513, 558}
TARGETS = {326, 333, 334, 337}


def refit(p, f):
    es = edges(f)
    assert {r for r in f if MOVED.intersection(r)} == {
        (183, 337, 558), (183, 558, 559), (221, 327, 512),
        (221, 328, 513), (221, 512, 513)}
    assert (220, 221, 327) in f
    q = tri.reflected(p, 558, [183, 337, 559], es)
    q[512] = five.point(q, 327, 221, 220, -1, -77000000)
    q[513] = five.roots(q, 221, 328, 512)[1]
    assert {i for i in range(617) if p[i] is not q[i]} == MOVED
    assert all(five.norm2(five.sub(q[i], p[i])).lo > 0 for i in MOVED)
    return q


def extend(q, g):
    tri.add(q, g, 333, -1, -16737284, -1, -59528531)
    tri.add(q, g, 334, 1, -86292612, -1, -15279997)
    tri.add(q, g, 337, 1, 70500000, -1, 1000000)
    five.fan(q, g, 326, -1, [(420, 219, -1, 0), (510, 220, -1, 0)])


def verify(patch, bits, chain=False):
    if chain:
        previous.verify(patch, bits, True)
    p, f = tri.retained(*patch, [])
    assert MOVED <= last.candidates(p, f, edges(f))
    r = refit(p, f)
    q, g = r.copy(), f.copy()
    extend(q, g)
    assert (len(q), len(edges(g)), len(g)) == (629, 1491, 863)
    counts = tri.identify6(q, g)
    assert {i for i, v in counts.items() if v == 7} == set(range(232)) | TARGETS
    assert tri.check_pairs(q, g, MOVED | set(range(617, 629))) == (17892, 470)
    # Exact edge through triangle controls. For 558 use only the fixed
    # arm at 337, since restoring 558 would invalidate its other arm.
    for restore, row in [({512, 513}, [326, 626, 221, 327, 512]),
                         ({558}, [183, 558, 337, 428, 623])]:
        s = q.copy()
        for i in restore:
            s[i] = p[i]
        assert five.pierces(s, tri.tests(g, [row]))
    s = q.copy()
    s[628] = five.roots(q, 326, 626, 627)[1]
    assert five.pierces(s, tri.tests(g, [[326, 628, 185, 520, 521]]))

    q, g = five.place(patch)
    assert (232, 387, 617) in g
    for i in MOVED:
        q[i] = r[i]
    extend(q, g)
    assert (len(q), len(edges(g)), len(g)) == (642, 1521, 880)
    counts = tri.identify6(q, g)
    assert {i for i, v in counts.items() if v == 7} == set(range(232)) | TARGETS | five.TARGETS
    changed = {i for i in range(617) if five.norm2(five.sub(q[i], p[i])).lo > 0}
    assert changed == MOVED | five.MOVED and len(changed) == 8
    assert tri.check_pairs(q, g, changed | set(range(617, 642))) == (39399, 1131)
    return q, g


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
