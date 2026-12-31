"""Differentiate the unshifted constrained maximum, keeping AJGA as an equation."""

import sys
from fractions import Fraction
from concurrent.futures import ProcessPoolExecutor
from types import SimpleNamespace
from curve import jet, geometry, operator, outputs, unpack, assemble, solve, inverse, W, Q, Z
from boxes import dot, add, mul
from tube import scalar as c, zero, one, cell
from sweep import read, tangent, quadratic
from rates import rates


def price(y, mode, second=False):
    # For tau=0 all unrelaxed corner inputs, including Z, equal h*g.
    x = jet(y + [zero], range(6))
    X = geometry(x[:5])
    inv = operator(X)
    p = X["B"][1] * x[Q]
    k = p * 0
    s, h, e = [x - p for x in outputs(X, inv([1 + k] + [p] * 8 + [k, k, p, p, p]))]
    interior = mode == "inside"
    if interior:
        ds, dh, de = outputs(X, inv([k + int(i == 11) for i in range(14)]))
        correction = -e * de.inv()
        s, h = s + ds * correction, h + dh * correction
    s, h, e = [unpack(t, range(6)) for t in (s, h, e)]
    base = assemble(y, mode)
    nu = base.nu
    eq = [] if mode == "free" else [h]
    dual = [] if mode == "free" else [nu]
    if not interior:
        assert e.d[Z].low > 0 and e.d[Q].high < 0
        eq.append(e)
        dual.append(-(s.d[Z] + nu * h.d[Z]) * e.d[Z].inv())
    grad = s.d
    L = s.h
    for w, t in zip(dual, eq, strict=True):
        grad = add(grad, mul(t.d, w))
        L = [add(a, mul(b, w)) for a, b in zip(L, t.h, strict=True)]
    assert max(grad[W].high, grad[Q].high) < 0
    D = grad[W] * grad[Q].inv()
    # Differentiate the envelope along r. Determine the multiplier rates
    # from the original u,z stationarity equations, before eliminating z.
    v = tangent(base)
    dn = zero if mode == "free" else dot(base.dnu, v)
    de = zero if interior else -(dot(L[Z], v) + dn * h.d[Z]) * e.d[Z].inv()

    def slope(i):
        return dot(L[i], v) + dn * h.d[i] + de * e.d[i]

    dr = (slope(W) - D * slope(Q)) * grad[Q].inv()
    if not second:
        return D, dr
    # Bordered Hessian on the self-stress subspace, varying g.
    j = [0, 1, Z]
    q = [zero, zero, -D.inv(), zero, zero, one]
    mat = [[L[i][t] for t in j] + [b.d[i] for b in eq] for i in j]
    mat += [[b.d[i] for i in j] + [zero] * len(eq) for b in eq]
    rhs = [-dot(L[i], q) for i in j] + [-dot(b.d, q) for b in eq]
    for i, a in zip(j, inverse(mat)[:3], strict=True):
        q[i] = dot(a, rhs)

    def d2(a, b):
        return -quadratic(L, a, b) * grad[W].inv()

    diff = dr - D * D * d2(q, v)
    assert diff.low <= 0 <= diff.high
    return SimpleNamespace(D=D, dr=dr, B=D * D * D * d2(q, q) * c(1, 2), rr=d2(v, v))


def test(case):
    mode, leftedge, r, y = case
    D, dr = price(y[:5], mode)
    if mode == "active" and leftedge < cmin < r:
        print("Indeterminate sign cell", float(leftedge), float(r), flush=True)
        return 1
    sign = -1 if mode == "active" and r <= cmin else 1
    assert (sign * dr).low > 0, (mode, leftedge, r, D, dr)
    return 0


cmin = Fraction("-.391094526")
if __name__ == "__main__":
    for r, point, branches in [
        ("-.4", "inside", ["inside"]),
        ("-.3998693752", "T", ["inside", "active"]),
        ("-.392", "active", ["active"]),
        ("-.385334915", "U", ["active", "free"]),
        ("-.372359", "free", ["free"]),
        ("-.365", "free", ["free"]),
    ]:
        y, _ = solve(c(r), point)
        vals = []
        for mode in branches:
            a = price(y, mode, True)
            vals.append(a)
            print(
                point if len(branches) == 2 else r,
                mode,
                "D,Dr,B",
                *(t.endpoints(11) for t in (a.D, a.dr, a.B)),
                flush=True,
            )
        if len(vals) == 2:
            a, b = vals
            jump = b.rr - a.rr
            dg = (a.dr - b.dr) * (a.D * jump).inv()
            left, right = [rates(y, m, 1) for m in branches]
            dt = (left.ar - right.ar) * (left.a * jump).inv()
            print(
                point,
                "dg, dt for unit, reversal, DJ/2",
                *(
                    t.endpoints(11)
                    for t in (dg, dt, dg * left.a * (dg - dt).inv(), a.D * jump * c(1, 2))
                ),
            )
    leftedge, r = "-.391094528", "-.391094524"
    for x, sign in [(c(leftedge), -1), (c(r), 1), (cell(leftedge, r), 0)]:
        D, dr = price(solve(x, "active")[0], "active")
        print("Minimum bracket", sign, D.endpoints(11), dr.endpoints(11), flush=True)
        if sign:
            assert (dr * sign).low > 0
        else:
            assert c("1.497797111").high < D.low < D.high < c("1.497797112").low
    with ProcessPoolExecutor(max_workers=3) as pool:
        checks = list(pool.map(test, read(sys.argv[1])))
        assert sum(checks) == 1
        print(
            "Checked D derivative on",
            len(checks) - 1,
            "other cells. Curvature on the root cell is a separate check.",
        )
