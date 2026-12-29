"""Rational checks for the historical acos polynomial and the exclusion error budget."""

from fractions import Fraction as F
from math import comb, isqrt


def cosine():
    # z = sqrt(1-|x|).  acos(|x|) = 2 asin(z/sqrt(2)).
    n = 1024
    r = isqrt(2 * 10**40)
    lo, hi = F(r, 10**20), F(r + 1, 10**20)
    assert lo**2 < 2 < hi**2
    coeff = [F(comb(2 * j, j), 4**j * (2 * j + 1)) for j in range(32)]
    a, b, c, d = map(F, ["1.5707288", "-.2121144", ".0742610", "-.0187293"])
    # |P'|, |P''| and the second derivative of z P(1-z^2)-2asin(z/sqrt(2)).
    m1 = abs(b) + 2 * abs(c) + 3 * abs(d)
    m2 = 2 * abs(c) + 6 * abs(d)
    curv = 6 * m1 + 4 * m2 + 2
    assert curv < 6
    err = F(0)
    for i in range(n + 1):
        z = F(i, n)
        y = 1 - z * z
        p = z * (a + y * (b + y * (c + y * d)))
        h = z * z / 2
        s = F(0)
        for k in reversed(coeff):
            s = k + h * s
        # Every remaining coefficient <=1 and h<=1/2.
        err = max(err, p - z * lo * s, z * hi * (s + 2 * h**32) - p)
    assert err + curv / (8 * n * n) < F(69, 10**6)
    print("Exact polynomial plus mesh error below 69 millionths.")


def geometry():
    """Scale all error estimates to the exact H+|U| or q+|v|."""
    u = F(1, 2**53)
    low, high = 1 - u, 1 + u
    # h, sqrt and the product, plus three operations in the
    # radicand. The square avoids taking a non-rational root.
    assert (1 - 5 * u) ** 2 < low**9 and high**9 < (1 + 5 * u) ** 2
    # Jen. Normalize to (H+|U|)^2. Perturbing H^2-U^2 costs
    # at most the worse of the two relative square errors times
    # H^2+U^2. The three subsequent roundings multiply the product.
    square = (1 + 5 * u) ** 2
    before = square * high**3
    pad = F(2, 10**15)
    # Constant, two additions and two multiplications in the pad.
    small = pad * low**5 * (1 - 5 * u) ** 2
    big = pad * high**5 * square
    # The endpoint arithmetic adds one rounding. In either geometry
    # estimate the absolute underflow allowance after scaling is tiny.
    eta = F(1, 10**200)
    assert before - 1 + u * (before + big) + eta < 16 * u < small
    # ph. q=(1-a)/2 including its exact division, v=a*(b-1/2).
    # Each term has at most two relative errors before subtraction.
    before = high**3
    pad = F(1, 10**15)
    small = pad * low**5
    big = pad * high**5
    assert before - 1 + u * (before + big) + eta < 6 * u < small
    # A true nonpolar argument below the worker's rounded cut
    # stays this far from the pole, even at the rounded stationary point.
    margin = F(1, 10**10) - 4 * u
    h2 = margin * (2 - margin)
    assert h2 * F(3, 4) > F(1, 10**10)
    # For |t|>=.75, |b|<=2/3. For |t|<.75, use
    # |t-b/2|=(1-b^2)/(2|b|) and |b|>=1/2.
    delta = 2 * u
    assert h2 * F(5, 9) - 3 * delta > F(9, 10**11)
    assert F(7, 16) - 2 * delta - delta**2 / u > F(2, 5)
    assert 1 - (F(3, 4) + delta) ** 2 > F(2, 5)
    # Integrated stationary-point error using |xb-1/2| <= delta.
    for horiz2, j2 in [(h2, F(9, 10**11)), (F(2, 5), F(2, 5) * u)]:
        assert delta**4 < F(1, 10**24) * horiz2**2 * j2
    print("Conditional factored geometry and stationary-point allowances verified.")


def budget():
    u = F(6, 10**8)
    e = F(1, 10**6)
    assert F(1, 2**24) < u
    # The endpoints supplied to the float cost chords differ by at least 19e-6.
    assert 20 * e - 2 * u * 4 > 19 * e
    p = F("3.1")
    q = F("2.5")
    t = F("3.15")
    v = F("11.1")
    assert p + t * q + 2 * e < v
    endpoint = (8 + v) * u
    assert endpoint < 2 * e
    slope = F("2.8")
    assert (q + 2 * endpoint / (19 * e)) * (1 + 4 * u) < slope
    # A single-precision chord uses rounded endpoint values, three
    # operations in the slope, two products and up to three sums.
    chord = endpoint + 4 * u * slope * 2 * t + (2 * 9 + 3 * 21) * u + 5 * e
    assert chord < 18 * e
    assert t * slope < 9 and v + 9 + 5 * e < 21
    # Cost, gain, the longitude term, and storage of each arc.
    assert chord + 2 * e + (2 * 26 + 38) * u < 30 * e
    # Even a seven-step sum rounded at each addition, and the final
    # threshold comparison, fit inside the reserved error.
    assert v + 8 * t + 5 * e < 38
    budget = 7 * 40 * e + 6 * 270 * u + 15 * e
    assert budget < 400 * e
    assert F(".0006") + budget < F(".001")
    print("Conditional transition and path allowance below 400 millionths.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    geometry()
    cosine()
    budget()
