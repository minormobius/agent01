"""Sharp displacement-clock limit at the shut hinge. Run python3 -BS."""

import band
import bridge
import endpoint
import fourth
import hingeclock
import peak
import ratio
import uzp
from arc07 import ONE, ZERO, P, segment
from neighbor import cross, dot, minus, mul, plus, tip_speed

# In these five rows use the indicated first ray and the other
# second ray. Elsewhere use the first face. All tests use Q=0.
MIXED = {"UPOP": "O", "UZPZ": "P", "ATJJ": "T", "ARTT": "R", "AJGA": "G"}
CORNERS = [k for k in peak.KEYS[1:] if k not in ("strain", "gap")]


def normal(X, face):
    return mul(peak.normal(X, face), -1 if face in ("CLV", "CVS", "CDI", "CIL") else 1)


def rays(X, key, velocity):
    i = key[3]
    a, b = [j for j in key[:3] if j != i]
    x, y = (dot(velocity, minus(X[j], X[i])) for j in (a, b))
    third = (3 * ONE).reciprocal()
    return ((a, (4 * x - 2 * y) * third), (b, (4 * y - 2 * x) * third))


def bonus(X, Y, key):
    n = normal(X, key[:3])
    return sum(
        (
            k * dot(n, Y[j])
            for j, k in rays(X, key, Y[key[3]])
            if key not in MIXED or j == MIXED[key]
        ),
        ZERO,
    )


def velocities(X, Y, d, s, i, v):
    # s,i,v are the three excesses in (2). All arguments here
    # are for delta = Q = 0. Keep the thirteen inverse slots fixed.
    Y = Y.copy()
    b, c = X["B"], X["C"]
    H, N0 = normal(X, "UZP"), cross(b, c)
    M, L = normal(X, "CVS"), normal(X, "CLV")
    e = (dot(M, Y["B"]) - s) * dot(M, N0).reciprocal()
    Y["S"] = minus(Y["B"], mul(N0, e))
    Y["D"] = plus(Y["U"], mul(N0, d))
    for j, k, n, z in (("D", "I", H, i + dot(H, Y["P"])), ("S", "V", L, v)):
        axis = minus(X[j], c)
        tip = minus(X[k], c)
        line = cross(axis, tip)
        base = plus(Y["C"], cross(cross(axis, minus(Y[j], Y["C"])), tip))
        rate = (z - dot(n, base)) * dot(n, line).reciprocal()
        Y[k] = plus(base, mul(line, rate))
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
    return Y, e


def outputs(X, Y, e, p):
    row = {key: p - bonus(X, Y, key) for key in CORNERS}
    row["gap"] = ZERO
    W = hingeclock.quadratic(X, Y, row, e)

    def out(k):
        return dot(normal(X, k[:3]), W[k[3]]) + bonus(X, Y, k) - p

    return out("ARTT"), out("AJGA")


def narrower(D, t):
    return {i: tuple(fourth.restrict(a, t) for a in v) for i, v in D.items()}


def pairs(X, Y, sigma, depth=0):
    positions, speeds = (bridge.convert(v) for v in (X, Y))
    # Retain ratio's cubic source directions. Overwrite the default
    # completion, including the velocity of the tip following I.
    actual = speeds.copy()
    info = ratio.finish(positions, speeds, sigma)
    speeds.update(actual)
    speeds["y"] = speeds["I"]
    rest = []
    for f, g, later in bridge.TESTS:
        if not later:
            if f == "UZP" and g in ("CDI", *peak.fan.RIGHT):
                # These four coplanar limits use the moving UZP
                # support in the proof, with no unmatched tips.
                assert set(peak.LIMIT[g]) == set("UCP")
                continue
            ok = ratio.within(positions, speeds, info, f, g)
        else:
            if f == "CVS" and "B" in peak.LIMIT[g]:
                n = normal(positions, f)
                ok = all(
                    dot(n, minus(positions[i], positions["B"])).lo > 0
                    for i in peak.LIMIT[g]
                    if i not in "CFB"
                )
                if not ok:
                    ok = peak.series.separates(
                        positions, speeds, f, g, True, peak.LIMIT
                    )
            else:
                ok = ratio.ordered(positions, speeds, f, g)
        if not ok:
            rest.append((f, g, later))
    if not rest:
        return 1
    assert depth < 5, (sigma, rest[:10])
    return sum(
        pairs(narrower(X, t), narrower(Y, t), sigma, depth + 1)
        for t in (segment(-1, 0, 1), segment(0, 1, 1))
    )


