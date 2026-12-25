"""Exact predictor inequalities and independent midpoint iteration."""

from collections import defaultdict
from contextlib import redirect_stdout
from io import StringIO
from fractions import Fraction as F
from math import isqrt
from core import allpts, D, H, pin, S, T, E, Q, clearance, data, sub, dot


def norm(v):
    return sum(x * x for x in v)


def inner(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def test(name, n, fixed, limits, rho):
    z = data(name)
    X, V, R = z["x"], z["v"], z["inverse"]
    g = 10**18
    L = sorted(allpts - fixed)
    ids = {i: 3 * j for j, i in enumerate(L)}
    E1 = [e for e in E if set(e) & ids.keys()]

    def apply(v):
        return [inner(r, v) for r in R]

    def lift(v):
        return [v[ids[i] : ids[i] + 3] if i in ids else [0] * 3 for i in range(85)]

    def grad(Z):
        return [
            [
                (ids[u] + k, c)
                for u, v in ((i, j), (j, i))
                if u in ids
                for k, c in enumerate(sub(Z[u], Z[v]))
            ]
            for i, j in E1
        ]

    A = grad(X)
    defect = sum(
        (sum(x * R[k][j] for k, x in row) - (i == j) * g * D) ** 2
        for i, row in enumerate(A)
        for j in range(len(A))
    )
    assert (
        defect * 10**22 < (g * D) ** 2 and sum(x * x for row in A for _, x in row) < (20 * D) ** 2
    )
    Yflat = apply([norm(sub(V[i], V[j])) for i, j in E1])
    Y = lift(Yflat)
    f = 2 * g * D * D

    def products(Z, d):
        col = defaultdict(list)
        for i, row in enumerate(grad(Z)):
            for j, x in row:
                col[j].append((i, x))
        a = sum(sum(r[i] * x for i, x in row) ** 2 for row in col.values() for r in R)
        b = norm(apply([dot(sub(Z[i], Z[j]), sub(Y[i], Y[j])) for i, j in E1]))
        return (a, g * d), (b, g * d * f)

    av, vy = products(V, D)
    ay, yy = products(Y, f)
    bounds = [F(str(x)) for x in limits]
    actual = [(sum(map(norm, R)), g), (norm(Yflat), f), av, ay, vy, yy]
    for (v, d), bound in zip(actual, bounds):
        assert v < ((bound - F(1, 10**12)) * d) ** 2
    print(name, "six norm floors in millionths", [isqrt(v * 10**12) // d for v, d in actual])
    r, y, u, v, c, e = bounds
    delta = F(1, 10**6 if n == 25 else 10**5)
    # Section 6 gives defect <1e-11 on the input. Budget twice that after correction.
    assert 20 * r < delta * (5 * 10**10 - 1)
    print("right inverse defect upper times 1e15", 1 + isqrt(defect * 10**30) // (g * D))
    a = F(1, n)
    init = a * a * delta * y + F(2, 5) * a**3 * c + a**4 * e / 2
    slope = delta + u * a + v * a * a
    # 5.292 > sqrt(28).
    lip = r * F("5.292")
    assert slope + lip * rho < (F(".746") if n == 25 else F(".69"))
    assert init + slope * rho + lip * rho * rho / 2 < rho
    print(
        "upper contraction and image/radius ppm",
        int(10**6 * (slope + lip * rho)) + 1,
        int((init / rho + slope + lip * rho / 2) * 10**6) + 1,
    )
    assert max(map(norm, V)) < (F("1.01") * D) ** 2
    assert F(".038") - 2 * ((F("1.01") + 2 * a * y) * a / 16 + rho + F(1, 10**40)) > F(".03")
    for k in range(-8, 9):
        q = 8 * n
        # Convert to the common clearance grid by flooring once (< 1e-220).
        P = [
            [
                (Q * (x * q * q * (f // D) + v * k * q * (f // D) + (64 - k * k) * h))
                // (q * q * f)
                for x, v, h in zip(*t)
            ]
            for t in zip(X, V, Y)
        ]
        with redirect_stdout(StringIO()):
            clearance(P, T, 38000)
    unit = 10**60
    den = g * unit
    b = [0] * len(E1)
    for _ in range(32):
        rv = apply(b)
        P = [[x + v * (D // den) for x, v in zip(row, shift)] for row, shift in zip(X, lift(rv))]
        residual = [norm(sub(P[i], P[j])) - D**2 for i, j in E1]
        if norm(residual) * 10**44 < 4 * D**4:
            break
        b = [u - (v * unit + D**2) // (2 * D**2) for u, v in zip(b, residual)]
    else:
        raise AssertionError("midpoint")
    assert norm([v * n * n * f - w * den for v, w in zip(rv, Yflat)]) < (rho * den * n * n * f) ** 2
    move = min(norm(sub(P[i], X[i])) for i in set(L) - S)
    assert move * 10 ** (12 if n == 25 else 18) > D**2
    print(
        "17 clearance tests passed, midpoint residual <1e-22, minimum excursion floor times 1e12",
        isqrt(move * 10**24) // D,
    )


test("arc", 25, H, [125, 3.9, 11.3, 18, 4.2, 9.6], F(".0004"))
test("short", 2000, pin, [15000, 133, 1041, 13000, 3100, 67000], F(".000002"))
