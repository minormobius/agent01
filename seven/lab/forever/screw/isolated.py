"""Rational checks for isolated.md, Python 3.10+."""

from fractions import Fraction as F
from itertools import combinations, product
from math import isqrt


def polygon():
    # a*z+b*j <= c
    sides = [
        (1, 0, F(1, 12)),
        (-1, 0, F(1, 2)),
        (0, 1, F(1, 4)),
        (0, -1, F(1, 2)),
        (-1, 1, F(1, 2)),
    ]
    corners = set()
    for (a, b, c), (d, e, f) in combinations(sides, 2):
        det = a * e - b * d
        if not det:
            continue
        z, j = (c * e - b * f) / det, (a * f - c * d) / det
        if all(A * z + B * j <= C for A, B, C in sides):
            corners.add((z, j))
    assert len(corners) == 5
    assert min(F(3, 4) - z * z - j * j + z * j for z, j in corners) == F(65, 144)


def check():
    q = F(2, 3)
    assert F(1, 3) < (F(1, 2) + F(1, 12)) ** 2
    assert q**2 * (1 + 1 / (2 - 2 * F(1, 12))) < 1
    polygon()
    assert F(65, 144) > q**2
    # A nonquiet vertex is at index zero.
    indices = (-2, -1, 1, 2)
    assert (
        max(
            sum(mask)
            for mask in product(range(2), repeat=4)
            if all(
                abs(i - j) > 2
                for i, j in combinations([i for i, b in zip(indices, mask) if b], 2)
            )
        )
        == 2
    )
    scale = 10**10

    def bounds(n):
        k = isqrt(n * scale**2)
        return F(k, scale), F(k + 1, scale)

    lo2, hi2 = bounds(2)
    lo3, hi3 = bounds(3)
    dlo, dhi = (2 * lo2 - hi3) / 8, (2 * hi2 - lo3) / 8

    # Separate lower bounds on both fourth roots. B increases in
    # each of them since q > d.
    def rootlo(x):
        y = F(isqrt(isqrt(int(x * scale**4))), scale)
        assert y**4 <= x < (y + F(1, scale)) ** 4
        return y

    assert 0 < dlo < dhi < q
    R = 2 * rootlo(q - dhi)
    B = (rootlo(dlo) + R * rootlo(q)) / (1 + R)
    assert B / (2 + B) > F(2843, 10000)
    print("Five vertices, determinant squared >= 65/144, at most two senders.")
    print("Quarter power, conditional off-line fraction > 28.43%.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
