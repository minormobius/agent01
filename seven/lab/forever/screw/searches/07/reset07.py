"""Shut hinge, S fixed. Compare reset counts to exact rational endpoints."""

from fractions import Fraction as F
from itertools import combinations, pairwise
from math import ceil, floor, gcd
from typing import NamedTuple

from even07 import Model, ceiling, even
from runs07 import floor_limit
from width07 import heights, multiplier, uncapped


class End(NamedTuple):
    x: F
    upper: bool
    Y: F
    bits: tuple
    states: tuple
    y: F
    N: int


def word(x, upper, stop):
    fn = ceil if upper else floor
    return (1,) + tuple(fn((i + 1) * x) - fn(i * x) for i in range(1, stop))


def critical(R, x, upper):
    n = x.denominator
    scale = 1 - R ** (-n)
    lower = (
        sum((floor((i + 1) * x) - floor(i * x)) * R ** (-i) for i in range(n)) / scale
    )
    D = lower + ((1 - R ** (1 - n)) / scale if upper else 1)
    return 1 - lower / D


def ideal(R, bits, Y):
    v = F(0)
    out = []
    for b in bits[::-1]:
        v = max(F(0), R * v + 1 - R + b * Y)
        out.append(v)
    return tuple(reversed(out))


def model(R, C, a=F(1, 2**64)):
    K = R - a
    raw = Model(a, R, a * F(53, 100) / R, F(0), K)
    return raw._replace(M=(C + R - 1 + (R / K - 1) * raw.mean) / R)


def endpoint(f, C, x, upper, y, stop):
    n = x.denominator
    a, R, d, _, K = f
    nu = R / K - 1
    Y = R - 1 + floor_limit(R, x, C, upper)[0]
    bits = word(x, upper, stop + n)
    v = ideal(R, bits, Y)[:stop]
    assert v[1:-n] == v[n + 1 :]
    assert max(v) == v[0] == C
    N = v.index(0)
    assert N >= 1 and bits[:N] == bits[:N][::-1]
    # Tail from position 1 has period n. Expand affine rows in the
    # order prescribed by the limiting zeros. No optimization here.
    b, e, w = F(0), F(0), F(1)
    for i in range(n, 0, -1):
        if v[i]:
            b, e, w = R * b + 1 - R, R * e + bits[i], R * w
        else:
            assert bits[i] == 0
            b, e, w = a * b, a * e, a * w
    assert w < 1
    B, D = b / (1 - w), e / (1 - w)
    pred = (C + nu * f.mean - (R * B + 1 - R)) / (R * D + 1 + nu)
    assert pred == y < Y
    assert w == multiplier(f, n, x.numerator, y, upper)
    z = B + D * y
    for i in range(n, 0, -1):
        low, high = a * z + d * y * bits[i], R * z + 1 - R + bits[i] * y
        assert low < high if v[i] else high < low
        z = max(low, high)
    assert z == B + D * y
    return End(x, upper, Y, bits[:stop], v, y, N)


def reset_fraction(R, x, Y, length):
    cuts = sorted({(-i * x) % 1 for i in range(length + 1)} | {F(1)})
    out = F(0)
    for start, end in pairwise(cuts):
        phase = (start + end) / 2
        bits = [
            floor(phase + (i + 1) * x) - floor(phase + i * x) for i in range(length)
        ]
        if ideal(R, bits, Y)[0] == 0:
            out += end - start
    return out


def compare(f, left, right):
    a, R, _, _, K = f
    assert left.Y == right.Y and left.N == right.N
    j = next(
        i for i, (u, v) in enumerate(zip(left.bits, right.bits, strict=True)) if u != v
    )
    assert (left.bits[j], right.bits[j]) == (0, 1)
    k = max(i for i in range(j) if not right.states[i])
    assert left.states[: k + 1] == right.states[: k + 1]
    gap = right.states[k + 1] - left.states[k + 1]
    assert gap > 0
    r = right.states[: k + 1].count(0)
    cost = sum(R**i for i in range(left.N) if left.bits[i])
    coeff = gap * R ** (k + 1 - r) / cost
    assert abs((left.y - right.y) / a**r / coeff - 1) < F(1, 10**6)

    # Check the exact identity with the two actual endpoint heights.
    def value(end):
        out = f.M - end.y / K
        assert R * out + 1 - R + end.y > 0
        for i in range(1, k + 1):
            out = (out + R - 1 - end.bits[i] * end.y) / R if end.states[i] else out / a
        return out

    D = R / K - 1
    slope = F(1)
    for i in range(k + 1):
        D += slope * left.bits[i]
        slope *= R if left.states[i] else a
    assert (left.y - right.y) * D == slope * (value(right) - value(left))
    if left.x == right.x:
        assert j == left.x.denominator - 1
        period = left.states[: j + 1]
        assert reset_fraction(R, left.x, left.Y, j + 1) * (j + 1) == r + 1
        assert r == period.count(0) - 1, (
            r,
            period,
            left.x,
            left.Y,
            right.states[: j + 2],
        )
    return r, coeff


