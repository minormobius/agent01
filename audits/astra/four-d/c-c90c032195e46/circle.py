"""A separate four-quadrant interval proof. Fractions except for enclosed square roots."""

from fractions import Fraction as F
from math import isqrt
import sys
import json
from collections import Counter


class Box:
    def __init__(self, a, b=None):
        self.a = F(a)
        self.b = F(b) if b is not None else self.a
        assert self.a <= self.b

    def __neg__(self):
        return Box(-self.b, -self.a)

    def __add__(self, b):
        return Box(self.a + b.a, self.b + b.b)

    def __sub__(self, b):
        return self + -b

    def __mul__(self, b):
        p = [a * c for a in (self.a, self.b) for c in (b.a, b.b)]
        return Box(min(p), max(p))

    def __truediv__(self, b):
        assert b.a > 0
        return self * Box(1 / b.b, 1 / b.a)

    def sqrt(self):
        k = 10**24
        assert self.a >= 0
        return Box(F(isqrt(int(k * k * self.a)), k), F(isqrt(int(k * k * self.b)) + 1, k))

    def sq(self):
        return Box(
            0 if self.a <= 0 <= self.b else min(self.a**2, self.b**2), max(self.a**2, self.b**2)
        )


def plus(x, y):
    return tuple(a + b for a, b in zip(x, y))


def scale(t, x):
    return tuple(t * a for a in x)


def dot(x, y):
    a, b, c = [i * j for i, j in zip(x, y)]
    return a + b + c


def cross(x, y):
    return tuple(x[i] * y[k] - x[k] * y[i] for i, k in ((1, 2), (2, 0), (0, 1)))


def unit(x):
    return scale(Box(1) / dot(x, x).sqrt(), x)


q, (o, A, C, D, M) = json.load(open(sys.argv[1]))
o1, o2 = Box(1), Box(2)


def vec(p):
    # Radius .001 for each difference of two independent absolute position boxes.
    return tuple(Box(F(x - y, q)) + Box(F(-1, 1000), F(1, 1000)) for x, y in zip(p, o))


a, c, d = map(vec, (A, C, D))
motion = tuple(z + Box(F(-1, 50), F(1, 50)) for z in unit(tuple(Box(F(x, q)) for x in M)))
u = unit(cross(a, (o1, Box(0), Box(0))))
v = cross(a, u)


def test(arc, low, h):
    # Exact monotone coordinates on q in [0,1], followed by a quadrant rotation.
    def co(t):
        return (1 - t * t) / (1 + t * t)

    def si(t):
        return 2 * t / (1 + t * t)

    b = Box(co(h), co(low))
    e = Box(si(low), si(h))
    for _ in range(arc):
        b, e = -e, b
    r = scale(o1 / o2, plus(a, scale(Box(3).sqrt(), plus(scale(b, u), scale(e, v)))))
    x, y, z = [(i - j).sq() for i, j in zip(r, c)]
    if (x + y + z).a > 3:
        return "reach"
    if dot(motion, cross(r, a)).b < 0:
        return "shared"
    h = dot(r, d)
    if h.b < F(-1, 2):
        return "local reach"
    if h.b >= 1:
        return None
    h = Box(max(h.a, F(-1, 2)), h.b)
    # Multiply both candidates by 2(1+h)>0, preserving the two sign tests.
    fac = (o2 * (o1 + o2 * h) / (o1 - h)).sqrt()
    for sign in (-1, 1):
        y = plus(plus(d, r), scale(Box(sign) * fac, cross(r, d)))
        if dot(motion, cross(d, y)).b >= 0 and dot(motion, cross(y, r)).b >= 0:
            return None
    return "both outer signs"


n = Counter()
for arc in range(4):
    todo = [(F(0), F(1))]
    covered = F(0)
    while todo:
        low, h = todo.pop()
        why = test(arc, low, h)
        if why:
            n[why] += 1
            covered += h - low
        else:
            assert h - low > F(1, 4096)
            mid = (h + low) / 2
            todo.extend([(low, mid), (mid, h)])
    assert covered == 1
print("4 quadrants fully covered", sum(n.values()), "closed intervals", sorted(n.items()))
