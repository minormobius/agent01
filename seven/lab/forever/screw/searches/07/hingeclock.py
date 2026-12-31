"""Quadratic opening at the optimal ratio in the displacement coordinate."""

import bridge
import endpoint
import peak
import ratio
from arc07 import ONE, ZERO, P, exact
from neighbor import cross, dot, minus, mul, plus, tip_speed
from pole import val


def quadratic(X, Y, row, ell):
    """Inhomogeneous version of peak.inverse for W."""
    a, b, c, o, p = [X[i] for i in "ABCOP"]
    n0, k, n = [peak.normal(X, f) for f in ("UOA", "BGF", "AOR")]
    N = cross(b, c)
    h = exact(1, 2)

    def cost(i, j):
        d = minus(Y[i], Y[j])
        return h * dot(d, d)

    cb = minus(c, b)
    b0 = cost("Z", "B") + ell * dot(minus(Y["Z"], Y["C"]), N)
    # UA forces a.W_U=a.W_A-cost. UOA normal on U forces
    # n0.W_U. The remaining component along (0,o[1],o[2])
    # is set by UPOP.
    W = {}
    W["A"] = peak.solve(a, n0, n, ZERO, row["UOAA"], row["AORA"])

    def bar(i, j):
        return dot(minus(X[i], X[j]), W[j]) + cost(i, j)

    def start(v):
        W["U"] = (-cost("U", "A"), o[1] * v, o[2] * v - row["UOAU"] * o[1].reciprocal())
        W["O"] = peak.solve(
            o, minus(o, a), n0, bar("O", "U"), bar("O", "A"), row["UOAO"]
        )
        W["B"] = peak.solve(
            b, minus(b, a), k, bar("B", "U"), bar("B", "A"), row["BGFB"]
        )
        W["Z"] = peak.solve(
            c, cb, cross(c, p), bar("Z", "U"), dot(cb, W["B"]) + b0, row["UZPZ"]
        )
        W["P"] = peak.solve(
            p, minus(p, o), minus(p, c), bar("P", "U"), bar("P", "O"), bar("P", "Z")
        )
        return dot(cross(p, o), W["P"])

    y = start(ZERO)
    z = start(ONE)
    start((row["UPOP"] - y) * (z - y).reciprocal())

    def fill(i, j, f, n, val):
        W[i] = peak.solve(
            minus(X[i], X[j]), minus(X[i], X[f]), n, bar(i, j), bar(i, f), val
        )

    def third(i, j, f, l):
        fill(i, j, f, minus(X[i], X[l]), bar(i, l))

    fill("C", "U", "B", mul(peak.normal(X, "CLV"), -1), row["CLVC"])
    W["E"] = plus(W["C"], mul(N, row["gap"]))
    fill("F", "B", "E", k, row["BGFF"])
    third("G", "A", "B", "F")
    fill("R", "A", "O", n, row["AORR"])
    fill("J", "A", "G", peak.normal(X, "ATJ"), row["ATJJ"])
    third("T", "A", "R", "J")
    return W


ELL = exact(14, 100)
EPS = exact(1, 100)


def adjust(X, Y, ell, speed):
    c = X["C"]
    N = cross(X["B"], c)
    Y["S"] = minus(Y["B"], mul(N, ell))
    d = minus(X["S"], c)
    # Keep the old axial rate .58.
    rot = plus(cross(d, minus(Y["S"], Y["C"])), mul(d, speed))
    Y["V"] = plus(Y["C"], cross(rot, minus(X["V"], c)))
    Y["L"] = plus(
        Y["C"],
        tip_speed(
            minus(X["I"], c),
            minus(X["V"], c),
            minus(X["L"], c),
            minus(Y["I"], Y["C"]),
            minus(Y["V"], Y["C"]),
        ),
    )


def check(X, Y, sigma):
    endpoint.finish(X, Y, sigma)
    adjust(X, Y, ELL, exact(58, 100))

    def term(key):
        f = key[:3]
        if key == "UPOP":
            # At P use the first PO and the later PU.
            d = cross(minus(Y["P"], Y["O"]), minus(X["U"], X["P"]))
        else:
            d = endpoint.derivative(X, Y, f)
        return dot(d, Y[key[3]]) * (-1 if f == "CLV" else 1)

    row = {f: 2 * EPS - term(f) for f in peak.KEYS[1:] if f not in ("gap", "strain")}
    row["UOAU"] = row["UOAO"] = row["UOAA"] = row["AORA"] = EPS
    row["gap"] = ONE
    W = quadratic(X, Y, row, ELL)

    def read(f):
        return dot(peak.normal(X, f[:3]), W[f[3]]) + term(f)

    H = peak.normal(X, "UZP")
    cdi = dot(H, W["U"]) - dot(endpoint.derivative(X, Y, "CDI"), Y["U"])
    assert dot(peak.normal(X, "UPO"), peak.normal(X, "UBC")).hi < 0
    for f in endpoint.FACES:
        n = peak.normal(X, f)
        for i in f:
            if f + i not in endpoint.SYMBOLIC:
                assert ((-1 if f == "CLV" else 1) * dot(n, Y[i])).lo > 0
    values = [read("ARTT"), read("UZPU"), read("AJGA"), read("AORA")]
    if not sigma:
        values.append(cdi)
    assert min(v.lo for v in values) * 50 > P, [v.lo for v in values]
    return min(v.lo for v in values)


def full():
    saved = ratio.finish

    def finish(X, Y, sigma):
        info = saved(X, Y, sigma)
        adjust(X, Y, val(14, 100), val(58, 100))
        return info

    pos = peak.POSITIVE
    count = leaves = 0
    floor = P
    assert len(bridge.TESTS) == 1001
    try:
        peak.POSITIVE = pos | {"UZPU"}
        ratio.finish = finish
        for box, m, _, _ in bridge.cells():
            X = peak.geometry(*box)
            Y = peak.inverse(X, [ONE] + [m if i == 11 else ZERO for i in range(1, 14)])
            for sigma in (0, 1):
                floor = min(floor, check(X, Y.copy(), sigma))
                leaves += ratio.pairs(X, Y, sigma)
            count += 1
            if count % 5 == 0:
                print(count, "cells", leaves, "face cells", flush=True)
    finally:
        peak.POSITIVE = pos
        ratio.finish = saved

    assert count == 47
    print(count, "cells,", leaves, "face cells, 1001 tests per leaf")
    print("output margins above", floor * 1000 // P - 1, "/ 1000")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
