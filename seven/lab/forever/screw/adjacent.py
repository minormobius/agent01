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
    assert 3 * lo / 4 > F(137, 1000)
    assert F(32, 10) < F(37, 10) * F(866, 1000)
    assert h_hi * (F(137, 100) + F(17, 10000)) < F(119, 100)


def share(degree, target):
    def power(x):
        return x if degree == 1 else root(x, degree)

    def payment(t):
        return power(t) if t <= 1 else 1 + power(t - 1)

    # If beta >= 1/1000 and r >= q, the W sum has these lower bounds.
    limit = (q - F(137, 1000)) / 2
    corners = (F(1, 1000), (q - 1) / 2, limit)
    assert 0 < corners[0] < corners[1] < corners[2] < 1
    nonquiet = min(
        payment(F(137, 100)), *(payment(q - 2 * b) + 2 * power(b) for b in corners)
    )
    assert nonquiet >= payment(q)
    if degree == 4:
        assert nonquiet == payment(F(137, 100))
        assert F(17799, 10000) < nonquiet < F(178, 100)
        assert F(7799, 10000) ** 4 < F(37, 100) < F(78, 100) ** 4

    def bound(t):
        y = max(m - h_hi * t, (n - h_hi * t) / c)
        z = 2 * power(y)
        return (payment(t) + z * nonquiet) / (1 + z)

    # The quotient increases in z because nonquiet >= payment(t).
    B = min(payment(q), *(bound(t) for t in (d, kink, 1, q)))
    p = B / (2 + B)
    assert p > F(target, 10000)
    print(f"s = 1/{degree}, off-line fraction above {target}/10000")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    geometry()
    share(4, 4101)
    share(1, 2814)
