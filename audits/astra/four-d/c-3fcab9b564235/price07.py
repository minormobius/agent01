"""Audit the displacement-clock LP using bar particular solutions, including Q>0."""

import sys
from concurrent.futures import ProcessPoolExecutor
from types import SimpleNamespace as Obj
from motion import nf, prod, bars, meet, literal, derivative
from boxes import dot, sub, add, mul
from secant import rows, dual, combine
from tube import one, zero, scale, scalar as c
from curve import operator, geometry, assemble, solve, inverse, W
from rates import rates
from sweep import read

ids = [rows.index(k) for k in literal if k != "UZPZ"]
half = c(1, 2)


def positive(r, name, Q, sigma):
    y = solve(c(r), name)[0] + [Q]

    def sys_at(t):
        return assemble(t, name, sigma, range(6))

    for _ in range(4):
        g = sys_at(y)
        for i, row in zip(g.ix, inverse(g.J), strict=True):
            y[i] = (y[i] - dot(row, g.f)).guess()
    # Fixed center Newton map sends the whole box strictly inside itself.
    g = sys_at(y)
    err = c("1e-24").high
    box = [x.widen(err) if i in g.ix else x for i, x in enumerate(y)]
    A = sys_at(box)
    for i, row in enumerate(inverse(g.J)):
        v = [t.guess() for t in row]
        lip = sum((dot(v, col) - int(i == j)).size for j, col in enumerate(zip(*A.J, strict=True)))
        assert 2 * (dot(v, g.f).size * scale + err * lip) < err * scale
    if name == "active":
        assert A.nu.low > 0
    else:
        assert A.h.v.low > 0
    return box[:5]


def system(y, Q=zero):
    X = geometry(y)
    n = operator(X)
    H, N, M, L = [nf(X, f) for f in ("UZP", "UBC", "CVS", "CLV")]

    def extract(v):
        return [prod(X, v, k) for k in ("UZPU", "AJGA", "ARTT")] + [dot(H, v["C"])]

    cols = {i: extract(n([one if j == i else zero for j in range(14)])) for i in ids + [4, 9]}
    cost = {i: -s[0] for i, s in cols.items()}
    j = {i: -s[1] for i, s in cols.items()}
    d = {i: -s[2] for i, s in cols.items()}
    alpha = {i: s[3] for i, s in cols.items()}
    gamma = alpha[4]
    m4 = Q * dot(H, n()["C"]) * (1 - Q * gamma).inv()
    Y0 = n([one] + [m4 if j == 4 else zero for j in range(1, 14)])
    assert (
        (dot(H, sub(Y0["Z"], mul(Y0["C"], Q)))).low
        <= 0
        <= dot(H, sub(Y0["Z"], mul(Y0["C"], Q))).high
    )
    later = {"UPOP": "U", "ATJJ": "A", "ARTT": "A", "AJGA": "J"}

    def base(sigma, s=zero, i=zero, v=zero):
        Y = Y0.copy()
        e = ((1 - Q) * dot(M, Y["B"]) - s) * dot(M, N).inv()
        Y["S"] = sub(Y["B"], mul(N, e))
        Y["D"] = add(Y["U"], mul(N, sigma))
        for a, b, h, w in [
            ("I", "D", H, dot(H, Y["P"]) + i),
            ("V", "S", L, Q * dot(L, Y["F"]) + v),
        ]:
            x1, x2 = [sub(X[a], X[label]) for label in ("C", b)]
            Y[a] = combine(dual(x1, x2, h), [dot(x1, Y["C"]), dot(x2, Y[b]), w])
        Y["L"] = meet(X, Y, "L", "CIV")

        def contact(key):
            # Resolve the tangential displacement with reciprocal vectors.
            a = key[-1]
            n = nf(X, key[:3])
            b, f = [m for m in key[:3] if m != a]
            v1, v2, _ = dual(sub(X[b], X[a]), sub(X[f], X[a]), n)
            if key == "UZPZ":
                delta = sub(Y["Z"], mul(Y["C"], Q))
                assert b == "U" and f == "P" and dot(v1, delta).high < 0 < dot(v2, delta).low
                return dot(v1, delta) * Q * dot(H, sub(Y["D"], Y["C"])) + dot(v2, delta) * dot(
                    H, sub(Y["P"], Y["Z"])
                )

            def term(ray, k):
                t = dot(ray, Y[a])
                if key in later:
                    assert (t * (-1 if k == later[key] else 1)).low > 0
                return t * dot(n, Y[k]) * (Q if later.get(key) == k else one)

            return (term(v1, b) + term(v2, f)) * (1 + Q).inv()

        inp = {key: -contact(key) for key in literal}
        w = bars(X, Y, e, half)(inp, zero)
        F, J, A, B = extract(w)
        S = dot(sub(mul(derivative(X, Y, "CDI"), -1), derivative(X, Y, "UZP")), Y["U"])
        return Obj(F=F + contact("UZPU"), J=J + contact("AJGA"), A=A + contact("ARTT"), B=B, S=S)

    return Obj(c=cost, j=j, d=d, alpha=alpha, gamma=gamma, base=base, h=X["B"][1], q=Q * Q)


