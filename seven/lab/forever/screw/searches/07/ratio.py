"""Optimal successive time ratio below the shut curve. Run with python3 -BS."""

import band
import bridge
import corner
import fourth
import peak
import series
import uzp
from arc07 import ONE, ZERO, Arc, N, P, exact, segment
from neighbor import cross, dot, minus, mul, plus, tip_speed
from pole import val
from sheet07 import Rate


def tangent(box, branch):
    u, t, w, r, z = box
    if branch == "interior":
        S, H, _ = corner.evaluate((u, t, z, w), r)
        nu = -S.d[0] * H.d[0].reciprocal()
        _, J, dr, *_ = corner.system((u, t, z, w, nu * exact(1, 1000)), r)
        du, dt, dz, dw, _ = (-dot(row, dr) for row in corner.inverse(J))
    else:
        _, J, dr = band.system(*uzp.rows(box), branch == "active")
        du, dt, dw = mul(peak.solve(*J, *dr), -1)
        dz = ZERO
    return du, dt, dw, ONE, dz


def coefficients(box, branch):
    u, t, w, r, z = box
    tangent0 = tangent(box, branch)
    du, dt, dw, dr, dz = tangent0
    # Directions u, w, total r. Use mixed partials with the third.
    dirs = tuple(
        zip(fourth.E[0], fourth.E[3], (du, dt, dz, dw, dr), (ZERO,) * 5, (ZERO,) * 5, strict=True)
    )
    s, h, m = corner.evaluate((u, t, z, w), r, dirs)

    def derivative(row, i):
        return Rate(row.d[i], corner.jac(row)[i][2])

    assert h.d[0].hi < 0
    nu = (
        -derivative(s, 0) * derivative(h, 0).reciprocal() if branch != "free" else Rate(ZERO, ZERO)
    )
    K = -(derivative(s, 1) + nu * derivative(h, 1))
    X = peak.geometry(*(Rate(v, d) for v, d in zip(box, tangent0, strict=True)))
    one, zero = Rate(ONE, ZERO), Rate(ZERO, ZERO)
    V = peak.inverse(X, [one] + [Rate(m.v, m.d[2]) if j == 11 else zero for j in range(1, 14)])
    G = peak.inverse(X, [one if j == 4 else zero for j in range(14)])
    N, H = peak.normal(X, "UBC"), peak.normal(X, "UZP")
    a = dot(peak.normal(X, "ART"), G["T"])
    b = dot(H, G["U"])
    B = -(a + nu * b)
    alpha, beta = dot(H, V["C"]), dot(H, N)
    assert min(K.v.lo, B.v.lo, alpha.v.lo, beta.v.lo) > 0
    rates = [K * (B * alpha + nu * sigma * beta).reciprocal() for sigma in (0, 1)]

    def values(D):
        return {i: tuple(a.v for a in v) for i, v in D.items()}

    X, V = map(values, (X, V))
    N = peak.normal(X, "UBC")
    # At a special limit the CVS product bounds the negative
    # contribution to the N height at S.
    M = mul(peak.normal(X, "CVS"), -1)
    nB, nC, nZ = [dot(N, V[i]) for i in "BCZ"]
    assert nB.lo > 0 and nC.lo > 0 and (nC - 2 * nZ).lo > 0
    assert dot(M, N).lo > 0
    assert (nB * dot(M, N) - 2 * dot(N, N) * dot(M, V["B"])).lo > 0
    return X, V, rates


# At the limit the new tips on the two paths at D have the same
# velocities as the source tips. Directions of the differences
# with the common factor delta^2 removed, in basis N,H.
OFFSETS = {
    "X": ("B", 1, 0),
    "W": ("B", 2, 0),
    "E": ("C", 1, 0),
    "Y": ("C", 2, 0),
    "w": ("C", 0, 1),
    "x": ("C", 0, 2),
    "y": ("I", 0, 1),
}


def finish(X, Y, sigma):
    b, c = X["B"], X["C"]
    N, H = cross(b, c), cross(c, X["P"])
    Y["S"] = minus(Y["B"], mul(N, val(7, 100)))
    Y["D"] = plus(Y["U"], mul(N, sigma))
    for j, k, s in (("D", "I", -4), ("S", "V", val(58, 100))):
        axis = minus(X[j], c)
        rot = plus(cross(axis, minus(Y[j], Y["C"])), mul(axis, s))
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
    for i, j in peak.fan.TIPS.items():
        X[i] = X[j]
    offsets = OFFSETS.copy()
    if not sigma:
        offsets["D"] = ("U", 1, 0)
    rays = {}
    for i, (j, a, b) in offsets.items():
        Y[i] = Y[j]
        rays[i] = plus(mul(N, a), mul(H, b))
    return offsets, rays


def within(X, Y, info, f, g):
    if "BGF" in (f, g) and {f, g} & {"UCS", "USZ", "CVS"}:
        return bridge.check(X, Y, None, f, g, False)
    offsets, rays = info
    alt = Y.copy()
    for i in f:
        for j in g:
            if i == j or i.translate(peak.fan.LABEL) != j.translate(peak.fan.LABEL):
                continue
            if offsets.get(i, (i,))[0] == offsets.get(j, (j,))[0]:
                # Each corner has at most one match in the other face.
                alt[i] = rays.get(i, X["U"])
                alt[j] = rays.get(j, X["U"])
    return series.separates(X, alt, f, g, False, peak.LIMIT)


