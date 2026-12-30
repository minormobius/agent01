"""Unit coordinates, support enumeration and exact algebraic pinned determinants."""

from itertools import combinations, product
from collections import Counter, defaultdict
from math import isqrt
from sympy import Rational as Q, Matrix as V, sqrt, zeros, expand, QQ
from sympy.polys.matrices import DomainMatrix

if not __debug__:
    raise RuntimeError("Enable assertions")


def sign(x):
    # Enclose exact linear combinations of radicals. Every returned sign is proved.
    v = expand(x)
    if not v:
        return 0
    lo = hi = 0
    for d in (2, 3, 5, 6, 10, 15, 30):
        q = v.coeff(sqrt(d))
        assert q.is_Rational
        if not q:
            continue
        v -= q * sqrt(d)
        k = isqrt(d * 10**16)
        lo += q * Q(k + int(bool(q < 0)), 10**8)
        hi += q * Q(k + int(bool(q > 0)), 10**8)
    assert v.is_Rational and (lo + v > 0 or hi + v < 0)
    return 1 if lo + v > 0 else -1


def exact(v):
    return v.applyfunc(expand)


def mag(v):
    return expand(v.dot(v))


def determinant(matrix, field):
    A = DomainMatrix.from_Matrix(matrix).convert_to(field)
    return expand(field.to_sympy(A.det()))


