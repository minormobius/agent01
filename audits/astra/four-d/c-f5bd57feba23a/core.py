"""Local rank and three-pose checks with sparse integer matrices."""

from collections import defaultdict
from fractions import Fraction as F
from itertools import combinations
from math import isqrt
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-6ce98a6e93be4"))
from anchor import read, edges, dot, sub, Q  # noqa: E402
from geometry import clearance  # noqa: E402

assert __debug__
base = Path(sys.argv[1]) / "seven/papers"
p = base / "p22"
disk = read(p / "poses.json")
T = disk["T"]
E = sorted(edges(T))
S = set(disk["active"])
allpts = set(range(85))
extra = {12, 25, 29, 34, 37, 44, 45, 60, 64, 65, 69, 75, 76, 77}
pin = allpts - S - extra
H = {i for i, t in enumerate(disk["ids"]) if t in "576 1506 1508 1509 1514 1515 1517".split()}
core = S - {51, 52, 56, 57, 33, 58, 73, 74}
Ec = [e for e in E if set(e) & core and set(e).isdisjoint(S - core)]
D = 10**100
assert len(E) == 196 and len(Ec) == 111 and len(core) == 34 and len(S) == 42
assert H <= pin and len(H) == 7 and len(pin) == 29


def data(name):
    return read(p / (name + ".json"))


