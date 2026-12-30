"""Stationary point on AJGA=0. Helpers for band.py, all enclosures in arc07."""

import peak
from arc07 import ONE, ZERO, Arc, P, exact
from fourth import E, outward
from fringe import inverse as midpoint_inverse
from neighbor import SCALE, dot, minus, mul
from shift import EDGES, bars

# Variables in this file are (u,t,z,w,r). Only need mixed partials
# with at least one of u,t,z, and their symmetric transposes.
PAIRS = tuple((i, j) for i in range(3) for j in range(i, 5))


def jac(a):
    d = dict(zip(PAIRS, a.dd, strict=True))
    return [tuple(d[min(i, j), max(i, j)] for j in range(5)) for i in range(3)]


def evaluate(x, r, dirs=E):
    saved = peak.PAIRS
    peak.PAIRS = PAIRS
    try:
        u, t, z, w, r = [
            peak.Jet(v, d, (ZERO,) * len(PAIRS)) for v, d in zip((*x[:4], r), dirs, strict=True)
        ]
        X = peak.geometry(u, t, w, r, z)
        a, zero = X["A"], X["U"][0]
        A = peak.solve(a, peak.normal(X, "UOA"), peak.normal(X, "AJG"), -a[0], zero, zero)
        m = dot(peak.normal(X, "AOR"), A)
        q = [zero] * 14
        q[0], q[11] = a[0], m
        Y = peak.inverse(X, q)
        return (dot(peak.normal(X, "ART"), Y["T"]), dot(peak.normal(X, "UZP"), Y["U"]), m)
    finally:
        peak.PAIRS = saved


def system(x, r):
    s, h, m = evaluate(x, r)
    nu = 1000 * x[4]
    f = [s.v, h.v] + [s.d[i] + nu * h.d[i] for i in range(3)]
    J = [(*s.d[:4], ZERO), (*h.d[:4], ZERO)]
    a, b = jac(s), jac(h)
    H = [tuple(a[i][k] + nu * b[i][k] for k in range(5)) for i in range(3)]
    J.extend([(*H[i][:4], 1000 * h.d[i]) for i in range(3)])
    dr = (s.d[4], h.d[4], *(v[4] for v in H))
    return f, J, dr, s, h, m, H


def inverse(J):
    # Choose pivots by the constant term. The enclosure must avoid zero.
    a = [list(u) + list(v) for u, v in zip(J, E, strict=True)]
    for j in range(5):
        k = max(range(j, 5), key=lambda k: abs(a[k][j].c[0]))
        a[j], a[k] = a[k], a[j]
        a[j] = mul(a[j], a[j][j].reciprocal())
        for i in range(5):
            if i != j:
                a[i] = minus(a[i], mul(a[j], a[i][j]))
    return [row[5:] for row in a]


def solve(x, r, rad):
    f, J, *_ = system(x, r)
    C = [tuple(t.polynomial() for t in row) for row in inverse(J)]
    box = tuple(t.polynomial(rad) for t in x)
    _, B, d, s, h, m, H = system(box, r)
    for j, row in enumerate(C):
        res = dot(row, f).norm
        lip = sum((dot(row, col) - int(i == j)).norm for i, col in enumerate(zip(*B, strict=True)))
        assert 3 * (res * P + lip * rad) < rad * P
    slope = tuple(-dot(row, d) for row in inverse(B))
    nu = box[4] * 1000
    L = [tuple(H[i][j] - 10**6 * h.d[i] * h.d[j] for j in range(3)) for i in range(3)]
    det = dot(L[0], peak.cross(L[1], L[2]))
    dirs = [(v, ZERO, ZERO, ZERO, ZERO) for v in (*slope[:4], ONE)]
    a, b, _ = evaluate(box, r, dirs)
    k2 = -(a.dd[0] + nu * b.dd[0]) * (s.d[3] + nu * h.d[3]).reciprocal()
    return box, s, h, m, slope, L, det, k2


def center(r):
    # Integers in units of 1e-8, referenced to the left endpoint.
    x = tuple(
        exact(i, 10**8) + (r + exact(4, 10)) * exact(j, 1000)
        for i, j in zip(
            (37229069, 39537189, 9505, 84921650, 59387040),
            (-1420, 2264, -728, 550, 48600),
            strict=True,
        )
    )
    for _ in range(3):
        f, J, *_ = system(x, r)
        x = tuple((p - dot(row, f)).polynomial() for p, row in zip(x, inverse(J), strict=True))
    return x


