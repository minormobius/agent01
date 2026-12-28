"""Endpoint and constant checks for adjacent.md, Python 3.10+."""

from fractions import Fraction as F
from math import isqrt

d, q = F(182, 1000), F(1158, 1000)
h_hi = F(867, 1000)
m, n, c = F(96, 100), F(1005, 1000), F(14, 10)
kink = (c * m - n) / ((c - 1) * h_hi)


def root(x, degree):
    a = 10**14
    y = isqrt(int(x * a**degree))
    if degree == 4:
        y = isqrt(y)
    y = F(y, a)
    assert y**degree <= x < (y + F(1, a)) ** degree
    return y


def geometry():
    assert F(866, 1000) ** 2 < F(3, 4) < h_hi**2
    assert (F(1, 8) + F(488, 1000)) ** 2 > F(6, 16)
    assert (2 * F(866, 1000) - F(1, 100)) ** 2 > F(47, 16)
    lo = (2 * root(F(2), 2) - root(F(3), 2) - F(1, 10**14)) / 6
    for f in (0, d / 2):
        assert lo * root(1 - f * f, 2) + F(1, 100) * f / h_hi > d
    assert d < kink < 1 < q < n / h_hi
    assert 0 < (n - h_hi * q) / c < m < 1


def share(degree, target):
    def power(x):
        return x if degree == 1 else root(x, degree)

    def payment(t):
        return power(t) if t <= 1 else 1 + power(t - 1)

    def bound(t):
        y = max(m - h_hi * t, (n - h_hi * t) / c)
        z = 2 * power(y)
        return (payment(t) + z * payment(q)) / (1 + z)

    # The quotient increases in z because payment(q) >= payment(t).
    B = min(map(bound, (d, kink, 1, q)))
    p = B / (2 + B)
    assert p > F(target, 10000)
    print("s = 1/%d, off-line fraction above %d/10000" % (degree, target))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    geometry()
    share(4, 3925)
    share(1, 2814)
