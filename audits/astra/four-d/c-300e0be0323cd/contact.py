"""Second order supports and a direct derivative along the boundary."""

from concurrent.futures import ProcessPoolExecutor
import sys
import secant
from secant import Series
from motion import bars, ride, meet, prod, derivative, nf, literal
from curve import solve, geometry, normal, operator, outputs, assemble
from tube import scalar as c, zero, one, scale
from boxes import dot, sub, add, mul, cross
from intervals import request
from sweep import read, tangent
import faces

half = c(1, 2)


def margin(X, Y, sigma, e):
    N = normal(X, "UBC")
    Y["D"] = add(Y["U"], mul(N, sigma))
    Y["S"] = sub(Y["B"], mul(N, e))
    Y["I"] = ride(X, Y, "C", "D", "I", -4, half)
    Y["V"] = ride(X, Y, "C", "S", "V", c(".58"), half)
    Y["L"] = meet(X, Y, "L", "CIV")
    for f in "UOA UZP UPO BGF CLV AOR ATJ ART AJG".split():
        for i in f:
            if f + i not in literal + ["ARTT", "UZPU", "AJGA"]:
                assert prod(X, Y, f + i).low > 0

    def term(w):
        if w == "UPOP":
            return dot(cross(sub(Y["P"], Y["O"]), sub(X["U"], X["P"])), Y["P"])
        return dot(derivative(X, Y, w[:3]), Y[w[3]]) * (-1 if w[:3] == "CLV" else 1)

    eps = c(".01")
    target = {w: eps if w[:3] == "UOA" or w == "AORA" else 2 * eps - term(w) for w in literal}
    W = bars(X, Y, e, half)(target, one)
    for w in literal:
        t = prod(X, W, w) - target[w]
        assert t.low <= 0 <= t.high, (w, t)
    score = {w: prod(X, W, w) + term(w) for w in ["ARTT", "UZPU", "AJGA", "AORA"]}
    if not sigma:
        score["CDID"] = prod(X, W, "UZPU") - dot(derivative(X, Y, "CDI"), Y["U"])
    for w in ["UOAA", "AORA", "AJGA"]:
        assert (prod(X, W, w) + term(w) - c(".001")).low > 0
    return min(t.low for t in score.values())


def edge(y, mode):
    v = tangent(assemble(y, mode))
    secant.columns = [(0, 0)]
    X = geometry([Series(a, (b,), (zero,)) for a, b in zip(y, v[:5], strict=True)])
    op = operator(X)
    Y = op()
    k = X["A"][0] * 0
    b, d = [-prod(X, op([k + int(j == i) for j in range(14)]), "AJGA") for i in (3, 11)]
    t, g, j = [sub(X[i], X["A"]) for i in "OGJ"]
    # Resolve Y_A directly on AG and AJ in the equilateral plane.
    alpha = dot(sub(mul(g, 4), mul(j, 2)), Y["A"]) * (k + 3).inv()
    beta = dot(sub(mul(j, 4), mul(g, 2)), Y["A"]) * (k + 3).inv()
    B = 2 * prod(X, Y, "AORO")
    C = alpha * prod(X, Y, "AJGG")
    D = -beta * prod(X, Y, "AJGJ")
    assert min(z.v.low for z in [b, d, alpha, -beta, B, C, D, C - D, 2 * dot(t, g) - 1]) > 0
    coeff = (d * B + C) * ((1 + b + d) * X["B"][1]).inv()
    assert coeff.d[0].low > 0
    return coeff.v, coeff.d[0]


def test(case):
    mode, leftedge, r, y = case
    y = y[:5]
    X, Y, _ = request(mode, y)
    assert dot(nf(X, "UPO"), nf(X, "UBC")).high < 0
    assert (
        max(
            x.high
            for x in outputs(X, operator(X)([one if j == 4 else zero for j in range(14)]))[:2]
        )
        < 0
    )
    if mode != "inside":
        edge(y, mode)
    faces.cache.clear()
    margins = []
    leaves = []
    old = faces.rat
    try:
        for a in (7, 14):
            faces.rat = lambda n, d=1: old(a if (n, d) == (7, 100) else n, d)
            for sigma in (0, 1):
                z = margin(X, Y.copy(), sigma, c(a, 100))
                if a == 14:
                    assert z * 50 > scale, (mode, leftedge, r, z / scale)
                    margins.append(z)
                leaves.append(faces.cover(X, Y, sigma))
    finally:
        faces.rat = old
    return min(margins), sum(leaves)


if __name__ == "__main__":
    for r, point, mode in [
        ("-.3998693752", "T", "active"),
        ("-.392", "active", "active"),
        ("-.385334915", "U", "active"),
        ("-.385334915", "U", "free"),
        ("-.372359", "free", "free"),
        ("-.365", "free", "free"),
    ]:
        y = solve(c(r), point)[0]
        print(
            point if mode != point else r,
            mode,
            "C0,C0_r in 1e-11",
            *(a.endpoints(11) for a in edge(y, mode)),
            flush=True,
        )
    with ProcessPoolExecutor(max_workers=3) as pool:
        checks = list(pool.map(test, read(sys.argv[1])))
    print(len(checks), "cells, 1001 comparisons on each of", sum(a[1] for a in checks), "leaves")
    print("Clock output margin >", min(a[0] for a in checks) * 10**6 // scale, "/ 1e6")
