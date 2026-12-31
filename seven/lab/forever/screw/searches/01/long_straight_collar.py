"""Certify a full radius-three disk at the shrinking fold."""

from itertools import combinations
from collections import Counter

from long_straight_slit import (
    COSTS, LIMIT, I, Q, audit, family, fold_sign, grow, norm2,
    patterns, rat, separation, sub,
)

# Center, incoming link, circle guides in thousandths, branch, cost.
STEPS = [
    (39, [38, 33, 40], [[2057, 892, 588], [1689, 4, 313], [1960, 337, 1216]], -1, 10),
    (38, [47, 39, 33, 34, 42], [[1583, 1591, 1330]], 1, 11),
    (40, [44, 39, 33, 41], [[2142, 917, -10], [1523, 1189, -747]], -1, 11),
    (41, [50, 40, 33, 24], [[2147, 884, 1], [1767, -18, 206]], -1, 11),
    (24, [53, 41, 33, 5, 6, 25], [], 1, 10),
    (42, [48, 38, 34, 43], [[973, 769, 1747], [1389, 1591, 1358]], -1, 7),
    (43, [57, 42, 34, 35], [[374, 1745, 1239], [752, 822, 1166]], 1, 7),
    (35, [60, 43, 34, 30, 36], [[519, 2400, 1021]], 1, 9),
    (36, [63, 35, 30, 37], [[-417, 1391, 1508], [144, 735, 1003]], 1, 11),
    (37, [65, 36, 30, 31], [[-1135, 880, 583], [-593, 1573, 1059]], -1, 9),
    (18, [19, 3, 4, 32], [[-1288, 1430, -63], [-588, 1552, -766]], 1, 10),
    (32, [71, 18, 4, 31], [[-1383, 1305, 179], [-1596, 346, 363]], 1, 11),
    (31, [68, 37, 30, 4, 32, 74], [], 1, 10),
    (56, [25, 24, 53], [[2137, 511, 929], [2306, -459, 757], [1336, -699, 792]], -1, 11),
    (53, [78, 56, 24, 41, 54], [[2756, 100, 120]], -1, 10),
    (25, [81, 56, 24, 6, 26], [[1563, -412, 367]], 1, 10),
    (26, [84, 25, 6, 12], [[975, -294, -304], [993, 538, -858]], -1, 11),
    (12, [86, 26, 6, 0, 13], [[176, 397, -1455]], -1, 10),
]


class Jet(I):
    """Value at midpoint and enclosure of first derivative throughout."""
    def __init__(self, c, d, delta):
        self.c, self.d, self.delta = c, d, delta
        z = c + d*delta
        super().__init__(z.lo, z.hi)

    def plain(self):
        return I(self.lo, self.hi)

    def lift(self, b):
        return b if isinstance(b, Jet) else Jet(b, rat(0), self.delta)

    def __neg__(self):
        return Jet(-self.c, -self.d, self.delta)

    def __add__(self, b):
        b = self.lift(b)
        return Jet(self.c+b.c, self.d+b.d, self.delta)

    __radd__ = __add__

    def __sub__(self, b):
        return self + (-b)

    def __rsub__(self, b):
        return (-self) + b

    def __mul__(self, b):
        b = self.lift(b)
        return Jet(self.c*b.c, self.d*b.plain()+self.plain()*b.d, self.delta)

    __rmul__ = __mul__

    def inv(self):
        q = self.plain().inv()
        return Jet(self.c.inv(), -self.d*q*q, self.delta)

    def root(self):
        d = self.d*(rat(2)*self.plain().root()).inv()
        return Jet(self.c.root(), d, self.delta)


def collar(k):
    p, links, r = family(k)
    for t, row, guides, sign, cost in STEPS:
        grow(p, links, t, row, guides, sign, 1000)
    return p, links, r


def cover(build=collar, pieces=4):
    # Equal closed subintervals, with a common radius 1/m.
    m = 2*pieces*LIMIT
    assert Q % m == 0
    radius = I(-Q//m, Q//m)
    parts = [build(Jet(rat(i, m), rat(1), radius)) for i in range(1, 2*pieces, 2)]

    def hull(*values):
        return I(min(x.lo for x in values), max(x.hi for x in values))

    def vector(*points):
        return tuple(hull(*x) for x in zip(*points))

    p = [vector(*row) for row in zip(*(z[0] for z in parts))]
    links = parts[0][1]
    assert all(h == links and len(v) == len(p) for v, h, _ in parts)
    return p, links, vector(*(z[2] for z in parts))


def ball(links, t, radius):
    seen = {t}
    for _ in range(radius):
        seen |= {j for i in seen for j in links[i]}
    return seen


def verify():
    costs = COSTS | {t: cost for t, _, _, _, cost in STEPS}
    p, links, _ = collar(rat(1, LIMIT))
    control = audit(p, links, 9, costs, (91, 120, 7140))
    for t in (5, 30, 33, 34):
        assert len(ball(links, t, 2)) == 29
    inner = ball(links, 5, 2)
    assert len(ball(links, 5, 3)) == 85
    assert len(links) == 31 and len(set(links) - inner) == 2
    print("outside centers", sorted(set(links) - inner))
    print("costs", Counter(len(L) for L, h in control.values()))
    p, rows, r = cover()
    assert rows == links
    patterns(p, links, control)
    for t, _, _, _, cost in STEPS:
        L, h = control[t]
        v = [sub(p[i], p[t]) for i in links[t]]
        assert len(L) == cost
        assert all(fold_sign(v, i) == h[i] != 0 for i in range(7))
        for i, j in combinations(range(7), 2):
            if j-i in (1, 6):
                continue
            d = norm2(sub(v[i], v[j]))
            assert d.lo > Q if (i, j) in L else d.hi < Q
    counts = separation(p, rows, r)
    print("faces, pairs, partitions, rescaled", *counts)
    assert counts == (120, 7140, 8047, 58)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    verify()
