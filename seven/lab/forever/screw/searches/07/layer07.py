"""Shut hinge. Groups of two lengths near reciprocal frequency."""

from fractions import Fraction as Q
from itertools import product
from math import ceil, floor, gcd, isqrt

from reset07 import model
from width07 import heights, uncapped


def products(P, lam, theta, upper, n):
    return [
        lam**i * P ** (ceil(i * theta) if upper else floor(i * theta) + 1)
        for i in range(1, n + 1)
    ]


def leading(P, D, lam, theta, upper):
    """Largest u in the limiting problem. Index zero means infinity."""
    n = theta.denominator
    v = products(P, lam, theta, upper, n)
    J = lam**n * P**theta.numerator
    plus = J <= 1 and max(v) <= P * D
    s = Q(0)
    tests = []
    for k, p in enumerate(v, 1):
        if plus:
            tests.append(((s + D) / (s + p / P), k))
            s += p
        else:
            tests.append(((s + D / p) / (s + 1 / P), k))
            s += 1 / p
    if plus and J < 1:
        tests.append((1 + D * (1 - J) / s, 0))
    elif not plus and J > 1:
        t = s / (1 - 1 / J)
        tests.append((t / (t + 1 / P), 0))
    else:
        tests.append((Q(1), 0))
    return min(tests)


def threshold(P, lam, theta, upper):
    n = theta.denominator
    v = products(P, lam, theta, upper, n)
    low = products(P, lam, theta, False, n)
    J = lam**n * P**theta.numerator
    if J < 1:
        return sum(v) / ((P - 1) * (1 - J) + sum(low))
    if J == 1:
        return max(v) / P
    r = 1 - 1 / J
    return (r + P * sum(1 / b for b in low)) / (r + P * sum(1 / b for b in v))


def all_blocks(P, D, lam, theta):
    """Upper ideal answer without sorting the bits or choosing the sign."""
    n = theta.denominator
    w = [lam * P ** (ceil((i + 1) * theta) - ceil(i * theta)) for i in range(n)]
    best = None
    for j in range(n):
        A, S = Q(1), Q(0)
        residues = []
        for i in range(n):
            A *= w[(i + j) % n]
            residues.append((A, S))
            candidate = (D + S) / (S + A / P)
            if best is None or candidate < best:
                best = candidate
            S += A
        if A < 1:
            best = min(best, 1 + D * (1 - A) / S)
        elif A == 1:
            best = min(best, Q(1))
        else:
            for a, partial in residues:
                t = S / (A - 1) + partial
                best = min(best, t / (t + a / P))
    return best


def actual(f, m, h, theta):
    k = h * theta.denominator + theta.numerator
    n = m * k + theta.denominator
    a, R = f.a, f.R
    L = 1 - R ** (1 - m)
    tau = a * (R - 1) / (R - a) / R ** (m - 1)

    def convert(y):
        return 1 + (y - (R - 1 + L)) / (tau * (R**m - 1))

    lo, hi = heights(f, n, k)
    return convert(lo), convert(hi), lo < uncapped(f, n, k)[0]


def cap(f, m, C):
    a, R, d, _, K = f
    nu = R / K - 1
    P = R**m
    L = 1 - R ** (1 - m)
    w = (R - 1) / P
    e = a / R
    assert 0 < d * R < a
    return (C - L - nu * (R - 1 + L - f.mean)) * (1 - e) / w, a * (1 - nu * (P - 1))


def composed(f, m, h, theta, upper):
    """Every possible selection of rows through one period.
    Return triples coding X_0 >= A X_0 + B (u-1) + E.
    """
    a, R = f.a, f.R
    P = R**m
    n = theta.denominator
    lam = a * P**h
    pref = [Q(1), *products(P, lam, theta, upper, n)]
    for choice in product((Q(1), a / R), repeat=n):
        A, B, E = Q(1), Q(0), Q(0)
        for i, beta in enumerate(choice):
            w = pref[i + 1] / pref[i]
            E += A * w * (1 - beta) / P
            B += A * w * (beta * (1 - a) + (1 - beta) / P)
            A *= w * beta
        yield (A if upper else A / P), B, E


def exact(f, m, C, h, theta, upper):
    """Periodic and one-defect solutions by eliminating the start state."""
    d0, d1 = cap(f, m, C)
    lower = []
    higher = [(d0, d1)]
    bounds = []
    for A, B, E in composed(f, m, h, theta, upper):
        if A == 1:
            bounds.append(-E / B)
        elif A < 1:
            lower.append((E / (1 - A), B / (1 - A)))
        else:
            higher.append((E / (1 - A), B / (1 - A)))
    for x, y in lower:
        for s, t in higher:
            assert y > t
            bounds.append((s - x) / (y - t))
    return 1 + min(bounds)


def detuned(f, m, C, h, theta):
    a, R = f.a, f.R
    P = R**m
    n = theta.denominator
    lam = a * P**h
    e = a / R
    d0, d1 = cap(f, m, C)
    v = products(P, lam, theta, True, n)
    J = v[-1]
    S = sum(v[:-1], Q(0))
    if J <= 1:
        hi = (1 - J) * d0 / ((S + J) * (1 - a) - (1 - J) * d1)
    else:
        k = v.index(max(v))
        c = v[k] / P
        hi = -(J - 1) * c / ((1 - a) * (S + J) + (J - 1) * (c + (1 - a) * sum(v[:k])))
    A = (1 - J) * d0 / ((1 - a) * (S + P * J) - (1 - J) * d1)
    B = ((1 - e * J) * d0 - (1 - e) * J) / (
        (1 - a) * (S + e * P * J) + (1 - e) * J - (1 - e * J) * d1
    )
    return 1 + min(A, B), 1 + hi