def signs(X, Y, e):
    H, M, L = [normal(X, f) for f in ("UZP", "CVS", "CLV")]
    checks = [
        e,
        dot(M, Y["B"]),
        dot(L, Y["F"]),
        dot(M, normal(X, "UBC")),
        dot(L, minus(X["B"], X["V"])),
        dot(H, normal(X, "UBC")),
        dot(H, minus(Y["C"], Y["Z"])),
        dot(normal(X, "BGF"), normal(X, "UBC")),
        -dot(normal(X, "UPO"), normal(X, "UBC")),
        -dot(normal(X, "UOA"), normal(X, "UBC")),
        -dot(normal(X, "UPO"), Y["I"]),
        -dot(normal(X, "BGF"), Y["V"]),
        -dot(L, Y["Z"]),
    ]
    for f in (*endpoint.FACES, "CVS", "CDI", "CIL"):
        n = normal(X, f)
        for j in f:
            if f + j not in peak.POSITIVE and f + j not in ("CDID", "CVSS"):
                checks.append(dot(n, Y[j]))
    for k, other in (("BGFB", "G"), ("BGFF", "G"), ("AORA", "O"), ("AORR", "O")):
        checks.append(dict(rays(X, k, Y[k[3]]))[other])
    for k in (*MIXED, "CLVC", "CLVV"):
        for j, t in rays(X, k, Y[k[3]]):
            if k == "CLVC" or MIXED.get(k, "L") == j:
                checks.append(t)
            else:
                checks.append(-t)
    assert min(q.lo for q in checks) > 0, [
        (j, q.lo / P) for j, q in enumerate(checks) if q.lo <= 0
    ]


def check(box):
    X = peak.geometry(*box)
    V = peak.inverse(X)
    # At zero CLVV also cover the other endpoint e=0. The
    # coefficient toward L at V is affine between the endpoints.
    s = dot(normal(X, "CVS"), V["B"])
    Y, _ = velocities(X, V, ZERO, s, ZERO, ZERO)
    assert dict(rays(X, "CLVV", Y["V"]))["L"].lo > 0
    A = normal(X, "ART")
    a = []
    for j in range(1, 14):
        col = peak.inverse(X, [ONE if i == j else ZERO for i in range(14)])
        a.append(dot(A, col["T"]))
        if j == 8:
            assert dot(normal(X, "UZP"), col["C"]).lo > 0
    assert all(c.hi < 0 for c in a)
    base = outputs(X, *velocities(X, V, ZERO, ZERO, ZERO, ZERO), ZERO)[0]
    for j in range(4):
        data = velocities(X, V, *(ONE if k == j else ZERO for k in range(4)))
        assert (outputs(X, *data, ZERO)[0] - base).hi < 0
    leaves = 0
    values = []
    for sigma in (0, 1):
        Y, e = velocities(X, V, ONE * sigma, ZERO, ZERO, ZERO)
        signs(X, Y, e)
        u = outputs(X, Y, e, ZERO)[0]
        p = (
            u
            * (
                ONE - sum((a[j - 1] for j in range(1, 14) if j not in (9, 10)), ZERO)
            ).reciprocal()
        )
        assert p.lo > 0 and outputs(X, Y, e, p)[1].lo > 0
        values.append(p * X["B"][1].reciprocal())
        leaves += pairs(X, Y, sigma)
    assert (values[0] - values[1]).lo > 0
    assert 100 * values[0].lo > 107 * P and 100 * values[0].hi < 122 * P
    assert 100 * values[1].lo > 90 * P and 100 * values[1].hi < 107 * P
    return leaves, values


def cells():
    for group in band.GROUPS:
        if not group[2]:
            for x in band.prediction_cells(group):
                yield band.check(x, False, P // 10**14)[0]
    yield uzp.root(False)[0]
    yield fourth.root()


def full():
    found = False
    old = peak.POSITIVE
    count = leaves = 0
    try:
        peak.POSITIVE = old | {"UZPU", "CLVV"}
        for box in cells():
            part, values = check(box)
            leaves += part
            count += 1
            if count % 5 == 0:
                print(count, "cells", flush=True)
            r = -372359000000
            if box[3].lo * fourth.SCALE <= r * P <= box[3].hi * fourth.SCALE:
                assert box[3].lo * fourth.SCALE == fourth.LEFT * P
                for sigma, lo in enumerate((116561986435, 100217824095)):
                    fourth.bounds(
                        "reference " + str(sigma),
                        fourth.part(values[sigma], r, r),
                        lo,
                        lo + 1,
                        10**11,
                    )
                found = True
    finally:
        peak.POSITIVE = old
    assert found and count == 26 and len(bridge.TESTS) == 1001
    print(count, "root cells,", leaves, "face cells, 1001 comparisons each")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