def optimum(t, b, slow, raiseA=False):
    # Use p for literal inputs and additionally u at AORA. Retain z as an unknown.
    # z = (1-q)p + q(B+sum(alpha)*p + alpha11*u + gamma*z).
    q = t.q
    den = (1 - q * t.gamma).inv()

    def total(x):
        return sum(x[i] for i in ids)

    z0 = q * b.B * den
    zp = (1 - q + q * total(t.alpha)) * den
    zu = q * t.alpha[11] * den

    def row(x, k):
        return k - x[4] * z0, 1 + total(x) + x[4] * zp, x[11] + x[4] * zu

    A = row(t.d, b.A)
    J = (b.J, 1 + t.j[3] + t.j[11], t.j[11])
    U = row(t.c, b.F)
    a, bp, bu = U if slow else A
    if raiseA:
        p = (a * J[2] - bu * J[0]) * (bp * J[2] - bu * J[1]).inv()
        u = (J[0] - J[1] * p) * J[2].inv()
        assert u.low > 0
    else:
        p = a * bp.inv()
        u = zero
        assert (J[0] - J[1] * p).low > 0
    if slow:
        assert (A[0] - A[1] * p - A[2] * u).low > 0
    return (1 - q) * p * t.h.inv()


def coeff(t):
    m = t.alpha[1] * t.d[1].inv()
    a = t.gamma - m * t.d[4]
    E = -m + sum(t.alpha[i] - m * t.d[i] for i in ids)
    beta = t.d[4] * (a - 1 + E) * (1 + t.d[4] + sum(t.d[i] for i in ids)).inv()
    assert (
        min(
            x.low
            for x in [*t.d.values(), -m, a - 1, -1 - t.d[4] * m, beta]
            + [t.alpha[i] - m * t.d[i] for i in ids if i != 1]
        )
        > 0
    )
    return m, a, beta


def test(item):
    mode, left, right, y = item
    t = system(y[:5])
    m, a, beta = coeff(t)
    active = mode == "active"
    b = t.base(0)
    unit = t.base(1)
    # At Q=0 the cost of each excess can be tested before eliminating z.
    for j in range(3):
        v = t.base(0, *[one if k == j else zero for k in range(3)])
        assert (b.A - v.A).low > 0
        if active:
            if j == 0:
                assert (b.F - v.F).low > 0
            else:
                assert (v.B - b.B).low > 0

    def check(g, ll, r):
        assert c(ll).high < g.low <= g.high < c(r).low, (left, right, g)

    check(optimum(t, unit, False), ".90", "1.3")
    if active:
        assert b.S.low > 0
        for k in [False, True]:
            if (k and t.c[11].low > 0) or (not k and t.c[11].high < 0):
                continue
            check(optimum(t, b, True, k), ".1", "1/3")
    else:
        assert (b.A - unit.A).low > 0
        check(optimum(t, b, False), "1.07", "1.5")
    return mode


def main():
    print("Enclosures in 1e-11. b11 is raw, B11 includes Z elimination.")
    for r, point in [("-.392", "active"), ("-.372359", "free"), ("-.385334915", "U")]:
        y = solve(c(r), point)[0]
        t = system(y)
        m, a, beta = coeff(t)
        print(r, "m,gamma,a,beta", *(x.endpoints(11) for x in (m, t.gamma, a, beta)))
        for sigma in (0, 1):
            b = t.base(sigma)
            slow = point != "free" and sigma == 0
            g = optimum(t, b, slow, t.c[11].high < 0 and slow)
            print(r, sigma, "G", g.endpoints(11))
            if point == "free":
                inc = beta * rates(y, "free", sigma).a * rates(y, "free", sigma).a
                print("relative and absolute peak gain", inc.endpoints(11), (inc * g).endpoints(11))
            if point == "U" and not sigma:
                print("Free continuation", optimum(t, b, False).endpoints(11))
    for s, sign in [("-.395085685646504", 1), ("-.395085685646503", -1)]:
        old = -system(solve(c(s), "active")[0]).c[11]
        assert (sign * old).low > 0
        print(s, "b11", old.endpoints(16))
    Q = c("1e-4")
    for r, mode in [("-.397", "active"), ("-.392", "active"), ("-.372359", "free")]:
        for sigma in (0, 1):
            y = positive(r, mode, Q, sigma)
            t = system(y, Q)
            b = t.base(sigma)
            slow = mode == "active" and sigma == 0
            z = -t.c[11] - t.c[4] * t.q * t.alpha[11] * (1 - t.q * t.gamma).inv()
            g = optimum(t, b, slow, slow and z.low > 0)
            print(
                "Q=.0001",
                r,
                sigma,
                "w, B11, G",
                *(a.endpoints(11) for a in (y[W], z, g)),
                flush=True,
            )
    if len(sys.argv) > 1:
        with ProcessPoolExecutor(max_workers=3) as pool:
            cases = list(pool.map(test, [row for row in read(sys.argv[1]) if row[0] != "inside"]))
        print("Sign and LP checks", cases.count("active"), "active", cases.count("free"), "free")


if __name__ == "__main__":
    main()
