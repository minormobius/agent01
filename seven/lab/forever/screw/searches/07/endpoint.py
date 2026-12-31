"""Second-order opening at the optimal time ratio. Run python3 -BS."""

import bridge
import peak
from arc07 import ONE, ZERO, P, exact
from neighbor import cross, dot, minus, mul, plus, tip_speed

FACES = ["UOA", "UZP", "UPO", "BGF", "CLV", "AOR", "ATJ", "ART", "AJG"]
SYMBOLIC = (set(peak.KEYS[1:]) - {"strain", "gap"}) | {"ARTT", "UZPU", "AJGA"}


def derivative(X, Y, f):
    i, j, k = f
    return plus(
        cross(minus(Y[i], Y[j]), minus(X[k], X[i])),
        cross(minus(X[j], X[i]), minus(Y[i], Y[k])),
    )


def finish(X, Y, sigma):
    c = X["C"]
    n = peak.normal(X, "UBC")
    Y["S"] = minus(Y["B"], mul(n, exact(7, 100)))
    Y["D"] = plus(Y["U"], mul(n, sigma))
    for j, k, t in (("D", "I", -4), ("S", "V", exact(58, 100))):
        axis = minus(X[j], c)
        rot = plus(cross(axis, minus(Y[j], Y["C"])), mul(axis, t))
        Y[k] = plus(Y["C"], cross(rot, minus(X[k], c)))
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


def check(box, m):
    X = peak.geometry(*box)
    Y = peak.inverse(X, [ONE] + [m if i == 11 else ZERO for i in range(1, 14)])
    V = peak.inverse(X, [ONE if i == 4 else ZERO for i in range(14)])
    n = peak.normal(X, "UZP")
    assert dot(n, V["U"]).hi < 0
    assert dot(peak.normal(X, "ART"), V["T"]).hi < 0
    # W_A is the signed quadratic coefficient in X-sY-s^2 W.
    a = X["A"]
    eps = exact(1, 100)
    W = peak.solve(a, peak.normal(X, "UOA"), peak.normal(X, "AOR"), ZERO, eps, eps)
    for f in ("UOA", "AOR", "AJG"):
        v = dot(peak.normal(X, f), W) + dot(derivative(X, Y, f), Y["A"])
        assert 1000 * v.lo > P, (f, v.lo / P, v.hi / P)
    for sigma in (0, 1):
        finish(X, Y, sigma)
        for f in FACES:
            n = peak.normal(X, f)
            for i in f:
                if f + i not in SYMBOLIC:
                    v = dot(n, Y[i]) * (-1 if f == "CLV" else 1)
                    assert v.lo > 0, (f, i, sigma, v.lo / P, v.hi / P)


def full():
    assert SYMBOLIC == {f + i for f in FACES for i in f if f + i in SYMBOLIC}
    count = 0
    for box, m, _, _ in bridge.cells():
        check(box, m)
        count += 1
        if count % 10 == 0:
            print(count, "cells", flush=True)
    assert count == 47
    print(count, "cells, both opening rates, all nine supports")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
