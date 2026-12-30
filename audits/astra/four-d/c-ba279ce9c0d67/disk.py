"""Four-star disk. Rebuild the constructions from the stated angles and angular rates."""

from itertools import combinations, product
from vec import (
    cell,
    R,
    h,
    a,
    b,
    k,
    zero,
    W,
    turn,
    common,
    sub,
    add,
    mul,
    dot,
    cross,
    det,
    frame,
    link,
    transport,
    tip_derivative,
    tri_normal,
    topology,
    ring,
    old,
    ext,
    rim,
)
from planes import separate, proposals
import sys

front = (R("1.5"), -4, -1)
last = (R("-.8"), R("-1.5"), 1)
middle = (R("1.25"), R("-2.5"), 1)
cases = [
    ("tangent", 0, 0, front),
    ("shut", 0, 0, last),
    ("single", ".65", "1.5", front),
    ("upper", ".35", ".8", front),
    ("upper", 0, ".35", (5, -7, -1)),
    ("west", 0, R(1) / 3, (R(".7"), -2, 1)),
    ("west", R(1) / 3, 1, middle),
    ("east", ".8", 1, middle),
    ("east", ".25", ".8", (-1, -2, -1)),
    ("east", 0, ".25", last),
]
faces = old + ext
allpairs = [(x, y) for x, y in combinations(faces, 2) if y in ext]
edges = [a + b for a, b in ring(rim)]
boundary = [(x, y) for x, y in combinations(edges, 2) if not set(x) & set(y)]


def fill(X, V, row, spokes, rates):
    center = row[0]
    A, M, B = spokes

    def end(index, y, omega):
        i = row[index]
        return transport(sub(X[i], X[center]), sub(V[i], V[center]), y, R(omega))

    dA = end(1, A, rates[0])
    dB = end(4, B, rates[1])
    dM = tip_derivative(A, B, M, dA, dB)
    for i, t in zip(row[5:], (dA, dM, dB), strict=True):
        V[i] = add(V[center], t)


def build(mode, variant, r, w, x):
    o, c, e, n = frame(w, r)
    other = mode in ("west", "east", "shut")
    end = mode in ("east", "shut")
    s = turn(c, b, -20 if other else 10)
    p = sub(mul(o, R(".5")), cross(o, a))
    z = common(s, p, -1)
    F = turn(a, b, -1 if end else (R("-.5") if other else R(".85")))
    # d-b in the B frame
    if mode in ("upper", "tangent"):
        tau = c[2] / (2 * n[2])
        top = 1 / ((1 + tau * tau).sqrt() + tau)
        if mode == "tangent":
            x = top
        elif x > top:
            return None
        else:
            x = x.intersection(R(0).union(top))
    signed = -x if other else x
    if end or mode == "single":
        d = mul(add(mul(b, -1), mul(c, x * x), mul(n, 2 * signed)), 1 / (1 + x * x))
    else:
        d = mul(add(c, mul(b, -x * x), mul(n, 2 * signed)), 1 / (1 + x * x))
    E = common(F, d, 1 if end else -1)
    X = dict(
        U=zero,
        O=o,
        A=a,
        B=b,
        C=c,
        D=add(b, d),
        S=s,
        P=p,
        Z=z,
        G=add(b, a),
        E=add(b, E),
        F=add(b, F),
    )
    Arow, Crow = "AOUBGRTJ", "CDBUSILV"
    Anew = link(X, Arow, *((R(".85"), 3, -1) if other else (5, R("-3.5"), -1)))
    Cnew = link(X, Crow, *variant)
    if mode == "single":
        Q = sub(sub(mul(c, 2), b), mul(n, x))
        assert dot(Q, X["R"]) < 0 and dot(Q, E) > 0
        assert E[1] > 0 and E[2] > 0 and det(d, sub(c, b), E) < 0
        assert dot(sub(mul(b, 2), c), X["E"]) > 0
        assert all(t[0] < R(".3") * t[2] for t in (d, E))
        return X, {}, e
    if other:
        V = dict.fromkeys(X, e)
        if mode == "shut":
            V["D"] = sub(e, n)
            V["E"] = add(e, tip_derivative(F, d, E, zero, mul(n, -1)))
            fill(X, V, Crow, Cnew, (0, 0))
            assert dot(n, X["I"]) < 0
        return X, V, e
    # Differentiate b and c, then solve the constrained D velocity.
    M = mul(sub(mul(n, 1 - x * x), mul(e, x)), 1 / (1 + x * x))
    rho = R(".5") - h * c[2] / (1 - c[2] * c[2]).sqrt()
    ell = cross(c, s)
    cp = mul(ell, -c[2] / dot(ell, b))
    if mode == "tangent":
        sigma = rho * dot(M, cp) / 2
        rate = R(".25")
        assert sigma > 0 and M[2].contains(0) and dot(M, sub(mul(W, R(".25")), (0, 1 / h, 0))) > 0
    else:
        sigma = R("1.4")
        rate = (6 * x - R("2.1")).max(R(0))
    j = sub(c, b)
    dp = mul(add(mul(sub(j, mul(d, R(".5"))), dot(d, sub(k, cp))), mul(M, sigma - M[2])), R(4) / 3)
    fp = mul(cross(a, F), rate)
    ep = tip_derivative(F, d, E, fp, dp)
    V = dict.fromkeys(X, zero)
    V.update(B=k, G=k, F=add(k, fp), E=add(k, ep), C=cp, D=add(k, dp))
    fill(X, V, Arow, Anew, (3, ".3"))
    fill(X, V, Crow, Cnew, (4, -3) if variant == front else (6, -6))
    for i in "UAOSZP":
        V[i] = W
    return X, V, e


