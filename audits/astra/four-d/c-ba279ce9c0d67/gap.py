"""Uniform ODE and distance tests for the 24 faces of fifth.md."""

from itertools import product
from collections import Counter
from vec import (
    R,
    cell,
    frame,
    add,
    sub,
    mul,
    cross,
    dot,
    turn,
    common,
    tip_derivative,
    transport,
    tri_normal,
    link,
    topology,
    old,
    ext,
    extra,
    zero,
    a,
    b,
    h,
)
from planes import separate

faces = old + ext + extra
T = R(1) / 250
t = cell(0, T)
G = T * T
singular = ("UBC", "BDC")


def enclose(y0, field):
    # Exit barrier in the relative spoke, then interval refinements.
    val = tuple(x + R(0, ".008") for x in y0)
    for _ in range(4):
        d = field(val)
        assert all(abs(x) < 2 for x in d)
        val = add(y0, mul(d, t))
    return val, d


def bridge(y, p, q, dp, dq):
    return enclose(y, lambda v: tip_derivative(p, q, v, dp, dq))


def move(y, p, dp, spin):
    return enclose(y, lambda v: transport(p, dp, v, spin))


def model(r, w):
    o, c, e, n = frame(w, r)
    s = turn(c, b, -20)
    p = sub(mul(o, R(".5")), cross(o, a))
    f = (R(".5"), R(0), -h)
    m = common(f, mul(b, -1), 1)
    X = dict(
        U=zero,
        O=o,
        A=a,
        B=b,
        C=c,
        D=zero,
        S=s,
        P=p,
        Z=common(s, p, -1),
        F=add(b, f),
        E=add(b, m),
        G=add(b, a),
    )
    link(X, "AOUBGRTJ", R(17) / 20, 3, -1)
    I0, L0, v = link(X, "CDBUSILV", R("-1.5"), -5, 1)
    X0, Y0, W0 = link(X, "DEBCIXYW", 6, -10, 1)
    u = t * t / 4
    d = mul(sub(mul(e, u), mul(n, t)), 1 / (1 + u))
    dp = mul(sub(mul(sub(e, d), t / 2), n), 1 / (1 + u))
    m, mp = bridge(m, f, sub(d, b), zero, dp)
    i, ip = move(I0, sub(d, c), dp, 0)
    ell, lp = bridge(L0, i, v, ip, zero)
    x, xp = move(X0, sub(add(b, m), d), sub(mp, dp), R(".5"))
    w1, wp = move(W0, sub(add(c, i), d), sub(ip, dp), R("-.8"))
    y, yp = bridge(Y0, x, w1, xp, wp)
    X.update(D=d, E=add(b, m), I=add(c, i), L=add(c, ell), X=add(d, x), Y=add(d, y), W=add(d, w1))
    V = dict.fromkeys(X, zero)
    V.update(D=dp, E=mp, I=ip, L=lp, X=add(dp, xp), Y=add(dp, yp), W=add(dp, wp))
    # e.o is increasing in y, so use the endpoint. Keep the whole w box for N.o.
    assert e[1] * o[2] > e[2] * o[1] and dot(n, o) > 0
    assert dot(e, frame(R(".87"), r)[0]) < R("1.5")
    for j in "ASZP":
        assert dot(e, X[j]) < R("1.5") and dot(n, X[j]) > 0
    assert dot(n, a) > R(".3") and dot(n, X["G"]) > 0
    for j in "EIXYW":
        z = 4 * dot(n, X[j]) / 3
        assert z < 0 and z * (1 - u) + 2 * t * (R(".5") - dot(e, X[j]) / 3) < 0
    trans = add(e, mul(n, cell(0, ".01")))
    return (
        {j: add(y, mul(trans, t)) for j, y in X.items()},
        {j: add(y, trans) for j, y in V.items()},
        {j: tri_normal(X, j) for j in faces},
    )


def analytic(f, g):
    # Lower bound by the later horizontal or tilted plane.
    return ("U" in g and ("D" in f or f == "UBC")) or ("D" in g and ("U" in f or f == "BDC"))


def test(f, g, X, V, J):
    if f == g:
        return all(dot(J[f], V[i]) > T for i in f)
    joint = set(f) & set(g)
    if not joint:
        return separate((f, g), [(sub(X[j], X[i]), G) for i, j in product(f, g)])
    if len(joint) == 1:
        (k,) = joint
        return separate(
            (f, g),
            [(sub(X[k], X[i]), 0) for i in f if i != k]
            + [(sub(X[j], X[k]), 0) for j in g if j != k]
            + [(V[k], T)],
        )
    k = min(joint)
    (i,) = set(f) - joint
    (j,) = set(g) - joint
    if not any(v.abs_lower() > 0 for v in sub(X[i], X[j])):
        return False
    # Same sign on the two tip heights. For the ambiguous sign, one can use
    # either triangle at the same end of the time interval.
    return (
        (f not in singular and dot(J[f], sub(X[j], X[k])) > G)
        or (g not in singular and dot(J[g], sub(X[i], X[k])) < -G)
        or (g not in singular and all(dot(J[f], V[z]) > T for z in g))
        or (f not in singular and all(dot(J[g], V[z]) > T for z in f))
    )


def cover(w, jobs, i=0, n=1):
    try:
        data = model(cell("-.4", "-.365", i, n), w)
    except AssertionError:
        if n >= 8192:
            raise
    else:
        jobs = [(f, g) for f, g in jobs if not test(f, g, *data)]
        if not jobs:
            return 1
        assert n < 8192, (w, i, n, jobs[:4])
    return cover(w, jobs, 2 * i, 2 * n) + cover(w, jobs, 2 * i + 1, 2 * n)


if __name__ == "__main__":
    topology(faces, "SZPORTJGFEXYWILV", dict.fromkeys("UBACD", 7))
    jobs = [(f, g) for f, g in product(faces, repeat=2) if not analytic(f, g)]
    tally = Counter(len(set(f) & set(g)) for f, g in jobs)
    assert len(jobs) == 464 and tally[3] == 22
    print(
        "112 ordered pairs by the two planes. Remaining pairs by 0,1,2,3 common vertices",
        *(tally[i] for i in range(4)),
        flush=True,
    )
    for j in range(4):
        print(
            "w quarter",
            j + 1,
            cover(cell(".83", ".87", j, 4), jobs),
            "terminal r cells, all times and slopes pass",
            flush=True,
        )
