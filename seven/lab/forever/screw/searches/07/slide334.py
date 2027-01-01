"""Exact replay of slide334.md. Run python3 -BS slide334.py."""

from itertools import combinations, permutations, product

from check import K, cross, dot, root, sub, vec, vsum
from three334 import patch, rotations
from uniform334 import simple

# 72 times the coordinates on i, h f, h k. Metric times four.
two, five, ten = root(2), root(5), root(10)
O = K(0)
P = {
    "C": vec(0, 0, 0),
    "B": vec(-36, -72, 0),
    "Y": vec(-72, 0, 0),
    "y": vec(36, -72, 0),
    "N": vec(0, -144, 0),
    "z": vec(24, -32, 32 * five),
    "W": vec(-36, K(-24) + 12 * ten, 24 * five + 12 * two),
    "x": vec(0, -96, -48 * two),
    "M": vec(9 * ten, K(-96) - 6 * ten, 24 * five + 12 * two),
}
retract = str.maketrans("AZIVj", "yzCBN")
labels = str.maketrans("AZIVjXU", "yzCBNCy")
P.update({c: P[c.translate(labels)] for c in "AZIVjXU"})
D = vec(-24 * five, -16 * five, 8)
top = vec(0, 0, 72)
faces = sorted({min(rotations(f)) for f in patch()})
edges = {"".join(sorted(f[:2])) for f in patch()}


def neg(x):
    return tuple(-u for u in x)


def sign(a):
    if a == O:
        return 0
    if a.positive():
        return 1
    assert (-a).positive()
    return -1


def g(x, y):
    return dot((4 * x[0], 3 * x[1], 3 * x[2]), y)


def area(x, y):
    return x[0] * y[1] - x[1] * y[0]


def construction():
    # A,V,I,j denote A', B', X', x'. U denotes A.
    schedule = {
        "X": "BY",
        "U": "BX",
        "y": "BC",
        "N": "By",
        "x": "BUN",
        "z": "Cy",
        "A": "Cz",
        "Z": "CA",
        "I": "AZ",
        "V": "AI",
        "j": "AV",
        "M": "Azj",
        "W": "CZY",
    }
    used = set("CBY")
    built = {"BC", "BY", "CY"}
    for v, w in built:
        bar = sub(P[v], P[w])
        assert g(bar, bar) == K(4 * 72**2)
    for v, stem in schedule.items():
        assert v not in used and set(stem) <= used
        bars = [sub(P[w], P[v]) for w in stem]
        assert all(g(b, b) == K(4 * 72**2) for b in bars)
        if len(bars) == 2:
            assert sign(area(*bars))
        else:
            assert sign(dot(bars[0], cross(*bars[1:])))
        built.update("".join(sorted((v, w))) for w in stem)
        used.add(v)
    assert used == set(P) and built == edges and len(edges) == 32
    assert g(D, D) == K(3 * 72**2)
    assert g(sub(P["j"], P["x"]), sub(P["j"], P["x"])) == K(4 * 72**2)
    # Derivatives at the origin. Only the three sphere intersections
    # need not be specified. Their derivatives are uniquely determined.
    for split in (False, True):
        rates = {v: vec(0, 0, 0) for v in used - set("xWM")}
        if split:
            for v in "AZIVj":
                rates[v] = D
        else:
            rates["X"] = vec(0, 0, -216)
            rates["U"] = vec(0, 0, -144)
        for v, w in edges:
            if v in rates and w in rates:
                assert g(sub(P[v], P[w]), sub(rates[v], rates[w])) == O


def split_direction(u, v):
    # Vector at v minus vector at u, up to positive scale.
    if u in "XU" or v in "XU":
        assert (u in "XU") != (v in "XU")
        return top if u in "XU" else neg(top)
    assert (u in "AZIVj") != (v in "AZIVj")
    return D if v in "AZIVj" else neg(D)


def separate(f, g0):
    # Limiting covectors from the first face to the second.
    a, b = f.translate(labels), g0.translate(labels)
    common = sorted(set(a) & set(b))
    if not common:
        rows = [sub(P[j], P[i]) for i, j in product(a, b)]
    else:
        p = P[common[0]]
        rows = [sub(p, P[i]) for i in a if i not in common]
        rows.extend(sub(P[j], p) for j in b if j not in common)
        for c in common:
            u, v = f[a.index(c)], g0[b.index(c)]
            if u != v:
                rows.append(split_direction(u, v))
    # Cross products in coordinates give covectors, no metric conversion.
    axis = [vec(1, 0, 0), vec(0, 1, 0), vec(0, 0, 1)]

    def strict(n):
        return all(dot(n, w).positive() for w in rows)

    if any(strict(n) or strict(neg(n)) for n in axis) and len(common) < 2:
        return True
    if len(common) == 3:
        n = cross(sub(P[common[1]], p), sub(P[common[2]], p))
        return strict(n) or strict(neg(n))
    if len(common) == 2:
        edge = sub(P[common[1]], p)
        pairs = product([edge], rows + axis)
    else:
        pairs = combinations(rows + axis, 2)
    good = []
    for u, v in pairs:
        n = cross(u, v)
        signs = [sign(dot(n, w)) for w in rows]
        if min(signs) >= 0:
            good.append(n)
        elif max(signs) <= 0:
            good.append(neg(n))
    if not good:
        return False
    n = vsum(good)
    if len(common) == 2:
        assert dot(n, edge) == O
    return strict(n)


