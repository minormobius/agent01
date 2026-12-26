"""P22 §§12–15. Rebuild the annuli, order and grid proofs."""

from collections import Counter
from itertools import combinations, permutations
from math import isqrt
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-6e6bda81b44ee"))
from mesh import D, S, rings, faces, adj, parents, layer, link, old, data, sub, dot, cross  # noqa: E402

B = 10**80
K = (-3, -1, 1, 3)
active = S.copy()
for level in range(4, 7):
    active.update(i for i in rings[level] if active & parents[i])


def norm(v):
    return dot(v, v)


def tree(o):
    nodes = [(0, 3, 2)]
    for r in range(1, 7):
        more = []
        for i, start, k in nodes:
            j = start
            for step in range(1, k + 3):
                j = link[i][j] if o == 1 else next(v for v in adj[i] if link[i][v] == j)
                if step >= 3:
                    more.append((j, i, 2 if step == k + 2 else 3))
        nodes = more
        assert all(layer[i] == r and i not in active for i, _, _ in nodes)
        if r == 3:
            result = {i for i, _, _ in nodes}
            assert len(result) == 13 and all(not adj[i] & active & set(rings[3]) for i in result)
    return result


def inner(name, n):
    doc = data(name)
    return [
        [
            [
                (sum(doc[f][i][d] * k**h * n ** (3 - h) for h, f in enumerate("xvwu")) * B)
                // (D * n**3)
                for d in range(3)
            ]
            for i in range(85)
        ]
        for k in K
    ]


def gram4(P):
    # Subtract vector 0 before taking the Gram determinant. First column
    # entries are dot products with differences, equal to -length^2/2.
    e = [sub(p, P[0]) for p in P[1:]]
    a = [[2 * B**2] + [-norm(v) for v in e]]
    a.extend([[-norm(v)] + [2 * dot(u, v) for u in e] for v in e])
    total = 0
    for perm in permutations(range(4)):
        v = (-1) ** sum(i > j for i, j in combinations(perm, 2))
        for h, k in enumerate(perm):
            v *= a[h][k]
        total += v
    return abs(total)


def force(Y, r):
    count = [0] * 3
    children = set()
    for i in active.intersection(rings[r]):
        oldpts = {j for j in adj[i] if layer[j] <= r and j not in active}
        children.update(j for j in adj[i] if layer[j] == r + 1)
        m = len(oldpts)
        count[m] += 1
        P = [y[i] for y in Y]
        assert all(norm(sub(x, z)) < 4 * B * B for x, z in combinations(P, 2))
        u, v, w = [sub(x, P[0]) for x in P[1:]]
        if not m:
            assert gram4(P) * 10**32 > (2 * B * B) ** 4
        if m == 1:
            assert abs(dot(u, cross(v, w))) * 10**18 > B**3
        if m == 2:
            assert norm(cross(u, v)) * 10**30 > B**4
        for j in oldpts:
            assert all(
                y[j] == Y[0][j] and abs(norm(sub(y[i], y[j])) - B * B) * 10**76 < B * B for y in Y
            )
    assert count == {3: [4, 18, 0], 4: [48, 0, 18], 5: [158, 0, 18]}[r]
    assert children == active.intersection(rings[r + 1])
    print("ring", r, count, "forced", len(children))


def grids(six):
    Y = [y + a for y, a in zip(inner("nine", 200), data("collar"), strict=True)]
    assert all(len(y) == 617 for y in Y)
    ids = set(range(617))
    refit = set()
    if six:
        z = data("bridges")
        refit = set(z["refit"])
        assert refit == {121, 200, 201, *range(326, 332), *range(531, 542)}
        shared = sorted(i for i in rings[6] if len(parents[i]) == 2)
        assert shared == list(range(617, 1002))
        additional = shared + z["private"]
        assert len(set(additional)) == len(additional) == 804 and set(additional) <= set(rings[6])
        assert len(active & set(shared)) == 185
        ids.update(additional)
        for y, a in zip(Y, z["marks"], strict=True):
            y.extend([[0] * 3] * (1625 - 617))
            for i, p in zip(z["refit"] + additional, a, strict=True):
                y[i] = p
    return Y, ids, refit


