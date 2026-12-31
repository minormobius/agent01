"""Check a quantitative right inverse of the outer edge equations."""

from math import sqrt

from long_straight_disk4 import ball, build, edges, faces, Q, rat, sub
from long_straight_slit import separation, family, LIMIT
from long_straight_collar import cover
from long_straight_frontier import rebuild
from check import add, cross, dot, I, norm2, scale

P = 10**12


def candidate(rows, columns):
    """Floating suggestion only. Return integer rows for B times P."""
    # Cholesky of J J^T followed by triangular solves. Starting at
    # outer rows reduces the number of fill entries.
    n = len(rows)
    lower = []
    diag = []
    for i, a in enumerate(rows):
        row = {}
        for j, c in enumerate(lower):
            z = sum(x*rows[j].get(k, 0) for k, x in a.items()) / (P*P)
            z -= sum(row[k]*x for k, x in c.items() if k in row)
            if z:
                row[j] = z/diag[j]
        lower.append(row)
        diag.append(sqrt(sum(x*x for x in a.values())/(P*P) - sum(x*x for x in row.values())))
    result = []
    for i, a in enumerate(rows):
        v = [0.0]*columns
        for j, x in a.items():
            v[j] = x/P
        for j, x in lower[i].items():
            v = [u-x*w for u, w in zip(v, result[j])]
        result.append([u/diag[i] for u in v])
    for i in reversed(range(n)):
        v = result[i] = [u/diag[i] for u in result[i]]
        for j, x in lower[i].items():
            result[j] = [u-x*w for u, w in zip(result[j], v)]
    return [[round(x*P) for x in v] for v in zip(*result)]


def verify_inverse(p, h, frozen, *, equations=None, varying=None, bound=33, gain_bound=11,
                   row_bounds=None, input_errors=None):
    """Half-squared edge lengths. All matrix inequalities use integer bounds."""
    free = sorted(set(range(len(p))) - frozen)
    old = sorted(frozen)
    a = {j: 3*i for i, j in enumerate(free)}
    b = {j: 3*i for i, j in enumerate(old)}
    J, K = [], []
    if equations is None:
        equations = edges(faces(h))
    for u, v in sorted(equations, reverse=True):
        if u in frozen and v in frozen:
            continue
        j, k = {}, {}
        for d, z in enumerate(sub(p[u], p[v])):
            t = ((z.lo+z.hi)*P+Q)//(2*Q)
            assert (t-1)*Q <= z.lo*P <= z.hi*P <= (t+1)*Q
            for vertex, val in ((u, t), (v, -t)):
                if vertex in frozen:
                    if varying is None or vertex in varying:
                        k[b[vertex]+d] = val
                else:
                    j[a[vertex]+d] = val
        J.append(j)
        K.append(k)
    n = len(J)
    B = candidate(J, 3*len(free))
    assert len(B) == 3*len(free) and all(len(row) == n for row in B)
    # beta bounds the row sum of the integer matrix P B.
    beta = max(sum(map(abs, row)) for row in B)
    err = gain = 0
    for i, row in enumerate(J):
        v = [0]*n
        v[i] = -P*P
        for j, x in row.items():
            v = [u+x*w for u, w in zip(v, B[j])]
        err = max(err, sum(map(abs, v)) + len(row)*beta)
    if input_errors is not None:
        assert row_bounds is not None and varying is None
        assert set(input_errors) <= frozen
        radii = [d for j in old for d in input_errors.get(j, (0, 0, 0))]
        assert len(radii) == 3*len(old)
        assert all(isinstance(d, int) and d >= 0 for d in radii)
        worst = max(radii)
    for row in B:
        v = [0]*(len(old)*3)
        for x, k in zip(row, K):
            for j, y in k.items():
                v[j] += x*y
        bound_bk = sum(map(abs, v)) + 3*beta
        gain = max(gain, bound_bk)
        if row_bounds is not None:
            if input_errors is not None:
                # Weight each column of the rounded product by the
                # corresponding anchor error. K has at most three
                # entries per equation with rounding error <= 1/P.
                bound_bk = sum(abs(x)*d for x, d in zip(v, radii)) + 3*beta*worst
            row_bounds.append((sum(map(abs, row)), bound_bk))
    assert all(sum(map(abs, k.values())) + len(k) <= 2*P for k in K)
    print("fixed, rows, columns, B, BK, residual",
          len(old), n, len(B), beta/P, gain/(P*P), err/(P*P))
    assert beta < bound*P and gain < gain_bound*P*P and err*10**6 < P*P
    return n


def neighborhood(p, h):
    assert h[5] == [30, 4, 7, 6, 24, 33, 34]
    assert norm2(sub(p[30], p[33])).hi*10**60 < Q
    assert Q % 10**5 == 0
    e = 12*(Q//10**5)
    w = [[I(z.lo-e, z.hi+e) for z in v] for v in p]
    a, x, y, b, d = [sub(w[i], w[5]) for i in (30, 33, 34, 4, 24)]
    r = cross(add(a, x), y)
    assert dot(r, cross(a, y)).lo > 0
    # The wrong sign forces a crossing between the cones BA and DX.
    assert dot(a, cross(d, r)).lo > 0 and dot(b, cross(d, x)).lo > 0
    assert dot(a, cross(r, b)).hi < 0 and dot(d, cross(b, a)).hi < 0
    counts = separation(w, h, r)
    print("faces, pairs, partitions, rescaled", *counts)
    assert counts == (315, 49455, 51898, 58)


def seed(k):
    p, h, r = rebuild(k)
    # The same reflection as in mirror. Keep the derivative enclosures
    # until after reflecting, before taking the interval hull.
    o, a, b = [p[i] for i in (52, 69, 71)]
    n = cross(sub(a, o), sub(b, o))
    d = dot(n, sub(p[70], o))
    p[70] = sub(p[70], scale(n, rat(2)*d*norm2(n).inv()))
    return p, h, r


def control(p, h):
    assert LIMIT == 10**6
    family(I(0, Q//LIMIT))
    u, links, _ = cover(seed, 64)
    assert all(h[i] == row for i, row in links.items())
    old = ball(h, 5, 3)
    size = max(max(x.hi-y.lo, y.hi-x.lo) for i in old for x, y in zip(p[i], u[i]))
    print("max coordinate change through radius three <=", size/Q)
    assert 10**5*size < Q


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    p, h, _ = build(rat(0))
    neighborhood(p, h)
    for depth in (1, 2, 3):
        assert verify_inverse(p, h, ball(h, 5, depth)) == (532, 483, 350)[depth-1]
    control(p, h)
