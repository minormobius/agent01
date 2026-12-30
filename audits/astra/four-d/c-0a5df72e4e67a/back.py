"""The changed D tip and spin rates, with arbitrary-order face tests from the last audit."""

from itertools import product
from vec import (
    R,
    zero,
    a,
    b,
    k,
    h,
    cell,
    add,
    sub,
    dot,
    cross,
    mul,
    turn,
    common,
    tip_derivative,
    transport,
    link,
    tri_normal,
    frame,
)
from critical import faces, ok
from station import template

pairs = [
    (f, g)
    for f, g in product(faces, repeat=2)
    if not (set(f) & set(g) & set("UA")) and (f, g) != ("BED", "UBC")
]
assert len(pairs) + 94 + 1 == 576
jobs = [(f, g) for f, g in pairs if f != g and (f < g or set(f) & set(g))]
jobs.extend((f, f) for f in faces if f != "BDC")
jobs.extend([("A", "GBUORTJ"), ("U", "OABCSZP")])


def motion(r, w, v=None):
    o, c, _, n = frame(w, r)
    # Radial signs at B,C,D use only r.

    y, _, _, _, _, m, _ = template(r)
    d = sub(y[4], b)
    j = sub(c, b)
    s = turn(c, b, 10)
    p = sub(mul(o, R(".5")), cross(o, a))
    ell = turn(a, b, R(".85"))
    e = common(ell, d, -1)
    X = dict(
        U=zero,
        A=a,
        B=b,
        C=c,
        D=y[4],
        S=s,
        O=o,
        P=p,
        Z=common(s, p, -1),
        G=add(a, b),
        F=add(b, ell),
        E=add(b, e),
    )
    cp = tip_derivative(b, s, c, k, zero)
    jp = sub(cp, k)
    omega = (dot(m, add(k, transport(j, jp, d, 0))) - R(".625")) * 4 / 3
    dp = transport(j, jp, d, omega)
    lp = mul(cross(a, ell), R("1.5"))
    ep = tip_derivative(ell, d, e, lp, dp)
    V = dict.fromkeys(X, zero)
    V.update(B=k, C=cp, D=add(k, dp), G=k, F=add(k, lp), E=add(k, ep))
    if v is not None:
        assert all(dot(V[i], v[q]) > 0 for q, i in enumerate("BCD", 2))
    Q = add(o, mul(a, -R(".2")), mul(cross(o, a), R(1) / 16))
    deriv = add(cross(dp, j), cross(d, jp))
    accel = sub((R(0), -1 / h, R(0)), mul(Q, R(1) / 32))
    assert -deriv[2] - dot(m, accel) / 2 > R(".05")
    assert dot(n, X["D"]) > 0 and dot(m, b) < 0 and dot(m, e) < 0
    assert dot(m, V["C"]) > 0 and dot(m, V["D"]) > 0
    for code, u, z, r1, r3 in [
        ("AOUBGRTJ", 5, "-3.5", 3, R(".3")),
        ("CDBUSILV", 8, -3, 4, 0),
        ("DEBCIXYW", -8, 20, R("1.5"), 2),
    ]:
        first, mid, last = link(X, code, u, z, -1)
        center, i, _, _, j, a1, a2, a3 = code

        def spin(idx, y, s):
            return transport(sub(X[idx], X[center]), sub(V[idx], V[center]), y, s)

        dl = spin(i, first, r1)
        dr = spin(j, last, r3)
        V[a1] = add(V[center], dl)
        V[a3] = add(V[center], dr)
        V[a2] = add(V[center], tip_derivative(first, last, mid, dl, dr))
    return X, V, {f: tri_normal(X, f) for f in faces}, Q, None, None


def cover(i=0, n=1, j=0, m=1, pending=jobs):
    try:
        data = motion(cell("-.4", "-.365", i, n), cell(".83", ".87", j, m))
        pending = [(f, g) for f, g in pending if not ok(f, g, *data)]
        if not pending:
            return 1
    except AssertionError:
        if m * n >= 2**24:
            raise
    assert n * m < 2**24, pending[:2]
    if n > 5 * m and any(set(f + g) & set("OPZRT") for f, g in pending):
        return sum(cover(i, n, 2 * j + q, 2 * m, pending) for q in (0, 1))
    return sum(cover(2 * i + q, 2 * n, j, m, pending) for q in (0, 1))


if __name__ == "__main__":
    print("Backward motion, 576 orders, closed parameter cells", cover())
