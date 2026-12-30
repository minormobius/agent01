"""Check the narrow box by full minors, with rigid and hinge rates separated."""

from sys import argv
from itertools import combinations
from fractions import Fraction as F
from boxes import (
    unit,
    box,
    cover,
    literals,
    rat,
    half,
    h,
    a,
    b,
    k,
    zero,
    frame,
    tip,
    velocity,
    positive,
    exit_tip,
    add,
    sub,
    mul,
    cross,
    dot,
    det,
    norm2,
)

rlo, rhi, wlo, whi = "-.37239", "-.37233", ".86330", ".86336"
RB = box(rlo, rhi, 2)
WB = box(wlo, whi, 3)


def old(path):
    rows = literals(path, "POINTS")
    o, A, B, c = [
        tuple(
            box(F(x - 2 * 10**6, 10**15), F(x + 2 * 10**6, 10**15)) for x in sub(rows[i], rows[2])
        )
        for i in (0, 1, 3, 4)
    ]
    for z, lo, hi in [(dot(A, c), rlo, rhi), (dot(o, B), wlo, whi)]:
        assert unit * F(lo) < z.lo < z.hi < unit * F(hi)
        print(
            "Reference in",
            lo,
            hi,
            "outward 1e-9 endpoints",
            z.lo * 10**9 // unit,
            -(-z.hi * 10**9 // unit),
        )
    _, o = frame(RB, WB)
    assert (1000 * o[2] - 703 * o[1]).lo > 0 and (705 * o[1] - 1000 * o[2]).lo > 0


def contact(u, r, sign):
    c, _ = frame(r, WB)
    n = cross(b, c)
    if (r + 2 * h * c[2] * u + u * u).hi < 0:
        return
    x = sub(a, b)
    g = tip(x, sub(exit_tip(c, u), b), sign, True)
    assert positive(n, [x, g, b])


def solve_by_minors(rows, target):
    # For rows[0:6], -target, the signed maximal minors span
    # the left kernel. Every entry must be nonzero with a common sign.
    mat = rows + [mul(target, -1)]
    d = {(): rat(1)}
    for j in range(6):
        nxt = {}
        for key in combinations(range(7), j + 1):
            nxt[key] = sum(
                (-1) ** (i + j) * mat[m][j] * d[key[:i] + key[i + 1 :]] for i, m in enumerate(key)
            )
        d = nxt
    co = [(-1) ** i * z for i, z in enumerate(d.values())]
    assert all(v.lo > 0 for v in co) or all(v.hi < 0 for v in co)


def plusrow(f, g, x, y):
    assert x.lo > 0 and y.hi < 0
    # f + positive multiple of g cancels the free variable
    return add(f, mul(g, -x * y.inv()))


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
    target = (
        tuple(map(rat, [0, 0, 0, 0, 0, -1]))
        if cap == 0
        else (rat(cap, 100), rat(-1), *([rat(0)] * 4))
    )
    solve_by_minors([rows[t] for t in keys], target)


def angle(u, Y, t, _):
    c, o = frame(box(rlo, rhi), box(wlo, whi))
    x = sub(a, b)
    g = sub(add(b, tip(x, sub(exit_tip(c, u), b), -1)), a)
    ell = sub(o, a)
    J = cross(g, sub(b, a))
    d = (-rat(1), Y, Y * t)
    lg = dot(ell, g)
    assert lg.lo * 2 > unit and lg.hi * 100 < 86 * unit
    assert J[0].hi < 0 and dot(J, ell).lo > 0 and dot(J, d).lo > 0 and det(sub(b, a), ell, d).hi < 0
    z = det(ell, g, d)
    if z.hi < 0:
        return
    assert Y.lo > 0 and t.hi * 1000 < 703 * unit
    D = norm2(d)
    L, G = dot(d, ell), dot(d, g)
    P = D * lg - L * G
    assert (69 * P - 100 * z * D.sqrt()).lo > 0
    # Compare to the squared bound on the cosine of the polar difference.
    bound = rat(865, 1000)
    assert (bound * D - L * G).lo > 0
    assert (L * L + G * G - 2 * bound * L * G - (1 - bound * bound) * D).lo > 0


def band(lo, hi):
    return box(F(lo, 1000), F(hi, 1000), 1)


if __name__ == "__main__":
    old(argv[1])
    for sign, hi in [(1, 1000), (-1, 327)]:
        print("Contact", sign, cover((band(0, hi), RB), contact, (1, 1), sign), flush=True)
    for lo, hi, cap, keys, j in [
        (327, 333, 0, "uazhke", -1),
        (327, 333, 0, "uahkQe", 1),
        (333, 351, 130, "uahkmQ", 0),
        (351, 360, 130, "uahjkQ", 0),
        (360, 400, 120, "uahkQT", 0),
        (400, 430, 114, "uajkQT", 0),
        (430, 500, 85, "uarkQT", 0),
        (500, 690, 0, "uazhkT", 0),
        (690, 1000, 0, "uazjmT", 0),
    ]:
        print(
            "Signed minors",
            keys,
            cover((RB, WB, band(lo, hi)), forces, (1, 1, 1), (cap, keys, j)),
            flush=True,
        )
    assert 82**2 * (100**2 + 69**2) < 100**4 and 865**2 < 750000 and 68**2 < 5000
    for lo, hi, cap in [(333, 360, 130), (360, 400, 120), (400, 430, 114), (430, 500, 85)]:
        print(
            "Angles",
            lo,
            hi,
            cover((band(lo, hi), box(0, F(cap, 100), 2), box(0, ".705", 3)), angle, (10, 1, 1)),
            flush=True,
        )
