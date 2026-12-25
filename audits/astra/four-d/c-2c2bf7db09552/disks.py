"""Audit P12's frame errors, support-restricted duals and counts. Standard library only."""

import json
import sys
from itertools import combinations
from math import isqrt
from pathlib import Path

assert __debug__
root = Path(sys.argv[1]) / "seven"
here = root / "papers/p12"
D = 10**12
axes = range(3)


def read(path):
    return json.loads(path.read_bytes())


def delta(x, y):
    return tuple(a - b for a, b in zip(x, y, strict=True))


def det(rows):
    if not rows:
        return 1
    return sum(
        (-1) ** i * x * det([r[:i] + r[i + 1 :] for r in rows[1:]]) for i, x in enumerate(rows[0])
    )


def edges(triangles):
    return {tuple(sorted(e)) for t in triangles for e in combinations(t, 2)}


def right_inverse(X, triangles, Q):
    # Active rows in decreasing index order within each peeling layer.
    graph = {i: set() for i in range(len(X))}
    for i, j in edges(triangles):
        graph[i].add(j)
        graph[j].add(i)
        v = delta(X[i], X[j])
        assert abs(sum(t * t for t in v) - Q * Q) * 10**180 < Q * Q
    order = []
    while graph:
        layer = sorted((i for i in graph if len(graph[i]) <= 3), reverse=True)
        assert layer
        for i in layer:
            pred = graph.pop(i)
            order.append((i, sorted(pred)))
            for j in pred:
                graph[j].remove(i)
    # Solve on a largest-minor coordinate subset. Cramer's rule with an
    # independent signed right-hand side bounded componentwise by rhs.
    norm = {}
    for i, js in reversed(order):
        if not js:
            norm[i] = 0
            continue
        k = len(js)
        rows = [delta(X[i], X[j]) for j in js]
        rhs = [Q + sum(map(abs, row)) * norm[j] for row, j in zip(rows, js)]
        minors = [[[r[q] for q in subset] for r in rows] for subset in combinations(axes, k)]
        M = max(minors, key=lambda mat: abs(det(mat)))
        div = abs(det(M))
        assert div
        times = []
        for col in range(k):
            space = [r[:col] + r[col + 1 :] for r in M]
            times.append(sum(rhs[a] * abs(det(space[:a] + space[a + 1 :])) for a in range(k)))
        norm[i] = (max(times) + div - 1) // div
    print("all edges <1e-180, inverse infinity norm <=", max(norm.values()))
    assert max(norm.values()) < 10**40


