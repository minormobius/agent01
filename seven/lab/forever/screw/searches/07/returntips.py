"""Rational replay for returntips.md, using python3 -BS with assertions."""

from fractions import Fraction as F
from itertools import combinations, product

from check import cross, dot, sub, vsum
from three334 import patch, rotations

# i, h f, H k. All separating rows below are covectors.
half = F(1, 2)
G = (1, F(3, 4), F(2, 3))
P = {
    "C": (0, 0, 0),
    "A": (-half, -1, 0),
    "B": (half, -1, 0),
    "Z": (-1, 0, 0),
    "W": (-half, -F(1, 3), 1),
    "x": (0, -F(4, 3), 1),
    "N": (0, -2, 0),
    "M": (0, -1 - F(647, 649), -F(54, 649)),
    "j": (0, -1 - F(503, 1947), -F(665, 649)),
}
labels = str.maketrans("YyUzVXI", "AAABBCC")
P.update({v: P[v.translate(labels)] for v in "YyUzVXI"})
faces = sorted({min(rotations(s)) for s in patch()})
edges = sorted({"".join(sorted(s[:2])) for s in patch()})


def neg(v):
    return tuple(-a for a in v)


def gram(v):
    return tuple(a * b for a, b in zip(G, v, strict=True))


def norm2(v):
    return dot(gram(v), v)


def jacobian():
    free = "XUyzAIZVNMxjW"
    fixed = "CBY"
    z = (0, 0, 0)
    assert len(free) == 13 and set(P) == set(free + fixed)
    assert len(edges) == 32 and all(norm2(sub(P[m], P[n])) == 1 for m, n in edges)
    assert norm2(sub(P["x"], P["j"])) == F(5329, 1947)
    rows = []
    for m, n in edges:
        if m in fixed and n in fixed:
            continue
        g = gram(sub(P[m], P[n]))
        rows.append([a * (int(m == v) - int(n == v)) for v in free for a in g] + [0])
    for n, rate in zip(
        "XUyzAIZVNM", (0, 0, -1, -F(3, 2), -2, -2, -1, -12, 0, 0), strict=True
    ):
        rows.append([int(v == n and a == 2) for v in free for a in range(3)] + [rate])
    assert len(rows) == 39
    for i in range(39):
        j = next(j for j in range(i, 39) if rows[j][i])
        rows[i], rows[j] = rows[j], rows[i]
        r = rows[i] = [F(q, rows[i][i]) for q in rows[i]]
        for j, row in enumerate(rows):
            if j != i and row[i]:
                rows[j] = [x - row[i] * y for x, y in zip(row, r, strict=True)]
    V = dict.fromkeys(fixed, z)
    for i, n in enumerate(free):
        V[n] = tuple(rows[3 * i + a][-1] for a in range(3))
    assert all(V[v] == (0, 0, V[v][2]) for v in "XUyzAIZV")
    return V


def separate(f, g):
    # At split matches use limiting directions even for the two
    # differences that vanish faster than the main parameter.
    r, s = f.translate(labels), g.translate(labels)
    common = sorted(set(r) & set(s))
    if not common:
        rows = [sub(P[j], P[i]) for i in r for j in s]
    else:
        o = P[common[0]]
        rows = [sub(o, P[n]) for n in r if n not in common]
        rows += [sub(P[n], o) for n in s if n not in common]
        for v in common:
            i, j = f[r.index(v)], g[s.index(v)]
            if i != j:
                order = {"A": "AyYU", "B": "VzB", "C": "ICX"}[v]
                rows.append((0, 0, 1 if order.index(j) > order.index(i) else -1))
    if len(common) == 3:
        n = cross(sub(P[common[1]], o), sub(P[common[2]], o))
        return all(dot(n, v) > 0 for v in rows) or all(dot(n, v) < 0 for v in rows)
    # Seek a covector by summing admissible cross products.
    basis = [(1, 0, 0), (0, 1, 0), (0, 0, 1)]
    candidates = rows + basis
    if len(common) == 2:
        e = sub(P[common[1]], o)
        pairs = product([e], candidates)
    else:
        pairs = combinations(candidates, 2)
    good = []
    for u, v in pairs:
        n = cross(u, v)
        vals = [dot(n, w) for w in rows]
        if min(vals) >= 0:
            good.append(n)
        elif max(vals) <= 0:
            good.append(neg(n))
    if not good:
        return False
    n = vsum(good)
    if len(common) == 2:
        assert dot(n, e) == 0
    return all(dot(n, v) > 0 for v in rows)


def det(u, v):
    return u[0] * v[1] - u[1] * v[0]


def pos(v):
    return v > (0, 0)


def projected(V):
    keep = sorted(set(faces) - {"BYX", "BXU"})
    assert len(keep) == 15
    reduced = [s.replace("U", "Y") for s in keep]
    cycle = "ZWYxNyzMjVI"
    boundary = [cycle[i - 1] + cycle[i] for i in range(len(cycle))]
    directed = [r[:2] for s in reduced for r in rotations(s)]
    assert len(set(directed)) == len(directed)
    assert sorted(s for s in directed if s[::-1] not in directed) == sorted(boundary)
    # One path link on the boundary, one cycle link elsewhere.
    vertices = set("".join(reduced))
    assert len(vertices) - (len(directed) + len(boundary)) // 2 + len(reduced) == 1
    for v in vertices:
        link = {s[1]: s[2] for f in reduced for s in rotations(f) if s[0] == v}
        roots = set(link) - set(link.values())
        assert len(roots) == int(v in cycle)
        first = next(iter(roots or link))
        tail = first
        while tail in link:
            tail = link.pop(tail)
        assert not link and (tail == first) == (v not in cycle)
    D = {v: P[v][1:] for v in P}
    T = {v: sub(V[v][1:], (P[v][0], P[v][0] * F(1, 4))) for v in P}

    def turn(v, w, u):
        a, b = sub(D[w], D[v]), sub(D[u], D[v])
        return det(a, b), det(sub(T[w], T[v]), b) + det(a, sub(T[u], T[v]))

    for s in reduced:
        assert pos(turn(*s)), (s, turn(*s))

    # Adjacent boundary rays have distinct limiting directions.
    def ray(v, w):
        a = sub(D[w], D[v])
        return a if a != (0, 0) else sub(T[w], T[v])

    for j, v in enumerate(cycle):
        a, b = (ray(v, cycle[(j + d) % len(cycle)]) for d in (-1, 1))
        assert det(a, b) or dot(a, b) < 0, (v, a, b)
    # Fixed axes separating the two segments through order one.
    axes = [(i, j) for i in range(-12, 13) for j in range(-12, 13) if i or j]
    for e, g in combinations(boundary, 2):
        if set(e) & set(g):
            continue
        diffs = [(sub(D[n], D[m]), sub(T[n], T[m])) for m, n in product(e, g)]
        assert any(all(pos((dot(l, a), dot(l, b))) for a, b in diffs) for l in axes), (
            e,
            g,
        )
    return reduced


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Enable assertions")
    V = jacobian()
    for f, g in combinations(faces, 2):
        assert separate(f, g), (f, g)
    reduced = projected(V)
    print(
        "334: 39 pivots, 136 embedded pairs,",
        len(reduced),
        "projected faces, 11 turns and 44 disjoint edge pairs pass",
    )
