"""Checks in the physical word, with a separately implemented fixed point solver."""

from fractions import Fraction as F
from math import gcd, floor
from itertools import pairwise
from collections import defaultdict, Counter
from orbit import check, cycle, tail
from reset07 import critical, model, sparse
from width07 import heights
from runs07 import floor_limit


def levels(R, x, C, upper):
    # W(0)=e, then W(j+1)=R W(j)+e or R W(j)+1-R.
    # Solve the first-period cap inequalities and W(n)<=W(0).
    w = tail(x, upper)
    h, k = F(1), F(0)
    caps = [C]
    for bit in w:
        h, k = R * h + bit, R * k + (1 - R) * (1 - bit)
        caps.append((C - k) / h)
    infinite = -k / (h - 1)
    e = min(min(caps[:-1]), infinite)
    assert floor_limit(R, x, C, upper)[0] == e
    return e + R - 1, (caps.index(e) + 1 if e in caps[:-1] else None), e == infinite


def confirm(f, x, C, upper, y, cases):
    a, R, d, M, K = f
    n = x.denominator
    Y, N, contact = levels(R, x, C, upper)
    if N is None:
        return
    cases["finite"] += 1
    cases["contact"] += int(contact)
    u = [1] + tail(x, upper)
    assert u[:N] == u[:N][::-1]
    v, L, H = cycle(f, x, y, upper)
    assert v == M - y / K and L == H and y < Y
    # Tail from 1 has period n. The full ideal return is max(const, R^n V+offset).
    V = F(0)
    for bit in u[:0:-1]:
        V = max(0, R * V + 1 - R + bit * Y)
    vals, states = {}, {}
    start = V, v
    for i in range(n, -1, -1):
        b = u[i]
        expansion = R * V + 1 - R + b * Y
        small = a * v + d * b * y
        big = R * v + 1 - R + b * y
        assert small != big and (expansion <= 0) == (small > big)
        if expansion == 0:
            cases["tie"] += 1
        V = max(0, expansion)
        v = max(small, big)
        vals[i], states[i] = V, v
        if i == 1:
            assert (V, v) == start
    assert vals[0] == C and min(i for i in vals if vals[i] == 0) == N
    A = sum(R**i * u[i] for i in range(N))
    nu = R / K - 1
    after = N % n + 1
    assert A * (Y - y) == nu * (y - f.mean) + a * R**N * states[after]
    z = sum(t == 0 for t in vals.values())
    assert L == a**z * R ** (n - z)
    return (x, upper, y, Y, N, A, z, u, vals, states)


def element(row, i, col):
    return row[col][(i - 1) % row[0].denominator + 1 if i else 0]


def compare(f, earlier, h, cases):
    a, R, _, _, K = f
    x, upper, y, Y, N, A, z = earlier[:7]
    assert (Y, N, A) == h[3:6]
    j = next(
        i
        for i in range(1, x.denominator + h[0].denominator + 1)
        if element(earlier, i, 7) != element(h, i, 7)
    )
    assert element(earlier, j, 7) == 0
    resets = [i for i in range(1, j) if element(h, i, 8) == 0]
    k, r = resets[-1], len(resets)
    mult = F(1)
    cost = R / K - 1
    for i in range(k + 1):
        cost += mult * element(h, i, 7)
        assert element(earlier, i, 8) == element(h, i, 8)
        mult *= R if element(h, i, 8) else a
    assert mult == a**r * R ** (k + 1 - r)
    diff = y - h[2]
    assert cost * diff == mult * (element(h, k + 1, 9) - element(earlier, k + 1, 9))
    lead = mult * (element(h, k + 1, 8) - element(earlier, k + 1, 8)) / A
    assert lead > 0 and abs(diff / lead - 1) < F(1, 10**6)
    cases["pairs"] += 1
    if x == h[0]:
        assert r == z - 1 and z == h[6] and z >= 2
        cases["widths"] += 1
        # Phase integration via a half-grid shift through all cuts.
        n = x.denominator
        hits = 0
        for i in range(n):
            t = F(2 * i + 1, 2 * n)
            V = F(0)
            for b in range(n - 1, -1, -1):
                bit = floor(t + (b + 1) * x) - floor(t + b * x)
                V = max(0, R * V + 1 - R + bit * Y)
            hits += int(V == 0)
        assert hits == z


def audit():
    cases = Counter()
    for R in [F(4, 3), F(2), F(5, 2)]:
        groups = defaultdict(list)
        for n in range(2, 13):
            for k in range(1, n):
                if gcd(k, n) > 1:
                    continue
                x = F(k, n)
                for C in sorted(
                    {F(3, 5), 1 - 1 / R, 1 - R**-2, critical(R, x, 0), critical(R, x, 1)}
                ):
                    f = model(R, C, F(1, 2**80))
                    ends = heights(f, n, k)
                    check(f, x, ends)
                    for side, y in enumerate(ends):
                        row = confirm(f, x, C, side, y, cases)
                        if row:
                            groups[C, row[3]].append(row)
        for (C, Y), rows in groups.items():
            f = model(R, C, F(1, 2**80))
            for earlier, h in pairwise(sorted(rows, key=lambda v: (v[0], -v[1]))):
                compare(f, earlier, h, cases)
    print("reset, incl. exact contact and ideal low ties", dict(sorted(cases.items())))


def boundaries():
    # Solve for C at equality in sparse (2), then straddle it.
    R = F(2)
    counts = Counter()
    for m in range(1, 5):
        L = 1 - R ** (1 - m)
        P = R**m
        for h in [3, 6, 8]:
            a = 1 / (4 * P**h)
            x = F(h, m * h + 1)
            f = model(R, F(1, 2), a)
            nu = R / f.K - 1
            # alpha=1/h. Across h spacings the next power of a appears.
            U = 1 + a * sum(P**i for i in range(1, h + 1)) / (1 - a * P**h)
            Y = R - 1 + L
            z = (
                a * (R - 1) / (R - a) / R ** (m - 1) / U
                if m > 1
                else f.d * Y / (U - a / R * (U - 1) - f.d)
            )
            T = sum(P**i for i in range(h)) / (1 - a * P**h)
            for side, t in enumerate([1 + P * T, T]):
                C0 = L + nu * (Y - f.mean) + z * (t + nu)
                for eps in [-a * a, F(0), a * a]:
                    C = C0 + eps
                    assert L < C <= 1 - 1 / P, (C, m, h)
                    f = model(R, C, a)
                    y = heights(f, x.denominator, x.numerator)
                    check(f, x, y)
                    pred = Y + (C - L - nu * (Y - f.mean)) / (t + nu)
                    assert (pred == y[side]) == (eps >= 0)
                    assert (pred > y[side]) == (eps < 0)
                    assert sparse(f, C, x, m)[side] == (eps >= 0)
                    counts["exact" if eps == 0 else "above" if eps > 0 else "below"] += 1
    print("sparse boundary tests", dict(sorted(counts.items())))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("enable assertions")
    audit()
    boundaries()
