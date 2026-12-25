"""Independent checks of anchored flex certificates, P18 to P21."""

from collections import defaultdict
from pathlib import Path
import sys

here = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(here / "c-d87318ab2769b"))
from geometry import cross, dot, edges, graph, normals, read, sub, Q  # noqa: E402,F401

assert __debug__
D = 10**65
Z = (0, 0, 0)


def frame(base, tag):
    return read(
        base / "lab/refit/bridges/complete" / ("side_6" if tag == "C" else "side_6b") / "frame.json"
    )


def fans(tris):
    links = defaultdict(dict)
    for t in tris:
        for i, v in enumerate(t):
            u, w = t[i - 2], t[i - 1]
            assert u not in links[v]
            links[v][u] = w
    out = {}
    for v, left in links.items():
        assert len(left) == len(set(left.values()))
        first = set(left) - set(left.values())
        assert len(first) <= 1
        row = [min(first or left)]
        while row[-1] in left and len(row) <= len(left):
            row.append(left[row[-1]])
        assert len(row) == len(left) + 1
        if first:
            assert len(row) <= 6
            row.extend([None] * (7 - len(row)))
        else:
            assert row.pop() == row[0] and len(row) == 7
        out[v] = row
    return out


def grow(L, r, p, s, n):
    layer = [(r, p, 2)]
    yield {r}
    seen = {r}
    for _ in range(n):
        new = []
        for x, y, count in layer:
            if None in L[x]:
                continue
            start = L[x].index(y)
            for k in range(count):
                v = L[x][(start + s * (3 + k)) % 7]
                assert v not in seen
                seen.add(v)
                new.append((v, x, 2 if k + 1 == count else 3))
        layer = new
        yield {i for i, _, _ in layer}


def positive(X, live, E):
    # Round to nearest dyadic with a smaller shift and minimum-degree pivots.
    g = 1 << 128
    X = {i: tuple((g * a + Q // 2) // Q for a in x) for i, x in enumerate(X)}
    blocks = defaultdict(dict)
    for h, (i, j) in enumerate(E):
        for a, b in [(i, j), (j, i)]:
            if a in live:
                blocks[a][h] = sub(X[a], X[b])
    A = {i: defaultdict(int, {i: -(g * g // 200000)}) for i in range(len(E))}
    for col in blocks.values():
        for i, x in col.items():
            for j, y in col.items():
                A[i][j] += dot(x, y)
    lowest = 10 * g * g
    while A:
        i = min(A, key=lambda k: len(A[k]))
        row = A.pop(i)
        d = row.pop(i)
        assert d > 0
        lowest = min(lowest, d)
        for j in row:
            assert A[j].pop(i) == row[j]
            for k in row:
                A[j][k] -= (row[j] * row[k] + d // 2) // d
    return lowest * 10**10 // (g * g)


def anchored(z, data):
    X, T = z["X"], z["T"]
    W = {int(i): v for i, v in data["U"].items()}
    E = sorted(e for e in edges(T) if set(e) & W.keys())
    assert z["Q"] == Q and data["r"] in W
    assert all(dot(v, v) > 10**110 and max(map(abs, v)) < 2 * D for v in W.values())
    for i, j in E:
        d = sub(X[i], X[j])
        assert abs(dot(d, d) - Q**2) * 10**180 < Q**2
        assert abs(dot(d, sub(W.get(i, Z), W.get(j, Z)))) * 10**60 < Q * D
    L = fans(T)
    for i, v in W.items():
        rays = [sub(X[j], X[i]) for j in L[i] if j is not None]

        def det(x, y):
            return dot(v, cross(x, y))

        seq = rays + ([rays[0]] if None not in L[i] else [])
        assert min(det(x, y) for x, y in zip(seq, seq[1:])) * 10**20 > D * Q**2
        turns = [det(rays[0], y) for y in rays[1:]]
        assert min(map(abs, turns)) * 10**20 > D * Q**2
        bits = [x < 0 for x in turns]
        assert bits == sorted(bits)
    pivot = positive(X, W, E)
    print(
        "movers, rows, freedom, least shifted pivot floor in 1e-10",
        len(W),
        len(E),
        3 * len(W) - len(E),
        pivot,
    )
    return W
