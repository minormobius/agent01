"""Recheck all slots as in c-17d0bf1a4f1e2, separating the two error budgets."""

from math import isqrt
from annuli import B, K, norm, dot
from paths import predictor, z, laurent, scale
from interval import R, speed, evaluate, mag, minus, bar, singular


def audit(k, C, Y, Z, N, plan, limit):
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
    assert sp < 70 * R // 100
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
            # |v| <= sqrt(1+2*res) <= 1+res for res >= 0.
            res = bar(row)
            u = err[j]
            r.append(res + u + (2 * res * u + u * u) // (2 * R) + 1)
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
    prefix = max(e for i, e in err.items() if i < limit)
    assert prefix < 262 * 10**9 and max(err.values()) < 10**13, (prefix, max(err.values()))
    return sp, least, prefix, max(err.values()), 1 + isqrt(maxdelta) // (B * 3**31)
