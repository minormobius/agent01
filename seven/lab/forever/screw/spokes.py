"""Rational identities and rounding checks for spokes.md, Python 3.10+."""

from fractions import Fraction as F
from math import isqrt


def check():
    # Residual is quartic. Five exact evaluations certify the identity.
    for c in (F(i, 4) for i in range(5)):
        z = (7 - 6 * c - 9 * c**2) / 8
        d2 = 3 * (1 + 2 * c - 3 * c**2) ** 2 / 64
        assert (1 - z) * (F(1, 2) + z) - d2 == (1 - z) * (1 - 3 * c**2 / 2)

    # Coefficients of 1, sqrt(6) for D0^2 and m^2.
    a, b = F(11, 64), -F(1, 16)
    p, q = F(5, 16), -F(1, 8)
    # 2 (1-z0) = 7/4 + sqrt(6)/2.
    assert (7 * p / 4 + 3 * q, 7 * q / 4 + p / 2) == (a, b)
    # z0 = 1/8 - sqrt(6)/4.
    assert (F(7, 8) * F(5, 8) - F(6, 16), F(5 - 7, 32)) == (a, b)
    assert F(7, 8) - F(3, 4) * F(2, 3) - F(9, 8) * F(4, 9) < 0

    scale = 10**12
    upper = F(1 + isqrt(6 * scale**2), scale)
    lower = upper - F(1, scale)
    m2 = p + q * upper
    d2 = a + b * upper
    assert F(7945, 100000) ** 2 < m2
    assert p + q * lower < F(3, 256) < F(1, 64)
    assert F(13704, 100000) ** 2 < d2 < a + b * lower < F(3, 64)
    assert F(6084, 10000) ** 8 < d2
    assert F(6084, 26084) > F(2332, 10000)
    print("Area identity, maximum > 0.07945, sum > 0.13704.")
    print("Quarter power, two half shares > 0.3042. Off-line fraction > 23.32%.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check()
