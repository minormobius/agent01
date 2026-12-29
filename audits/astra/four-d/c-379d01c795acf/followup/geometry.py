"""Independent endpoint and prefactor checks. All decimals in the inequalities are exact."""

from fractions import Fraction as F
from itertools import product

from mpmath import iv

iv.dps = 50


def longitude():
    # Direct interval angle sums instead of quadrant tests on integer products.
    def phi(a, b):
        return iv.atan2(iv.sqrt(3 * one / 4 - a * a - b * b + a * b), one / 2 - a * b)

    one = iv.mpf(1)
    w, h, z = one / 4, one / 2, 41 * one / 50
    gaps = []
    for i in range(464, 480):
        a = one * i / 512
        b = one * (i + 1) / 512
        ell = (b - iv.sqrt(3 * (1 - b * b))) / 2
        assert 0 < ell < w
        gap = phi(a, h) + phi(z, h) + phi(z, 0) + phi(0, w) + phi(w, -w) + phi(-w, ell) - 2 * iv.pi
        assert gap > 0
        gaps.append(gap)
    print("longitude minimum excess in radians", min(gaps))


def cuts():
    a, b, z = F(29, 32), F(15, 16), F(3, 4)
    for x, y in [(F(111, 128), F(".00232")), (F(7, 8), F(".01823")), (F(".986"), F(".34"))]:
        assert x > 2 * y and (x - 2 * y) ** 2 > 3 * (1 - x * x)
    for d, e in [(F(".01"), F(".128")), (F(".001"), F(".04")), (F(".0001"), F(1, 80))]:
        assert 2 * e > d and (2 * e - d) ** 2 > 6 * d
    for n, X, Y in [
        (2, a, F(".82")),
        (2, F(".948"), z),
        (2, b, F(".771")),
        (3, a, F(".86")),
        (3, F(".969"), z),
        (3, b, F(".816")),
        (4, a, F(".897")),
        (4, F(".986"), z),
        (4, b, F(".858")),
    ]:
        t = {2: F(1, 2), 3: F(9, 16), 4: F(5, 8)}[n]
        assert X * Y > t and (X * Y - t) ** 2 > (1 - X**2) * (1 - Y**2)
        print(
            "dot >", t, "at", X, Y, "squared chord <", 2 - 2 * t, "fold cosine <", (1 - 4 * t) / 3
        )
    for X, Y, t in [(a, F(".25"), F(9, 16)), (b, F(".46"), F(1, 2))]:
        # Both inclinations towards the steep rays are nonnegative.
        # Test dot = 1/4 + (3/4) (sin A sin B - cos A cos B).
        r = F(3, 4) * (1 - Y**2)
        f = X - Y / 2
        g = z - Y / 2
        assert min(f, g) > 0 and max(f * f, g * g) <= r
        diff = f * g - r * (4 * t - 1) / 3
        assert diff > 0 and diff**2 > (r - f * f) * (r - g * g)
    for x, v, y in [(b, F(".858"), F(".25")), (F(".986"), z, F(".34")), (b, z, z)]:
        s = x + v + y
        sq = x * x + v * v + y * y + (y * y if y < z else 0)
        assert s >= F(4091, 2000) and sq > F(87, 50)
        # The five-word checkpoint forces the fifth double height above 1/4.
        stronger = sq + (F(1, 16) if y < z else 0)
        assert stronger > F(9, 5)
        print("strict sum, square thresholds at 5b67e51a0 and d68b81af4", s, sq, stronger)
    assert F("2.2360679") ** 2 < 5
    assert F("4.764940") + F("2.2360679") - 7 == F(".0010079")


def charge():
    # Four times the multiplier ranges from 4 to 7.
    # Negative D, negative credits and the zero coefficient included.
    count = 0
    for p, m in product(range(4, 8), range(17)):
        for d in [*range(-65, 66), 3142000, -3142000, 3141593, -3141593]:
            for b in (-22999999, -5, -2, -1, 0, 1, 2, 5, 22999999):
                integer = (p * b) // 4 + (-p * m * d) // 64
                correct = F(p, 4) * (b - F(m * d, 16))
                assert 0 <= correct - integer < 2
                count += 1
    print("scaled credit and charge rounding cases", count)


if __name__ == "__main__":
    longitude()
    cuts()
    charge()
