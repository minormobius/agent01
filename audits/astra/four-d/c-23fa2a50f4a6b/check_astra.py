"""P5. Direct calculation on stored integer frames and rational intersections."""

from pathlib import Path
import sys
import json
from fractions import Fraction as F
from itertools import combinations

assert __debug__
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "c-20a40c81791b2"))
from verify import DATA, pin, frame, disk, H, dot, sub, cross, det, distances, Mesh  # noqa: E402

seven = Path(sys.argv[1])
D = 10**12
duals = json.loads((seven / "papers/p5/duals.json").read_text())
for name, qs in [
    ("side_6", [149, 2700, 97000, 2700000]),
    ("side_6b", [138, 5300, 270000, 10500000]),
]:
    z = json.loads(pin(seven / "lab/refit/bridges/complete" / name / "frame.json", DATA[name]))
    print(name, "right inverse bound", frame(z)["right_inverse"])
    X = z["X"]
    m = disk(z)
    N = {i: [] for i in m.full}
    for i, j, k in m.t:
        n = cross(sub(X[j], X[i]), sub(X[k], X[i]))
        for v in {i, j, k} & m.full:
            N[v].append(n)
    for block in N.values():
        assert len(block) == 7
        a = list(zip(*block))
        g = [
            [100 * dot(u, v) - 9 * H**4 * (i == j) for j, v in enumerate(a)]
            for i, u in enumerate(a)
        ]
        # det(tI+g)>0 for all t>=0. Symmetry rules out nonpositive eigenvalues.
        assert sum(g[i][i] for i in range(3)) > 0
        assert sum(g[i][i] * g[j][j] - g[i][j] ** 2 for i, j in combinations(range(3), 2)) > 0
        assert det(g) > 0
    rings = {i: distances(m.adj, i) for i in m.full}
    assert len(duals[name]) == 4
    for k, q in enumerate(qs, 2):
        rows = duals[name][k - 2]
        centers = {i for i, h in rings.items() if all(h[j] > k for j in m.v - m.full)}
        assert centers == set(range(len(rows))) and len(rows) == [85, 29, 8, 1][k - 2]
        peak = 0
        for o, row in enumerate(rows):
            h = rings[o]
            ids = sorted((v for v in h if h[v] <= k), key=lambda i: (h[i], i))
            M = sum(h[i] == k for i in ids)
            assert M == [21, 56, 147, 385][k - 2]
            edges = [(i, j) for i, j in combinations(ids, 2) if j in m.adj[i]]
            assert all(type(t) is int and abs(t) <= 10**6 * D for t in row)
            assert len(row) == len(edges) + 7 * len(ids)
            alpha, beta = row[: len(edges)], row[len(edges) :]
            assert min(beta) >= 0
            res = {}
            for u, i in enumerate(ids):
                b = D * (h[i] == k) - M * (q * D // 100) * (i == o)
                w = [b - M * (t + 10**7) for t in beta[7 * u : 7 * u + 7]]
                res[i] = [dot(c, w) for c in zip(*N[i])]
            for a, (i, j) in zip(alpha, edges):
                for t, v in enumerate(sub(X[j], X[i])):
                    res[i][t] -= M * H * a * v
                    res[j][t] += M * H * a * v
            err = max(abs(v) for r in res.values() for v in r)
            assert err * 10**8 < M * H**2 * D
            peak = max(peak, (err + M * H**2 - 1) // (M * H**2))
        print(name, k, len(rows), q, "/100, ceiling e-12", peak)
for tag, i, j, f in [
    ("4", 50, 85, 182),
    ("4_quarter", 37, 64, 82),
    ("5", 76, 77, 95),
    ("5_low", 37, 65, 69),
    ("5_plain", 24, 74, 99),
]:
    z = json.loads((seven / "lab/sheets" / ("outward_" + tag + ".json")).read_text(), parse_float=F)
    m = Mesh(list(map(tuple, z["T"])))
    ids = [i, j, *m.t[f]]
    assert j in m.adj[i] and len(set(ids)) == 5
    depth = max(distances(m.adj, 0)[v] for v in ids)
    assert depth <= 4
    p, q, a, b, c = [z["P"][v] for v in ids]
    assert all(max(col) - min(col) < 2 for col in zip(p, q, a, b, c))
    # Segment parameter t, face weights u,v from p+t(q-p)=a+u(b-a)+v(c-a)
    mat = [sub(q, p), sub(a, b), sub(a, c)]
    den = det(mat)
    t, u, v = [det(mat[:r] + [sub(a, p)] + mat[r + 1 :]) / den for r in range(3)]
    low = min(t, 1 - t, u, v, 1 - u - v) * abs(den)
    assert low > F(324, 10**6)
    print(tag, depth, m.t[f], int(low * 10**6))
