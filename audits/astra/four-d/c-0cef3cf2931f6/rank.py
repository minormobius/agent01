"""Rebuild the joint derivative row by row and compare both sparse Gram matrices."""

import sys
from collections import defaultdict
from math import lcm
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "c-d87318ab2769b"))
from geometry import Q, sub, read, disk  # noqa: E402

assert __debug__


def gram(rows, cols, weights):
    # Work one output row at a time. Each entry is a dot product
    # in the column coordinates shared by its two row indices.
    for row in rows:
        output = defaultdict(int)
        for k, u in row.items():
            scalar = weights[k] * u
            for j, v in cols[k].items():
                output[j] += scalar * v
        yield output


def transpose(rows, n):
    cols = [{} for _ in range(n)]
    for j, row in enumerate(rows):
        for i, v in row.items():
            assert 0 <= i < n
            cols[i][j] = v
    return cols


def rank(path, z, edges, family=False):
    X, V, S = z["X"], z["V"], z["scales"]
    slow = set(z["slow"])
    n = len(X)
    five = n == 617
    assert len(S) == n and all(type(a) is int and (10 if five else 1) <= a <= 10**10 for a in S)
    grid = 10 ** (17 if five else 21)
    shift = 10 ** (5 if five else 6)
    d = lcm(*S)
    unit = d * Q
    lengths, tangents = [], []
    counts = [0] * 3
    for i, j in edges:
        e = sub(X[j], X[i])
        lengths.append(
            {(a * 6 + h): s * d * eh for a, s in ((i, -1), (j, 1)) for h, eh in enumerate(e)}
        )
        m = (i in slow) + (j in slow)
        counts[m] += 1
        if m == 2 and not family:
            continue
        live = [a for a in (i, j) if m == 2 or a not in slow]
        scale = max(S[a] for a in live)
        factor = d // scale
        # For a mixed edge the derivative at q=0 uses just the fast field.
        dv = sub(V[j] if j in live else (0,) * 3, V[i] if i in live else (0,) * 3)
        row = {}
        for a, s in ((i, -1), (j, 1)):
            for h in range(3):
                row[a * 6 + h] = s * 1000 * factor * dv[h]
                if a in live:
                    row[a * 6 + h + 3] = s * S[a] * factor * e[h]
        tangents.append(row)
    rows = lengths + tangents
    m = len(rows)
    assert m == (2895 if five else 1092 if family else 969)
    L = read(path)
    pivots, cols = zip(*L)
    assert all(type(t) is int and t > 0 for t in pivots)
    assert all(
        len(dict(c)) == len(c) and all(0 <= k < m and type(a) is int for k, a in c) for c in cols
    )
    factors = [dict(c) for c in cols]
    A = gram(rows, transpose(rows, 6 * n), [1] * (6 * n))
    B = gram(transpose(factors, m), factors, pivots)
    assert unit**2 % grid**3 == 0 and unit**2 % shift == 0
    worst = 0
    for i, (a, b) in enumerate(zip(A, B, strict=True)):
        a[i] -= unit**2 // shift
        scale = unit**2 // grid**3
        error = sum(abs(a[j] - b[j] * scale) for j in set(a) | set(b))
        worst = max(worst, error)
    print(
        "edge classes FF FS SS",
        *counts,
        "rows",
        m,
        "shift 1/",
        shift,
        "defect",
        format(worst / unit**2, ".10g"),
    )
    assert worst * 10**8 < unit**2
    inv = 30000 if five else 40000
    assert (10**8 // shift - 1) * inv**2 > m * 10**8
    # 1e-30 or 1e-120 Brouwer box. Use exact scaled integer inequalities.
    D = 10**30 if family else 10**120
    assert inv * (D * D * 10**3 + 12 * 10**180 + (10**138 * D * D if family else 0)) < D * 10**180
    assert 24 * inv < D
    if not family:
        assert 2 * inv * (10**120 + 24 * 10**180) < 10**190


if __name__ == "__main__":
    path = Path(sys.argv[1]) / "seven/papers/p14"
    z, _, E, *_ = disk(path / "disk5.json", 25900)
    assert sorted(z["slow"]) == [1, 2, 6, 7, 8, 9, 13, 14, 15, 16, 17, 18, 25, 26, 27, 28, 46]
    rank(path / "gram.json", z, E)