def rank(A, d, lim=1, bycol=False):
    # Certify a squared singular threshold (lim/1e8)^2.
    if bycol:
        out = defaultdict(dict)
        for j, row in enumerate(A):
            for i, v in row.items():
                out[i][j] = v
        A = list(out.values())
    G = 1 << 144
    cols = defaultdict(dict)
    shift = (G * lim) ** 2 // 10**16
    gram = {i: defaultdict(int, {i: -shift}) for i in range(len(A))}
    for i, row in enumerate(A):
        for j, v in row.items():
            if v:
                cols[j][i] = (G * v + d // 2) // d
    for c in cols.values():
        for i, v in c.items():
            for j, u in c.items():
                gram[i][j] += v * u
    while gram:
        i = min(gram, key=lambda j: (len(gram[j]), -j))
        row = gram.pop(i)
        div = row.pop(i)
        assert div > 0, (len(A), lim, i)
        for j, a in row.items():
            assert gram[j].pop(i) == a
            for k, b in row.items():
                gram[j][k] -= (a * b + div // 2) // div
    return len(A)


def bars(e, *terms):
    i, j = e
    out = defaultdict(int)
    for Z, A, idx, c in terms:
        for a, b in [(i, j), (j, i)]:
            if a in A:
                for r, v in enumerate(sub(Z[a], Z[b])):
                    out[3 * a + r + 255 * idx] += v * c
    return out


def restrict(X, d, V=None, W=None, sites=core, which=Ec, lim=1):
    matrix = [bars(e, (X, sites, 0, 1)) for e in which]
    if V is not None:
        c = max(
            (3 * i + j for i in sorted(sites) for j in range(3)),
            key=lambda k: abs(V[k // 3][k % 3]),
        )
        assert abs(V[c // 3][c % 3]) * 10**5 > D
        if W is None:
            W = V
        else:
            assert c == 204
            print(
                "cubic replacement",
                c,
                "absolute v component floor times 1e6",
                abs(V[68][0]) * 10**6 // D,
            )
        assert d == D
        for idx, (i, j) in enumerate(which):
            matrix[idx] = {k: D * v for k, v in matrix[idx].items() if k != c}
            matrix[idx][c] = dot(sub(V[i], V[j]), sub(W[i], W[j]))
        d *= D
    assert rank(matrix, d, lim, True) == 3 * len(sites)


def pose(X, V, s, n):
    return [[a * n + s * b for a, b in zip(x, v)] for x, v in zip(X, V)]


def original():
    z = read(base / "p21/frame.json")
    B = edges(z["T"])
    N = defaultdict(set)
    for i, j in B:
        N[i].add(j)
        N[j].add(i)
    assert {78, 131, 576} <= N[216] and {215, 45, 78} <= N[130]
    for A, P, idx in [
        ({214, 350, 571, 572}, {45, 129, 570, 1506, 1508, 1509}, 1200000),
        ({215, 353, 574, 575}, {78, 216, 576, 1514, 1515, 1517}, 9900000),
    ]:
        M = [bars(e, (z["X"], A, 0, 1)) for e in B if set(e) & A and set(e) <= A | P]
        assert len(M) == rank(M, Q, idx) == 12
    # The final block is the one used in the implication for 131.
    inc = [
        [int(x == i) - int(x == j) for x in sorted(A)]
        for i, j in B
        if {i, j} & A and {i, j} <= A | P
    ]
    K = [[sum(u * v for u, v in zip(a, b)) for b in zip(*inc)] for a in zip(*inc)]
    assert K == [[5, -1, -1, -1], [-1, 4, 0, -1], [-1, 0, 4, -1], [-1, -1, -1, 4]]
    # det(tI-K) by permutations
    from itertools import permutations
    from math import prod

    for t in range(5):
        value = sum(
            (-1) ** sum(i > j for i, j in combinations(perm, 2))
            * prod(t * (i == j) - K[i][j] for i, j in enumerate(perm))
            for perm in permutations(range(4))
        )
        assert value == (t - 6) * (t - 4) * (t * t - 7 * t + 9)
    d = F(14, 1000)
    assert 96 * d * d > F(9899, 100000) ** 2 > 24 * F(202, 10000) ** 2 > 24 * d * d
    print(
        "P22 section 2. Printed estimate too large. Incidence Gram",
        K,
        "largest eigenvalue 6, squared bound",
        24 * d * d,
    )
    ref = {int(i): v for i, v in data("refit").items()}
    A = set(ref)
    on = {int(s) for s in disk["ids"] if s.isdigit()}
    mandated = {int(disk["ids"][i]) for i in S if disk["ids"][i].isdigit()}
    assert len(on) == 64 and len(mandated) == 30 and mandated <= A
    assert A & on - mandated == {131, 216, 217, 354, 355, 570, 577, 578}
    rows = [bars(e, (z["X"], A, 0, 1)) for e in B if A.intersection(e)]
    assert min(dot(a, a) for a in ref.values()) * 10**12 > D * D
    assert (
        max(abs(sum(ref[k // 3][k % 3] * v for k, v in row.items())) for row in rows) * 10**88
        < D * Q
    )
    assert len(A) == 136 and rank(rows, Q, 1000) == 363
    print("12-row thresholds .012 and .099, lock via 216,215,130. Refit rank 363.")


def triple(name):
    d = data(name)
    X, V, W = [d[k] for k in ["x", "v", "w"]]
    a = int(name == "triple")
    assert {i for i, v in enumerate(V) if any(v)} == S
    assert all(not any(W[i]) for i in allpts - S)
    J = []
    for e in E:
        i, j = e
        x, v, w = (sub(Z[i], Z[j]) for Z in [X, V, W])
        assert abs(dot(x, x) - D * D) * 10**94 < D**2
        J.append(bars(e, (X, allpts, 0, 100)))
        if set(e) & S:
            assert abs(100 * dot(x, v) + a * dot(w, v)) * 10**94 < D**2
            assert abs(200 * dot(x, w) + 100 * dot(v, v) + a * dot(w, w)) * 10**94 < D**2
            J.append(bars(e, (V, allpts, 0, 100), (X, S, 1, 100), (W, S, 1, a), (V, S, 2, a)))
            J.append(bars(e, (W, allpts, 0, 100), (V, S, 1, 100), (X, S, 2, 100), (W, S, 2, a)))
    assert rank(J, D // 10 if name == "secondB" else 100 * D, 5 if name == "secondB" else 2) == 458
    print(name, "joint rank", len(J))
    if name == "second":
        assert min(dot(V[i], V[i]) for i in S) * 10**6 > D**2 and dot(V[0], V[0]) * 10**4 > D**2
        assert (
            rank([bars(e, (X, allpts - pin, 0, 1)) for e in E if not set(e) <= pin], D, 20) == 156
        )
        restrict(X, D, V, W)
        clearance([[t * (Q // D) for t in x] for x in X], T, 49000)
    if a:
        poses = []
        for k in [-1, 0, 1]:
            pts = [[100 * x + 10 * k * v + k * k * w for x, v, w in zip(*r)] for r in zip(X, V, W)]
            restrict(pts, 100 * D)
            poses.append(pts)
            clearance([[t * (Q // (100 * D)) for t in x] for x in pts], T, 36000)
        for b, c in combinations(poses, 2):
            assert {i for i in allpts if b[i] != c[i]} == S
            assert (
                min(dot(sub(b[i], c[i]), sub(b[i], c[i])) for i in S) * 10**8 > 9 * (100 * D) ** 2
            )
        delta = [sub(x, y) for x, y in zip(poses[0], poses[-1])]
        print(
            "endpoint displacement floor in billionths",
            *[isqrt(dot(delta[i], delta[i]) * 10**18) // (100 * D) for i in [0, 68]],
        )


if __name__ == "__main__":
    original()
    for key in ["second", "secondB", "triple"]:
        triple(key)
