"""Five old changes attain the four fans and one bridge."""

import long_straight_fivechanges as lower
from long_straight_fivechanges import crossing, retained, MASK
from long_straight_optimal import point, fan, roots, norm2, sub, identify6, check_pairs
from long_straight_threechanges import pierces, tests, edges

TRIPLE = {375, 427, 579}
PAIR = {592, 593}
MOVED = TRIPLE | PAIR
TARGETS = {233, 235, 236, 378}
# Signed half-angle parameters in units of 10^-8.
ROWS = [
    (0, [(232, 387, 111, -1, 55753897)]),
    (-1, [(378, 387, 111, -1, 45276358), (378, 479, 112, 1, -29919898)]),
    (-1, [(233, 386, 109, -1, -62621295), (233, 553, 110, -1, -4887832)]),
    (-1, [(235, 588, 116, -1, -14537644), (235, 591, 115, -1, -52813333)]),
    (-1, [(236, 589, 116, 1, -88976172), (236, 388, 117, -1, 11788211)]),
]


def refit(patch):
    w, f = retained(*patch, [])
    assert len(w) == 617 and len(f) == 847 and MOVED <= MASK
    assert {r for r in f if MOVED.intersection(r)} == {
        (114, 118, 375), (114, 375, 427), (114, 376, 427),
        (118, 375, 579), (118, 578, 579), (125, 239, 592),
        (125, 240, 593), (125, 592, 593)}
    assert (113, 114, 376) in f
    p = w.copy()
    p[427] = point(w, 114, 376, 113, 1, -5000000)
    p[375] = roots(p, 114, 118, 427)[1]
    p[579] = roots(p, 118, 375, 578)[-1]
    p[592] = point(w, 125, 239, 592, -1, 66986400)
    p[593] = roots(p, 125, 240, 592)[1]
    assert {i for i in range(617) if p[i] is not w[i]} == MOVED
    assert all(norm2(sub(p[i], w[i])).lo > 0 for i in MOVED)
    return p, f


def place(patch):
    p, f = refit(patch)
    for sign, arms in ROWS:
        t = arms[0][0]
        if sign == 0:
            assert len(arms) == 1 and arms[0][:3] == (232, 387, 111)
            assert (111, 232, 387) in f
            f.append((t, 387, len(p)))
            p.append(point(p, *arms[0]))
        else:
            assert all(a[0] == t for a in arms)
            fan(p, f, t, sign, [a[1:] for a in arms])
    assert len(p) == 630 and len(f) == 864 and len(edges(f)) == 1493
    counts = identify6(p, f)
    assert {i for i, n in counts.items() if n == 7} == set(range(232)) | TARGETS
    assert check_pairs(p, f, MOVED | set(range(617, len(p)))) == (21275, 661)
    # Revert each component separately while retaining all nine tips
    # and four final vertices. No new face uses a moved old label.
    assert all(MOVED.isdisjoint(r) for r in f[847:])
    for restore, row in [(TRIPLE, [376, 427, 233, 386, 621]),
                         (PAIR, [125, 592, 236, 628, 629]),
                         (PAIR, [125, 592, 235, 624, 626])]:
        q = p.copy()
        for i in restore:
            q[i] = patch[0][i]
        assert pierces(q, tests(f, [row]))
        print('restoring', sorted(restore), 'forces contact', row)
    return p, f


def verify(patch, bits, replay=False):
    if replay:
        lower.verify(patch, bits, True)
    return place(patch)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run with assertions enabled')
    import sys
    q, g = crossing.together(*crossing.complete(*crossing.repair(*crossing.start())))
    verify(crossing.both(q, crossing.gains(*crossing.build(q, g))[-1]),
           44 if '--fine' in sys.argv else 40, '--chain' in sys.argv)
