"""Solve CLVC from ARTT, then bound all comparisons over a rectangle."""

from surface import lift, zero, one
from tube import scalar as c, scale
from curve import operator, geometry, outputs, normal, Series
from boxes import dot
import secant


def build(y, m, d):
    secant.columns = []

    def j(p, s=zero):
        return Series(p, (s,), ())

    q = j(lift(d, 1), one)
    u, t, w, r, z = [j(lift(p)) for p in y]
    X = geometry([u, t, w - q, r, z + q])
    G = operator(X)
    inp = [q * j(lift(c(".01")))] * 14
    inp[0], inp[8], inp[10] = j(one), j(zero), j(zero)
    inp[11] += j(lift(m))
    V = G(inp)
    c8 = G([j(one if i == 8 else zero) for i in range(14)])
    b = outputs(X, c8)[0]
    loss = outputs(X, V)[0] - 50 * q
    assert -34 * scale < b.v.low and b.v.high < -23 * scale, b.v
    assert 660 * scale < loss.d[0].low and loss.d[0].high < 1102 * scale, loss.d[0]
    inp[8] = -loss * b.inv()
    Y = G(inp)
    _, testU, testA = outputs(X, Y)
    assert 10 * testU.d[0].low > 49 * scale and 10 * testA.d[0].low > 18 * scale, (
        testU.d[0],
        testA.d[0],
    )

    def values(V):
        return {k: tuple(a.v for a in v) for k, v in V.items()}

    X, Y = values(X), values(Y)
    n, h = normal(X, "UBC"), normal(X, "UZP")
    au, ab, az, ae = [dot(n, Y[i]) for i in "UBZE"]
    ad = au + dot(n, n)
    beta = dot(n, h)
    signs = (
        au,
        ab,
        ae,
        ad * az - au * ae,
        dot(n, X["P"]),
        dot(h, Y["P"]),
        beta,
        1 - 3 * beta,
        5 * dot(h, Y["C"]) - 4,
    )
    assert all(i.low > 0 for i in signs), signs
    return X, Y
