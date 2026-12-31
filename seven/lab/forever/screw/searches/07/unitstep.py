"""The exact displacement clock on the active arc with both openings."""

import band
import bridge
import clocklimit
import crest
import endpoint
import fourth
import hingeclock
import peak
import ratio
import uzp
from arc07 import ONE, ZERO, P, segment
from neighbor import dot
from sheet07 import Rate


def cells():
    for group in band.GROUPS:
        if group[2]:
            for x in band.prediction_cells(group):
                rad = P // (10**18 if group == band.GROUPS[0] else 10**13)
                yield from ratio.refine(band.check(x, True, rad)[0])
    yield uzp.root(True)[0]


def switch(box, value):
    """Bracket the zero of the AORA coefficient on the active continuation."""
    tangent = ratio.tangent(box, "active")
    X = peak.geometry(*(Rate(v, d) for v, d in zip(box, tangent, strict=True)))
    V = peak.inverse(X, [Rate(ONE if k == 11 else ZERO, ZERO) for k in range(14)])
    b = dot(peak.normal(X, "UZP"), V["U"])
    assert b.d.hi < 0
    assert (b.v - value).lo <= 0 <= (b.v - value).hi
    lo, hi = -(10**12), 10**12

    def part(poly, n):
        return fourth.restrict(poly, segment(n, n, 10**12))

    while hi - lo > 1:
        m = (hi + lo) // 2
        a = part(value, m)
        if a.lo > 0:
            lo = m
        elif a.hi < 0:
            hi = m
        else:
            break
    assert part(value, lo).lo > 0 and part(value, hi).hi < 0
    r = box[3]
    l, u = part(r, lo).lo, part(r, hi).hi
    assert -395085685647 * P < l * 10**12 < u * 10**12 < -395085685646 * P
    print("AORA transition", l / P, u / P, "slope", b.d.lo / P, b.d.hi / P, flush=True)


def zero(box, X, V):
    """Slow opening at D. The upper comparison is now at U."""
    H, A, J = (clocklimit.normal(X, f) for f in ("UZP", "ART", "AJG"))
    Y, e = clocklimit.velocities(X, V, ZERO, ZERO, ZERO, ZERO)
    clocklimit.signs(X, Y, e)
    tu = dot(endpoint.derivative(X, Y, "UZP"), Y["U"])
    td = -dot(endpoint.derivative(X, Y, "CDI"), Y["U"])
    assert (td - tu).lo > 0
    assert all(x.lo > 0 for i, x in clocklimit.rays(X, "UZPU", Y["U"]))

    def excess(p, y=Y, r=e):
        row = {k: p - clocklimit.bonus(X, y, k) for k in clocklimit.CORNERS}
        row["gap"] = ZERO
        W = hingeclock.quadratic(X, y, row, r)
        return (
            dot(H, W["U"]) + tu - p,
            dot(A, W["T"]) + clocklimit.bonus(X, y, "ARTT") - p,
            dot(J, W["A"]) + clocklimit.bonus(X, y, "AJGA") - p,
            dot(H, W["C"]),
        )

    b, a, j, alpha = {}, {}, {}, {}
    for k in (1, 2, 3, 4, 5, 6, 8, 11):
        col = peak.inverse(X, [ONE if i == k else ZERO for i in range(14)])
        b[k], a[k], j[k], alpha[k] = (
            dot(H, col["U"]),
            dot(A, col["T"]),
            dot(J, col["A"]),
            dot(H, col["C"]),
        )
    assert all(b[k].hi < 0 for k in (1, 2, 4, 5, 6))
    assert alpha[8].lo > 0
    assert j[3].hi < 0 and j[11].hi < 0
    gain = -b[11] * j[11].reciprocal()
    assert b[3].hi < 0 or (b[3] + gain * j[3]).hi < 0
    u0, a0, j0, c0 = excess(ZERO)
    u1, a1, j1, _ = excess(ONE)
    for k in range(3):
        u, _, _, c = excess(
            ZERO,
            *clocklimit.velocities(
                X, V, ZERO, *(ONE if i == k else ZERO for i in range(3))
            ),
        )
        if k == 0:
            assert (u - u0).hi < 0
        else:
            assert (c - c0).lo > 0
    result = None
    for use in (False, True):
        if (use and b[11].hi < 0) or (not use and b[11].lo > 0):
            continue
        price = gain if use else ZERO
        slope = u0 - u1 + price * (j0 - j1)
        assert slope.lo > 0
        p = (u0 + price * j0) * slope.reciprocal()
        room = j0 + p * (j1 - j0)
        assert room.lo > 0
        spend = -room * j[11].reciprocal() if use else ZERO
        assert (a0 + p * (a1 - a0) + spend * a[11]).lo > 0
        result = p * X["B"][1].reciprocal()
        assert 10 * result.lo > P and 3 * result.hi < P
    crossed = b[11].lo <= 0 <= b[11].hi
    if crossed:
        switch(box, b[11])
    return clocklimit.pairs(X, Y, 0), result, crossed