L, R = -400000, -399840


def apply(row, x):
    # Constant integer row divided by SCALE. For the predictor, only
    # polynomial coefficients are needed.
    return Arc(
        tuple(
            sum(a * b for a, b in zip(row, v, strict=True)) // SCALE
            for v in zip(*(u.c for u in x), strict=True)
        )
    )


def data(X, k, seed, rad=0):
    J = [[ZERO] * 26 for _ in range(26)]
    f = [ZERO] * 26
    for i, (a, b) in enumerate(EDGES, 15):
        for j, d in enumerate(minus(X[a], X[b])):
            J[i][3 * a + j] = J[3 * a + j][i] = d
            J[i][3 * b + j] = J[3 * b + j][i] = -d
        f[i] = dot(J[i][:15], seed[:15])
    for i in range(15):
        f[i] = dot(J[i][15:22], seed[15:22])
    for a, b, t in [(3, 2, -1), (1, 4, k)]:
        for j, d in enumerate(minus(X[a], X[b])):
            f[3 * a + j] += t * d
            f[3 * b + j] -= t * d
    for i in range(1, 5):
        j = i + 21
        v = seed[3 * i : 3 * i + 3]
        f[j] = (dot(v, v) - 1) * exact(1, 2)
        for l in range(3 * i, 3 * i + 3):
            f[l] += seed[j] * seed[l]
            J[l][l] = seed[j].polynomial(rad)
            J[j][l] = J[l][j] = seed[l].polynomial(rad)
    return f, J


def four(X, k, seed, rad):
    # Two midpoint Newton steps, followed by fixed point prediction.
    for j in range(12):
        f, J = data(X, k, seed)
        if j <= 2:
            C = [
                [v.lo for v in row] for row in midpoint_inverse([list(map(outward, u)) for u in J])
            ]
        seed = [(s - apply(row, f)).polynomial() for s, row in zip(seed, C, strict=True)]

    f, J = data(X, k, seed, rad)
    for i, row in enumerate(C):
        err = dot(row, f).norm
        lip = sum(
            (dot(row, col) - SCALE * int(i == j)).norm
            for j, col in enumerate(zip(*J, strict=True))
        )
        assert err * P + lip * rad < rad * P * SCALE, (i, err, lip)
    sol = [v.polynomial(rad) for v in seed]
    return [sol[i : i + 3] for i in range(0, 15, 3)], sol[15:22], sol[22:]


def mark(Y, V, k, k2, fourth, rad=P // 10**5):
    X = [Y[i] for i in "UABOC"]
    v, y, m = bars(X, k)
    if fourth:
        seed = [a.polynomial() for group in [*v, y, [ZERO], m] for a in group]
        v, y, m = four(X, k, seed, rad)
    u2 = dot(v[0], v[0])
    rate = dot(v[2], V["B"])
    b = minus(v[3], v[2])
    dr = -dot(minus(X[1], X[4]), minus(v[1], v[4]))
    speed = dot(minus(X[3], X[2]), b) + k * dr

    def sq(i, j):
        t = minus(v[i], v[j])
        return dot(t, t)

    bend = sq(3, 2) - k * sq(1, 4) + k2 * dr * dr
    bend -= sum(a * sq(*e) for a, e in zip(y, EDGES, strict=True))
    h, o = X[2][1], X[3]
    od = ZERO, h.reciprocal(), -o[1] * (h * o[2]).reciprocal()
    dw = dot(od, b)
    for i, t in enumerate(y[3:5]):
        dw -= t * dot(od, minus(v[3], v[i]))
    gamma = bend * exact(1, 2) + speed * dw
    assert all(a.lo > 0 for a in m) and u2.hi < P and rate.hi < -2 * P
    assert fourth or dot(v[1], v[1]).hi < P
    assert 13 * P < speed.lo * 10 and speed.hi * 10 < 18 * P
    assert 12 * P < dr.lo * 10 and dr.hi * 10 < 14 * P
    assert -25 * P < gamma.lo and gamma.hi < -4 * P

    return speed, dr, gamma
