"""Integer construction and verification of a polynomial approximate right inverse."""

from math import comb, isqrt

# All intermediate rounding in building the candidate is discarded by the final test.
G = 10**43
U = 10**10
# Four positive sample sites close to cos((2j+1) pi / 16).
nodes = (9807852804032304, 8314696123025452, 5555702330196022, 1950903220161283)
B = 10**16


def inverse(M, n):
    # Approximate M^T (M M^T)^(-1) on grid G. Sparse symmetric elimination.
    k = len(M)
    a = [{} for _ in M]
    mt = [[] for _ in range(n)]
    for i, r in enumerate(M):
        for j, x in r.items():
            mt[j].append((i, x))
    for col in mt:
        for i, x in col:
            for j, y in col:
                a[i][j] = a[i].get(j, 0) + x * y // G
    y = [[0] * k for _ in M]
    for i in range(k):
        y[i][i] = G
    record = []
    for _ in M:
        p = min((i for i, r in enumerate(a) if r), key=lambda i: len(a[i]))
        pivot = a[p].pop(p)
        assert pivot > 0
        row = [(j, x * G // pivot) for j, x in a[p].items()]
        record.append((p, row))
        col = y[p]
        for j, u in row:
            t = a[j]
            t.pop(p)
            for l, w in a[p].items():
                t[l] = t.get(l, 0) - u * w // G
            y[j] = [v - u * b // G for v, b in zip(y[j], col, strict=True)]
        y[p] = [v * G // pivot for v in col]
        a[p].clear()
    for i, row in reversed(record):
        for j, w in row:
            y[i] = [v - w * b // G for v, b in zip(y[i], y[j], strict=True)]
    return [[sum(a * y[i][j] for i, a in c) // G for j in range(k)] for c in mt]


def sample(P, den, sites, E):
    from verify22 import row

    idx = [3 * i + c for i in sorted(sites) for c in range(3)]
    terms = []
    for h in [*nodes, *(-x for x in nodes)]:
        z = [0] * 255
        for p in reversed(P):
            z = [x * h // B + u * G // den for x, u in zip(z, p, strict=True)]
        coords = [z[i : i + 3] for i in range(0, 255, 3)]
        M = [{idx.index(c): x for c, x in row(coords, e, sites).items()} for e in E]
        weights = [B, h]
        for _ in range(6):
            weights.append(2 * h * weights[-1] // B - weights[-2])
        weights[0] = B // 2
        terms.append((weights, inverse(M, len(idx))))
    return [
        [
            [
                (sum(w[k] * r[i][j] for w, r in terms) * U) // (4 * B * G)
                for j in range(len(E))
            ]
            for i in range(len(idx))
        ]
        for k in range(8)
    ]


def cheb(P):
    # Convert monomials to Chebyshev polynomials. Scale by 2^degree.
    m = len(P) - 1
    rows = []
    for i in range(m + 1):
        weights = [
            comb(j, (j - i) // 2) << (m - j + int(i > 0)) for j in range(i, m + 1, 2)
        ]
        rows.append(
            [
                sum(c * x for c, x in zip(weights, v, strict=True))
                for v in zip(*P[i::2], strict=True)
            ]
        )
    return rows


def frob(a):
    return isqrt(sum(v * v for r in a for v in r)) + 1


def check(P, den, sites, E):
    R = sample(P, den, sites, E)
    from verify22 import row

    ind = [3 * i + c for i in sorted(sites) for c in range(3)]
    A = []
    for p in cheb(P):
        z = [p[i : i + 3] for i in range(0, 255, 3)]
        A.append([[(ind.index(c), x) for c, x in row(z, e, sites).items()] for e in E])
    # Test all coefficients using 2 T_i T_j = T_(i+j) + T_|i-j|.
    n = len(E)
    scale = den * U * (1 << len(P))
    errors = [[[0] * n for _ in E] for _ in range(len(A) + len(R) - 1)]
    for k in range(n):
        errors[0][k][k] = -scale
    for i, a in enumerate(A):
        for j, b in enumerate(R):
            for k, v in enumerate(a):
                c = errors[i + j][k]
                d = errors[abs(i - j)][k]
                for l, x in v:
                    for u, z in enumerate(b[l]):
                        h = x * z
                        c[u] += h
                        d[u] += h
    nr = sum(map(frob, R))
    err = sum(map(frob, errors))
    assert nr < 120000 * U and err * 6 < scale
    return R