def spatial(f, g, X, V, e):
    common = set(f) & set(g)
    if len(common) == 2:
        i, j = sorted(set(f) ^ set(g))
        return any(x.abs_lower() > 0 for x in sub(X[i], X[j]))
    if common and V:
        (p,) = common
        rays = [sub(X[i], X[p]) for i in f if i != p] + [sub(X[p], X[j]) for j in g if j != p]
        return separate((f, g, "vertex"), [(cross(V[p], v), 0) for v in rays])
    return separate((f, g, "space"), [(sub(X[i], X[j]), 0) for i, j in product(f, g) if i != j])


def tasks(mode):
    if mode in ("shut", "east", "west"):
        jobs = [("rim", f, g) for f, g in boundary] + [
            ("positive", f, "") for f in faces if f not in ("UBC", "BDC")
        ]
        if mode == "shut":
            jobs += [("gap", "BED", "CDI")] + [("motion", f, "") for f in ext + ["BFE", "BED"]]
        return jobs
    jobs = [
        ("gap", f, g)
        for f, g in allpairs
        if not (mode == "single" and g == "AOR" and f in ("BDC", "BED"))
    ]
    if mode != "single":
        jobs += [("motion", f, "") for f in ext + ["BGF", "BFE", "BED"]]
        jobs += [("order", "FEBD", "")]
    return jobs


def passed(job, data):
    kind, f, g = job
    X, V, e = data
    if kind == "rim":
        for first, other in ((f, g), (g, f)):
            i, j = first
            y, z = [det(sub(X[j], X[i]), sub(X[t], X[i]), e) for t in other]
            if (y > 0 and z > 0) or (y < 0 and z < 0):
                return True
        return False
    if kind == "positive":
        return dot(tri_normal(X, f), e) > 0
    if kind == "motion":
        J = tri_normal(X, f)
        return all(dot(J, V[i]) > 0 for i in f)
    if kind == "order":
        tip = sub(X["E"], b)
        return (
            X["D"][0] < b[0]
            and tip[1] > 0
            and dot(e, tip) > 0
            and tri_normal(X, "BFE")[2] > 0
            and tri_normal(X, "BED")[2] > 0
        )
    return spatial(f, g, *data)


def cover(idx, domain, jobs, depth=0):
    mode, _, _, variant = cases[idx]
    try:
        data = build(mode, variant, *[cell(*d) for d in domain])
    except AssertionError:
        if depth > 44:
            print(idx, domain)
            raise
        dep = "RCOD"
    else:
        if data is None:
            return 1
        jobs = [j for j in jobs if not passed(j, data)]
        if not jobs:
            return 1
        assert depth <= 44, (idx, jobs[:3], domain)
        dep = "".join(f + g for _, f, g in jobs)
    # Any subdivision gives a cover. Split more along the variable with the greatest effect.
    used = [set(dep) & set("CDEILVSZ"), set(dep) & set("OPZRT"), set(dep) & set("DEIL")]
    if mode in ("shut", "east", "west"):
        used[0] = True
    widths = [float(y - x) for x, y in domain]
    i = max(range(3), key=lambda i: widths[i] * [2, 0.5, 1][i] * bool(used[i]))
    if not widths[i] or not used[i]:
        i = widths.index(max(widths))
    x, y = domain[i]
    mid = (x + y) / 2
    return sum(
        cover(idx, domain[:i] + [pair] + domain[i + 1 :], jobs, depth + 1)
        for pair in ((x, mid), (mid, y))
    )


def run(idx):
    proposals.clear()
    mode, low, high, _ = cases[idx]
    data = [(R("-.4"), R("-.365")), (R(".83"), R(".87")), (R(low), R(high))]
    print("case", idx, mode, cover(idx, data, tasks(mode)), "cells", flush=True)


if __name__ == "__main__":
    topology(faces, rim, dict.fromkeys("ABUC", 7))
    contraction = [f.replace("U", "D") for f in faces if f not in ("UBC", "BDC")]
    topology(contraction, rim, dict(B=5, A=7, C=5))
    assert len(allpairs) == 124 and len(boundary) == 77
    for idx in list(map(int, sys.argv[1:])) or range(len(cases)):
        run(idx)
