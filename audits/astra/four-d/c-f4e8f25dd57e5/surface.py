"""Polynomials on [-1,1]^2 with one absolute remainder. The axes are r and deficit."""

from math import isqrt, comb
from tube import bits, scale, ceil
from boxes import T, unit

degree = 5
terms = [(d - j, j) for d in range(degree + 1) for j in range(d + 1)]
loc = {k: i for i, k in enumerate(terms)}
size = len(terms)
products = [
    [(loc[i, j], loc[a - i, b - j]) for i in range(a + 1) for j in range(b + 1)] for a, b in terms
]
# For each i precisely the first take[i] factors fit within the output degree.
take = [(degree - a - b + 1) * (degree - a - b + 2) // 2 for a, b in terms]


def lift(p, axis=0):
    d = [0] * size
    for i, t in enumerate(p.c[: degree + 1]):
        d[loc[(i, 0) if axis == 0 else (0, i)]] = t
    return B(d, p.e + sum(map(abs, p.c[degree + 1 :])))


class B:
    __slots__ = ("c", "e", "norm", "rad")

    def __init__(self, c, e=0):
        self.c, self.e = c, e
        self.norm = sum(map(abs, c)) + e
        self.rad = self.norm - abs(c[0])

    @property
    def low(self):
        return self.c[0] - self.rad

    @property
    def high(self):
        return self.c[0] + self.rad

    def __repr__(self):
        return str((self.low / scale, self.high / scale, self.e / scale))

    def widen(self, e):
        return B(self.c, e + self.e)

    def __add__(self, y):
        if isinstance(y, int):
            return B([self.c[0] + y * scale] + self.c[1:], self.e)
        if not self.norm:
            return y
        if not y.norm:
            return self
        return B([a + b for a, b in zip(self.c, y.c)], self.e + y.e)

    __radd__ = __add__

    def __neg__(self):
        return self * (-1)

    def __sub__(self, y):
        return self + (-y)

    def __rsub__(self, y):
        return (-self) + y

    def __mul__(self, y):
        if isinstance(y, int):
            return B([i * y for i in self.c], self.e * abs(y))
        if not self.norm or not y.norm:
            return zero
        a, b = self.c, y.c
        # Absolute mass of all pairs outside the degree simplex plus input error.
        suffix = [y.e]
        e = y.e
        for v in reversed(b):
            e += abs(v)
            suffix.append(e)
        tail = self.e * y.norm + sum(abs(v) * suffix[size - n] for n, v in zip(take, a))
        out = [sum(a[i] * b[j] for i, j in row) >> bits for row in products]
        return B(out, size + ceil(tail, scale))

    __rmul__ = __mul__

    def inv(self):
        floor = abs(self.c[0]) - self.rad
        assert floor > 0
        w = [scale * scale // self.c[0]]
        for row in products[1:]:
            w.append(-sum(self.c[i] * w[j] for i, j in row if i) // self.c[0])
        u = B(w)
        return u.widen(ceil((1 - self * u).norm * scale, floor))

    def sqrt(self):
        assert self.low > 0
        w = [isqrt(self.c[0] * scale)]
        for k, row in enumerate(products[1:], 1):
            w.append(
                (self.c[k] * scale - sum(w[i] * w[j] for i, j in row if i and j)) // (2 * w[0])
            )
        u = B(w)
        assert u.low > 0
        return u.widen(ceil((self - u * u).norm * scale, u.low + isqrt(self.low * scale)))

    def affine(self):
        a, b, d = self.c[:3]
        step = scale // unit
        return T(
            a // step, b // step, d // step, e=3 + ceil(self.e + sum(map(abs, self.c[3:])), step)
        )

    def cut(self, axis, side):
        # t -> (t + side)/2 on one axis. Round only once on each coefficient.
        w = [0] * size
        for val, (a, b) in zip(self.c, terms):
            m = (a, b)[axis]
            for i in range(m + 1):
                w[loc[(a, i) if axis else (i, b)]] += (val * comb(m, i) * side ** (m - i)) << (
                    degree - m
                )
        return B([i >> degree for i in w], self.e + size)


zero = B([0] * size)
one = zero + 1
