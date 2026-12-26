"""Verify 49 two-child obstructions and a weighted repair bound."""

import json
import sys
from collections import Counter
from functools import lru_cache
from itertools import product

from collar import B
from fourth import cross
from remaining import D, test
from repair import prove
from rim import patch
from verify22 import dot, edges, here, prev, read, stars, sub

# Homogeneous coefficients of the midpoint, first radius, second radius.
arcs = (
    ((1, 1, 0), (1, 1, 1), (2, 0, 2)),
    ((1, 0, 1), (1, -1, 1), (2, -2, 0)),
    ((1, -1, 0), (1, -1, -1), (2, 0, -2)),
    ((1, 0, -1), (1, 1, -1), (2, 2, 0)),
)


def halves(arc):
    a, b, c = arc
    middle = tuple(x + 2 * y + z for x, y, z in zip(a, b, c))

    def blend(u, v):
        return tuple(2 * (x + y) for x, y in zip(u, v))

    return ((blend(a, a), blend(a, b), middle), (middle, blend(b, c), blend(c, c)))


def circle(y, i, a, l):
    mid = [(u + v) * B for u, v in zip(y[i], y[a])]
    radius = [2 * x - u - v for x, u, v in zip(y[l], y[i], y[a])]
    other = cross(sub(y[a], y[i]), radius)

    @lru_cache(None)
    def point(triple):
        w, p, q = triple
        assert w > 0 and max(abs(p), abs(q)) <= w
        return tuple(
            D * (w * x + p * B * u + q * v) // (2 * w * B * B)
            for x, u, v in zip(mid, radius, other)
        )

    return point


def signs(V, W, A, E, C):
    def det(a, b, c, d):
        return dot(sub(b, a), cross(sub(c, a), sub(d, a)))

    def sign(x):
        assert abs(x) * 10**12 > D**3
        return x > 0

    side = sign(det(A, E, C, V))
    assert side != sign(det(A, E, C, W))
    inside = sign(det(V, W, A, E))
    assert inside == sign(det(V, W, E, C)) == sign(det(V, W, C, A))
    return side, inside


def cover(y, x, i, pair, faces, segments, cells, guard, counts):
    (a, j, l), (b, k, r) = pair
    left = circle(y, i, a, l)
    right = circle(y, i, b, r)

    def visit(A, C, t):
        if isinstance(t, list) and len(t) == 4:
            counts[0] += 1
            for (U, V), child in zip(product(halves(A), halves(C)), t, strict=True):
                visit(U, V, child)
            return
        X = [left(u) for u in A]
        Y = [right(u) for u in C]
        if t == 0:
            values = [
                2 * dot(sub(u, x[i]), sub(v, x[i])) - D**2 for u, v in product(X, Y)
            ]
            assert min(values) * 10**12 > D**2 or max(values) * 10**12 < -(D**2)
            counts[1] += 1
            return
        assert len(t) == len(set(t)) == 5 and set(t) & {j, k}
        assert tuple(sorted(t[:2])) in segments and tuple(sorted(t[2:])) in faces
        guard.update(v for v in t if v >= 617 and v not in (j, k))
        rows = set()
        for u, v in product(X if j in t else X[:1], Y if k in t else Y[:1]):
            x[j], x[k] = u, v
            rows.add(signs(*(x[h] for h in t)))
        assert len(rows) == 1
        counts[2] += 1

    for (A, C), t in zip(product(arcs, repeat=2), cells, strict=True):
        visit(A, C, t)


def check_double(Y, T, missing):
    n, full, _ = prev.disk(6)
    links = stars(n, full)[0]
    present = {v for f in T for v in f}
    doc = read("double")
    guards = {
        i: {a, b} | {v for row in rs for occ in row for v in occ if v >= 617 and v != j}
        for i, (j, a, b, rs) in missing.items()
    }
    counts = [0] * 3
    result = {}
    for key, trees in doc["fans"].items():
        i = int(key)
        assert 232 <= i < 617 and i not in guards
        shared = sorted(v for v in links[i] if 617 <= v < 1002)
        holes = set(links[i]) - present
        assert len(holes) == len(shared) == 2
        pair = []
        for a in shared:
            (j,) = holes & set(links[a])
            (l,) = [v for v in links[a] if v is not None and v < 617 and v != i]
            assert any(set(f) == {a, l, i} for f in T)
            pair.append((a, j, l))
        (a, j, _), (b, k, _) = pair
        assert {j, k} == holes
        faces = {tuple(sorted(f)) for f in full if set(f) <= present | holes}
        assert all(tuple(sorted(f)) in faces for f in [(i, a, j), (i, j, k), (i, k, b)])
        segments = set(edges(faces))
        guard = {a, b}
        for y, cells in zip(Y, trees, strict=True):
            x = [tuple(v * D // B for v in p) for p in y]
            cover(y, x, i, pair, faces, segments, cells, guard, counts)
        guards[i] = guard
        result[i] = [j, k, a, b]
    assert len(guards) == 71 and len(result) == 49
    weights = {int(key): v for key, v in doc["weights"].items()}
    assert Counter(weights.values()) == {1: 3, 2: 40}
    assert sorted(i for i, v in weights.items() if v == 1) == [547, 577, 578]
    load = Counter()
    for i, v in weights.items():
        for j in guards[i]:
            assert 617 <= j < n and j in present
            load[j] += v
    assert max(load.values()) == 2 and sum(weights.values()) == 83
    print("Two-child fans", len(result), "splits, bar and crossing leaves", counts)
    print("Weighted guards: 83 units, maximum load 2, at least 42 revisions")
    return {
        "pairs": result,
        "repair": prove(Y, T, guards),
        "sets": {i: sorted(g) for i, g in guards.items()},
        "weights": weights,
    }


if __name__ == "__main__":
    Y, _, _, _, _, T, _ = patch()
    fans = check_double(Y, T, test(Y, T))
    data = json.dumps(fans, separators=(",", ":")) + "\n"
    file = here / "fans.json"
    if "--write" in sys.argv:
        file.write_text(data)
    else:
        assert file.read_text() == data
