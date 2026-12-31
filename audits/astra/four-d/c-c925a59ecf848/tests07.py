"""Test weighted secant rows, then exact paths up to their vanishing factors."""

import secant
from tube import scale, cell, zero, one, scalar as c
from curve import geometry, operator, outputs, normal, Series, assemble, Z
from intervals import request
from boxes import unit, T as Affine, dot, sub, add, mul, cross, norm2, rat
from paths07 import plan, ride, meet, aux
from paths import separate
from sweep import read, F
from concurrent.futures import ProcessPoolExecutor
from sys import argv


def weighted(mode, y, left):
    X, V, m = request(mode, y)
    g = assemble(y, mode)
    G = operator(X)
    bank = [G([one if j == i else zero for i in range(14)]) for j in range(1, 14)]
    rows = [outputs(X, v) for v in bank]
    n = g.nu
    if mode == "inside":
        a, b, j = rows[10]
        w = -(a + n * b) * j.inv()
    else:
        # The partial of AJGA is 4h times the cross-product norm at z=0.
        ell = sub(X["O"], X["A"])
        e = cross(ell, sub(X["G"], X["A"]))
        w = -g.p.d[Z] * (4 * X["B"][1] * norm2(e).sqrt()).inv()
    assert w.low > 0
    for i, (a, b, j) in enumerate(rows, 1):
        assert a.high < 0
        if i in (3, 11):
            assert j.high < 0
        if i == 11 and (mode == "inside" or (mode == "active" and left < F("-.39984"))):
            continue
        assert (a + n * b + w * j).high < 0, (mode, left, i, a + n * b + w * j)
    H, N = normal(X, "UZP"), normal(X, "UBC")
    assert dot(H, N).low > 0 and dot(N, V["U"]).low > 0 and norm2(V["B"]).low > 0
    a, b = [dot(sub(X[i], X["C"]), V["C"]) for i in "FL"]
    assert min((2 * a - b).low, (2 * b - a).low) > 0
    cl = mul(normal(X, "CLV"), -1)
    assert dot(cl, N).low > 0 and dot(cl, sub(X["B"], X["C"])).low > 0
    j = normal(X, "AGB")
    o = X["O"]
    assert j[0].high < 0 < j[2].low and (j[1] * o[1] + j[2] * o[2]).high < 0
    assert 2 * o[2].low > scale
    for i, k in ("UR", "OT", "RJ", "TG", "JB"):
        assert norm2(sub(X[i], X[k])).low > 0
    return m


def path(y, m, d, extra=False):
    # One independent Taylor variable for differentiation along the deficit.
    secant.columns = []

    def lift(x, slope=zero):
        return Series(x, (slope,), ())

    u, t, w, r, z = y
    q = lift(d, one)
    X = geometry([lift(u), lift(t), lift(w) - q, lift(r), lift(z) + q])
    inv = operator(X)
    v = [q * lift(c(1, 100))] * 14
    v[0], v[10] = lift(one), lift(zero)
    v[11] = v[11] + lift(m)
    if extra:
        v[7] = v[7] + 29 * q
    V = inv(v)
    for t in outputs(X, V):
        assert t.d[0].low > 0, t.d[0]

    def values(A):
        return {k: tuple(q.v for q in vec) for k, vec in A.items()}

    return values(X), values(V)


def linear(t):
    step = scale // unit
    p = t.c + (0,)
    radius = sum(map(abs, p[2:])) + t.e
    return Affine(p[0] // step, p[1] // step, e=3 + radius // step)


def complete(X, V):
    X.update(D=X["U"], S=X["B"], Z=X["C"], E=X["C"], I=X["P"], V=X["F"])
    N = normal(X, "UBC")
    assert dot(N, sub(V["C"], V["Z"])).lo > 0
    v = dot(normal(X, "BGE"), sub(X["F"], X["B"]))
    assert v.lo > 0 or v.hi < 0
    V["D"] = add(V["U"], N)
    V["S"] = sub(V["B"], mul(N, rat(7, 100)))
    V["V"] = ride(X, V, "C", "S", "V", rat(58, 100))
    V["I"] = ride(X, V, "C", "D", "I", rat(-4))
    V["L"] = meet(X, V, "C", "I", "V", "L")
    aux(X, V)


pairs = list(plan("all"))
assert len(pairs) == 1001
words = set(secant.rows[1:]) | {"ARTT", "AJGA", "UZPU"}


def support(X, V, f, g, key):
    both, left, right, matches = key
    if not both:
        return False
    p = X[both[0]]

    def n(h):
        return mul(normal(X, h), -1 if h == "CLV" else 1)

    def positive(face, i):
        return face + i in words or dot(n(face), V[i]).lo > 0

    if all(positive(f, i) for i, _ in matches) and all(
        dot(n(f), sub(X[t], p)).lo > 0 for t in right
    ):
        return True
    if set(both) != set(f) & set(g) or not separate((both, left, right, ()), X, V):
        return False
    for face in [f, g, "UOA", "AOR", "AJG", "sum"]:
        plane = "AO" if face == "sum" else face
        if not set(both) <= set(plane):
            continue
        if face == "sum":
            if both != ("A",):
                continue
            q = add(n("AOR"), n("UOA"))
            if norm2(q).lo <= 0:
                continue
        else:
            if not all(positive(face, i) for i in both):
                continue
            q = n(face)
        if all(
            (dot(q, sub(X[i], p)) * sign).lo > 0
            for tri, sign in ((f, -1), (g, 1))
            for i in tri
            if i not in plane
        ):
            return True
    return False


def remaining(X, V, todo):
    complete(X, V)
    alt = V | {"E": add(V["C"], normal(X, "UBC"))}
    for i in todo:
        f, g, late, k = pairs[i]
        if not late:
            if separate(k, X, alt if any({a, b} == {"C", "E"} for a, b in k[-1]) else V):
                continue
        elif separate(k, X, V) or support(X, V, f, g, k):
            continue
        yield i


def cover(X, V, todo=range(1001), depth=0):
    def project(A):
        return {i: tuple(map(linear, v)) for i, v in A.items()}

    try:
        rest = list(remaining(project(X), project(V), todo))
    except AssertionError:
        if depth == 10:
            raise
        rest = todo
    if not rest:
        return 1
    assert depth < 10, [pairs[i][:3] for i in rest[:5]]

    def cut(A, j):
        return {i: tuple(p.value(cell(j, j + 1)) for p in v) for i, v in A.items()}

    return sum(cover(cut(X, j), cut(V, j), rest, depth + 1) for j in (-1, 0))


def run(record):
    mode, left, u, data = record
    y = data[:5]
    m = weighted(mode, y, left)
    return cover(*path(y, m, zero))


def endpoint():
    from curve import solve

    y, g = solve(c("-.4"), "inside")
    prev = solve(c("-.4"), "active")[0]
    print(
        "w, gain, z, AORA at -.4 (1e-18)",
        *[t.endpoints(18) for t in (y[2], y[2] - prev[2], y[4], g.m)],
        flush=True,
    )
    assert y[2].high < c(".8495").low
    return sum(cover(*path(y, g.m, cell(F(j, 4000), F(j + 1, 4000)), True)) for j in range(18))


if __name__ == "__main__":
    with ProcessPoolExecutor(max_workers=3) as pool:
        print(
            "Weighted signs, construction, 1001 comparisons, cells",
            sum(pool.map(run, read(argv[1]))),
            flush=True,
        )
    print("Extra path to fan, 1001 comparisons, cells", endpoint())
