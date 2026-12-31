"""Refit 4 and close 18,19,20 with all three rings and the narrow fold."""

from itertools import combinations
from long_straight_collar import (
    I, Q, rat, sub, grow, audit, norm2, family, ball, cover, patterns,
    separation, fold_sign, LIMIT, STEPS,
)
from check import choose

# Keep the first eight stars and the exact narrow pair at 5.
# The first six rows use guides in hundredths except the one at 30.
INITIAL = [
    (19, [18,3,20], [(-104,67,-11), (-98,127,69), (-125,43,22)], -1, 9),
    (18, [38,19,3,4,32], [(3,187,102)], -1, 10),
    (20, [35,19,3,15], [(-58,51,-35), (-84,136,-80)], 1, 10),
    (30, [31,4,5,34], [(960,1720,430), (1222,1279,-425)], -1, 10),
    (33, [24,5,34], [(112,159,44), (111,66,80), (131,143,20)], 1, 7),
    (34, [44,30,5,33,47], [(142,73,85)], 1, 9),
]
JOINS = [
    (32, [39,18,4,31], [(-269,1906,1676), (-1067,1410,2019)], 1, 10),
    (31, [72,32,4,30,46], [(-320,2199,244)], 1, 14),
    (44, [69,52,34,30,45], [(627,2082,-440)], -1, 13),
    (45, [77,44,30,46], [(283,1417,-741), (845,2203,-482)], 1, 6),
    (46, [75,31,30,45,79], [(-297,2098,-295)], -1, 9),
]


def transfer(rows):
    def label(i):
        return i if i < 35 else i+9 if i < 78 else i+6
    return [(label(t), list(map(label, row)), g, s, c) for t, row, g, s, c in rows]


REST = transfer(STEPS[:7]) + JOINS + transfer(STEPS[-5:])


def rebuild(k):
    points, links, r = family(k)
    p = points[:35]
    h = {t: row for t, row in links.items() if t < 30}
    p[31] = choose([p[4], p[30]], (13,153,84), 100)
    p[32] = choose([p[4], p[31], p[18]], 1, 1)
    for t, row, guides, s, _ in INITIAL:
        grow(p, h, t, row, guides, s, 1000 if t == 30 else 100)
    # These are the same points used for the limiting chords at 34.
    for i in (35, 38):
        assert all(a.lo == b.lo and a.hi == b.hi for a, b in zip(points[i], p[i+9]))
    for t, row, guides, s, _ in REST:
        grow(p, h, t, row, guides, s, 1000)
    return p, h, r


def verify():
    costs = {4: 10} | {t: c for t, _, _, _, c in INITIAL + REST}
    p, links, _ = rebuild(rat(1, LIMIT))
    control = audit(p, links, 9, costs, (97, 128, 8128))
    assert len(ball(links, 5, 3)) == 85
    for t in (30, 33, 34):
        assert len(ball(links, t, 2)) == 29
    assert set(links) - ball(links, 5, 2) == {8, 11, 19, 20}
    assert len(ball(links, 5, 3) - set(links)) == 52
    p, rows, r = cover(rebuild)
    assert links == rows
    patterns(p, rows, control)
    for t in costs.keys() - {4, 30, 33, 34}:
        L, h = control[t]
        v = [sub(p[j], p[t]) for j in links[t]]
        assert all(fold_sign(v, i) == h[i] != 0 for i in range(7))
        for i, j in combinations(range(7), 2):
            if j-i in (1, 6):
                continue
            d = norm2(sub(v[i], v[j]))
            assert d.lo > Q if (i, j) in L else d.hi < Q
    counts = separation(p, rows, r)
    print("faces, pairs, partitions, rescaled", *counts)
    assert counts == (128, 8128, 9096, 58)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
