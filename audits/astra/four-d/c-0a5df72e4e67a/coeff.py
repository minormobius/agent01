"""The critical curve with its r derivative, using a matrix quadratic form."""

from sys import argv
from station import (
    col,
    flatten,
    parts,
    stress,
    psi,
    interval,
    template,
    newton,
    certify,
    deriv,
    original,
)
from vec import R, zero, a, b, h, sub, dot, cross, cell, frame, k


def bilinear(p, A, q):
    return (p.transpose() * A * q)[0, 0]


def slopes(v):
    x, y, z = v
    assert x > 0 and y < 0 and z < 0
    assert x + R(".42") * y < 0 and x + R(".13") * z < 0 and x + R(".32") * y + R(".03") * z < 0


def solve(r, rad=None):
    y, dy, _, L, dL, m, _ = template(r)
    mid = template(r.mid())[0]
    center = newton(mid)
    width = rad or max(R("1e-10"), 10 * r.rad())
    x = certify(y, center, rad=width, linear=(mid, [(dy, r - r.mid())]))
    assert all(t > 0 for t in x[22:27])
    # The zero-radius root is forced since Psi vanishes on the template
    # and stays strictly increasing along v throughout the certified box.
    seg = [tuple(t + cell(0, 1) * x[27] * w for t, w in zip(p, v)) for p, v in zip(y, parts(x))]
    assert dot(psi(seg)[1].entries(), x[:15]) > 0
    x[27] = R(0)
    dx = deriv(y, x, dy)
    lam = sum(x[22:27]) / L
    dlam = (sum(dx[22:27]) - dL * lam) / L
    dm = sub(cross(sub(y[4], b), dy[3]), cross(sub(y[3], b), dy[4]))
    p = col(flatten([zero] * 4 + [m]))
    dp = col(flatten([zero] * 4 + [dm])) * lam + p * dlam
    p = p * lam
    u = col(x[:15]) + p
    du = col(dx[:15]) + dp
    Z, dZ = stress(x), stress(dx)
    _, _, H, dH = psi(y, dy)
    Q = Z - H
    beta = (bilinear(u, Q, u) - bilinear(p, Z, p)) / (2 * L)
    dbeta = (
        bilinear(du, Q, u)
        - bilinear(dp, Z, p)
        + (bilinear(u, dZ - dH, u) - bilinear(p, dZ, p)) / 2
        - beta * dL
    ) / L
    return lam, beta, dlam, dbeta, parts(x)


def check(r):
    lam, beta, dl, db, v = solve(r)
    from back import motion

    motion(r, R(".85"), v)
    assert dl < 0 and db < 0, (dl, db)
    o, c, _, n = frame(cell(".83", ".87"), r)
    for j in range(16):
        o = frame(cell(".83", ".87", j, 16), r)[0]
        al, be = dot(o, v[0]), dot(sub(o, a), v[1])
        assert al * al - al * be + be * be < h * h
    assert dot(k, v[2]) > 0 and dot(n, v[3]) > 0 and dot(template(r)[5], v[4]) < 0
    return v


def sweep(i, n):
    r = cell("-.4", "-.365", i, n)
    try:
        check(r)
        return 1
    except (AssertionError, ZeroDivisionError):
        if n >= 32768:
            raise
        return sweep(2 * i, 2 * n) + sweep(2 * i + 1, 2 * n)


if __name__ == "__main__":
    U, A, B, C, D, old_o = original(argv[1])
    ref = dot(sub(A, U), sub(C, U))
    for r, lb, ub, lo, hi in [
        (R("-.4"), "3.45878", "3.45880", "1.945244", "1.945245"),
        (R("-.365"), "3.42971", "3.42973", "1.840367", "1.840368"),
        (ref, "3.43616", "3.43618", "1.862214", "1.862218"),
    ]:
        lam, beta, *_ = solve(r)
        print("lambda, beta (units 1e-12)", interval(lam, 12), interval(beta, 12), flush=True)
        assert R(lb) < lam < R(ub) and R(lo) < beta < R(hi)
    slopes(solve(cell("-.37239", "-.37233"))[-1][0])
    print(
        "Both coefficients strictly decreasing, positive ball weights, O slack, cells",
        sum(sweep(i, 256) for i in range(256)),
    )
