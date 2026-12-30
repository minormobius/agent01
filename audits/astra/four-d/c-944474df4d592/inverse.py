"""Form the actual right inverse and take absolute row sums after combining paths."""

from fractions import Fraction as F


def sub(a, b):
    return tuple(x - y for x, y in zip(a, b, strict=True))


def dot(a, b):
    return sum(x * y for x, y in zip(a, b, strict=True))


def one(a):
    return sum(map(abs, a))


def dual(A):
    # Gaussian elimination on the Gram matrix. Return rows of (A A^T)^-1 A.
    m = len(A)
    g = [[F(dot(x, y)) for y in A] + list(x) for x in A]
    det = 1
    for j in range(m):
        fact = g[j][j]
        assert fact > 0
        det *= fact
        g[j] = [x / fact for x in g[j]]
        for i in range(m):
            if i != j:
                g[i] = [a - g[i][j] * b for a, b in zip(g[i], g[j])]
    W = [r[m:] for r in g]
    assert all(dot(r, c) == int(i == j) for i, r in enumerate(A) for j, c in enumerate(W))
    return W, det


def update(out, x, multiple):
    for col, z in x.items():
        out[col] = out.get(col, 0) + multiple * z


def bounds(P, U, Q, edges):
    assert P[:2] == [[0, 0, 0], [Q, 0, 0]] and P[2][2] == 0 and 2 * P[2][1] > Q
    assert U[:3] == [[0, 0, Q]] * 3
    p = [[F(x, Q) for x in y] for y in P]
    u = [[F(x, Q) for x in y] for y in U]
    inv = [[{}, {}, {}]]
    path = [F(0)]
    e0 = e1 = F(0)
    piv = []
    for i in range(1, len(p)):
        cols = [(v, w) for v, w in edges if w == i]
        assert len(cols) == i if i < 3 else len(cols) in (2, 3)
        A = [sub(p[i], p[v]) for v, _ in cols]
        W, det = dual(A)
        if i >= 3:
            piv.append((det, len(A)))
        h = [{}, {}, {}]
        b = [0, 0, 0]
        for (v, w), r, d in zip(cols, A, W):
            rhs = {(v, w): F(1)}
            for coord, x in zip(inv[v], r):
                update(rhs, coord, x)
            for j in range(3):
                update(h[j], rhs, d[j])
                b[j] += abs(d[j]) * (1 + one(r) * path[v])
            e0 = max(e0, abs(dot(r, r) - 1) / 2)
            e1 = max(e1, abs(dot(r, sub(u[w], u[v]))))
        inv.append(h)
        path.append(max(b))
    # Check every row of DF(p) times this inverse against the identity.
    for v, w in edges:
        got = {}
        for t in (v, w):
            for j, x in enumerate(sub(p[t], p[v + w - t])):
                update(got, inv[t][j], x)
        assert {k: y for k, y in got.items() if y} == {(v, w): 1}
    assert all(not any(x.values()) for row in range(3) for x in inv[row][2:])
    assert all(not any(z for (i, j), z in x.items() if j >= 3) for a in inv[:3] for x in a)
    L = max(one(x.values()) for a in inv for x in a)
    Lout = max(one(z for (i, j), z in x.items() if j >= 3) for a in inv for x in a)
    M = max(abs(r) for a in u for r in a)
    rho = F(1, 10**10)

    def estimates(norm):
        vel = norm * (e1 + 12 * rho * M) / (1 - 12 * rho * norm)
        return vel, 6 * rho + 12 * rho * (1 + 2 * M) + 3 * vel

    loose = max(path)
    print(
        "edge and flex residual numerators (over 2Q^2 and Q^2)", int(e0 * 2 * Q**2), int(e1 * Q**2)
    )
    print(
        "path bound, velocity and plane budgets",
        *[f"{float(x):.12g}" for x in (loose, *estimates(loose))],
    )
    print("assembled inverse and restricted inverse", float(L), float(Lout))
    print("radius used, fixed point upper estimate", float(rho), float(L * (e0 + 6 * rho**2)))
    print("restricted velocity and plane budgets", *[float(x) for x in estimates(Lout)])
    for k in [2, 3]:
        pivot = min(d for d, n in piv if n == k)
        print("pivot", k, float(pivot) ** (1 if k == 2 else 0.5))
        assert pivot > F(1667, 10000) ** (k - 1)
    assert Lout <= L <= loose and 12 * rho * L < 1 and L * (e0 + 6 * rho**2) < rho
    assert F(2436178, 1000) < loose < F(2436179, 1000)
    assert F(3721, 10**9) < estimates(loose)[0] < F(3722, 10**9)
    assert F(1116, 10**8) < estimates(loose)[1] < F(1117, 10**8)
    assert L < F(62089, 1000) and Lout < F(60989, 1000)
    assert 2 * e0 * Q**2 == 2357527939360347 and e1 * Q**2 == 1171294430549150
    assert M < F(1274, 1000) and L * (e0 + 6 * rho**2) < F(732, 10**16)
    assert estimates(Lout)[0] < F(932, 10**10) and estimates(Lout)[1] < F(285, 10**9)
    assert min(d for d, n in piv if n == 3) < F(167, 1000) ** 2
    return rho, M, estimates(Lout)
