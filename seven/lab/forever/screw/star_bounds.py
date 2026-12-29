"""Check the rational majorants in star_chain.md §3 without floating point."""

from fractions import Fraction as F


def verify():
    # Every coefficient in units of 1e-4. Keep an upper bound on |D|
    # and a lower bound on pi separately.
    angle = F("3.142")
    pi_lo = F("3.141")
    gain = angle / pi_lo
    p = F(19, 12)
    e = F(1, 10**6)
    b = 256
    k = 1024

    # In the a coordinate, all terms except the fractional power first.
    smooth = 8584 + angle * (1436 * 12 + 520 * 6) + gain * 32054
    smooth /= 10000
    assert smooth < 11
    assert 256**5 < 11**12
    assert (smooth + angle * F("1.0686") * p * (p - 1) * 11) / (8 * b * b) < 120 * e
    # Maximizer of u-u^p is (1/p)^(12/7).
    assert F(".47") ** 7 * p**12 > 1
    assert F(".47") * (1 - 1 / p) < F(".18")
    assert 1 < F(".000154") ** 12 * b**19
    assert (
        smooth / (8 * b * b) + angle * F("1.0686") * F(".18") * F(".000154") < 120 * e
    )

    # coefficient, exponent n in L(d^n) or S(d^n), power j of a.
    tanh = [
        (9182, 4, 0),
        (482, 8, 0),
        (313, 24, 0),
        (4732, 2, 1),
        (643, 8, 1),
        (4292, 24, 2),
    ]
    sech = [(14783, 4, 1), (4933, 1, 2)]
    # alpha at fixed a, beta at fixed slow |t|.
    powers = [(10686, 2 * p, -2 * p), (1436, 8, -8), (1648, 0, -4), (520, 0, -12)]
    # 1.1094*a^2 / pi has no dependence on d at fixed a.
    first = second = F(0)
    v0, v1, v2 = F(10000) + gain * 11094, gain * 11094 * 8, gain * 11094 * 64
    for c, n, j in tanh:
        first += c * 2 * n
        second += c * (12 if n == 2 else n * (n + 1))
        v0 += c
        v1 += c * (4 * j + F(n, 2))
        v2 += c * ((4 * j) ** 2 + 4 * j * n + F(n * n, 2))
    for c, n, j in sech:
        first += gain * c * 2 * n
        second += gain * c * (12 if n == 1 else 2 * n * (n + 1))
        v0 += gain * c
        v1 += gain * c * (4 * j + n)
        v2 += gain * c * (4 * j + n) ** 2
    for c, alpha, beta in powers:
        first += angle * c * alpha
        second += angle * c * alpha * (alpha - 1)
        v0 += angle * c
        v1 += angle * c * abs(beta)
        v2 += angle * c * beta**2
    assert first < 70 * 10000 and second < 500 * 10000
    assert (second + 2 * first) / (10000 * 8 * k * k) < 90 * e
    assert 120 + 90 < 220
    assert v0 < 11 * 10000 and v1 < 58 * 10000 and v2 < 570 * 10000
    assert v2 + 3 * v1 + 2 * v0 < 800 * 10000
    # No slow cell for a height >= floor(10^12/12) enters the
    # sharpened pricing regime with the preceding lookup in the loose regime.
    assert 500**4 * 10**12 // k**4 + 1 < 10**12 // 12
    for i in range(500, k):
        assert 120 * e + F(100, i * i) < e * (130 + 120000000 // (i * i))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    verify()
    print("Height and speed interpolation allowances verified.")