def ordered(X, Y, f, g):
    # At D a product may vanish on the second path at sigma=0.
    # Use H whenever D is matched to U or D.
    if f in ("CDI", *peak.fan.RIGHT) and "U" in peak.LIMIT[g]:
        n = peak.normal(X, "UZP")
        return all(dot(n, X[i]).lo > 0 for i in peak.LIMIT[g] if i not in "UCP")
    return bridge.check(X, Y, None, f, g, True)


def pending(X0, Y0, todo, sigma):
    def forms(D):
        return {i: tuple(map(band.linear, v)) for i, v in D.items()}

    X, Y = forms(X0), forms(Y0)
    info = finish(X, Y, sigma)
    N, H = peak.normal(X, "UBC"), peak.normal(X, "UZP")
    # Signs at all split matches with a symbolic product, except
    # UZPU and UZPZ. The remaining differences vanish at delta=0.
    strict = [dot(H, Y[i]) for i in "CI"]
    strict += [
        -dot(peak.normal(X, "UOA"), N),
        -dot(peak.normal(X, "UPO"), Y["I"]),
        dot(peak.normal(X, "BGF"), N),
        -dot(peak.normal(X, "BGF"), Y["V"]),
        dot(peak.normal(X, "CLV"), Y["Z"]),
    ]
    if min(v.lo for v in strict) <= 0:
        return todo
    return [
        (f, g, later)
        for f, g, later in todo
        if not (ordered(X, Y, f, g) if later else within(X, Y, info, f, g))
    ]


def pairs(X, Y, sigma, todo=bridge.TESTS, depth=0):
    rest = pending(X, Y, todo, sigma)
    if not rest:
        return 1
    assert depth < 8, (sigma, rest[:6], X["C"][0].c[0] / P)

    def cut(D, t):
        return {i: tuple(fourth.restrict(a, t) for a in v) for i, v in D.items()}

    return sum(
        pairs(cut(X, t), cut(Y, t), sigma, rest, depth + 1)
        for t in (segment(-1, 0, 1), segment(0, 1, 1))
    )


def refine(box):
    # Sharper tubes on the H=0 part. Restrict the center polynomial
    # first, then repeat the contraction proof with a smaller radius.
    if box[0].err <= P // 10**15:
        yield box
        return
    for t in (segment(-1, 0, 1), segment(0, 1, 1)):
        x = tuple(fourth.restrict(v.polynomial(), t) for v in box)
        rr = segment(
            (box[3].lo if t.c[0] < 0 else box[3].c[0]) // (P // 10**9),
            (box[3].hi if t.c[0] > 0 else box[3].c[0]) // (P // 10**9),
            10**9,
        )
        assert rr.c == x[3].c
        rad = P // 10**15
        assert all(a.err + rad < b.err for a, b in zip(x[:3], box[:3], strict=True))
        yield band.check((*x[:3], rr, ZERO), True, rad)[0]


def cells():
    for box, _, left, right in bridge.cells():
        a, b = max(left, box[3].lo), min(right, box[3].hi)
        if a >= b:
            continue
        if right == bridge.RT:
            yield box, "interior"
        elif b <= bridge.RU:
            for sub in refine(box):
                yield sub, "active"
        else:
            assert a >= bridge.RU + bridge.UNIT_R
            yield box, "free"


# Row entries give the target r in units 1/P and lower endpoints
# of two open intervals, each one unit wide in the indicated scale.
def landmarks(r, rates, branch, seen):
    if branch == "interior":
        points = [
            ("left", -4 * P // 10, 9451193172, 6767305083, 10**9),
            ("T", bridge.RT, 9449971055, 6766373180, 10**9),
        ]
    elif branch == "active":
        points = [
            ("middle", -392 * P // 1000, 81153, 72144, 10**4),
            ("U", bridge.RU, 75012976165, 75012976165, 10**10),
        ]
    else:
        points = [
            ("reference", -372359 * P // 10**6, 73600799815, 73600799815, 10**10),
            ("right", -365 * P // 1000, 7283611, 7283611, 10**6),
        ]
    for name, coord, v0, v1, scale in points:
        if name in seen or not r.lo <= coord <= r.hi:
            continue
        assert r.err == 0 and not any(r.c[2:]) and r.c[1] > 0
        x, rem = divmod((coord - r.c[0]) * P, r.c[1])
        rad = bridge.UNIT_R * P // r.c[1] + 2 if name in ("T", "U") else int(rem != 0)
        assert abs(x) + rad <= P
        t = Arc((x,) + (0,) * (N - 1), rad)
        for k, v in enumerate((v0, v1)):
            fourth.bounds(
                name + " ratio " + str(k), fourth.restrict(rates[k].v, t), v, v + 1, scale
            )
        seen.add(name)


def full():
    saved = peak.POSITIVE
    count = leaves = 0
    seen = set()
    assert peak.KEYS[4] == "UZPZ" and len(bridge.TESTS) == 1001
    try:
        peak.POSITIVE = saved | {"UZPU"}
        for box, branch in cells():
            X, V, rates = coefficients(box, branch)
            landmarks(box[3], rates, branch, seen)
            assert rates[0].d.hi < 0
            if branch == "active":
                assert rates[1].d.lo > 0
            else:
                assert rates[1].d.hi < 0
            count += 1
            leaves += sum(pairs(X, V, k) for k in (0, 1))
            if count % 5 == 0:
                print(count, branch, leaves, flush=True)
    finally:
        peak.POSITIVE = saved
    assert len(seen) == 6 and count == 62
    print(count, "root cells,", leaves, "terminal face cells, 1001 comparisons each")


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    full()
