"""Verify the degree-31 witnesses, every dependency, and marked agreement."""

from functools import lru_cache
from math import isqrt
import sys
from pathlib import Path
import json
from annuli import B, K, norm, cross, dot, construct
from paths import predictor, z, laurent, scale, sym

R = 10**18


def load(folder, i):
    return json.loads((Path(folder) / f"{i}.json").read_text())


def minus(A, B):
    return [[x - y for x, y in zip(p, q, strict=True)] for p, q in zip(A, B, strict=True)]


def mag(A):
    return isqrt(sum(sum(map(abs, a)) ** 2 for a in A)) + 1


def speed(A):
    return isqrt(sum(sum(j * j * abs(v) for j, v in enumerate(a)) ** 2 for a in A)) + 1


@lru_cache(None)
def weights(k, m):
    a = [1, k]
    while len(a) < 32:
        a.append(2 * k * a[-1] - m * m * a[-2])
    return [x * m ** (31 - j) for j, x in enumerate(a)]


def evaluate(p, k, m):
    t = weights(k, m)
    return tuple(sum(x * y for x, y in zip(a, t, strict=True)) for a in p)


def bar(A):
    # Twice the Chebyshev series becomes a symmetric Laurent polynomial.
    # Pack 63 coefficients as balanced digits. |coeff| <= 4R implies
    # 3*63*(4R)^2 + 4R^2 < 2^159 even after subtracting the constant.
    w = 1 << 160
    x = -(4 * R**2) << (62 * 160)
    for a in A:
        u = 0
        for v in sym(a):
            u = (u << 160) + v
        x += u * u
    s = 0
    for _ in range(125):
        y = (x + w // 2) % w - w // 2
        s += abs(y)
        x = (x - y) >> 160
    assert not x
    return 1 + s // (8 * R)


def singular(rows):
    def low(a, b, c):
        return 2 * abs(dot(a, cross(b, c))) // (norm(a) + norm(b) + norm(c))

    dev = isqrt(sum(mag([a[1:] for a in v]) ** 2 for v in rows)) + 1
    x = low(*[[a[0] for a in v] for v in rows]) - dev
    if x < R // 20:
        # Bound the change from the nearest sample by the Frobenius
        # derivative estimate. One norm for all 3 rows.
        slope = isqrt(sum(speed(v) ** 2 for v in rows)) + 1
        x = (
            min(low(*(evaluate(v, k, 16) for v in rows)) for k in range(-15, 16, 2)) // 16**31
            - 1
            - slope // 16
        )
    assert x > R // 100
    return x - 10


def audit(k, C, Y, Z, N, plan, six):
    assert len(C) == len(Y[0])
    assert all(
        len(p) == 3 and all(len(a) == 32 and all(type(x) is int for x in a) for a in p) for p in C
    )
    P, _, _ = predictor(z["paths"][k - 1])
    for h, a in enumerate(zip(*P)):
        v = laurent(a)[29:]
        assert C[h // 3][h % 3] == [x * R * (1 + (i != 0)) // scale for i, x in enumerate(v)] + [
            0,
            0,
        ]
    sp = max(map(speed, C))
    assert sp < (70 if six else 17) * R // 100
    maxdelta = 0
    for t, y in zip(K, Y):
        for p, a in zip(C, y):
            e = norm([x * B - u * R * 3**31 for x, u in zip(evaluate(p, t, 3), a)])
            maxdelta = max(maxdelta, e)
    assert maxdelta * 10**22 < (R * B * 3**31) ** 2
    err = dict.fromkeys(range(85), R // 10**13)
    least = R
    for i, b in plan:
        M = []
        r = []
        for j in b:
            row = minus(C[i], C[j])
            assert mag(row) < 2 * R
            M.append(row)
            r.append(bar(row) + 2 * err[j] + err[j] ** 2 // R + 1)
        for n in N[i]:
            a, b1, c, d = [dot(n, p[i]) for p in Z]
            target = [4 * a + 2 * c, 4 * b1 + 3 * d, 2 * c, d] + [0] * 28
            r.append(
                1
                + sum(abs(dot(n, v) * 64 * B - t * R) for v, t in zip(zip(*C[i]), target))
                // (64 * B**2)
            )
            M.append([[x * R // B] + [0] * 31 for x in n])
        lower = singular(M)
        least = min(lower, least)
        err[i] = (11 * R * (isqrt(norm(r)) + 1)) // (10 * lower) + 1
    assert max(err.values()) < (2 * 10**13 if six else 10**12)
    return sp, least, max(err.values()), 1 + isqrt(maxdelta) // (B * 3**31)


if __name__ == "__main__":
    six = "six" in sys.argv
    Y, Z, N, plan, tri = construct(six)
    first = load(sys.argv[2], 1)
    print(
        "path | speed upper | singular lower | site error upper | mark deviation upper | reference upper (units 1e-18)"
    )
    for k in range(1, 10):
        C = load(sys.argv[2], k)
        drift = max(mag(minus(a, b)) for a, b in zip(C, first, strict=True))
        assert drift < (980 if six else 700) * 10**12
        print(k, *audit(k, C, Y, Z, N, plan, six), drift, flush=True)