def construct(six):
    Y, ids, refit = grids(six)
    tri = [f for f in faces if set(f) <= ids]
    assert len(tri) == (1923 if six else 847)
    assert len(active & ids) == (665 if six else 284)
    if six:
        assert Counter(len(adj[i] - ids) for i in rings[5]) == {0: 272, 1: 22, 2: 91}
        assert all(
            any(y[i] != p for y, p in zip(Y, [a[i] for a in grids(False)[0]])) for i in refit
        )
    for i in ids:
        for x, y in combinations(Y, 2):
            if i in active:
                assert norm(sub(x[i], y[i])) * 10**8 > B**2
            else:
                assert x[i] == y[i]
    for r in range(3, 6):
        force(Y, r)

    # Solve the Vandermonde system by its even and odd parts, grid 16B.
    def fit(a, b, c, d):
        return (
            -a + 9 * b + 9 * c - d,
            a - 27 * b + 27 * c - d,
            9 * (a - b - c + d),
            9 * (-a + 3 * b - 3 * c + d),
        )

    Z = [[[fit(*v)[h] for v in zip(*rows)] for rows in zip(*Y)] for h in range(4)]
    for k, y in zip(K, Y):
        assert all(
            sum(k**h * 3 ** (3 - h) * Z[h][i][j] for h in range(4)) == 27 * 16 * y[i][j]
            for i in ids
            for j in range(3)
        )

    def order(i):
        return (layer[i], i in active and layer[i] < 6, -len(parents[i]), i)

    depth = dict.fromkeys(range(85), 0)
    plan = []
    normals = {}
    edges = {tuple(sorted(e)) for f in tri for e in combinations(f, 2) if max(e) >= 85}
    low = 100 * B**3
    for i in sorted(ids - set(depth), key=order):
        b = sorted(adj[i].intersection(depth))
        assert 1 <= len(b) <= 3 and (i in active or not active.intersection(b))
        if i < 617 and i not in refit:
            assert not refit.intersection(b)
        for j in b:
            edges.remove(tuple(sorted((i, j))))
        depth[i] = 1 + max(depth[j] for j in b)
        plan.append((i, b))
        v = [sub(Z[0][i], Z[0][j]) for j in b]
        if len(v) == 2:
            u = cross(*v)
            normals[i] = [tuple(x * B // isqrt(norm(u)) for x in u)]
        elif len(v) == 1:
            axis = max(range(3), key=lambda j: abs(v[0][j]))
            normals[i] = [tuple(B * int(j == d) for j in range(3)) for d in range(3) if d != axis]
        else:
            normals[i] = []
        for y in Y:
            vec = [sub(y[i], y[j]) for j in b]
            assert all(abs(norm(t) - B**2) * 10**76 < B**2 for t in vec)
            a, c, d = vec + normals[i]
            assert norm(a) + norm(c) + norm(d) < 4 * B**2
            low = min(low, abs(dot(a, cross(c, d))))
    assert not edges and max(depth.values()) == (11 if six else 8) and low * 50 > B**3
    print(
        "vertices faces changes depth min determinant floor x1e6",
        len(ids),
        len(tri),
        len(active & ids),
        max(depth.values()),
        low * 10**6 // B**3,
    )
    return Y, Z, normals, plan, tri


if __name__ == "__main__":
    print("both trees", sorted(tree(1)), sorted(tree(-1)))
    assert tree(1) == tree(-1)
    for r in range(3, 7):
        A = active & set(rings[r])
        Bcount = sum(len(parents[i]) == 2 for i in A)
        runs = sum(j not in A and i in A for j, i in zip(rings[r][-1:] + rings[r][:-1], rings[r]))
        assert (len(A) - Bcount, Bcount, runs) == [
            (13, 9, 9),
            (35, 31, 9),
            (101, 75, 9),
            (277, 185, 9),
        ][r - 3]
    assert old <= active and len(active.intersection(rings[4]) - old) == 24
    force(inner("four", 30), 3)
    construct("six" in sys.argv)
