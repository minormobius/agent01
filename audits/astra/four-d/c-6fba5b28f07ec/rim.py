"""Independent P16 disk and dual tests, including actual row perturbation weights."""

from itertools import combinations
from pathlib import Path
from collections import Counter
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-0cef3cf2931f6"))
from rank import rank  # noqa: E402
from geometry import Q, read, disk, dot, cross, normals  # noqa: E402

assert __debug__
papers = Path(sys.argv[1]) / "seven/papers"
source = papers / "p15"
z, adj, E, rings, full, P, S = disk(source / "rim32.json", 8900)
rank(source / "rim32-gram.json", z, E, True)
slow = set(z["slow"])
assert len(slow) == len(z["slow"])
assert [len(r - slow) for r in rings[1:]] == [3, 8, 15, 32]
targets = rings[4] - slow
excess = min(S[i] for i in targets) - S[0]
assert 100 * excess > Q**2
print("fast ring four", len(targets), "minimum squared speed excess", format(excess / Q**2, ".10g"))
rows = read(papers / "p16/all.json")
assert set(rows) == set(map(str, targets))
G = 10**30
X = [[v * G // Q for v in row] for row in z["X"]]
blocks = normals(X, z["T"])
D = 10**17


def sigma(rows):
    # Evaluate coefficients of det(tI+N^t N-b^2 I).
    # Nonnegative real roots are impossible if all positive.
    cols = list(zip(*rows))
    gram = [[sum(u * v for u, v in zip(a, b, strict=True)) for a in cols] for b in cols]

    def exceeds(b):
        y = [
            [x - ((i == j) * b * b * G**4 // 10**12) for i, x in enumerate(row)]
            for j, row in enumerate(gram)
        ]
        return (
            sum(y[i][i] for i in range(3)) > 0
            and sum(y[i][i] * y[j][j] - y[j][i] ** 2 for i, j in combinations(range(3), 2)) > 0
            and dot(y[0], cross(y[1], y[2])) > 0
        )

    lo, hi = 0, 3 * 10**6
    assert exceeds(lo) and not exceeds(hi)
    while hi - lo > 1:
        b = (hi + lo) // 2
        if exceeds(b):
            lo = b
        else:
            hi = b
    return lo


allowed = set(range(85)) | {115, 117}
sv = {}
for i in sorted(allowed):
    assert len(blocks[i]) == (7 if i < 85 else 3)
    sv[i] = sigma(blocks[i])
    assert sv[i] >= (800000 if i == 0 else 450000 if i < 85 else 6000)
print(
    "singular lower bounds in millionths o, other full, 115, 117",
    sv[0],
    min(sv[i] for i in range(1, 85)),
    sv[115],
    sv[117],
)
# Squared Frobenius bound for even a seven-face star.
assert 21 * 20**2 < 1000**2
# Each cross component has two products. Use exact inequalities in
# multiples of 10^-18 and allow the four-unit edge perturbation.
assert 16 * 10**18 + 32 < 20 * 10**18
assert 7 * (10**6 + 4) * (4 + 20) + 4 < 2 * 10**8


def dual(j):
    i, sign, ids, reserve, weights = rows[str(j)]
    assert i in adj[j] and {0, i} <= set(ids) <= allowed and j not in ids
    assert ids == sorted(set(ids)) and sign in (-1, 1) and type(sign) is int
    assert type(reserve) is int and 10**9 <= reserve <= D
    assert all(type(y) is int and abs(y) <= D * 10**6 for y in weights)
    if i in rings[4]:
        assert (i, j, sign) in [(115, 190, -1), (117, 194, -1)]
        assert set(ids) - rings[3] - set(range(29)) == {i} and reserve >= 10**12
    else:
        assert i in rings[3] and max(ids) < 85
    # Build active columns at each supported vertex without assembling
    # the owner's global edge and incidence matrices.
    edges = [(a, b) for a, b in combinations(ids, 2) if b in adj[a]]
    y = dict(zip(edges, weights[: len(edges)], strict=True))
    pos = len(edges)
    worst = 0
    bound = 0
    for k in ids:
        mult = len(blocks[k])
        beta = weights[pos : pos + mult]
        pos += mult
        assert len(beta) == mult and min(beta) >= 0
        normals_w = [b + reserve + 2 * D * (k == 0) for b in beta]
        edges_w = {a: y[tuple(sorted((a, k)))] for a in adj[k].intersection(ids)}
        if k == i:
            edges_w[j] = sign * D
        # Bound each row separately, including its signed target.
        allowance = 4 * sum(map(abs, edges_w.values())) + 20 * sum(normals_w)
        bound = max(bound, allowance)
        for h in range(3):
            v = sum(u * n[h] for u, n in zip(normals_w, blocks[k], strict=True))
            v += G * sum(w * (X[k][h] - X[a][h]) for a, w in edges_w.items())
            worst = max(worst, abs(v))
            assert 10**10 * abs(v) < D * G**2
            # |R_k|_2 <= sqrt(3) times the component bound, including
            # the full neighborhood. Verify absorption for this block.
            lower = 700 if k == 0 else 400 if k < 85 else 5
            error = abs(v) * 10**18 + G**2 * allowance
            assert 3 * (1000 * error) ** 2 < (reserve * lower * G**2 * 10**18) ** 2
    assert pos == len(weights)
    assert bound < 2 * 10**8 * D
    return (worst + G**2 - 1) // G**2, (bound + D - 1) // D


limits = {}
kinds = Counter()
for j in sorted(targets):
    i, sign, ids, reserve, _ = rows[str(j)]
    kinds["rim" if i >= 85 else "radial", sign] += 1
    limits[j] = dual(j)
    if i >= 85:
        print(
            "rim i j sign size reserve*1e17 grid*1e17 change*1e18",
            i,
            j,
            sign,
            len(ids),
            reserve,
            *limits[j],
        )
assert kinds["rim", -1] == 2
print("sign counts", sorted(kinds.items()))
print("max grid residual ceil in 1e-17", max(v[0] for v in limits.values()))
print("max change allowance ceil in 1e-18", max(v[1] for v in limits.values()))
print("smallest reserve*1e17 and target", min((rows[str(j)][3], j) for j in targets))
print("verified targets", sorted(targets))
