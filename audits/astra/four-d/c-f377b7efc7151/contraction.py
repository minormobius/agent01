"""Independently expand and certify the four dual balances in series."""

from boxes import (
    box,
    cover,
    half,
    h,
    zero,
    a,
    b,
    k,
    frame,
    tip,
    positive,
    exit_tip,
    add,
    sub,
    mul,
    cross,
    dot,
    det,
)

weights = {
    (-1, -1): (-323, 445, -1000, -995, -1000, 820),
    (1, -1): (-925, 725, -1000, -1000, -1000, 10),
    (-1, 1): (-154, 73, -447, -513, -516, 1000),
    (1, 1): (-1, -259, -305, -172, -535, 1000),
}


def check(r, w, u, todo):
    c, o = frame(r, w)
    n = cross(b, c)
    if (r + 2 * h * c[2] * u + u * u).hi < 0:
        return []
    p = tip(c, o, -1)
    alt = tip(c, o, 1)
    H, R = cross(c, p), cross(p, o)
    assert dot(n, alt).hi < 0 and dot(n, cross(c, alt)).hi < 0
    assert dot(n, p).lo > 0 and dot(n, H).lo > 0
    assert det(H, R, p).lo > 0 and det(c, R, p).lo > 0 and det(H, c, p).lo > 0
    f = exit_tip(c, u)
    M = cross(sub(f, b), sub(c, b))
    pos = dict(U=zero, A=a, B=b, C=c)
    pending = []
    for i, j, v in todo:
        *bars, t = weights[i, j]
        assert t > 0
        # Assemble endpoints with opposite contributions for each bar.
        target = mul(p, -t * half) if v == "U" else mul(sub(p, c), t) if v == "C" else zero
        for (left, right), scale in zip(["UA", "UB", "UC", "AB", "BC"], bars, strict=True):
            target = add(
                target, mul(sub(pos[right], pos[left]), scale * ((v == right) - (v == left)))
            )
        try:
            if v in "AB":
                g = tip(sub(a, b), sub(f, b), i, True)
                J = cross(sub(a, b), g)
                ns = [cross(o, a), k, J] if v == "A" else [k, n, J, cross(g, sub(f, b)), M]
            elif v == "C":
                pc, fc = sub(p, c), sub(f, c)
                ell = tip(pc, fc, j)
                assert all(
                    any(z.lo > 0 or z.hi < 0 for z in sub(add(c, ell), q)) for q in [b, zero]
                )
                ns = [n, H, M, cross(ell, pc), cross(fc, ell)]
            else:
                ns = [cross(o, a), k, n, H, R]
            assert positive(target, ns)
        except AssertionError:
            pending.append((i, j, v))
    return pending


if __name__ == "__main__":
    domain = (box("-.4", "-.365", 1), box(".83", ".87", 2), box(0, 1, 3))
    # Prove each component for all branches sharing a cell. Only unresolved
    # components are passed to both children. The B tests need no w split.
    for part, scale in [("UA", (1, 1, 1)), ("B", (1, 0, 1)), ("C", (1, 1, 1))]:
        todo = [(i, j, v) for i, j in weights for v in part]
        print("Four balances", part, "cells", cover(domain, check, scale, todo), flush=True)
