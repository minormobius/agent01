"""Geometric constants and run lengths at the optimal shut hinge ratio."""

from fractions import Fraction as Q
from math import ceil, floor, gcd
from unittest.mock import patch

import band
import clocklimit as cl
import fourth
import hingeclock
import optimum
import peak
import profile07
from arc07 import ONE, ZERO, P, exact, segment
from even07 import Model
from neighbor import dot, minus, mul
from sheet07 import Rate
from width07 import heights


def path():
    r = segment(-395085685647, -395085685646, 10**12)
    box = band.check((*band.predictor(r, True), r, ZERO), True, P // 10**21)[0]
    part = profile07.root(box, profile07.check(box), "C")
    box = tuple(fourth.restrict(x, part) for x in box)
    check = profile07.check(box)
    # Coordinates in optimum.rows are u,t,z,w,r,Q. In box they are u,t,w,r,z.
    S, (H, _) = optimum.rows(box)
    rows = [S.d, H.d, [S.dd[optimum.INDEX[tuple(sorted((i, 1)))]] for i in range(6)]]
    matrix = [[row[i] for i in (0, 1, 3, 4)] for row in rows]
    dc = []
    for j in range(4):
        X = peak.geometry(
            *(Rate(x, ONE if i == j else ZERO) for i, x in enumerate(box))
        )
        dc.append(profile07.column(X, 11)[0].d)
    # The fourth equation is C=O(Q^2), for any fixed R>1.
    tangent = optimum.solve([*matrix, dc], [-row[5] for row in rows] + [ZERO])
    X = peak.geometry(*(Rate(x, d) for x, d in zip(box, [*tangent, ZERO], strict=True)))
    return X, check


def budgets(X, one, zero, Q):
    H = cl.normal(X, "UZP")
    m4 = Q * dot(H, peak.inverse(X)["C"])
    Y = peak.inverse(X, [one if i == 0 else m4 if i == 4 else zero for i in range(14)])
    Y, e = cl.velocities(
        X,
        Y,
        zero,
        Q * dot(cl.normal(X, "CVS"), Y["B"]),
        zero,
        Q * dot(cl.normal(X, "CLV"), Y["F"]),
    )

    def bonus(key):
        n = cl.normal(X, key[:3])
        if key == "UZPZ":
            k = dict(cl.rays(X, key, minus(Y["Z"], mul(Y["C"], Q))))
            return k["P"] * dot(n, minus(Y["P"], Y["Z"])) + Q * k["U"] * dot(
                n, minus(Y["D"], Y["C"])
            )
        return (
            sum(
                (
                    val
                    * (one if key not in cl.MIXED or j == cl.MIXED[key] else Q)
                    * dot(n, Y[j])
                    for j, val in cl.rays(X, key, Y[key[3]])
                ),
                zero,
            )
            * (one + Q).reciprocal()
        )

    row = {key: -bonus(key) for key in cl.CORNERS}
    row["gap"] = zero
    W = hingeclock.quadratic(X, Y, row, e)
    return dot(H, W["U"]) + bonus("UZPU"), dot(cl.normal(X, "AJG"), W["A"]) + bonus(
        "AJGA"
    )


def geometry():
    X, check = path()
    one, zero, Q = Rate(ONE, ZERO), Rate(ZERO, ZERO), Rate(ZERO, ONE)
    with (
        patch.multiple(cl, ONE=one, ZERO=zero),
        patch.multiple(
            hingeclock, ONE=one, ZERO=zero, exact=lambda x, y: Rate(exact(x, y), ZERO)
        ),
    ):
        F, J = budgets(X, one, zero, Q)
    c, alpha, j = {}, {}, {}
    for i in (1, 2, 3, 4, 5, 6, 8, 11):
        c[i], alpha[i], j[i], _ = profile07.column(X, i)
    D = 1 + sum(c.values(), zero)
    E = sum(alpha.values(), zero) - 1
    L = 1 + j[3] + j[11]
    m = alpha[1] * c[1].reciprocal()
    k = (m * c[11] - alpha[11]) * j[11].reciprocal()
    rho = alpha[4] - c[4] * m
    M = E - m * D + k * L
    b = F * D.reciprocal()
    scale = -alpha[11] * (J - L * b) * (j[11] * M).reciprocal()
    ratio = M * c[4] * (D * rho).reciprocal()
    for key, val in {
        "F": F,
        "J": J,
        "D": D,
        "E": E,
        "L": L,
        "rho": rho,
        "M": M,
    }.items():
        assert (val.v - check[key]).lo <= 0 <= (val.v - check[key]).hi
    for key, x, l in [
        ("b", b.v, 1230442894),
        ("P", scale.v, 2046232226),
        ("dR/a", ratio.v, 5351788920),
        ("a1", rho.v, 10400696303),
        ("Xi(0)", (scale * b.reciprocal()).v, 16630046267),
    ]:
        fourth.bounds(key, x, l, l + 1, 10**10)
    fourth.bounds("b derivative", b.d, -520468, -520464, 10**6)
    fourth.bounds("P derivative", scale.d, 96941, 96943, 10**6)


def series(R, h):
    return (R**h - 1) / (R - 1)


def model(a, R, multiplier):
    d = a * Q(53, 100) / R
    K = R - a
    raw = Model(a, R, d, Q(0), K)
    M = (1 + multiplier) * raw.center + raw.mean / K
    return raw._replace(M=M)


def constants(f):
    s = f.center / f.a
    m = (f.M - f.mean / f.K) / f.a - s
    return s, m


def bound(f, h, X):
    # Maximum scaled increment in h+1 highs with scaled input X.
    a, R, d, _, K = f
    s, m = constants(f)
    return min(
        (
            (m + R ** (h - j) * a**j * (s - X))
            / (1 / K + series(R, h - j) + R ** (h - j) * d * series(a, j)),
            j,
        )
        for j in range(h + 1)
    )


def envelope(f, h, y, next_h):
    a, R, d, _, K = f
    s, m = constants(f)
    C = 1 + s + R * m
    assert a * C < min(s, f.M, (R - 1) / (R - a))
    Z = (y - f.mean) / a
    lo, _ = bound(f, h, a * C)
    hi, j = bound(f, h, Q(0))
    assert 0 < (1 - a * C / s) * hi <= lo <= Z <= hi
    # Use one more run as in split (3), including at the slope changes.
    u = s + m - hi / K
    assert h <= next_h <= h + 1
    if next_h > h:
        u = s + max(a * (u - s) + d * hi, R * (u - s) + hi)
    corrected, _ = bound(f, h, a * u)
    assert abs(Z - corrected) < 100 * a * a * hi
    # Verify both extreme inputs against direct iteration.
    for x, z in ((Q(0), hi), (a * C, lo)):
        for _ in range(h):
            x = s + max(a * (x - s) + d * z, R * (x - s) + z)
        assert x + z / K == s + m
    return j


def blocks(t, side):
    n = t.denominator
    step = ceil if side else floor
    return [step(t) - side] + [step((i + 1) * t) - step(i * t) for i in range(1, n + 1)]


def affine(f, runs, e):
    # The first run precedes the periodic part. Compute its entire
    # input as a constant plus a positive multiple of Z.
    a, R, d, _, K = f
    s, m = constants(f)

    def coeff(h):
        if e == 1:
            return a * R**h, -(R - 1) * s * series(R, h), series(R, h)
        assert h > 0
        return (
            a * a * R ** (h - 1),
            s * (1 - R ** (h - 1) * a),
            series(R, h - 1) + R ** (h - 1) * d,
        )

    A, B, D = Q(1), Q(0), Q(0)
    for h in runs[:0:-1]:
        u, v, w = coeff(h)
        A, B, D = u * A, v + u * B, w + u * D
    assert 0 < A < 1
    u, v, w = coeff(runs[0])
    return (s + m - v - u * B / (1 - A)) / (1 / K + w + u * D / (1 - A))


def compare(f):
    s, m = constants(f)
    R, a = f.R, f.a
    total = 0
    classes = set()
    for n in range(2, 17):
        for k in range(1, n):
            if gcd(n, k) > 1:
                continue
            t = Q(k, n - k)
            y = heights(f, n, k)
            data = []
            for side in (0, 1):
                runs = blocks(t, side)
                h = runs[0]
                if h > 4:
                    continue
                assert max(runs) <= h + 1 and min(runs) == h
                assert m != s * series(R, h)
                e = 1 if m > s * series(R, h) else 2
                assert envelope(f, h, y[side], runs[1]) == e - 1
                assert f.mean + a * affine(f, runs, e) == y[side]
                data.append(runs)
                total += 1
                classes.add(e)
            if t.denominator == 1 or len(data) < 2:
                continue
            right, left = data
            j = t.denominator - 1
            assert left[:j] == right[:j] and left[j] + 1 == right[j]
            assert sum(left[:j]) == t.numerator - h - 1
            # Divide out the exact prefix slope. Use current s,m for
            # the leading factor. This residual check is sample only.
            slope = a ** (e * j) * R ** (sum(left[:j]) + (1 - e) * j)
            cost = series(R, h + 2 - e) / R
            z = (
                R * (m + R**h * s) / series(R, h + 1)
                if e == 1
                else R * m / series(R, h)
            )
            factor = ((R - 1) * m + z / R) / cost
            assert abs((y[1] - y[0]) / (a * slope * factor) - 1) < 100 * a
    assert classes == {1, 2}
    print("exact endpoints", total, "m/s =", m / s)


def samples():
    for ratio in (Q(4, 5), Q(5, 4), Q(7, 2)):
        compare(model(Q(1, 2**15), Q(2), ratio))
    f = model(Q(1, 256), Q(2), Q(4, 5))
    last = None
    for h in range(81):
        upper = heights(f, h + 2, h + 1)[1]
        j = envelope(f, h, upper, h + 1)
        if j != last:
            print("single run, h =", h, "first minimizing j =", j)
            assert last is None or j == last + 1
            last = j
    assert last >= 8


def floor_limit(R, x, C, side):
    """Finite and infinite candidates, upper (side=1) or lower (side=0)."""
    n = x.denominator
    step = ceil if side else floor
    bits = [1] + [step((i + 1) * x) - step(i * x) for i in range(1, n + 1)]
    total = 1 + sum(bit * R ** (-i) for i, bit in enumerate(bits[1:], 1)) / (
        1 - R ** (-n)
    )
    least = sum((floor((i + 1) * x) - floor(i * x)) * R ** (-i) for i in range(n)) / (
        1 - R ** (-n)
    )
    candidates = [(R / total, 0)]
    part = Q(0)
    for i, bit in enumerate(bits[:-1]):
        part += bit * R ** (-i)
        candidates.append(((R - (1 - C) * R ** (-i)) / part, i + 1))
    value, j = min(candidates)
    assert (j == 0) == (C >= 1 - least / total)
    if C <= (R - 1) / R:
        t = x / (1 - x)
        h = ceil(t) - 1 if side else floor(t)
        assert value - (R - 1) == C / series(R, h + 1)
    return value - (R - 1), j


def floors():
    a = Q(1, 2**16)
    count = 0
    for R in (Q(3, 2), Q(2), Q(3)):
        for C in (Q(2, 5), Q(3, 5), Q(4, 5), Q(1)):
            raw = model(a, R, Q(1))
            f = raw._replace(M=(C + R - 1 + (R / raw.K - 1) * raw.mean) / R)
            for n in range(2, 12):
                for k in range(1, n):
                    if gcd(n, k) > 1:
                        continue
                    for side, y in enumerate(heights(f, n, k)):
                        value, _ = floor_limit(R, Q(k, n), C, side)
                        assert abs(y - f.mean - value) < 10 * a
                        count += 1
    print("moving floor sample endpoints", count)
    for k, n, expected in [
        (1, 3, (Q(3, 5), 1)),
        (2, 5, (Q(13, 25), 3)),
        (1, 2, (Q(1, 2), 0)),
    ]:
        assert floor_limit(Q(2), Q(k, n), Q(3, 5), 1) == expected


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    samples()
    floors()
    geometry()
