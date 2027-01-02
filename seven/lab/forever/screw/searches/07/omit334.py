"""Mixed steps and omitted crossings on 334 disks. Run python3 -BS omit334.py."""

from fractions import Fraction as Q
from itertools import product
from unittest.mock import patch

import length334 as length
import power334 as power
from check import dot, sub
from motion import add, scale
from power334 import base, clear, finite, rates
from shut import Box, box
from slide334 import faces

E_PLUS = length.EARLY
S_PLUS = power.EARLY_END
T_PLUS = power.LATE_END
Q_PLUS = [*S_PLUS[:11], Q(".00007")]


def inside(x, lo, hi):
    assert Q(lo) < x.lo <= x.hi < Q(hi), (float(x.lo), lo, hi)


def early_rows(w, skip):
    ray = rates(w)
    f = power.column(w)
    if not skip:
        f[3] = -dot(base.normal("CWY"), ray["C"])
    return f[:6] + f[7:9] + [-2 * power.mu["A"] * dot(power.v["A"], ray["A"])]


def early_system(skip):
    slots = [*base.COLUMNS, 10, 9]
    data = [early_rows([int(i == j) for i in range(12)], skip) for j in slots]
    dual = finite.eliminate([row + [box(i == 8)] for i, row in enumerate(data[:9])])
    assert all(x.lo > 0 for x in dual)

    def solution(p, t):
        x = finite.eliminate(
            [
                list(row[:-1]) + [int(i == 8) * t - row[-1] * p]
                for i, row in enumerate(zip(*data, strict=True))
            ]
        )
        return x[:4] + [box(p)] + x[4:8] + [box(p), x[8], box(0)]

    return solution(1, 0), solution(0, 1), dual


def coupled():
    e, de, v = early_system(False)
    s, ds, u = early_system(True)
    r, rc = e[10], s[10]
    x, y = v[8], u[8]
    den = y - x - (rc - r) * x
    assert den.lo > 0 and r.lo > 1
    theta = (r - 1) * x * den.reciprocal()
    m = r + theta * (rc - r)
    inside(theta, ".94586344706", ".94586344707")
    inside(m, "2.02222866653", "2.02222866654")
    # Derivatives for F -> F + a*s, at a=0.
    dr, dx = -v[5] * e[1], -v[5] * de[1]
    dc, dy = -u[5] * s[1], -u[5] * ds[1]
    dden = dy - dx - (dc - dr) * x - (rc - r) * dx
    dt = (dr * x + (r - 1) * dx - theta * dden) * den.reciprocal()
    dm = dr + dt * (rc - r) + theta * (dc - dr)
    assert min(dr.lo, dc.lo, dm.lo) > Q(".0027")
    print("Early R, Rc, theta, M", *[float(z.lo) for z in (r, rc, theta, m)])
    print("Derivatives", *[float(z.lo) for z in (dr, dc, dm)])
    vec = [v[6:], u[6:], add(scale(1 - theta, v[6:]), scale(theta, u[6:]))]
    for z in (v, u):
        print("Weights", *[float(t.lo) for t in z])
    assert r.lo - max(z.hi for z in vec[0]) * power.B.hi > Q(".7")
    for i, j in [(0, 0), (0, 2), (1, 0), (1, 1), (2, 0), (2, 1)]:
        diff = sub(scale([r, rc, m][j], vec[i]), vec[j])
        assert min(z.lo for z in diff[:2]) > 0
        if (i, j) == (0, 2):
            assert diff[2].lo <= 0 <= diff[2].hi
        else:
            assert diff[2].lo > 0

    # Q uses both fourth rows. P builds exactly the amount consumed by Q.
    g = early_rows(s, False)[3]
    dg = early_rows(ds, False)[3]
    assert dg.lo > 0
    alpha = g * dg.reciprocal()
    assert (1 - alpha * x).lo > 0
    delta = alpha * r * (1 - alpha * x).reciprocal()
    inside(alpha, 29, 30)
    inside(delta, 62, 63)
    f = add(e, scale(delta, de))
    q = sub(s, scale(alpha, ds))
    print("alpha, delta", float(alpha.lo), float(delta.lo))
    for name, w, end in [("P", f, E_PLUS), ("Q", q, Q_PLUS)]:
        print(name, *[float(t.lo) for t in w])
        print("Ideal B drop", float((power.Q0 * (w[1] + 2 * box(5).sqrt())).lo))
        inside(w[10], "1.79", "2.15")
        assert end[11] < (w[10].lo - 1) / 10000
        assert power.column(end)[8].lo > 3
        for k in "CzxM":
            assert dot(power.v[k], rates(w)[k]).hi < 0
    assert f[10].lo > E_PLUS[10]
    assert dot(power.v["y"], rates(f)["y"]).hi < 0
    assert dot(power.v["y"], add(rates(f)["y"], scale(f[10], rates(q)["y"]))).hi < 0
    assert (f[10] * q[10] - r * m).lo <= 0 <= (f[10] * q[10] - r * m).hi
    return f, q


