"""Astra's common disk tests for P13–15. Integers until display, no owner imports."""

from itertools import combinations, product
import json
from pathlib import Path

assert __debug__
Q = 10**220
axes = range(3)


def read(path):
    return json.loads(Path(path).read_bytes())


def sub(u, v):
    return (u[0] - v[0], u[1] - v[1], u[2] - v[2])


def dot(u, v):
    return u[0] * v[0] + u[1] * v[1] + u[2] * v[2]


def cross(u, v):
    return (u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0])


def graph(n, faces):
    adj = [set() for _ in range(n)]
    succ = [{} for _ in range(n)]
    for t in faces:
        assert len(set(t)) == 3
        for j, i in enumerate(t):
            a, b = t[j - 2], t[j - 1]
            assert 0 <= i < n and a not in succ[i]
            succ[i][a] = b
            adj[i].update([a, b])
    E = sorted((a, b) for a, row in enumerate(adj) for b in row if a < b)
    assert n - len(E) + len(faces) == 1
    layers = [{0}]
    seen = {0}
    for size in [7, 21, 56, 147, 385, 1008]:
        if len(seen) == n:
            break
        row = set.union(*(adj[a] for a in layers[-1])) - seen
        assert len(row) == size
        seen |= row
        assert seen == set(range(len(seen)))
        layers.append(row)
    assert len(seen) == n
    # Every ring is one cycle, with the claimed children of each type.
    for k, layer in enumerate(layers[1:], 1):
        start = min(layer)
        v = start
        visited = set()
        while v not in visited:
            visited.add(v)
            lateral = adj[v] & layer
            parents = adj[v] & layers[k - 1]
            assert len(lateral) == 2 and len(parents) in (1, 2)
            if k + 1 < len(layers):
                children = adj[v] & layers[k + 1]
                assert len(children) == 5 - len(parents)
                shared = set.union(*(children & adj[j] for j in lateral))
                assert len(shared) == 2 and all(len(children & adj[j]) == 1 for j in lateral)
            v = min(lateral - visited, default=start)
        assert visited == layer and start in lateral
    fans = []
    for i, links in enumerate(succ):
        ends = adj[i] - set(links.values())
        boundary = i in layers[-1]
        assert len(ends) == int(boundary)
        assert boundary or len(links) == 7
        order = [min(ends or adj[i])]
        for _ in range(len(links)):
            order.append(links[order[-1]])
        assert set(order) == adj[i] and len(order) == len(adj[i]) + int(not boundary)
        assert (order[-1] == order[0]) != boundary
        fans.append(order)
    return adj, E, layers, fans


def normals(X, faces):
    blocks = [[] for _ in X]
    for i, j, k in faces:
        n = cross(sub(X[j], X[i]), sub(X[k], X[i]))
        for v in (i, j, k):
            blocks[v].append(n)
    return blocks


def check_normals(blocks, count, root, other):
    """Gram test via coefficients of det(t I + Gram - bound I)."""
    for i in range(count):
        rows = blocks[i]
        assert len(rows) == 7
        shift = (root if i == 0 else other) * Q**4 // 100
        M = [[sum(r[j] * r[k] for r in rows) - shift * (j == k) for k in axes] for j in axes]
        assert sum(M[j][j] for j in axes) > 0
        assert sum(M[j][j] * M[k][k] - M[j][k] ** 2 for j, k in combinations(axes, 2)) > 0
        assert dot(M[0], cross(M[1], M[2])) > 0


def separate(U, V, gap):
    # Need one direction witnessing that the entire difference polytope
    # lies strictly more than gap from zero. Try vertex, edge and face normals.
    pts = [sub(u, v) for u in U for v in V]

    def clears(w):
        norm = dot(w, w)
        if norm == 0:
            return False
        floor = min(dot(p, w) for p in pts)
        return floor > 0 and floor * floor > norm * gap * gap

    if any(clears(w) for w in pts):
        return True
    for a, b in combinations(pts, 2):
        e = sub(b, a)
        if clears(cross(e, cross(a, e))):
            return True
    for a, b, c in combinations(pts, 3):
        n = cross(sub(b, a), sub(c, a))
        if clears(n if dot(a, n) > 0 else tuple(-v for v in n)):
            return True
    return False