def fractions(limit):
    return sorted(
        F(k, n) for n in range(2, limit + 1) for k in range(1, n) if gcd(k, n) == 1
    )


def sample(R, C, xs):
    f = model(R, C)
    groups = {}
    count = contacts = ties = 0
    stop = 2 * max(x.denominator for x in xs) + 4
    for x in xs:
        n, k = x.denominator, x.numerator
        ans = heights(f, n, k)
        if n <= 6:
            assert ceiling(f, even(n, k), exhaustive=True) == ans[1]
        free = uncapped(f, n, k)
        for side in (1, 0):
            cut = critical(R, x, side)
            if C > cut:
                assert ans[side] == free[side]
                continue
            assert ans[side] < free[side]
            end = endpoint(f, C, x, side, ans[side], stop)
            groups.setdefault(end.Y, []).append(end)
            count += 1
            contacts += C == cut
            ties += any(
                not end.states[i] and end.states[i + 1] == (R - 1) / R
                for i in range(n + 1)
            )
    widths = pairs = power = 0
    for ends in groups.values():
        for left, right in combinations(ends, 2):
            r, _ = compare(f, left, right)
            power = max(power, r)
            pairs += 1
            widths += left.x == right.x
    return count, contacts, ties, pairs, widths, power


def sparse(f, C, x, m):
    k, n = x.numerator, x.denominator
    a, R, d, _, K = f
    P = R**m
    t = n - m * k
    assert t > 0
    tail = P**k * a**t
    if tail >= 1:
        return []
    L = 1 - R ** (1 - m)
    Y = R - 1 + L
    nu = R / K - 1
    B = C - L - nu * (Y - f.mean)
    if B <= 0:
        return []
    alpha = F(t, k)

    def series(fn):
        return 1 + sum(P**i * a ** fn(i * alpha) for i in range(1, k + 1)) / (1 - tail)

    U = series(ceil)
    minus, plus = series(lambda z: ceil(z) - 1), series(floor)
    assert (minus - plus) * (1 - tail) == (1 - a) * P**k * a ** (t - 1)
    results = heights(f, n, k)
    ok = []
    for y, T in zip(results, [minus, plus], strict=True):
        z = B / (T + nu)
        test = (
            R ** (m - 1) * z * U >= a * (R - 1) / (R - a)
            if m >= 2
            else z * U >= a / R * (z * U - z) + d * (Y + z)
        )
        assert Y + z == y if test else Y + z > y, (R, a, C, m, x, Y + z, y, test)
        ok.append(test)
    if all(ok):
        assert (results[1] - results[0]) * (1 - tail) * (minus + nu) * (
            plus + nu
        ) == B * (1 - a) * P**k * a ** (t - 1)
    return ok


def spaced():
    tests = []
    for R in (F(3, 2), F(2), F(3)):
        for m in range(1, 5):
            L, H = 1 - R ** (1 - m), 1 - R ** (-m)
            for C in (H, (L + H) / 2, (9 * L + H) / 10):
                for a in (F(1, 2**32), F(1, 256)):
                    f = model(R, C, a)
                    for x in fractions(12):
                        if x * m < 1:
                            tests.extend(sparse(f, C, x, m))
    print("spaced endpoints, exact and strict", sum(tests), len(tests) - sum(tests))
    assert any(tests) and not all(tests)
    f = model(F(2), F(3, 5))
    for x, expected in ((F(3, 8), (1, F(32, 125))), (F(4, 11), (2, F(128, 125)))):
        lo, hi = heights(f, x.denominator, x.numerator)
        left = endpoint(f, F(3, 5), x, 1, hi, 32)
        right = endpoint(f, F(3, 5), x, 0, lo, 32)
        assert left.Y == F(38, 25)
        assert compare(f, left, right) == expected


def main():
    data = []
    for R in (F(3, 2), F(2), F(3)):
        for C in (F(2, 5), F(3, 5), F(3, 4), (R - 1) / R, 1 - R ** (-3)):
            row = sample(R, C, fractions(11))
            data.append(row)
            print("R", R, "C", C, row)
        for x in fractions(8):
            for upper in (True, False):
                data.append(sample(R, critical(R, x, upper), [x]))
    print(
        "finite, contacts, ties, pairs, widths",
        *(sum(r[i] for r in data) for i in range(5)),
    )
    print("largest reset count", max(r[5] for r in data))
    spaced()


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    main()
