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


def speed():
    """Constants for rtheta, the two half-lines, mkTS and ang."""
    from math import factorial

    u, v = F(1, 2**53), F("6e-8")
    e, w = F("1e-6"), F("1e-9")
    # exp(27) upper bound.  Terms from index 20 on have ratio <=1/21.
    top = sum(F(1, factorial(j)) for j in range(20)) + F(21, 20 * factorial(20))
    last = 54 * 10**10
    assert top**27 * (1 + F("1e-10")) < last
    assert F(2, 26 * 8) > F(".009")
    cut = 8 * 3**20
    tip, tail = 31 * 10**9, 10**12
    assert cut < 3 * 10**10 and (cut + 1) * (1 + u) < tip
    # End of one half-line versus a finite endpoint of its neighbour.
    assert (tail - 1 - tip) ** 2 * (1 - e) > 9 * 10**23 > 2 * last**2
    # N <= (|x|+|y|)^2, including extensions for errors and rounding.
    nmax = 41 * 10**23
    assert (2 * (tail + 1)) ** 2 * (1 + 2 * e) < nmax
    # For the opposite comparison, q0 never uses the upper sentinel.
    sinhi = F(".99e-9")
    assert (1 + nmax / sinhi) * (1 + 10 * u) < 10**35
    assert 10**36 * (1 - v) ** 5 * sinhi > nmax
    assert 10**36 * (1 + 2 * e) < 2**127
    # Error in N, normalized to L. Allow both coordinates to move
    # by 2e-14 for clamping and 2u for the last endpoint addition.
    assert F("1e-14") + 10 * (F("2e-14") + 2 * u) + 50 * u < F("1e-12")
    assert (w - 3 * F("1e-14")) * (1 - v) > sinhi
    # Spare relative factors for quotient and product tests.
    assert (1 - e) * (1 + v) ** 6 < 1 and (1 + e) * (1 - v) ** 6 > 1
    # x=g_endpoint^2, y=t_endpoint^2. For x<=2 and y<=1 the
    # absolute error before applying the extension is < the pad.
    err = (1 + u) ** 2 - 1
    assert 3 * err + F("1e-290") < F("1e-15") * (1 - u)
    # Otherwise (x+y)/(x-y) <= 3. Include the last subtraction,
    # root rounding, scale factor and product rounding.
    assert (1 + 3 * err) * (1 + u) ** 7 < (1 + 10 * u) ** 2
    assert (1 - 3 * err) * (1 - u) ** 7 > (1 - 10 * u) ** 2
    r0 = (1 + 10 * u) * (1 - e) * (1 + v)
    r1 = (1 - 10 * u) * (1 + e) * (1 - v)
    # Worst-case ratio relative to an unrounded padded projection,
    # allowing for conversion, denominator shift, addition and division.
    shift = F("1.01e-20") / F("1e-12")
    assert (1 - 2 * v) * (1 - v) / ((r0 + shift) * (1 + v)) > 1 + F("6e-7")
    assert (1 + 2 * v) * (1 + v) / (r1 * (1 - v)) < 1 - F("6e-7")
    assert F("9e-8") * (1 - 3 * v) > 2 * F("1e-12")
    # Absolute float errors, even after clearing all small denominators.
    assert F("1e-37") * 100 * 10**18 < F("1e-15")
    # The largest inward miss at the unbounded denominator.
    ratio = F(tip, 10**18) * (1 + 10 * v)
    assert ratio**2 < (4 * F("1e-8")) ** 2 * (1 - ratio**2)
    # Horner chain with literal, root and final product. Also allow
    # the reflection constant and the rounding of the reflection.
    assert 2 * ((1 + v) ** 10 - 1) + 7 * v + F("4e-9") < 5 * e
    assert (120 * e * (1 - v) - 69 * e - 5 * e - F("4e-8") - 4 * v) > 40 * e
    assert 4 * e > (2 * 4 + 2 * 7) * v + F("2e-7")
    print("Conditional speed, transverse radius and angle allowances verified.")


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
    # One-sided error. The -4e-6 shift cannot raise the result.
    # Account for both products, subtraction, storage and evaluation.
    chord = endpoint + 4 * u * slope * 2 * t + (2 * 9 + 3 * 21) * u
    assert chord < 11 * e
    assert t * slope < 9 and v + 9 + 30 * e < 21
    assert chord + 12 * u + e / 10 < 12 * e
    # The first two passes cannot update mu. At most 17 updates
    # can influence a pass, each costing <= .26 even with rounding.
    mu = F("4.5")
    assert 17 * F(".26") < mu
    assert (mu + 1) * F(1, 2**53) * 8 < F(".01")
    assert mu * t * (1 + u) ** 2 < 15
    assert v + mu * t + 100 * e < 26
    assert 12 * e + (2 * 15 + 26) * u < 17 * e
    assert 7 * 26 * (1 + u) ** 6 < 185
    assert 5 + 2 * t * mu < 34 and 34 * u + e < 5 * e
    # The independent comparison has no longitude term, no float
    # accumulation and no threshold bonus. Check it separately.
    independent = 7 * 12 * e + 5 * e
    chain = 7 * 17 * e + 6 * 185 * u + 5 * e
    assert independent < 90 * e and chain < 191 * e
    assert F(".0009") + independent < F(".001")
    assert F(".0009") + chain < F(".001") + F(".0001")
    print("Conditional independent and path allowances below 90 and 191 millionths.")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    geometry()
    cosine()
    speed()
    budget()
