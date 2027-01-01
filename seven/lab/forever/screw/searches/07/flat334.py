"""Outward checks for the 334 flat reversal. Python 3.10+, standard library."""

from collections import Counter
from math import isqrt

from fourchain import cross, dot, minus, plus
from neighbor import SCALE, I, h, half, point, q, span, split
from shut import mul


def impossible(rows):
    # R,K >= 0. Eliminate the free f component.
    return all(
        orthant([(x.hi, y.hi if sign > 0 else -y.lo, z.hi) for x, y, z in rows])
        for sign in (1, -1)
    )


def orthant(rows):
    # All coordinates nonnegative. Drop f or cancel it by a positive combination.
    if not any(y < 0 for _, y, _ in rows):
        return False
    cuts = [(i, k) for i, j, k in rows if j <= 0]
    for i, j, k in rows:
        if j <= 0:
            continue
        for x, y, z in rows:
            if y < 0:
                cuts.append((j * x - y * i, j * z - y * k))
    return any(u < 0 and v < 0 for u, v in cuts) or any(
        u < 0 and z < 0 and u * z > v * x
        for u, v in cuts
        for x, z in cuts
        if v >= 0 and x >= 0
    )


root2 = point(2).sqrt()


def cell(r, t, side):
    if (1 + t * t).lo <= 0:
        return
    w = (1 + t * t).reciprocal()
    c = 1 - 2 * w
    d = 2 * t * w
    s = (1 - r * r).sqrt()
    u = ((3 * r - 1) * q(1, 4), h * half * (1 + r), h * s)
    v = (-half, h * c, h * d)
    g = dot(u, v)
    if g.hi < -half.hi:
        return "absent"
    if g.lo <= -SCALE or g.hi >= SCALE:
        return
    # In the left-handed i,f,k system cross(v,u) represents physical u × v.
    # Use both M branches. Clamp the radicand only on the feasible part g >= -1/2.
    T = half * (1 + g).reciprocal()
    V2 = (g + half) * (1 - g).reciprocal()
    V = (
        side
        * I(isqrt(max(V2.lo, 0) * SCALE), isqrt(V2.hi * SCALE) + 1)
        * (1 + g).reciprocal()
    )
    base = mul(cross(v, u), T)
    m = plus(base, mul(minus(v, mul(u, g)), V))
    n = plus(base, mul(minus(u, mul(v, g)), V))
    rows = [(-h * s, -half * s, r), m, n, (point(0), d, -c)]
    # The rim and y cuts need J >= T at B. The last cone row needs J = R/2.
    if t.lo >= -SCALE // 4:
        C = (c + 2 * root2 * d) * q(1, 3)
        D = (d - 2 * root2 * c) * q(1, 3)
        L = h * (n[1] * C + n[2] * D)
        if n[0].hi < 0:
            if (3 * n[0] + 4 * L).hi < 0:
                return "rim"
            if D.lo > 0 and C.lo > 0 and (3 * n[0] + 2 * L).hi < 0:
                return "y"
        if t.lo > 0:
            rows.append((h * h, -h * c, -h * d))
    if impossible(rows):
        return "cone"


def cover(r, t, side, depth=0):
    reason = cell(r, t, side)
    if reason:
        return Counter([reason])
    if depth >= 42:
        raise AssertionError((r.lo, r.hi, t.lo, t.hi, side))
    if 5 * (r.hi - r.lo) > t.hi - t.lo:
        children = [(v, t) for v in split(r)]
    else:
        children = [(r, v) for v in split(t)]
    return sum((cover(*v, side, depth + 1) for v in children), Counter())


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    for sign in (1, -1):
        print(
            "334 flat, branch",
            sign,
            cover(span(point(0), q(1, 3)), span(point(-1), root2), sign),
            flush=True,
        )
