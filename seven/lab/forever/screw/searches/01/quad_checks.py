"""Controls for quad_shadow.py. Optional argument points at thread 07."""
from collections import Counter
from fractions import Fraction as F
from itertools import product
from pathlib import Path
import sys

from quad_shadow import Q, cosine


def dot(a, b):
    return sum(x*y for x, y in zip(a, b))


def direction(x, w):
    z = dot(x, w)
    return tuple((4*z*z-1)*v - 2*z*t for v, t in zip(x, w))


def interval(x):
    return int(x*Q), int(x*Q)+1  # all inputs nonnegative


def directions():
    # Verify the reduction from direct vector calculations on rational data.
    axes = [(1, 0, 0), (2, -1, -2), (3, 4, 0), (-2, 2, 1), (4, 4, -7),
            (1, -8, 4), (-6, -3, -2)]
    unit = []
    for xyz, r in zip(axes, (1, 3, 5, 3, 9, 9, 7), strict=True):
        v = tuple(F(x, r) for x in xyz)
        assert dot(v, v) == 1
        unit.append(v)
    total = 0
    for (a, b, c), w in product(unit, repeat=2):
        p = [(a, b, c), (a, -b, -c), (-a, -b, c), (-a, b, -c)]
        for v, z in zip(p, p[1:]+p[:1]):
            m = tuple((x+y)/2 for x, y in zip(v, z))
            n = tuple((x-y)/2 for x, y in zip(v, z))
            x, r, s = dot(m, m), dot(w, m)**2, dot(w, n)**2
            t, u = (1-x)*r, x*s
            exact = dot(direction(v, w), direction(z, w))
            assert 2*x-1+16*(t-u)-32*(r-s)*(t+u) == exact
            l, h = cosine(interval(x), interval(r), interval(s))
            assert l <= Q*exact <= h
            total += 1
    print("rational dot products", total)


def fans():
    # The remaining planar case has a simple quadrilateral of interior sites.
    # The nonnegative increments k-2 sum to four and cannot consume all four
    # inner edges in a single fan. Include even the latter relaxed words.
    words = [s for s in product(range(2, 7), repeat=4) if sum(s) == 12]
    assert [s for s in words if 2 not in s] == [(3, 3, 3, 3)]
    assert len(words) == 35
    print("relaxed inward counts", len(words), "without a two", 1)


def examples(folder):
    # Coordinates from thread 07 are seeds for the separate existence checks.
    # These are diagnostics on the listed rational coordinates only.
    sys.path.insert(0, str(Path(folder).resolve()))
    from inner import POINT, SCALE, inside
    from fourchain import band, minus, cross

    old = band()[:8]
    new = inside()
    assert len(old) == 8 and len(new) == 12
    for i in range(0, 8, 2):
        assert sum(i in f for f in old) == 3
        assert sum(i in f for f in old+new) == 7
    counts = Counter(x for f in old+new for x in f)
    assert sum(v == 7 for v in counts.values()) == 4
    assert all(counts[i] == 3 for i in (1, 3, 5, 7))

    def area(t):
        a, b, c = [POINT[i] for i in t]
        return F(cross(minus(b, a), minus(c, a))[2], 2*SCALE**2)

    def loop(ids):
        return F(sum(cross(POINT[i], POINT[j])[2]
                     for i, j in zip(ids, ids[1:]+ids[:1])), 2*SCALE**2)

    outer = loop([1, 3, 5, 7])
    hole = loop([0, 2, 4, 6])
    last = loop([x for i in range(4) for x in (19+i, 23+(i+1) % 4)])
    assert min(map(area, old)) > F(8, 1000)
    assert sum(map(area, old)) == outer-hole < outer
    assert sum(map(area, old+new)) == outer-last
    assert last > 0 and sum(area(f) < 0 for f in new) == 7
    assert sum(abs(area(t)) for t in old+new) > outer+F(1, 40)
    print("07 starting areas (outer, first hole, next hole, absolute sum)",
          *(round(float(x), 6) for x in
            (outer, hole, last, sum(abs(area(t)) for t in old+new))))


if __name__ == "__main__":
    directions()
    fans()
    if len(sys.argv) == 2:
        examples(sys.argv[1])
