"""Shut obstruction. Use the prior rigid/hinge split and signed maximal minors."""

from sys import argv
from itertools import combinations_with_replacement
from boxes import (
    a,
    b,
    k,
    h,
    half,
    rat,
    zero,
    add,
    sub,
    cross,
    dot,
    mul,
    tip,
    exit_tip,
    frame,
    velocity,
    unit,
    box,
    cover,
    literals,
)
from reference import band, solve_by_minors, plusrow


def forces(r, w, u, case):
    cap, keys, j = case
    c, o = frame(r, w)
    n = cross(b, c)
    p = tip(c, o, -1)
    H, R, N0 = cross(c, p), cross(p, o), cross(o, a)
    f = exit_tip(c, u)
    x, d = sub(a, b), sub(f, b)
    g = tip(x, d, -1)
    J, K, M = cross(x, g), cross(g, d), cross(d, sub(c, b))

    def rigid(z):
        out = []
        for i in range(6):
            D, Y, Z, alpha, beta, gamma = [rat(int(j == i)) for j in range(6)]
            omega = ((gamma - (beta + Z) * half) * h.inv(), beta - Z, Y - alpha)
            out.append(add((-D, alpha, beta), cross(omega, z)))
        return out

    def row(normal, v):
        return tuple(dot(normal, q) for q in v)

    U, A, B, C, Vo, P, G = [rigid(t) for t in (zero, a, b, c, o, p, add(b, g))]
    rows = {
        "a": row(N0, A),
        "u": row(N0, U),
        "h": row(H, U),
        "r": row(R, U),
        "z": row(k, A),
        "j": row(J, A),
        "k": row(K, B),
        "m": row(M, B),
    }
    # Only differentiate residual turns. Common rigid motions at the
    # dependent tip already solve all the linearized bar equations.
    turn = cross(a, o)
    strain = mul(sub(c, mul(b, 2)), rat(2, 3))

    def at_p(do, dz):
        return dot(R, velocity(o, c, p, do, dz))

    ps, zs = at_p(zero, n), dot(H, n)
    assert ps.hi < 0 and zs.lo > 0
    s0 = plusrow(row(H, C), row(R, P), zs, ps)
    st = -zs * ps.inv() * at_p(turn, zero)
    assert (dot(H, strain) - zs * ps.inv() * at_p(zero, strain)).hi < 0
    rows["Q"] = plusrow(s0, row(N0, Vo), st, dot(N0, turn))
    rows["T"] = plusrow(s0, row(R, Vo), st, dot(R, turn))
    if j:
        pc, fc = sub(p, c), sub(f, c)
        L = cross(fc, tip(pc, fc, j))
        if j < 0:
            rows["e"] = plusrow(row(H, C), row(L, C), dot(H, n), dot(L, n))
        else:

            def at_f(dg, de):
                return dot(K, velocity(g, sub(c, b), d, dg, de))

            fq, gq = at_f(J, zero), dot(K, J)
            fv = at_f(zero, n)
            assert fv.hi < 0
            aux = plusrow(row(K, G), row(K, rigid(f)), gq, fq)
            rows["e"] = plusrow(row(L, C), aux, dot(L, n), -gq * fq.inv() * fv)
    target = tuple(map(rat, [0, 0, 0, 0, 0, -1]))
    if cap:
        slope = rat(max(-cap, 0), 1000)
        top = 2 * (o[1] + slope * o[2]) if cap < 0 else rat(cap, 100)
        target = (top, rat(-1), -slope, *zero)
    for choice in keys.split():
        try:
            solve_by_minors([rows[t] for t in choice], target)
            return
        except AssertionError:
            continue
    raise AssertionError(keys)


def angles(r, w, u, cap):
    c, o = frame(r, w)
    ell = sub(o, a)
    bp = sub(b, a)
    g = add(bp, tip(mul(bp, -1), sub(exit_tip(c, u), b), -1))
    j = cross(g, bp)
    lg = dot(ell, g)
    assert lg.lo * 2 > unit and lg.hi * 100 < 86 * unit and j[0].hi < 0 and dot(ell, j).lo > 0
    pole = cap < 0
    y, z = ell[1:]
    p = 2 * (y + rat(55, 1000) * z) if pole else rat(cap, 100)
    assert (2 * h - p).lo > 0
    v0 = mul(a, -1)
    v1 = (-rat(1), p, rat(0))
    v2 = mul(ell, 2) if pole else (-rat(1), p, p * z * y.inv())
    edge = cross(ell, g)
    for v in (v0, v1, v2):
        assert dot(j, v).lo > 0
        if not pole or v is not v2:
            assert dot(cross(bp, ell), v).hi < 0
    a0 = dot(edge, v1)
    assert a0.lo > 0

    def cut(v):
        z = dot(edge, v)
        assert z.hi < 0
        # positive rescaling is immaterial
        return add(mul(v, a0), mul(v1, -z))

    i0 = cut(v0)
    i2 = v2 if pole else cut(v2)
    # Bound the polar difference by two quadratics. For the azimuth
    # use convexity of norm on each of two cones.
    m = mul(add(v1, i2 if pole else mul(i2, (dot(edge, sub(v1, v2))).inv())), half)
    k = rat(865, 1000)
    for side in [v1, i2]:
        for d, e in combinations_with_replacement((side, m, i0), 2):
            l1, l2 = dot(d, ell), dot(e, ell)
            g1, g2 = dot(d, g), dot(e, g)
            a1 = dot(d, e)
            mix = l1 * g2 + l2 * g1
            assert (2 * k * a1 - mix).lo > 0
            assert (l1 * l2 + g1 * g2 - k * mix - (1 - k * k) * a1).lo > 0
            if pole and d is v2 and e is v2:
                continue

            def loss(d, e):
                return dot(edge, d) * dot(e, e).sqrt()

            assert (2 * lg * a1 - mix - loss(d, e) - loss(e, d)).lo > 0


if __name__ == "__main__":
    parts = literals(argv[1], "BANDS")
    assert [(a, b, j, k) for a, b, j, k, _ in parts] == [
        (327, 342, -1, 0),
        (327, 342, 1, -55),
        (342, 348, 0, 140),
        (348, 400, 0, 132),
        (400, 420, 0, 122),
        (420, 500, 0, 100),
        (500, 690, 0, 0),
        (690, 1000, 0, 0),
    ]
    for lo, hi, j, cap, keys in parts:
        domain = (box("-.37235901", "-.37235899", 2), box(".860445", ".870", 3), band(lo, hi))
        print(
            "Band",
            lo,
            hi,
            j,
            "minors",
            cover(domain, forces, (1, 1, 1), (cap, keys, j)),
            "angles",
            cover(domain, angles, (1, 1, 1), cap) if cap else "-",
            flush=True,
        )