def clearance(X, faces, target):
    G = 10**18
    g = target * 10**12 + 4
    x = [tuple(v * G // Q for v in p) for p in X]
    boxes = []
    for t in faces:
        cols = list(zip(*(x[i] for i in t)))
        boxes.append((tuple(min(c) for c in cols), tuple(max(c) for c in cols), set(t)))
    tests = 0
    for (a, b, t), (c, d, u) in combinations(boxes, 2):
        if any(b[h] + g < c[h] or d[h] + g < a[h] for h in axes):
            continue
        common = sorted(t & u)
        for bits in product((0, 1), repeat=len(common)):
            left, right = t - u, u - t
            for i, k in zip(common, bits):
                (left, right)[k].add(i)
            assert left and right and left.isdisjoint(right)
            assert separate([x[i] for i in left], [x[i] for i in right], g), (t, u, left, right)
            tests += 1
    print("clearance >", target, "millionths. Convex hull separations", tests)


def disk(path, target):
    z = read(path)
    X, V, T = z["X"], z["V"], z["T"]
    assert z["Q"] == Q
    n = len(X)
    simple = "slow" not in z
    family = not simple and "W" not in z
    slow = set(z.get("slow", []))
    W = z.get("W", V)
    assert len(V) == len(W) == n and 0 not in slow and slow <= set(range(n))
    for L, limit in [
        (X, 10**6 if simple else 10),
        (V, 10**6 if simple else 10**8),
        (W, 2 if "W" in z else 10**8),
    ]:
        assert all(len(v) == 3 and all(type(t) is int and abs(t) < limit * Q for t in v) for v in L)
    if family:
        assert all(dot(V[i], V[i]) < 10**8 * Q**2 for i in slow)
    elif not simple:
        assert slow == {i for i, v in enumerate(V) if not any(v)}
    adj, E, layers, fans = graph(n, T)
    assert len(layers) == {85: 4, 232: 5, 617: 6}[n]
    if n == 617:
        assert all(dot(v, v) < 499**2 * Q**2 for v in V[:29])
    zero = (0, 0, 0)
    for i, j in E:
        e = sub(X[j], X[i])
        assert abs(dot(e, e) - Q**2) * 10**180 < Q**2
        v, w = V[j], V[i]
        if family and ((i in slow) != (j in slow)):
            if i in slow:
                w = zero
            else:
                v = zero
        assert abs(dot(e, sub(v, w))) * 10**180 < Q**2
        if "W" in z:
            assert abs(dot(e, sub(W[j], W[i]))) * 10**180 < Q**2
    blocks = normals(X, T)
    det_tol, ray_tol = (30, 30) if simple else ((5, 4) if n == 617 else (8, 9))
    least = 10**12 * Q**3
    for i, seq in enumerate(fans):
        lead = W[i] if i in slow else V[i]
        least = min(least, min(dot(lead, t) for t in blocks[i]))

        def turn(a, b):
            return dot(lead, cross(sub(X[a], X[i]), sub(X[b], X[i])))

        closed = seq[0] == seq[-1]
        order = seq[:-1] if closed else seq
        if simple:
            assert all(abs(turn(a, b)) * 10**30 > Q**3 for a, b in combinations(order, 2))
        for k in range(len(order) if closed else 1):
            s = order[k:] + order[:k]
            cuts = [turn(s[0], v) for v in s[1:]]
            if min(map(abs, cuts)) * 10**ray_tol <= Q**3:
                continue
            neg = [t < 0 for t in cuts]
            assert all(a <= b for a, b in zip(neg, neg[1:]))
            break
        else:
            raise ValueError(("no valid start", i))
    assert least * 10**det_tol > Q**3
    print(
        Path(path).stem, n, len(E), len(T), "least leading determinant", format(least / Q**3, ".9g")
    )
    clearance(X, T, target)
    P = [sum(dot(t, V[i]) for t in blocks[i]) for i in range(n)]
    S = [dot(v, v) for v in V]
    if not simple:
        assert S[0] * 100 > Q**2 and P[0] * 100 > Q**3
        for k in [2] if n == 617 else [1, 2, 3]:
            fast = sorted(layers[k] - slow)
            ds = min(S[i] - S[0] for i in fast)
            dp = min(P[i] - P[0] for i in fast)
            assert 100 * ds > Q**2 and 100 * dp > Q**3
            print(
                "ring",
                k,
                "leading",
                fast,
                "min margins P and E^2",
                format(dp / Q**3, ".8g"),
                format(ds / Q**2, ".8g"),
            )
    return z, adj, E, layers, blocks, P, S


def dual(X, adj, blocks, source, target, w, kind):
    """Test the certificate on each active coordinate using full stored coordinates."""
    D = 10**12 if kind == "second" else 10**15
    link = kind == "fourth"
    if link:
        inner, sign, ids, eps, v = w
        assert target in adj[inner] and target not in ids and 29 <= inner < 85 and sign in [-1, 1]
        factor = 2 * D
    else:
        q, ids, eps, v = w
        assert type(q) is int and (1 <= q <= 10**6 if kind == "second" else q == 9 * 10**6)
        factor = q * D // 10**6
        inner = target
    assert ids == sorted(set(ids)) and {source, inner} <= set(ids)
    assert eps in (D // 10**7, D // 10**6)
    assert all(type(t) is int and abs(t) <= D * 10**6 for t in v)
    edges = [(a, b) for a, b in combinations(ids, 2) if b in adj[a]]
    y = dict(zip(edges, v[: len(edges)], strict=True))
    assert len(v) == len(edges) + 7 * len(ids) and min(v[len(edges) :]) >= 0
    worst = 0
    for k, a in enumerate(ids):
        assert len(blocks[a]) == 7
        coef = v[len(edges) + 7 * k : len(edges) + 7 * (k + 1)]
        base = eps + (factor if a == source else 0) - (D if not link and a == target else 0)
        incidences = adj[a].intersection(ids)
        for h in axes:
            r = sum((b + base) * n[h] for b, n in zip(coef, blocks[a], strict=True))
            r += Q * sum(y[tuple(sorted((a, b)))] * (X[a][h] - X[b][h]) for b in incidences)
            if link and a == inner:
                r -= sign * D * Q * (X[target][h] - X[a][h])
            worst = max(worst, abs(r))
    assert worst * 10**9 < 2 * D * Q**2
    return (worst + Q**2 - 1) // Q**2


# Local right inverse from Astra’s P12 replay, with sub as the vector difference.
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
        v = sub(X[i], X[j])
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
        rows = [sub(X[i], X[j]) for j in js]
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