def check(name, p, holes, tree, field, rank):
    ids = range(len(p))
    unit = set()
    for i, j in combinations(ids, 2):
        d = mag(p[i] - p[j])
        assert sign(4 - d) == 1
        if d == 1:
            unit.add((i, j))
    facets = {}
    margins = []
    for f in combinations(ids, 3):
        i, j, k = f
        raw = exact((p[j] - p[i]).cross(p[k] - p[i]))
        scores = [expand(raw.dot(p[i] - p[m])) for m in ids if m not in f]
        s = {sign(x) for x in scores}
        if len(s) != 1 or 0 in s:
            continue
        scale = s.pop()
        margins.extend(x * scale for x in scores)
        assert mag(raw) == Q(3, 4)
        facets[f] = scale * raw
    least = margins[0]
    for r in set(margins):
        if sign(r - least) < 0:
            least = r
    assert sign(least - Q(1, 10)) == 1
    assert len(facets) == 2 * len(p) - 4
    assert {f for f in combinations(ids, 3) if set(combinations(f, 2)) <= unit} == facets.keys()
    assert sorted(i for f in holes for i in f) == list(ids) and holes <= facets.keys()
    kept = facets.keys() - holes
    counts = Counter(e for f in kept for e in combinations(f, 2))
    assert counts.keys() == unit and len(unit) == rank == 3 * len(p) - 6
    assert {e for e, z in counts.items() if z == 1} == {
        e for f in holes for e in combinations(f, 2)
    }
    assert all(z in (1, 2) for z in counts.values())
    if name == "site":
        assert all(
            all(expand(x * x) == Q(1, 4) for x in facets[f])
            and expand(8 * facets[f][0] * facets[f][1] * facets[f][2]) == 1
            for f in holes
        )
    for i in ids:
        g = defaultdict(set)
        for f in kept:
            if i in f:
                x, y = set(f) - {i}
                g[x].add(y)
                g[y].add(x)
        path = [x for x in g if len(g[x]) == 1]
        assert len(path) == 2
        seen = set()
        k = path[0]
        while k is not None:
            seen.add(k)
            step = g[k] - seen
            assert len(step) <= 1
            k = next(iter(step), None)
        assert seen == set(g)
    # Pin all coordinates of one retained face and drop its own three edge rows.
    anchor = min(kept)
    cols = sorted(set(ids) - set(anchor))
    rows = sorted(unit - set(combinations(anchor, 2)))
    M = zeros(len(rows), 3 * len(cols))
    for i, (a, b) in enumerate(rows):
        for j, c in enumerate(cols):
            if c in (a, b):
                M[i, 3 * j : 3 * j + 3] = (p[c] - p[a + b - c]).T
    minor = determinant(M, field)
    assert M.rows == M.cols == rank - 3 and sign(minor)
    pairs = 0
    for subset in combinations(ids, 6):
        deg = Counter(j for e in combinations(subset, 2) if e in unit for j in e)
        pairs += all(deg[v] >= 4 for v in subset)
    assert pairs == int(name == "belt")
    positive = {f for f in kept if name != "prism" or (f[2] >= 6 and f[0] // 3 == f[1] // 3)}
    assert len(positive) == (16 if name == "site" else 6)
    normals = {f: exact(2 * facets[f] / sqrt(3)) for f in kept}
    torque = {f: exact((sum((p[i] for i in f), zeros(3, 1)) / 3).cross(normals[f])) for f in kept}
    for fs in (positive, kept):
        assert exact(sum((normals[x] for x in fs), zeros(3, 1))) == zeros(3, 1)
        z = V([0, 0, sqrt(2) / 2]) if name == "prism" and fs == kept else zeros(3, 1)
        assert exact(sum((torque[x] for x in fs), zeros(3, 1))) == z
    assert sign(expand(sum((normals[x] * normals[x].T for x in positive), zeros(3)).det())) == 1
    print(
        name,
        "V E F",
        len(p),
        len(unit),
        len(kept),
        "min support",
        least,
        "pinned",
        anchor,
        "det",
        minor,
    )
    print("rank", rank, "balanced faces", len(positive), "octahedral subsets", pairs)
    if not tree:
        return
    paths = {0: [0]}
    for i, j in tree:
        assert tuple(sorted((i, j))) in unit and i in paths and j not in paths
        paths[j] = paths[i] + [j]
    assert set(paths) == set(ids)
    lengths = Counter(
        len(paths[i]) + len(paths[j]) - 1 for i, j in unit - {tuple(sorted(e)) for e in tree}
    )
    assert sum(lengths.values()) == len(unit) - len(p) + 1
    assert max(lengths) <= (7 if name == "site" else 5)
    print(
        "non-tree walk lengths",
        sorted(lengths.items()),
        "loop rank",
        1 - len(p) + len(unit) - len(kept),
    )


def main():
    check(
        "belt",
        [s * V.eye(3)[:, i] / sqrt(2) for s in (1, -1) for i in range(3)],
        {(0, 1, 2), (3, 4, 5)},
        [],
        QQ.algebraic_field(sqrt(2)),
        12,
    )
    phi = (1 + sqrt(5)) / 2
    site = []
    for k in range(3):
        for a, b in product([-1, 1], repeat=2):
            v = [0, a, b * phi]
            site.append(V(v[k:] + v[:k]) / 2)
    check(
        "site",
        site,
        {(0, 6, 9), (1, 4, 10), (2, 5, 8), (3, 7, 11)},
        [(0, 2), (0, 4), (0, 6), (0, 8), (0, 9), (4, 1), (1, 3), (1, 10), (1, 11), (2, 5), (2, 7)],
        QQ.algebraic_field(sqrt(5)),
        30,
    )
    rim = [
        V([1 / sqrt(3), 0, 0]),
        V([-1 / (2 * sqrt(3)), Q(1, 2), 0]),
        V([-1 / (2 * sqrt(3)), Q(-1, 2), 0]),
    ]
    prism = [a + V([0, 0, b]) / 2 for b in (-1, 1) for a in rim]
    for i in range(3):
        center = (rim[i] + rim[(i + 1) % 3]) / 2
        prism.append(exact(center + center * sqrt(6)))
    check(
        "prism",
        prism,
        {(0, 3, 6), (1, 4, 7), (2, 5, 8)},
        [(0, 1), (0, 2), (0, 3), (0, 6), (0, 8), (1, 4), (1, 7), (2, 5)],
        QQ.algebraic_field(sqrt(2), sqrt(3)),
        21,
    )
    d = Q(1, 100)
    assert sign(Q(1, 10) - 2 * (4 * d + 4 * d * d) - d * sqrt(3)) == 1
    assert sign(Q(47, 1000) - (4 * d + 4 * d * d) * 2 / sqrt(3)) == 1
    assert sign(sqrt(3) / 6 - d - Q(1, 12)) == 1 and 3 * d < Q(1, 12)
    print("support and projection estimates hold at delta=1/100")


if __name__ == "__main__":
    main()