def check(box):
    _, gamma, a, beta, g1 = crest.check(box, active=True)
    assert 90 * P < g1.lo * 100 and g1.hi * 100 < 108 * P
    assert 2 * P < a.lo and a.hi * 100 < 205 * P
    assert 125 * P < beta.lo * 100 and beta.hi * 100 < 128 * P
    X = peak.geometry(*box)
    V = peak.inverse(X)
    M = clocklimit.normal(X, "CVS")
    # Check the second endpoint e = 0 in the CLVV projection test.
    s = dot(M, V["B"])
    Y, _ = clocklimit.velocities(X, V, ONE, s, ZERO, ZERO)
    assert dict(clocklimit.rays(X, "CLVV", Y["V"]))["L"].lo > 0
    Y, e = clocklimit.velocities(X, V, ONE, ZERO, ZERO, ZERO)
    clocklimit.signs(X, Y, e)
    base = clocklimit.outputs(X, Y, e, ZERO)[0]
    # Unit opening is forced. Test the other three excesses.
    for j in range(3):
        data = clocklimit.velocities(
            X, V, ONE, *(ONE if i == j else ZERO for i in range(3))
        )
        assert (clocklimit.outputs(X, *data, ZERO)[0] - base).hi < 0
    leaves = clocklimit.pairs(X, Y, 1)
    more, g0, crossed = zero(box, X, V)
    return leaves + more, (gamma, a, beta, g1, g0), crossed


def full():
    old = peak.POSITIVE
    count = leaves = found = crossings = 0
    try:
        peak.POSITIVE = old | {"UZPU", "CLVV"}
        for box in cells():
            part, values, crossed = check(box)
            crossings += crossed
            count += 1
            leaves += part
            if count % 5 == 0:
                print(count, "cells", flush=True)
            r = box[3]
            if r.lo <= -392 * P // 1000 <= r.hi:
                x, rem = divmod((-392 * P // 1000 - r.c[0]) * P, r.c[1])
                t = fourth.Arc((x,) + (0,) * (fourth.N - 1), int(rem != 0))
                for name, v, lo, hi in zip(
                    ("gamma", "a", "beta", "G1"),
                    values[:4],
                    (-4694414, 202372927, 126181908, 98256461),
                    (-4694413, 202372928, 126181909, 98256464),
                    strict=True,
                ):
                    fourth.bounds(name, fourth.restrict(v, t), lo, hi, 10**8)
                fourth.bounds(
                    "G0", fourth.restrict(values[4], t), 15191067, 15191068, 10**8
                )
                found += 1
    finally:
        peak.POSITIVE = old
    assert crossings == 1 and found == 2 and count == 35 and len(bridge.TESTS) == 1001
    print(count, "root cells,", leaves, "face cells, 1001 comparisons each")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
