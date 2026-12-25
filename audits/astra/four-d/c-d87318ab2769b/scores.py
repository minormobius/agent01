"""Full-precision support checks and independent Arb score enclosures for P13."""

from math import isqrt
from pathlib import Path
import sys
from flint import arb, ctx
from geometry import read, Q, graph, normals, check_normals, dual, right_inverse, disk

assert __debug__
ctx.prec = 256
seven = Path(sys.argv[1]) / "seven"
here = seven / "papers/p13"


def refit(name, spacing, targets):
    z, _, _, layers, _, P, S = disk(here / (name + ".json"), spacing)
    right_inverse(z["X"], z["T"], Q)
    for label, values, degree, u, (floor, k) in zip(
        ["P", "E"], [P, S], [3, 2], [1, 2], targets, strict=True
    ):
        balls = [arb(v) / Q**degree + arb(0, "1e-50") for v in values]
        assert all(t > 0 for t in balls)
        ratios = [(balls[i] / balls[0]).min(arb(1)) for i in layers[2]]
        assert any(t < 1 for t in ratios)

        def score(k):
            return sum(t ** (arb(k) / (16384 * u)) for t in ratios)

        quarter = score(4096)
        assert floor < quarter * 10**6 < floor + 1
        assert score(k) > arb("9.6") > score(k + 1)
        print(label, quarter.str(18), "crossing numerator", k, k + 1)
        if name == "wide":
            print("wide vs P14 cutoff", "pass" if quarter < 6 * arb(5).sqrt() - 4 else "fail")
            if label == "E":
                assert quarter > 6 * arb(5).sqrt() - 4


def old(name, index):
    data = read(seven / "lab/refit/bridges/complete" / name / "frame.json")
    print(name)
    assert data["Q"] == Q
    right_inverse(data["X"], data["T"], Q)
    X, T = data["X"][:1625], data["T"][:2240]
    adj, _, _, _ = graph(len(X), T)
    blocks = normals(X, T)
    check_normals(blocks, 617, 9, 9)
    rows = read(here / "duals.json")[name]
    assert len(rows) == 85
    targets = read(here / "bounds.json")[index]
    sizes = []
    peak = 0
    results = []
    for i, row in enumerate(rows):
        ring = set.union(*(adj[j] for j in adj[i])) - adj[i] - {i}
        assert len(ring) == 21
        assert targets[i] == [w[0] for w in row]
        for j, w in zip(sorted(ring), row, strict=True):
            if w == [0]:
                continue
            assert set(w[1]) <= ring | adj[i] | {i}
            sizes.append(len(w[1]))
            peak = max(peak, dual(X, adj, blocks, i, j, w, "second"))
        results.append(
            [sum(isqrt(isqrt(w[0] * 10**18)) for w in row), sum(isqrt(w[0] * 10**6) for w in row)]
        )
    mins = [min((r[k], i) for i, r in enumerate(results)) for k in [0, 1]]
    print("positive", len(sizes), "sizes", min(sizes), max(sizes), "full residual <=", peak, "e-12")
    print("minima in millionths, centers", mins)
    assert (
        len(sizes) == [1444, 1457][index]
        and mins == [[(11303310, 49), (9862313, 49)], [(11152512, 49), (9723070, 49)]][index]
    )


for case in [
    ("wide", 2800, [(8431197, 2592), (9595854, 4084)]),
    ("d12", 1000, [(7050879, 1712), (9117160, 2860)]),
    ("d49", 300, [(7497394, 1743), (8473957, 2164)]),
    ("d24", 3, [(9593218, 4088), (11098831, 8754)]),
]:
    refit(*case)
for k, name in enumerate(("side_6", "side_6b")):
    old(name, k)