def late_system(skip):
    # Input p,b. Solve for p',b' with the seven actual rows and
    # the three loss increments set to zero.
    fun = power.column if skip else length.column
    slots = [*base.COLUMNS, 10, 11, 9]
    data = [fun([int(i == j) for i in range(12)]) for j in slots]
    mat = list(zip(*data, strict=True))

    def solve(p, b):
        z = finite.eliminate(
            [
                list(row[:-1]) + [int(i == 2) * power.kappa * b - row[-1] * p]
                for i, row in enumerate(mat)
            ]
        )
        return z[8], z[9] + b

    a, c = solve(1, 0)
    b, d = solve(0, 1)
    print("Late matrix", skip, *[float(t.lo) for t in (a, b, c, d)])
    assert (a * d - b * c).hi < 0
    for x in [Q("4.8"), Q("5.35")]:
        assert (a + b * x).lo > 4
        out = (c + d * x) * (a + b * x).reciprocal()
        inside(out, *("5.10", "5.28") if skip else ("4.86", "5.03"))
    for y in [Q(".044"), Q(".049")]:
        u = a + c * y
        assert u.lo > 4
        x = (b + d * y) * u.reciprocal()
        inside(x, *(".044", ".0455") if skip else (".047", ".049"))
        dual = finite.eliminate(
            [row + [box(i == 8) + y * box(i == 9)] for i, row in enumerate(data[:10])]
        )
        assert all(t.lo > 0 for t in dual)
        inside(dual[7], ".0027", ".0028")
        inside(dual[8], ".0023", ".0025")
        inside(dual[9], ".55", "1.21")

    # All fixed points are inside the strict image bounds above.
    # The net multiplier at one switch in each direction.
    def ratio(u, v):
        return (
            (1 + v * Q("5.10"))
            * (1 + u * Q("5.03"))
            / ((1 + u * Q("5.10")) * (1 + v * Q("5.03")))
        )

    assert ratio(Q(".0455"), Q(".047")) > Q("1.00006")


def compare():
    early, late, b = length.check_steps()
    skip = [*clear.solve(), box(0)]
    end = power.late(("4.51406379928931", "4.51406379928933"))
    c = power.audit(skip, end)
    assert b.hi < c.lo
    f, q = coupled()
    late_system(False)
    late_system(True)
    assert end[10].hi < Q("4.515") and late[10].lo > Q("4.283")
    assert Q("4.515") / Q("4.283") < Q("2.0222") / Q("1.907")
    # All early and late step ratios after interpolation exceed 1.79.
    assert min(w[10].lo for w in [early, skip, f, q, late, end]) > Q("1.79")
    assert min(w[10] for w in [E_PLUS, S_PLUS, Q_PLUS, length.LATE, T_PLUS]) > Q("1.79")
    # Two steps already suffice for a strict miss forward, and one in reverse.
    assert dot(base.normal("BxN"), power.opening["j"]).hi < 11
    for w in (early, late, skip, end, f, q):
        ray = rates(w)
        assert -dot(base.normal("BxN"), ray["N"]).hi > 5
        assert -dot(base.normal("BxN"), ray["x"]).hi > 10
    # On S,T,Q both endpoints miss the next BxN plane.
    for w, strict in ((skip, S_PLUS), (end, T_PLUS), (q, Q_PLUS)):
        assert power.column(strict)[3].lo > 0
        assert dot(base.normal("BxN"), rates(w)["x"]).hi < 0
    # P pierces.
    ray = rates(f)
    j = add(ray["N"], power.opening["j"])
    x = ray["x"]
    axis = base.normal("BxN")
    d, h = dot(axis, j), -dot(axis, x)
    assert min(d.lo, h.lo, (h * j[0] + d * x[0]).lo) > 0
    extra = [
        (skip, S_PLUS, 50, 42),
        (end, T_PLUS, 50, 42),
        (f, E_PLUS, 45, 34),
        (q, Q_PLUS, 50, 42),
    ]

    def endpoints(e, l, limit, strict_e, strict_l):
        with patch.multiple(power, EARLY_END=strict_e, LATE_END=strict_l):
            return list(power.corners(e, l, limit))

    tests = endpoints(early, late, b, E_PLUS, length.LATE)
    tests += endpoints(skip, end, c, S_PLUS, T_PLUS)
    for step, strict in [(f, E_PLUS), (q, Q_PLUS)]:
        tests += endpoints(step, late, b, strict, length.LATE)[:3]
    assert len(tests) == 18
    tilts = []
    weak = 0
    for a, g in product(faces, repeat=2):
        if base.read(a, g) in base.table(0, power.D, power.H, power.Q0):
            tilts.append((a, g))
        else:
            weak += length.test_face(a, g, tests, "ELSTPQ")
    assert (len(tilts), weak) == (47, 29)
    print("18 endpoint cases on 213 strict and 29 weak pairs")
    length.test_tilts(tilts, early, late, extra)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    old = Box.scale
    try:
        Box.scale = 10**50
        compare()
    finally:
        Box.scale = old
