"""Stress the two pins. Owner modules supply predictions only."""

from fractions import Fraction as Q
from math import gcd, log2
from orbit import check, cycle, tail
import width07 as w
import runs07 as r


def ratios(end):
    return (Q(k, n) for n in range(2, end + 1) for k in range(1, n) if gcd(k, n) == 1)


def corners():
    n = 0
    for a, R, d, K in [
        (Q(1, 4), Q(2), Q(1, 16), Q(3, 2)),
        (Q(1, 2), Q(2), Q(1, 6), Q(2)),
        (Q(4, 5), Q(5, 4), Q(3, 5), Q(6, 5)),
        (Q(1, 81), Q(3), Q(1, 729), Q(2)),
        (Q(2, 5), Q(101, 100), Q(1, 4), Q(3, 5)),
        (Q(1, 20), Q(13), Q(1, 301), Q(12)),
    ]:
        raw = w.Model(a, R, d, Q(0), K)
        bottom = raw.center + raw.mean / K
        for share in [Q(1), Q(1, 2), Q(1, 200)]:
            f = raw._replace(M=bottom + (R / K - bottom) * share)
            for x in ratios(15):
                check(f, x, w.heights(f, x.denominator, x.numerator))
                n += 1
    print("endpoint pairs, including neutral products and seam", n)


def rates():
    x = Q(2, 5)
    for M, K, expected in [
        (Q(3), Q(2), (Q(2, 3), Q(2, 3))),
        (Q(15, 14), Q(3, 2), (1, 1)),
        (Q(11, 20), Q(2), (4, 7)),
    ]:
        f = w.WIDE._replace(M=M, K=K)
        lo, hi = w.heights(f, 5, 2)
        check(f, x, (lo, hi))
        for i, y in enumerate([hi, lo]):
            v, L, H = cycle(f, x, y, 1 - i)
            if v == M - y / K:
                assert (H if i else L) == Q(1, 2) ** expected[i]
            samples = []
            for j in (15, 30, 45):
                z = Q(2 * j + 1, 5 * j + 3 - i)
                ends = w.heights(f, z.denominator, z.numerator)
                check(f, z, ends)
                samples.append(abs(y - ends[1]))
            observed = log2(samples[0] / samples[-1]) / 30
            assert abs(observed - expected[i]) < 0.001
            print("cap", M, "right" if i else "left", "rate/log(2)", format(observed, ".6f"))
    # Neutral fixed orbit with its upper endpoint just touching the cap.
    x = Q(1, 3)
    lo, hi = w.heights(w.WIDE, 3, 1)
    v, L, H = cycle(w.WIDE, x, hi, 1)
    assert lo == hi and L == Q(1, 8) and H == 1
    f = w.WIDE._replace(M=v + hi / w.WIDE.K)
    samples = []
    for j in [7, 14, 21]:
        z = Q(j, 3 * j + 1)
        ends = w.heights(f, z.denominator, z.numerator)
        check(f, z, ends)
        samples.append(ends[1] - hi)
    rate = log2(samples[0] / samples[-1]) / 14
    assert abs(rate - 3) < 1e-5
    print("neutral contact left rate/log(2)", format(rate, ".6f"))


def floor_test(R, x, C, upper):
    # Read the extremal prefixes by appending one older bit. Their
    # expanding-only outputs follow one affine recurrence. Beyond the
    # initial 1, successive periods either decrease, repeat or diverge.
    e, _ = r.floor_limit(R, x, C, upper)
    value = peak = e
    for bit in tail(x, upper):
        value = R * value + (e if bit else 1 - R)
        peak = max(peak, value)
    assert peak <= C and value <= e
    assert peak == C or value == e


def scaled():
    count = 0
    for R in [Q(6, 5), Q(2), Q(9, 2)]:
        for x in ratios(11):
            for C in [Q(0), Q(1, 8), Q(3, 5), 1 - 1 / R, Q(99, 100), Q(1)]:
                for side in (0, 1):
                    floor_test(R, x, C, side)
                    count += 1
    print("ideal prefix optima", count)
    for h in (0, 1, 2, 8, 31, 100, 257):
        f = r.model(Q(1, 1024), Q(2), Q(87, 100))
        x = Q(h + 1, h + 2)
        ends = w.heights(f, x.denominator, x.numerator)
        check(f, x, ends)
        s, m = r.constants(f)
        C0 = 1 + s + f.R * m
        for side, y in enumerate(ends):
            j = h + 1 - side
            Z = (y - f.mean) / f.a
            for X, below in [(0, False), (f.a * C0, True)]:
                T = r.bound(f, j, X)[0]
                v = X
                for _ in range(j):
                    v = s + max(f.a * (v - s) + f.d * T, f.R * (v - s) + T)
                assert v + T / f.K == s + m
                assert Z >= T if below else Z <= T
    print("direct run tests through 259 highs")
    for x, h, e in [(Q(1, 3), 0, 1), (Q(3, 5), 1, 2), (Q(4, 7), 1, 2), (Q(5, 7), 2, 1)]:
        # Last case approaches a leading tie from the geometric side.
        n = x.denominator - x.numerator
        power = 1 + e * (n - 1)
        values = []
        for bits in [14, 22, 30]:
            a = Q(1, 2**bits)
            m = Q(3) + Q(1, 2 ** (bits // 2)) if h == 2 else Q(4, 5)
            f = r.model(a, Q(2), m)
            lo, hi = w.heights(f, x.denominator, x.numerator)
            check(f, x, (lo, hi))
            values.append((hi - lo) / a**power)
        assert abs(values[-1] / values[-2] - 1) < 0.001
        print(
            "frequency",
            x,
            "power",
            power,
            "normalized widths",
            *[format(float(v), ".7g") for v in values],
        )


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    corners()
    rates()
    scaled()
