"""The ten triangle types and two unit, strictly projectable collars.

Use Python 3.10+ with no dependencies. All coordinates share a denominator.
"""
from collections import Counter
from itertools import combinations, combinations_with_replacement
from math import lcm

from check import cross, dot, sub


class K(tuple):
    """a + b sqrt(334), with integer coefficients."""

    def __new__(cls, a, b=0):
        return super().__new__(cls, (a, b))

    def __add__(self, z):
        if isinstance(z, int):
            z = K(z)
        return K(self[0]+z[0], self[1]+z[1])

    __radd__ = __add__

    def __neg__(self):
        return K(-self[0], -self[1])

    def __sub__(self, z):
        return self + (-z)

    def __mul__(self, z):
        if isinstance(z, int):
            z = K(z)
        a, b = self
        c, d = z
        return K(a*c+334*b*d, a*d+b*c)

    __rmul__ = __mul__

    def positive(self):
        a, b = self
        if b == 0:
            return a > 0
        if b > 0:
            return a >= 0 or 334*b*b > a*a
        return a > 0 and a*a > 334*b*b


L = lcm(33, 57, 216)


def point(a, b, c, denom=1):
    assert L % denom == 0
    return tuple((L//denom)*(x if isinstance(x, K) else K(x)) for x in (a, b, c))


def check(turns, vertices, faces, rim):
    # Fill the triangular hole for the projection check only.
    disk = faces + [(0, 2, 1)]
    directed = Counter()
    for i, j, k in disk:
        directed.update([(i, j), (j, k), (k, i)])
    outside = list(zip(rim, rim[1:] + rim[:1], strict=True))
    assert len(directed) == 24
    assert all(m == 1 and ((j, i) in directed) == ((i, j) not in outside)
               for (i, j), m in directed.items())
    assert set(outside) <= directed.keys()
    for v in range(7):
        link = [(f[(i+1) % 3], f[(i+2) % 3])
                for f in disk for i in range(3) if f[i] == v]
        if v < 3:
            assert sum(v in f for f in faces) == turns[v]
        # A single directed path on the rim, a single cycle elsewhere.
        step = dict(link)
        assert len(link) == len(step) == len(set(step.values()))
        starts = set(step) - set(step.values())
        assert len(starts) == int(v in rim)
        start = next(iter(starts)) if starts else next(iter(step))
        x = start
        for _ in link:
            x = step.pop(x)
        assert not step and (x == start) == (v not in rim)

    edges = {tuple(sorted(e)) for e in directed}
    assert len(edges) == 14
    for i, j in edges:
        r = sub(vertices[j], vertices[i])
        assert dot(r, r) == K(2*L*L)
    # Orientation in projection along d. Every outer edge strictly supports
    # the projected convex quadrilateral, including against inner vertices.
    d = (-20, 20, 1)

    def area(i, j, k):
        p, q, r = (vertices[x] for x in (i, j, k))
        return dot(cross(sub(q, p), sub(r, p)), d)

    assert all((4*area(*f)-L*L).positive() for f in disk)
    assert all(area(i, j, k).positive() for i, j in outside
               for k in range(7) if k not in (i, j))
    print(''.join(map(str, turns)), '14 edges, 7 faces, projected disk passes')


def types():
    cases = set()
    for t in combinations_with_replacement(range(2, 6), 3):
        u = tuple(7-x for x in t[::-1])
        cases.add(min(t, u))
    assert len(cases) == 10
    left = set()
    for t in sorted(cases):
        if t.count(2) >= 2:
            reason = 'parallel edges or a 3-link'
        elif 2 in t and (3 in t or 5 in t):
            reason = 'four-face return'
        elif t == (3, 3, 3):
            reason = 'belt'
        else:
            reason = 'test collar'
            left.add(t)
        print(''.join(map(str, t)), reason)
    assert left == {(2, 4, 4), (3, 3, 4)}


def main():
    types()
    o, m, r, s = point(0, 0, 0), point(1, 1, 0), point(1, 0, 1), point(0, 1, 1)
    p, q, h = point(65, -8, -47, 57), point(28, -37, 5, 33), point(70, 5, 5, 33)
    w = point(K(304, 7), K(-88, -7), K(62, 8), 216)
    check((2, 4, 4), [s, o, m, r, q, p, h],
          [(0, 1, 3), (2, 0, 3), (1, 2, 5), (1, 4, 3), (1, 5, 4),
           (2, 3, 6), (2, 6, 5)], [3, 6, 5, 4])
    check((3, 3, 4), [o, m, r, p, h, q, w],
          [(0, 1, 3), (1, 2, 4), (2, 0, 5), (0, 3, 5), (1, 4, 3),
           (2, 5, 6), (2, 6, 4)], [3, 5, 6, 4])


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    main()
