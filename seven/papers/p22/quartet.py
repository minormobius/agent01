"""Four common-anchor poses. All certificate tests here use integers."""

import contextlib
import io
from itertools import combinations
from math import comb

from triple import combine, rank_columns
from verify22 import (
    D,
    clearance,
    disk,
    dot,
    independent,
    keep,
    norm2,
    pins,
    read,
    row,
    sub,
    wing,
)

sites = set(range(85))
Q = 1000 * D


def vectors(a, scale):
    for z in a:
        assert len(z) == 85 and all(
            len(p) == 3 and all(type(x) is int and abs(x) <= 200 * scale for x in p)
            for p in z
        )


def data_test(flag, E, T, S, n=30):
    assert n in (30, 200)
    data = read(("four" if n == 30 else "nine") if flag else "third")
    d = n * n
    fields = [data[k] for k in "xvwu"]
    vectors(fields, D)
    x, v, w, u = fields
    assert {i for i in sites if any(v[i])} == S
    assert all(not any(a[i]) for a in fields[2:] for i in sites - S)
    # The four rows of the reduction modulo (t^2-q)(t^2-9q),
    # q = flag/d, multiplied by d^3.
    red = [
        [d**3, 0, 0, 0, -9 * d * flag, 0, -90 * flag],
        [0, d**3, 0, 0, 0, -9 * d * flag, 0],
        [0, 0, d**3, 0, 10 * d * d * flag, 0, 91 * d * flag],
        [0, 0, 0, d**3, 0, 10 * d * d * flag, 0],
    ]
    rows = []
    for e in E:
        i, j = e
        dif = [sub(p[i], p[j]) for p in fields]
        terms = [-(D**2)] + [0] * 6
        for k, a in enumerate(dif):
            for m, b in enumerate(dif):
                terms[k + m] += dot(a, b)
        for weights in red if S.intersection(e) else red[:1]:
            assert abs(dot(weights, terms)) * 10**94 < D**2 * d**3
            rows.append(
                combine(
                    *(
                        (weights[k + m], row(p, e, S if k else sites, 255 * k))
                        for k in range(4)
                        for m, p in enumerate(fields)
                        if weights[k + m]
                    )
                )
            )
    assert independent(rows, D * d**3, 100) == 589
    C = S - wing
    edges = [e for e in E if set(e) & C and not set(e) & wing]
    assert len(edges) == 111 and len(C) == 34
    if not flag:
        assert min(norm2(v[i]) for i in S) * 10000 > 49 * D**2
        assert norm2(v[0]) * 100 > 81 * D**2
        clearance({"Q": D, "X": x}, T, 16000, 16000)
        assert (
            independent(
                [row(x, e, sites - keep) for e in E if not set(e) <= keep], D, 400
            )
            == 156
        )
        assert 39 in C and abs(v[39][1]) > D
        aug = []
        for e in edges:
            i, j = e
            a, b, c = [sub(p[i], p[j]) for p in (v, w, u)]
            r = combine((2 * D, row(x, e, C)))
            r[118] = 2 * dot(a, c) + norm2(b)
            aug.append(r)
        rank_columns(aug, 2 * D**2)
        print(
            "Third order, 589 independent rows, 29 pins, quartic obstruction in column 118"
        )
        return
    poses = []
    den = n**3 * D
    for h in (-3, -1, 1, 3):
        z = [
            [
                sum(h**k * n ** (3 - k) * a for k, a in enumerate(tup))
                for tup in zip(*point, strict=True)
            ]
            for point in zip(*fields, strict=True)
        ]
        clearance({"Q": den, "X": z}, T, 15000, 15000)
        rank_columns([row(z, e, C) for e in edges], den)
        poses.append(z)
    for a, b in combinations(poses, 2):
        assert {i for i in sites if a[i] != b[i]} == S
        assert (
            min(norm2(sub(a[i], b[i])) for i in S) * (10**6 if n == 30 else 4 * 10**6)
            > den**2
        )
    if n == 200:
        for i, goal in [(0, 28), (39, 122)]:
            assert norm2(sub(poses[0][i], poses[-1][i])) * 10**6 > goal**2 * den**2
        print(
            "Common marks, 589 independent rows. A to D above 0.028 at the root and 0.122 at local 39."
        )
        return poses
    for i, goal in [(0, 180), (39, 796)]:
        assert norm2(sub(poses[0][i], poses[-1][i])) * 10**6 > goal**2 * den**2
    print(
        "Four poses, 589 independent rows, four isolated cores. Each pair differs on all 42 selected sites."
    )
    print("A to D displacement above 0.180 at the root and 0.796 at local 39.")


