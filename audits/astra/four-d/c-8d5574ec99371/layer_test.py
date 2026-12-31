"""Generate all rotation phases, then certify detuned predictions in original step units."""

from fractions import Fraction as Q
from itertools import accumulate
from math import floor, ceil, gcd
from operator import mul
from orbit import check, tail
from layer07 import leading, threshold, detuned, model


def phase_words(theta, upper, length):
    # For the right limit, no breakpoint changes order before a distinct
    # fraction with denominator at most length. Sample inside that interval.
    x = theta if upper else theta + Q(1, 4 * length**2)
    for t in {(-j * x) % 1 for j in range(length + 1)}:
        yield tuple(floor(t + (i + 1) * x) - floor(t + i * x) for i in range(length))


def compare(P, lam, theta, upper):
    r = theta.denominator
    J = lam**r * P**theta.numerator
    lines = set()
    left = []
    right = []
    for bits in phase_words(theta, upper, 2 * r):
        weights = [lam * P**j for j in bits]
        S = Q(0)
        for prod in accumulate(weights, mul):
            lines.add((S, prod / P))
            S += prod
        left.append(sum(accumulate(weights[:r], mul)))
        right.append(sum(1 / u for u in accumulate(weights[:r][::-1], mul)))
    Dc = threshold(P, lam, theta, upper)
    assert 0 < Dc <= 1
    for D in [Dc / 2, Dc, (1 + Dc) / 2, Q(1, 3)]:
        # Test every cut before a constant row. At infinity use the
        # largest forward sum or smallest inverse sum in a period.
        finite = min((D + s) / (s + p) for s, p in lines)
        if J == 1:
            inf = Q(1)
        elif J < 1:
            inf = 1 + D * (1 - J) / max(left)
        else:
            T = min(right) / (1 - 1 / J)
            inf = T / (T + 1 / P)
        expected = leading(P, D, lam, theta, upper)[0]
        assert min(finite, inf) == expected, (P, lam, theta, upper, D, finite, inf, expected)
        assert (inf <= finite) == (D >= Dc)


def phases():
    count = 0
    for P in (Q(4), Q(27, 8)):
        for r in range(1, 9):
            for p in range(r):
                if gcd(p, r) > 1:
                    continue
                for lam in [Q(1, 8), 1 / P, Q(1, 2), Q(5, 6), Q(1), Q(11, 9)]:
                    for side in (0, 1):
                        compare(P, lam, Q(p, r), side)
                        count += 4
    print("rotation phase extrema, both conventions", count)


def lengths(x, m, h, theta, upper):
    bits = [1] + tail(x, upper) * 4
    pos = [i for i, t in enumerate(bits) if t]
    prev = 0
    j = 0
    for i in range(1, len(pos)):
        gap = pos[i] - pos[i - 1]
        assert gap in (m, m + 1)
        if gap == m + 1:
            f = ceil if upper else floor
            inc = f((j + 1) * theta) - f(j * theta) if j or upper else 1
            assert i - prev == h + inc
            j += 1
            prev = i
    assert j >= 2 * theta.denominator


def physical():
    count = 0
    for m, h, p in [(2, 9, 0), (2, 9, 1), (4, 6, 1), (4, 6, 3)]:
        theta = Q(p, m)
        x = (h + theta) / (m * (h + theta) + 1)
        R = Q(2)
        P = R**m
        for side in (0, 1):
            lengths(x, m, h, theta, side)
        r = theta.denominator
        d = Q(1, 2 ** (m // r))
        H = sum(d ** (-j) for j in range(r))
        for tilt in [-21, -3, 0, 2, 11]:
            nominal = Q(1, 2**p) / P**h
            a = nominal * (1 + tilt * nominal / r)
            t = ((a * P**h) ** r * P**theta.numerator - 1) / a
            for delta in (0, Q(7, 5)):
                C = 1 - 1 / P - delta * (R - 1) * a / P
                f = model(R, C, a)
                lo, hi = detuned(f, m, C, h, theta)
                tau = a * (R - 1) / ((R - a) * R ** (m - 1))
                check(f, x, tuple(R - R / P + tau * (P - 1) * (u - 1) for u in (lo, hi)))
                kappa = delta + 1 / R + (P - R) / (R * (R - 1))
                limit = max(kappa, -(1 - d) * t) if t <= 0 else kappa + (1 - d) * t
                assert abs(H * (hi - lo) / a - limit) < 1000 * a
                if not tilt:
                    assert hi == 1
                count += 1
    print("detuned interval pairs certified with physical maps", count)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    phases()
    physical()
