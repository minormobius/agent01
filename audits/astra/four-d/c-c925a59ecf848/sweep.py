"""Separate branch coverings with overlapping transition intervals."""

from fractions import Fraction as F
from curve import U, T, W, R, Z, solve, dot, inverse, c, one, zero, assemble
from tube import cell
from boxes import det
from concurrent.futures import ProcessPoolExecutor
import sys
import json


def tangent(g, idx=R):
    v = [zero] * 6
    v[idx] = one
    if g.ix == [U, T, W] and g.nu.size:
        # Eliminate dw by the tangent Lagrangian, then use H and S_t.
        v[W] = -g.a[idx] * g.a[W].inv()
        v[U] = -dot(g.h.d, v) * g.h.d[U].inv()
        v[T] = -dot(g.p.h[T], v) * g.p.h[T][T].inv()
        return v
    for i, row in zip(g.ix, inverse(g.J), strict=True):
        v[i] = -dot(row, [x[idx] for x in g.D])
    return v


def quadratic(H, u, v):
    return dot(u, [dot(x, v) for x in H])


def verify(y, g, mode):
    v = tangent(g)
    k = v[W]
    k2 = -quadratic(g.L, v, v) * g.a[W].inv()
    assert k.low > 0 and k2.high < 0, ("bending", k, k2)
    assert g.a[W].high < 0
    M = g.L
    if mode == "inside":
        assert g.nu.low > 0 and v[Z].high < 0, ("inside", g.nu, v[Z])
        ij = [U, T, Z]
        A = [[M[i][j] - 10**6 * g.h.d[i] * g.h.d[j] for j in ij] for i in ij]
        assert det(*A).high < 0, ("H3", det(*A))
    else:
        A = M
        if mode == "free" and g.h.v.low <= 0:
            assert dot(g.h.d, v).low > 0 and y[R].high < c("-.3852").low, (
                "free",
                g.h.v,
                dot(g.h.d, v),
            )
        if mode == "active":
            assert g.h.d[U].high < 0
            if g.nu.low <= 0:
                assert dot(g.p.h[U], v).high < 0 and y[R].low > c("-.386").high, (
                    "active",
                    g.nu,
                    dot(g.p.h[U], v),
                )
            if y[R].low < c("-.39984").high:
                b = assemble(y, "inside")
                dq = dot(b.L[Z], v) + dot(g.dnu, v) * b.h.d[Z]
                assert dq.high < 0, ("slope at T", dq)
            else:
                assert bsign(y, g), ("A cost", y)
    assert A[0][0].high < 0 and (A[0][0] * A[1][1] - A[0][1] * A[0][1]).low > 0, (
        "H2",
        A[0][0],
        A[1][1],
    )
    return k, k2


def bsign(y, g):
    return assemble(y, "inside").a[Z].high < 0


def part(a, b, n, mode):
    left = F(a, 10**6)
    step = F(b - a, 10**6 * n)
    return [(left + i * step, left + (i + 1) * step, mode) for i in range(n)]


segments = (
    part(-400000, -399840, 2, "inside")
    + part(-399920, -399840, 1, "active")
    + part(-399840, -396000, 8, "active")
    + part(-396000, -388000, 12, "active")
    + part(-388000, -385350, 6, "active")
    + part(-385350, -385320, 1, "active")
    + part(-385350, -385320, 1, "free")
    + part(-385320, -372600, 16, "free")
    + part(-372600, -372350, 1, "free")
    + part(-372350, -365000, 9, "free")
)


def check(arg):
    a, b, mode = arg
    try:
        y, g = solve(cell(a, b), mode, "1e-13", 6 if mode == "active" else 5)
        k, k2 = verify(y, g, mode)
        return [dict(mode=mode, a=str(a), b=str(b), data=[(v.c, v.e) for v in [*y, k, k2]])]
    except AssertionError as e:
        if b - a < F(1, 100000):
            raise AssertionError((a, b, mode, e)) from e
        return check((a, (a + b) / 2, mode)) + check(((a + b) / 2, b, mode))


if __name__ == "__main__":
    with ProcessPoolExecutor(max_workers=3) as pool, open(sys.argv[1], "w") as out:
        for m in pool.map(check, segments):
            for row in m:
                print(json.dumps(row), file=out, flush=True)
            print(m[0]["mode"], m[0]["a"], len(m), flush=True)


def read(path):
    from tube import P

    for line in open(path):
        d = json.loads(line)
        yield d["mode"], F(d["a"]), F(d["b"]), [P(tuple(v), e) for v, e in d["data"]]
