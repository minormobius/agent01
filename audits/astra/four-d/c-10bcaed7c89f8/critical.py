"""Independent enclosures for the threshold band in tangent. No draft imports."""

from itertools import product
from collections import Counter
from vec import (
    R,
    cell,
    frame,
    a,
    b,
    k,
    h,
    zero,
    add,
    sub,
    dot,
    cross,
    det,
    mul,
    common,
    turn,
    norm2,
    tip_derivative,
    transport,
    link,
    tri_normal,
    topology,
    old,
    ext,
    extra,
)
from planes import separate

T = R("1e-5")
t = cell(0, T)
still = "UOASZP"
faces = old + ext + extra


def bound(init, rhs):
    # Invariant tube by first exit, then refine by integration.
    enclosure = tuple(v + R(0, "0.00012") for v in init)
    for j in range(3):
        speed = rhs(enclosure)
        assert all(abs(u) < 12 for u in speed)
        enclosure = add(init, mul(speed, t))
    return enclosure, speed


def tip(y, p, q, dp, dq):
    return bound(y, lambda z: tip_derivative(p, q, z, dp, dq))


def spin(y, p, dp, w):
    return bound(y, lambda z: transport(p, dp, z, w))


def axial(y, rate):
    # Use the two closed-form rotations about a.
    ang = t * rate
    z = add(mul(a, R(".5")), mul(sub(y, mul(a, R(".5"))), ang.cos()), mul(cross(a, y), ang.sin()))
    return z, mul(cross(a, z), rate)


def model(w, r):
    o, c, e, n = frame(w, r)
    tau = c[2] / (2 * n[2])
    x = 1 / ((1 + tau * tau).sqrt() + tau) - cell(0, ".0001")
    assert x > 0
    d = sub(mul(add(e, mul(n, 2 * x)), 1 / (1 + x * x)), b)
    s = turn(c, b, 10)
    p = sub(mul(o, R(".5")), cross(o, a))
    ell = turn(a, b, ".85")
    m = common(ell, d, -1)
    X = dict(
        U=zero,
        A=a,
        O=o,
        B=b,
        C=c,
        S=s,
        P=p,
        Z=common(s, p, -1),
        D=add(b, d),
        G=add(b, a),
        F=add(b, ell),
        E=add(b, m),
    )
    rows = [
        (key, link(X, key, u, v, -1), R(i), R(j))
        for key, u, v, i, j in [
            ("AOUBGRTJ", 5, "-3.5", 3, ".3"),
            ("CDBUSILV", 8, -3, 4, 0),
            ("DEBCIXYW", -8, -15, "1.5", 2),
        ]
    ]
    V = dict.fromkeys(X, zero)
    j = sub(c, b)
    cp = tip_derivative(b, s, c, k, zero)
    M = cross(d, j)
    rho = R(".5") - h * c[2] / (1 - c[2] * c[2]).sqrt()
    target = dot(M, cp) * rho / 2
    omega = (dot(M, add(k, transport(j, sub(cp, k), d, 0))) - target) * 4 / 3
    B, bt = axial(b, 1 / h)
    C, ct = tip(c, B, s, bt, zero)
    J, jt = sub(C, B), sub(ct, bt)
    D, dt = spin(d, J, jt, omega)
    F, ft = axial(ell, R(".25"))
    E, et = tip(m, F, D, ft, dt)
    X.update(B=B, C=C, D=add(B, D), G=add(B, a), F=add(B, F), E=add(B, E))
    V.update(B=bt, C=ct, D=add(bt, dt), G=bt, F=add(bt, ft), E=add(bt, et))
    for code, (ell, m, r), u, v in rows:
        o, r1, _, _, r3, i1, i2, i3 = code

        def advance(y, i, rate):
            return spin(y, sub(X[i], X[o]), sub(V[i], V[o]), rate)

        A, at = advance(ell, r1, u)
        Z, zt = advance(r, r3, v)
        Y, yt = tip(m, A, Z, at, zt)
        for i, pos, vel in [(i1, A, at), (i2, Y, yt), (i3, Z, zt)]:
            X[i] = add(X[o], pos)
            V[i] = add(V[o], vel)
    Q = add(X["O"], mul(a, -R(".2")), mul(cross(X["O"], a), R(1) / 16))
    assert norm2(Q) < 1
    H = {f: tri_normal(X, f) for f in faces}
    X = {i: add(z, mul(Q, t * t / 8)) for i, z in X.items()}
    V = {i: add(z, mul(Q, t / 4)) for i, z in V.items()}
    assert all(norm2(z) < 64**2 for z in V.values())
    return (
        X,
        V,
        H,
        Q,
        add(cross(dt, J), cross(D, jt))[2],
        add(mul(cross(a, bt), 1 / h), mul(Q, R(".25"))),
    )