def reduced():
    keep = [
        "Cyz",
        "CBy",
        "BCY",
        "BYX",
        "BXU",
        "BUx",
        "BxN",
        "BNy",
        "CWY",
        "CzW",
        "yMz",
        "yNM",
    ]
    assert {"".join(sorted(f.translate(retract))) for f in faces} == {
        "".join(sorted(f)) for f in keep
    }
    assert len(keep) == 12
    cycle = "zWYXUxNM"
    boundary = [cycle[j - 1] + cycle[j] for j in range(len(cycle))]
    oriented = [v[:2] for f in keep for v in rotations(f)]
    assert len(oriented) == len(set(oriented)) == 36
    assert sorted(e for e in oriented if e[::-1] not in oriented) == sorted(boundary)
    vertices = set("".join(keep))
    assert len(vertices) == 11
    reached = set(cycle)
    for _ in keep:
        reached.update(v for u, v in oriented if u in reached)
    assert reached == vertices
    for v in vertices:
        link = {s[1]: s[2] for f in keep for s in rotations(f) if s[0] == v}
        roots = set(link) - set(link.values())
        assert len(roots) == int(v in cycle)
        start = next(iter(roots or link))
        w = start
        while w in link:
            w = link.pop(w)
        assert not link and (w == start) == (v not in cycle)
    return keep, cycle, boundary


def projection():
    keep, cycle, boundary = reduced()
    # Projection (u,v+t*r). No x derivative needed.
    B = {v: P[v][1:] for v in P}
    T = {v: vec(0, P[v][0] + {"X": -216, "U": -144}.get(v, 0)) for v in P if v != "x"}
    for u, v, w in keep:
        d, e = sub(B[v], B[u]), sub(B[w], B[u])
        c = sign(area(d, e))
        if not c:
            c = sign(
                area(sub(T[v], T[u]), e)
                + (O if d == (O, O) else area(d, sub(T[w], T[u])))
            )
        assert c < 0, (u, v, w)

    def ray(u, v):
        d = sub(B[v], B[u])
        return d if d != (O, O) else sub(T[v], T[u])

    for j, v in enumerate(cycle):
        d, e = (ray(v, cycle[(j + n) % len(cycle)]) for n in (-1, 1))
        assert sign(area(d, e)) or sign(dot(d, e)) < 0

    def ahead(axis, m, n):
        c = sign(dot(axis, sub(B[n], B[m])))
        if c:
            return c > 0
        return m in T and n in T and sign(dot(axis, sub(T[n], T[m]))) > 0

    axes = [(u, v) for u in range(-6, 7) for v in range(-6, 7) if u or v]
    axes.sort(key=lambda a: abs(a[0]) + abs(a[1]))
    for e, j in combinations(boundary, 2):
        if set(e) & set(j):
            continue
        assert any(all(ahead(l, m, n) for m, n in product(e, j)) for l in axes), (e, j)


def orders():
    # With A,V,I,j representing the primes, check the four F faces,
    # then G0,G3,T0,T3 and their actual hinge incidences.
    assert {"AIZ", "CAZ", "CzA", "Cyz", "AVI", "CBy", "AjV", "BNy"} <= patch()
    assert [
        min(rotations(f.translate(retract))) for f in ["AIZ", "CAZ", "CzA", "Cyz"]
    ] == ["Czy", "Cyz", "Czy", "Cyz"]
    # At CA, order 0=F0 of the low copy, 3=F3 of the high copy,
    # 1 and 2 of the middle copy join. Test both orders at b.
    possibilities = set()
    for order in permutations("0123"):
        if order.index("0") > order.index("1") or order.index("2") > order.index("3"):
            continue
        p = "".join(order).replace("2", "1")
        for b in ("03", "30"):
            if simple(b + p):
                possibilities.add((b, p))
    assert possibilities == {("30", "0113")}
    # Reverse the outside copies. The two required orders at the back
    # of the AB disk are opposite.
    for b in ("03", "30"):
        assert [v for v in ("03", "30") if simple(b + v)] == [b[::-1]]


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    construction()
    for f, g0 in combinations(faces, 2):
        assert separate(f, g0), (f, g0)
    projection()
    orders()
    print(
        "334 slide: 32 bars, 13 solves, 136 face pairs, 12 projections, 20 boundary pairs and triple orders pass"
    )