def stars(X, faces, Q):
    # Cross by determinants of cyclic vertex coordinates. No unit normalization.
    blocks = [[] for _ in X]
    for tri in faces:
        n = [det([[1, X[i][j - 2], X[i][j - 1]] for i in tri]) for j in axes]
        for i in tri:
            blocks[i].append(n)
    for rows in blocks[:617]:
        assert len(rows) == 7
        # Symmetric Gram minus .09 I. Positive elementary symmetric
        # functions exclude any nonpositive eigenvalue.
        M = [
            [sum(r[j] * r[k] for r in rows) - (9 * Q**4 // 100 if j == k else 0) for k in axes]
            for j in axes
        ]
        assert sum(M[i][i] for i in axes) > 0
        assert sum(M[i][i] * M[j][j] - M[i][j] ** 2 for i, j in combinations(axes, 2)) > 0
        assert det(M) > 0
    return blocks


def residual(i, j, w, adjacency, X, blocks, Q):
    q, ids, eps, vector = w
    support = set(ids)
    assert type(q) is int and 0 < q <= 1000 and eps in (100000, 1000000)
    assert all(type(a) is int and abs(a) <= 10**6 * D for a in vector)
    assert ids == sorted(support) and {i, j} <= support
    assert support <= {i} | adjacency[i] | set.union(*(adjacency[t] for t in adjacency[i]))
    E = [(a, b) for a, b in combinations(ids, 2) if b in adjacency[a]]
    assert len(vector) == len(E) + 7 * len(ids)
    y = dict(zip(E, vector[: len(E)], strict=True))
    assert min(vector[len(E) :]) >= 0
    peak = 0
    for index, a in enumerate(ids):
        offset = len(E) + 7 * index
        beta = vector[offset : offset + 7]
        # Apply the dual to each supported velocity coordinate vector.
        # Eliminate external edges entirely, keep every incident normal.
        edge = [(b, y[tuple(sorted((a, b)))]) for b in adjacency[a] & support]
        assert len(blocks[a]) == len(beta) == 7
        for h in axes:
            r = Q * sum(t * (X[a][h] - X[b][h]) for b, t in edge)
            r += sum(t * v[h] for t, v in zip(beta, blocks[a]))
            r += (eps + (a == i) * (q * D // 1000) - (a == j) * D) * sum(v[h] for v in blocks[a])
            peak = max(peak, abs(r))
    assert peak * 10**9 < D * Q**2
    return (peak + Q**2 - 1) // Q**2


def root4(q, M):
    lo, hi = 0, M + 1
    while hi > lo + 1:
        mid = (hi + lo) // 2
        if 1000 * mid**4 <= q * M**4:
            lo = mid
        else:
            hi = mid
    return lo


def scores(row, M, pad):
    # rho and 1/rho = 1+rho.
    rho = (isqrt(5 * M * M) - M) // 2 + pad
    roots = [root4(q, M) + (pad if 0 < q < 1000 else 0) for q in row]
    result = []
    for k in range(7):
        a, b, c, d = (roots[(k + j) % 7] for j in range(4))
        result.extend(
            (
                rho * (a + d) + 2 * M * (b + c) > 2 * M * M,
                M * (a + c) + 2 * (M + rho) * b > 2 * M * M,
            )
        )
    return result


def run(name):
    print(name)
    frame = read(root / "lab/refit/bridges/complete" / name / "frame.json")
    Q, X, T = (frame[t] for t in ("Q", "X", "T"))
    assert Q == 10**220
    right_inverse(X, T, Q)
    tris = T[:2240]
    adj = [set() for _ in range(1625)]
    succ = [{} for _ in adj]
    for t in tris:
        for k, a in enumerate(t):
            b, c = t[k - 2], t[k - 1]
            assert b not in succ[a]
            succ[a][b] = c
            adj[a].update([b, c])
    reached, layer = {0}, {0}
    for count in [7, 21, 56, 147, 385, 1008]:
        layer = set.union(*(adj[i] for i in layer)) - reached
        assert len(layer) == count
        reached |= layer
        assert reached == set(range(len(reached)))
    assert all(len(adj[i]) == 7 for i in range(617))
    G = 10**30
    data = []
    for m in [Q, G]:
        coords = [[v * m // Q for v in x] for x in X[:1625]]
        data.append((coords, stars(coords, tris, m), m))
    table = read(here / "duals.json")[name]
    qs = [[w[0] for w in row] for row in table]
    assert qs == read(here / "bounds.json")[int(name.endswith("b"))] and len(table) == 85
    peaks = [0, 0]
    sizes = []
    fan = []
    unit_scores = 0
    for i, row in enumerate(table):
        assert len(row) == 7
        near = {i} | adj[i] | set.union(*(adj[v] for v in adj[i]))
        assert len(near) == 29 and max(near) < 617
        j = start = min(adj[i])
        seen = set()
        for w in row:
            seen.add(j)
            if w != [0]:
                sizes.append(len(w[1]))
                for k, triple in enumerate(data):
                    peaks[k] = max(peaks[k], residual(i, j, w, adj, *triple))
            j = succ[i][j]
        assert seen == adj[i] and j == start
        unit_scores += sum(
            [qs[i][(k + j) % 7] for j in range(3)] == [1000, 0, 1000] for k in range(7)
        )
        tests = scores(qs[i], 10**6, 0)
        assert tests == scores(qs[i], 10**15, 0) == scores(qs[i], 10**15, 1)
        fan.append(tests)
    stats = (
        len(sizes),
        sum(min(row) >= 22 for row in qs),
        sum(map(all, fan)),
        sum(sum(t) for t in fan),
    )
    print("B scores equal to one on 1,0,1", unit_scores)
    print("center", *qs[0])
    print(
        "support sizes",
        min(sizes),
        max(sizes),
        "residual in trillionths rounded up, full then grid",
        *peaks,
    )
    print("positive, >=.022, all fans, individual", *stats)
    assert max(peaks) < 1000 and max(sizes) <= 29
    assert 8**2 * 3 < 100**2  # 8 sqrt(3) times 1e-9 is < 1e-7
    return stats


assert run("side_6") == (467, 6, 9, 957)
assert run("side_6b") == (474, 10, 12, 971)
