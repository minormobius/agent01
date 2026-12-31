"""Differentiate the eliminated graph and test the two binding corners independently."""

import sys
from concurrent.futures import ProcessPoolExecutor
from curve import U, W, R, Q, assemble, solve, normal, outputs, operator
from tube import scalar as c, zero, one, scale
from sweep import tangent, quadratic, read
from intervals import request
from boxes import dot, mul
from types import SimpleNamespace as Data


def rates(y, mode, sigma):
    g = assemble(y + [zero], mode, sigma=sigma, idx=range(6))
    assert g.h.d[U].high < 0 and g.a[W].high < 0 and g.a[Q].high < 0
    vr, vq = tangent(g, R), tangent(g, Q)

    def second(i, j):
        return -quadratic(g.L, i, j) * g.a[W].inv()

    a = -vq[W].inv()
    ar = a * a * second(vr, vq)
    b = a * a * a * second(vq, vq) * c(1, 2)
    return Data(
        a=a, ar=ar, b=b, rr=second(vr, vr), rt=second(vr, vq), tt=second(vq, vq), nu=g.nu, K=-g.a[W]
    )


def check(row):
    mode, lower, r, data = row
    y = data[:5]
    X, V, _ = request(mode, y)
    N = normal(X, "UBC")
    M = mul(normal(X, "CVS"), -1)
    H = normal(X, "UZP")
    b, z, d = [dot(N, V[i]) for i in "BZC"]
    alpha, beta = dot(H, V["C"]), dot(H, N)
    a4, b4, _ = outputs(X, operator(X)([one if i == 4 else zero for i in range(14)]))
    assert (
        min(
            t.low
            for t in (
                b,
                d,
                d - 2 * z,
                dot(M, N),
                b * dot(M, N) - 2 * dot(N, N) * dot(M, V["B"]),
                alpha,
                beta,
            )
        )
        > 0
    )
    for sigma in (0, 1):
        t = rates(y, mode, sigma)
        B4 = -a4 - t.nu * b4
        assert B4.low > 0
        price = B4 * alpha + t.nu * sigma * beta
        assert price.low > 0 and (t.K - t.a * price).low <= 0 <= (t.K - t.a * price).high
        sign = 1 if mode == "active" and sigma else -1
        assert (t.ar * sign).low > 0, (mode, lower, r, sigma, t.ar)
    return 1


def table():
    print("Lambda, Lambda_r, Gamma and shifts in 1e-10")

    def fmt(p):
        return p.endpoints(10)

    for r, name, branches in [
        ("-.4", "inside", ["inside"]),
        ("-.3998693752", "T", ["inside", "active"]),
        ("-.392", "active", ["active"]),
        ("-.385334915", "U", ["active", "free"]),
        ("-.372359", "free", ["free"]),
        ("-.365", "free", ["free"]),
    ]:
        y, _ = solve(c(r), name)
        group = []
        for sigma in (0, 1):
            vals = [rates(y, m, sigma) for m in branches]
            group.append(vals)
            for m, t in zip(branches, vals):
                print(name if len(branches) > 1 else r, sigma, m, fmt(t.a), fmt(t.ar), fmt(t.b))
            if len(vals) == 1:
                continue
            a, b = vals
            assert (b.a - a.a).low <= 0 <= (b.a - a.a).high
            J = b.rr - a.rr
            residual = J * (b.tt - a.tt) - (b.rt - a.rt) * (b.rt - a.rt)
            assert residual.low <= 0 <= residual.high and residual.size * 10**14 < scale
            k = (a.a * J).inv()
            drift = (a.ar - b.ar) * k
            if sigma:
                crit = a.ar * k
                assert 0 < crit.low < crit.high < drift.low
                print(name, sigma, "shift, extremum", fmt(drift), fmt(crit))
            else:
                assert drift.high < 0
                print(name, sigma, "shift", fmt(drift))
        if name == "U":
            gain = group[0][1].b - group[1][0].b
            assert c("19.188379").high < gain.low < gain.high < c("19.188380").low
            print("U gain", fmt(gain))


if __name__ == "__main__":
    table()
    if len(sys.argv) > 1:
        with ProcessPoolExecutor(max_workers=3) as pool:
            print(
                "Both opening rates, order signs and derivative signs on",
                sum(pool.map(check, read(sys.argv[1]))),
                "cells",
            )
