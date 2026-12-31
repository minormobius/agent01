"""Dyadic univariate enclosures. x is a shared real variable in [-1,1]."""

from fractions import Fraction as Fr
from math import isqrt

bits = 192
scale = 1 << bits
degree = 8


def ceil(a, b):
    return -((-a) // b)


def scalar(n, d=1):
    t = Fr(n) / d * scale
    return P((int(t // 1),), int(t % 1 != 0))


def cell(left, right):
    left, h = Fr(left), Fr(right)
    x, y = scalar((left + h) / 2), scalar((h - left) / 2)
    return P((x.c[0], y.c[0]), x.e + y.e)


class P:
    __slots__ = ("c", "e", "rad", "size")

    def __init__(self, c, e=0):
        self.c, self.e = c, e
        self.rad = sum(map(abs, c[1:])) + e
        self.size = abs(c[0]) + self.rad

    def widen(self, e):
        return P(self.c, self.e + e)

    def guess(self):
        return P(self.c)

    @property
    def low(self):
        return self.c[0] - self.rad

    @property
    def high(self):
        return self.c[0] + self.rad

    def __repr__(self):
        return f"{self.c[0] / scale:.14g} +/- {self.rad / scale:.2g} (tail {self.e / scale:.2g})"

    def __neg__(self):
        return P(tuple(-t for t in self.c), self.e)

    def __add__(self, y):
        if isinstance(y, int):
            return P((self.c[0] + y * scale,) + self.c[1:], self.e)
        if not y.size:
            return self
        if not self.size:
            return y
        a, b = self.c, y.c
        if len(a) < len(b):
            a, b = b, a
        return P(tuple(x + t for x, t in zip(a, b)) + a[len(b) :], self.e + y.e)

    __radd__ = __add__

    def __sub__(self, y):
        return self + (-y)

    def __rsub__(self, y):
        return y + (-self)

    def __mul__(self, y):
        if isinstance(y, int):
            if not y:
                return zero
            return P(tuple(t * y for t in self.c), self.e * abs(y))
        if not self.size or not y.size:
            return zero
        a, b = self.c, y.c
        if len(a) < len(b):
            a, b = b, a
        if len(b) == 1:
            w = [t * b[0] for t in a]
        else:
            w = [0] * (len(a) + len(b) - 1)
            for i, v in enumerate(b):
                for j, t in enumerate(a):
                    w[i + j] += t * v
        loss = self.size * y.e + (y.size - y.e) * self.e + sum(map(abs, w[degree + 1 :]))
        q = tuple(v >> bits for v in w[: degree + 1])
        return P(q, len(q) + ceil(loss, scale))

    __rmul__ = __mul__

    def inv(self):
        lower = abs(self.c[0]) - self.rad
        assert lower > 0, self
        p = self.c
        a = [scale**2 // p[0]]
        if len(p) > 1:
            for i in range(1, degree + 1):
                a.append(-sum(a[i - k] * p[k] for k in range(1, min(i + 1, len(p)))) // p[0])
        q = P(tuple(a))
        return q.widen(ceil((1 - self * q).size * scale, lower))

    def sqrt(self):
        assert self.low > 0, self
        p = self.c
        a = [isqrt(scale * p[0])]
        if len(p) > 1:
            for i in range(1, degree + 1):
                a.append(
                    (
                        (p[i] * scale if i < len(p) else 0)
                        - sum(a[k] * a[i - k] for k in range(1, i))
                    )
                    // (2 * a[0])
                )
        q = P(tuple(a))
        assert q.low > 0
        return q.widen(ceil((self - q * q).size * scale, q.low + isqrt(self.low * scale)))

    def value(self, x):
        t = P((self.c[-1],), 0)
        for v in self.c[-2::-1]:
            t = t * x + P((v,))
        return t.widen(self.e)

    def endpoints(self, d=15):
        return self.low * 10**d // scale, ceil(self.high * 10**d, scale)


zero = P((0,))
one = P((scale,))