def ok(f, g, X, V, H, Q, mz, bb):
    def rays(p, F):
        return [sub(X[i], X[p]) for i in F if i != p]

    if f == g:
        n = H[f]
        if f == "UOA":
            return True  # n.Q = h^2/16 exactly
        if f == "BDC":
            return (
                mz > 0
                and dot(n, bb) > R(1) / 16
                and dot(n, sub(X["U"], X["B"])) > T * T
                and dot(n, sub(X["B"], X["E"])) > T * T
                and all(dot(n, V[j]) > T for j in "CD")
            )
        return all(dot(n, Q) > R(3) / 64 if i in still else dot(n, V[i]) > T for i in f)
    if len(f) == 1:
        seq = rays(f, g)
        signs = [det(seq[0], r, Q) for r in seq[1:]]
        i = 2 if f == "U" else 3
        return all(z > 0 for z in signs[:i]) and all(z < 0 for z in signs[i:])
    shared = set(f) & set(g)
    if not shared:
        return separate((f, g), [(sub(X[j], X[i]), T * T) for i, j in product(f, g)])
    p = min(shared)
    if len(shared) == 1:
        rows = [(u, 0) for u in rays(p, g)] + [(mul(u, -1), 0) for u in rays(p, f)]
        return separate((f, g), rows + ([(Q, R(1) / 16)] if p in still else [(V[p], T)]))
    (i,) = set(f) - shared
    (j,) = set(g) - shared
    return norm2(sub(X[i], X[j])) > 0 and (
        dot(H[f], sub(X[j], X[p])) > T * T or dot(H[g], sub(X[p], X[i])) > T * T
    )


def cover(jobs, i=0, n=1, j=0, m=1):
    try:
        data = model(cell(".83", ".87", i, n), cell("-.4", "-.365", j, m))
    except AssertionError:
        if n * m > 2**26:
            raise
    else:
        jobs = [(f, g) for f, g in jobs if not ok(f, g, *data)]
        if not jobs:
            return 1
    assert n * m <= 2**26, (i, n, j, m, jobs[:3])
    if m > 6 * n and any(set(f + g) & set("OPZRT") for f, g in jobs):
        return sum(cover(jobs, 2 * i + k, 2 * n, j, m) for k in range(2))
    return sum(cover(jobs, i, n, 2 * j + k, 2 * m) for k in range(2))


if __name__ == "__main__":
    topology(faces, "SZPORTJGFEXYWILV", dict.fromkeys("UABCD", 7))
    pairs = [
        (f, g)
        for f, g in product(faces, repeat=2)
        if not (set(f) & set(g) & set("UA")) and (f, g) != ("BED", "UBC")
    ]
    counts = Counter(len(set(f) & set(g)) for f, g in pairs)
    print(
        "Outside graphs and BED to UBC, ordered pairs by 0,1,2,3 shared corners",
        *[counts[k] for k in range(4)],
        flush=True,
    )
    assert len(pairs) + 94 + 1 == 576
    jobs = [(f, g) for f, g in pairs if f != g and (f < g or set(f) & set(g))]
    jobs += [(f, f) for f in faces] + [("U", "OABCSZP"), ("A", "GBUORTJ")]
    print("Threshold band, full time interval, closed cells", cover(jobs))