def fractions(nmax):
    return [Q(i, n) for n in range(1, nmax + 1) for i in range(n) if gcd(i, n) == 1]


def check_leading():
    count = 0
    for P in (Q(2), Q(4), Q(9)):
        for theta in fractions(6):
            for lam in (1 / (2 * P), 1 / P, Q(1, 2), Q(1), Q(3), Q(5)):
                for upper in (True, False):
                    dc = threshold(P, lam, theta, upper)
                    assert 0 < dc <= 1
                    for D in (dc, dc / 2, (1 + dc) / 2, Q(1)):
                        u, j = leading(P, D, lam, theta, upper)
                        assert (j == 0) == (D >= dc)
                        if upper:
                            assert u == all_blocks(P, D, lam, theta)
                        if theta == 0:
                            if upper:
                                assert u == min(
                                    P * D / lam,
                                    1 + D * (1 / lam - 1)
                                    if lam <= 1
                                    else P / (P - 1 + lam),
                                )
                            else:
                                assert u == min(D / lam, 1 + D * (1 / lam - 1) / P)
                        count += 1
    print("leading endpoints and cuts", count)


def check_layer():
    count = joint = 0
    for R, m, h in ((Q(2), 2, 8), (Q(3, 2), 3, 9)):
        P = R**m
        for lam in (1 / (2 * P), 1 / P, Q(3, 8), Q(1, 2), Q(3, 4), Q(1), Q(3, 2), Q(3)):
            a = lam / P**h
            for D in (Q(2, 5), Q(1)):
                C = 1 - R / P + D * (R - 1) / P
                f = model(R, C, a)
                for theta in fractions(4):
                    lo, hi, cut = actual(f, m, h, theta)
                    for u, upper in [(lo, False), (hi, True)]:
                        target, _ = leading(P, D, lam, theta, upper)
                        assert abs(u - target) < 200 * a, (
                            lam,
                            D,
                            theta,
                            upper,
                            u,
                            target,
                        )
                        count += 1
                        if upper or cut:
                            assert u == exact(f, m, C, h, theta, upper), (
                                R,
                                m,
                                lam,
                                D,
                                theta,
                                upper,
                                float(u),
                            )
                            joint += 1
    print("scaled endpoints", count, "exact grouped checks", joint)


def check_resonance():
    count = 0
    for m, h in ((2, 8), (3, 6)):
        R = Q(2)
        P = R**m
        w = (R - 1) / P
        for p in range(m):
            theta = Q(p, m)
            n = theta.denominator
            lam0 = Q(1, 2**p)
            scale = lam0 / P**h
            d = Q(1, 2 ** (m // n))
            H = sum(d ** (-i) for i in range(n))
            for tilt in (-12, -2, 0, 1, 8):
                lam = lam0 * (1 + tilt * scale / n)
                a = lam / P**h
                t = (lam**n * P**theta.numerator - 1) / a
                for delta in (0, 1):
                    C = 1 - 1 / P - delta * w * a
                    f = model(R, C, a)
                    lo, hi, cut = actual(f, m, h, theta)
                    assert cut and (lo, hi) == detuned(f, m, C, h, theta)
                    kappa = delta + 1 / R + (1 - R / P) / (w * R)
                    width = (
                        kappa + (1 - d) * t if t >= 0 else max(kappa, -(1 - d) * t)
                    ) / H
                    assert abs((hi - lo) / a - width) < 5000 * a
                    count += 1
    print("exact resonant intervals", count)


def check_golden():
    """Compare fractional parts by squaring positive quantities."""
    records = []
    k = i = 0
    for n in range(1, 10001):
        j = (isqrt(5 * n * n) - n) // 2
        # n sigma - j < k sigma - i iff (n-k) sqrt(5) < n-k + 2(j-i).
        if not k or 5 * (n - k) ** 2 < (n - k + 2 * (j - i)) ** 2:
            records.append(n)
            k, i = n, j
    expected = []
    x, y = 1, 1
    while x <= 10000:
        expected.append(x)
        x, y = x + y, x + 2 * y
    assert records == expected
    print("golden records through 10000", records)


def geometry():
    from arc07 import ONE
    from fourth import bounds
    from runs07 import path

    _, v = path()
    mu = (v["gamma"] - v["c4"] * v["E"] * v["D"].reciprocal()) * v["rho"].reciprocal()
    b = v["F"] * v["D"].reciprocal()
    cp = (
        -v["G"]
        * (v["J"] - v["L"] * b)
        * v["c4"]
        * (v["D"] * v["rho"] * v["H"]).reciprocal()
    )
    coeff = v["rho"] * v["rho"] * v["rho"] * cp * (mu * 2 + 1) * (12 * ONE).reciprocal()
    bounds("R nu/a limit", mu, 5791036607490, 5791036607491, 10**13)
    bounds("clearance width / q^3 limit", coeff, 2215914797694, 2215914797695, 10**14)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    check_leading()
    check_layer()
    check_resonance()
    check_golden()
    geometry()