def polynomial(fixed):
    data = read("four")
    a = data["curve"]
    assert len(a) == 22
    vectors(a, 10**19)
    assert all(not any(p[i]) for p in a for i in fixed)
    P = [[0] * 255 for _ in range(26)]
    for k, name in enumerate("xvwu"):
        P[k] = [10 ** (3 - k) * v for p in data[name] for v in p]
    for k, z in enumerate(a):
        for i, x in enumerate(v for p in z for v in p):
            for j, c in [(0, 1), (2, -10), (4, 9)]:
                P[k + j][i] += c * x * (Q // 10**19)
    return P


def evaluate(P, h, n, scale=Q):
    z = P[-1].copy()
    power = 1
    for a in P[-2::-1]:
        power *= n
        z = [x * h + y * power for x, y in zip(z, a, strict=True)]
    return [z[i : i + 3] for i in range(0, 255, 3)], power * scale


def translate(poly, k, n):
    # Coefficients at (k+u)/n, |u| <= 1. Common denominator n^degree.
    m = len(poly) - 1
    return [
        [
            sum(mult * b for mult, b in zip(weights, r, strict=True))
            for r in zip(*poly[i:], strict=True)
        ]
        for i in range(m + 1)
        for weights in [
            [comb(j, i) * k ** (j - i) * n ** (m - j) for j in range(i, m + 1)]
        ]
    ]


def bound(P, E):
    m = len(P) - 1
    errors = [[0] * len(E) for _ in range(2 * m + 1)]
    vel = [[k * x for x in p] for k, p in enumerate(P) if k]
    for ix, (i, j) in enumerate(E):
        a = [[p[3 * i + c] - p[3 * j + c] for c in range(3)] for p in P]
        errors[0][ix] = -(Q**2)
        for k, b in enumerate(a):
            for l, c in enumerate(a):
                errors[k + l][ix] += dot(b, c)
    n = 32
    for k in range(1 - n, n, 2):
        a = translate(errors, k, n)
        # Sum absolute values coefficientwise in each component.
        assert (
            norm2([sum(map(abs, r)) for r in zip(*a, strict=True)]) * 10**18
            < (4 * Q**2 * n ** (2 * m)) ** 2
        )
        b = translate(vel, k, n)
        speeds = [sum(map(abs, r)) for r in zip(*b, strict=True)]
        den = Q * n ** (m - 1)
        assert max(norm2(speeds[i : i + 3]) for i in range(0, 255, 3)) < den**2
        edges = [
            [p[3 * i + c] - p[3 * j + c] for i, j in E for c in range(3)] for p in b
        ]
        assert (
            2 * norm2([sum(map(abs, r)) for r in zip(*edges, strict=True)])
            < (4 * den) ** 2
        )
    print(
        "32 panels, residual below 2e-9, speed below 1, derivative variation below 4 per unit parameter"
    )


def sweep(E, T, S, labels):
    fixed = {i for i, x in labels.items() if x in pins}
    assert len(fixed) == 7 and fixed <= keep
    a = read("four")["curve"][0]
    assert min(norm2(a[i]) for i in sites - S - fixed) > (3 * 10**14) ** 2
    P = polynomial(fixed)
    F = [e for e in E if not set(e) <= fixed]
    assert len(F) == 194
    bound(P, F)
    for k in range(-511, 512, 2):
        z, den = evaluate(P, k, 512)
        assert independent([row(z, e, sites - fixed) for e in F], den, 1100000) == 194
    print("512 rank checks at threshold 0.011")
    for k in range(-255, 256, 2):
        z, den = evaluate(P, k, 256)
        with contextlib.redirect_stdout(io.StringIO()):
            clearance({"Q": den, "X": z}, T, 15000, 15000)
    print(
        "256 separations above 0.015 on the predictor grid, 36 nonzero midpoint returns"
    )


def count(E, S):
    # Necessary subsystem on the 20 selected sites on rings zero through two.
    active = S & set(range(29))
    dynamic = [e for e in E if set(e) & active and not set(e) & (S - active)]
    anchors = set().union(*dynamic) - active
    internal = [e for e in E if set(e) <= anchors]
    assert (len(active), len(anchors), len(dynamic), len(internal)) == (20, 21, 69, 12)
    assert {0, 1, 2} <= active
    print(
        "Inner subsystem for five visits, 20 moving sites, 21 anchors, 69 moving edges, 12 fixed edges"
    )


if __name__ == "__main__":
    _, labels, E, T, S = disk()
    for flag in [0, 1]:
        data_test(flag, E, T, S)
    sweep(E, T, S, labels)
    count(E, S)
