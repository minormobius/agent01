"""Check corrected §2 and the §9 mark system without polynomial division."""

from fractions import Fraction
from paths import z, E, S, D
from four import allpts, dot, sub, bars, rank
from core import base, edges, read


def incidence():
    frame = read(base / "p21/frame.json")
    X, q = frame["X"], frame["Q"]
    free = {215, 353, 574, 575}
    allowed = free | {78, 216, 576, 1514, 1515, 1517}
    e = sorted(a for a in edges(frame["T"]) if set(a) & free and set(a) <= allowed)
    w = [427, 212, 35, 430, 26, 41, 17, 19, 33, 1525, 666, 62]
    L = [[0] * 12 for _ in range(12)]
    for (i, j), m in zip(e, w, strict=True):
        u = sub(X[i], X[j])
        inc = [(k == i) - (k == j) for k in sorted(free)]
        for a in range(12):
            for b in range(12):
                L[a][b] += (
                    m
                    * inc[a // 3]
                    * inc[b // 3]
                    * (10**10 * u[a % 3] * u[b % 3] - (a % 3 == b % 3) * (8405 * q) ** 2)
                )
    # Exact rational Schur complements eliminating in the reverse order.
    while L:
        pos = L.pop()
        assert pos[-1] > 0
        L = [
            [v - Fraction(x * pos[k], pos[-1]) for k, v in enumerate(row[:-1])]
            for row, x in zip(L, pos)
        ]
    print("weighted radius 0.042 passes all 12 pivots")


def quartet():
    n = 200
    K = [-3, -1, 1, 3]
    d = D * n**3
    fields = [z[k] for k in "xvwu"]
    assert max(abs(w) for f in fields for x in f for w in x) <= 200 * D
    Y = [
        [
            [sum(t * k**j * n ** (3 - j) for j, t in enumerate(a)) for a in zip(*p)]
            for p in zip(*fields)
        ]
        for k in K
    ]
    # Interpolate the four length residuals, multiplying each row by
    # n^j for the coefficient of t^j. All interpolation weights have denominator 48.
    weights = []
    for k in K:
        num = [1]
        den = 1
        for a in K:
            if a == k:
                continue
            num = [x - a * y for x, y in zip([0] + num, num + [0])]
            den *= k - a
        weights.append([v * 48 * n**j // den for j, v in enumerate(num)])
    M = []
    for i, end in E:
        v = [sub(y[i], y[end]) for y in Y]
        for h, u in enumerate(zip(*weights)):
            if h and {i, end}.isdisjoint(S):
                continue
            res = sum(m * (dot(r, r) - d * d) for r, m in zip(v, u))
            assert abs(res) * 10**94 < 48 * d * d
            row = {}
            for k, y, m in zip(K, Y, u):
                for j in range(4):
                    for b, x in bars(
                        (i, end), (y, S if j else allpts, j, m * k**j * n ** (3 - j))
                    ).items():
                        row[b] = row.get(b, 0) + x
            M.append(row)
    assert rank(M, 48 * d * n**3, 100) == 589
    print("interpolated 589 rows at 1e-6, residual <1e-94")


incidence()
quartet()
