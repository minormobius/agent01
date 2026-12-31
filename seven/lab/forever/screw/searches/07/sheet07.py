"""Two-variable version of arc07. Total degree six on the unit square [-1,1]²."""

from math import comb, isqrt

from arc07 import P

DEG = 6
POWERS = [(d - j, j) for d in range(DEG + 1) for j in range(d + 1)]
N = len(POWERS)
IDX = {p: k for k, p in enumerate(POWERS)}
PRODUCT = [
    [(j, IDX[a - i, b - h]) for j, (i, h) in enumerate(POWERS) if i <= a and h <= b]
    for a, b in POWERS
]
HALVES = [
    [
        [
            (
                IDX[(i - k, j) if axis == 0 else (i, j - k)],
                comb((i, j)[axis], k) << (DEG - (i, j)[axis]),
            )
            for k in range((i, j)[axis] + 1)
        ]
        for i, j in POWERS
    ]
    for axis in (0, 1)
]


class Sheet:
    __slots__ = ("c", "err", "hi", "lo", "norm")

    def __init__(self, c, err=0):
        assert len(c) == N and err >= 0
        self.c, self.err = c, err
        rad = sum(map(abs, c[1:])) + err
        self.lo, self.hi = c[0] - rad, c[0] + rad
        self.norm = abs(c[0]) + rad

    def __neg__(self):
        return Sheet(tuple(-v for v in self.c), self.err)

    def __add__(self, y):
        if isinstance(y, int):
            return Sheet((self.c[0] + P * y,) + self.c[1:], self.err)
        return Sheet(tuple(x + v for x, v in zip(self.c, y.c)), self.err + y.err)

    __radd__ = __add__

    def __sub__(self, y):
        return self + (-y)

    def __rsub__(self, y):
        return -self + y

    def __mul__(self, y):
        if isinstance(y, int):
            return Sheet(tuple(y * v for v in self.c), self.err * abs(y))
        if not self.norm or not y.norm:
            return ZERO
        a, b = self.c, y.c
        err = self.norm * y.norm
        out = []
        for group in PRODUCT:
            total = 0
            for j, k in group:
                v = a[j] * b[k]
                total += v
                err -= abs(v)
            out.append(total // P)
        return Sheet(tuple(out), err // P + N + 1)

    __rmul__ = __mul__

    def reciprocal(self):
        if self.hi < 0:
            return -(-self).reciprocal()
        assert self.lo > 0
        a = self.c
        b = [P * P // a[0]]
        for group in PRODUCT[1:]:
            b.append(-sum(b[j] * a[k] for j, k in group[:-1]) // a[0])
        t = Sheet(tuple(b))
        return Sheet(t.c, (1 - self * t).norm * P // self.lo + 1)

    def sqrt(self):
        assert self.lo > 0
        a = self.c
        b = [isqrt(P * a[0])]
        for i, group in enumerate(PRODUCT[1:], 1):
            b.append((a[i] * P - sum(b[j] * b[k] for j, k in group[1:-1])) // (2 * b[0]))
        t = Sheet(tuple(b))
        assert t.lo > 0
        return Sheet(t.c, (self - t * t).norm * P // (isqrt(self.lo * P) + t.lo) + 1)

    def half(self, axis, sign):
        # Substitute (x+sign)/2 for coordinate x.
        out = [0] * N
        for val, terms in zip(self.c, HALVES[axis], strict=True):
            if val:
                for k, m in terms:
                    out[k] += val * m
                    val *= sign
        return Sheet(tuple(v >> DEG for v in out), self.err + N)


def lift(arc, axis=0):
    c = [0] * N
    for i, v in enumerate(arc.c[: DEG + 1]):
        c[IDX[(0, i) if axis else (i, 0)]] = v
    return Sheet(tuple(c), arc.err + sum(map(abs, arc.c[DEG + 1 :])))


ZERO = Sheet((0,) * N)
ONE = ZERO + 1


class Rate:
    """Value and derivative in the physical delta coordinate."""

    def __init__(self, v, d=ZERO):
        self.v, self.d = v, d

    def __neg__(self):
        return Rate(-self.v, -self.d)

    def __add__(self, y):
        if isinstance(y, int):
            return Rate(self.v + y, self.d)
        return Rate(self.v + y.v, self.d + y.d)

    __radd__ = __add__

    def __sub__(self, y):
        return self + (-y)

    def __rsub__(self, y):
        return -self + y

    def __mul__(self, y):
        if isinstance(y, int):
            return Rate(self.v * y, self.d * y)
        return Rate(self.v * y.v, self.d * y.v + self.v * y.d)

    __rmul__ = __mul__

    def reciprocal(self):
        t = self.v.reciprocal()
        return Rate(t, -self.d * t * t)

    def sqrt(self):
        t = self.v.sqrt()
        return Rate(t, self.d * (2 * t).reciprocal())
