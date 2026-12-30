"""Checks for the packing transition below H*. Run with python3 -BS fringe.py."""
from fractions import Fraction

from eight_open import old
from fourstars import link, normal, speeds, turn
from neighbor import (I, SCALE, a, b, common, cross, dot, frame, h, half, k,
                      minus, mul, plus, point, q, span, spoke, tip_speed, zero)
from tangent import FACES, JOBS, face, pair


W = span(q(86330, 100000), q(86336, 100000))
R = span(q(-37239, 100000), q(-37233, 100000))
# U,A,B,C,D, then seven edge multipliers, then five ball multipliers.
SEED = [1177798984, -2822079987, -9520958675, 1177798984, -7177981487, -6862169578,
        4950120340, -5000030737, 7106053845, 2673186065, -9349451588, 2332773298,
        -1532066033, 6973782957, 7001365934, 2850820220, -3210631431, -7965449237,
        2040966549, -1581758716, -10687281492, 1327582208, 4122369353, 9610336003,
        79201206, 1988270964, 14282308780]
EDGES = [(0, 1), (0, 2), (1, 2), (0, 3), (2, 3), (2, 4), (3, 4)]


def inverse(rows):
    """Exact inverse of the midpoint matrix, rounded outwards at the end."""
    n = len(rows)
    m = [[Fraction(x.lo+x.hi, 2*SCALE) for x in row] +
         [Fraction(int(i == j)) for j in range(n)] for i, row in enumerate(rows)]
    for j in range(n):
        i = next(i for i in range(j, n) if m[i][j])
        m[i], m[j] = m[j], m[i]
        m[j] = [x/m[j][j] for x in m[j]]
        for i in range(n):
            if i != j and m[i][j]:
                m[i] = [x-m[i][j]*y for x, y in zip(m[i], m[j], strict=True)]
    return [[q(x.numerator, x.denominator) for x in row[n:]] for row in m]


def norm(x):
    return max(abs(x.lo), abs(x.hi))


def critical(r, w):
    c, e, n, j = frame(r)
    L = (1-c[2]*c[2]).sqrt()
    # cos H* = -f/(2 h L), sin H* = N_z/(h L).
    D = plus(mul(e, half), mul(plus(mul(e, c[2]*q(1, 4)), mul(n, n[2])),
                               (h*L).reciprocal()))
    y = (w-q(1, 4))*h.reciprocal()
    o = (half, y, (q(3, 4)-y*y).sqrt())
    return c, n, j, L, D, o


def system(r, x):
    c, _, j, _, D, _ = critical(r, W)
    Y = (zero, a, b, c, D)
    d = minus(D, b)
    p = (half*d[2]-c[2])*q(4, 3)
    t = (d[2]-half*c[2])*q(4, 3)
    F = plus(a, mul(b, 2*r-1))
    inv = dot(F, F).sqrt().reciprocal()
    m = mul(F, inv)
    g = [plus(mul(k, u*inv), mul(m, v)) for u, v in
         [(2*r, 0), (-1, 0), (1-2*r, t-p), (0, p), (0, -t)]]
    J = [[point(0)]*27 for _ in x]
    f = [point(0)]*27
    V = [x[i:i+3] for i in range(0, 15, 3)]
    for i in range(5):
        f[22+i] = half*(dot(V[i], V[i])-1)
        for j in range(3):
            l = 3*i+j
            f[l] = x[22+i]*V[i][j]-g[i][j]
            J[l][l] = x[22+i]
            J[l][22+i] = J[22+i][l] = V[i][j]
    for row, (u, v) in enumerate(EDGES, 15):
        bar = minus(Y[u], Y[v])
        f[row] = dot(bar, minus(V[u], V[v]))
        for i, sign in [(u, 1), (v, -1)]:
            for j in range(3):
                l = 3*i+j
                coef = sign*bar[j]
                f[l] += coef*x[row]
                J[l][row] = J[row][l] = coef
    return f, J


def certify(r, radius, low, high):
    x = [q(i, 10**10) for i in SEED]
    box = [v+span(-radius, radius) for v in x]
    f, _ = system(r, x)
    _, J = system(r, box)
    C = inverse(J)
    for i, row in enumerate(C):
        error = norm(sum(u*v for u, v in zip(row, f, strict=True)))
        lip = sum(norm(sum(u*v for u, v in zip(row, col, strict=True))-int(i == j))
                  for j, col in enumerate(zip(*J, strict=True)))
        assert error*SCALE+lip*radius.hi < radius.lo*SCALE, (i, error, lip)
    assert all(mu.lo > 0 for mu in box[22:])
    c, n, j, L, D, o = critical(r, W)
    lam = sum(box[22:])*L.reciprocal()
    assert low.hi < lam.lo and lam.hi < high.lo, (lam.lo, lam.hi)
    ou, oa = dot(o, box[:3]), dot(minus(o, a), box[3:6])
    assert ((ou*ou-ou*oa+oa*oa)*q(4, 3)).hi < SCALE
    assert box[8].lo > 0 and dot(n, box[9:12]).lo > 0
    assert dot(cross(minus(D, b), j), box[12:15]).hi < 0
    print('lambda in', (lam.lo, lam.hi), '/', SCALE)
    return box


def backward(r, w, box, jobs=JOBS):
    # Values and derivatives at the critical limit, before translation.
    c, n, j, _, D, o = critical(r, w)
    P = minus(mul(o, half), cross(o, a))
    S = turn(c, b, point(10))
    Z = common(S, P)[0]
    l = spoke(q(17, 20))
    d = minus(D, b)
    e = common(l, d)[0]
    X = dict(U=zero, O=o, A=a, B=b, C=c, D=D, S=S, P=P, Z=Z,
             G=plus(b, a), F=plus(b, l), E=plus(b, e))
    cp = tip_speed(b, S, c, k, zero)
    M = cross(d, j)
    jp = minus(cp, k)
    base = cross(cross(j, jp), d)
    omega = (dot(M, plus(k, base))-q(5, 8))*q(4, 3)
    dp = plus(base, mul(cross(j, d), omega))
    lp = mul(cross(a, l), q(3, 2))
    ep = tip_speed(l, d, e, lp, dp)
    V = dict.fromkeys(X, zero)
    V.update(B=k, C=cp, D=plus(k, dp), G=k, F=plus(k, lp), E=plus(k, ep))
    for labels, alpha, beta, u, v in [
            ('AOUBGRTJ', point(5), q(-7, 2), 3, q(3, 10)),
            ('CDBUSILV', point(8), point(-3), 4, 0),
            ('DEBCIXYW', point(-8), point(20), q(3, 2), 2)]:
        speeds(V, link(X, labels, (alpha, beta, -1)), u, v)
    for i, label in enumerate('BCD', 2):
        assert dot(V[label], box[3*i:3*i+3]).lo > 0
    drift = plus(minus(o, mul(a, q(1, 5))), mul(cross(o, a), q(1, 16)))
    J = {f: normal(X, f) for f in FACES}
    mp = plus(cross(dp, j), cross(d, jp))
    bpp = (point(0), -h.reciprocal(), point(0))
    # Signed time x <= 0, translation -x^2 Q/64.
    bpp = minus(bpp, mul(drift, q(1, 32)))
    assert (-mp[2]-half*dot(M, bpp)).lo > q(1, 20).hi
    data = X, V, J, drift, mp, bpp
    assert dot(M, minus(X['U'], b)).lo > 0 and dot(M, minus(X['E'], b)).hi < 0
    assert min(dot(M, V[p]).lo for p in 'CD') > 0
    counts = [sum(job[0] == pair and len(set(job[1]) & set(job[2])) == i
                  for job in JOBS) for i in range(3)]
    assert counts == [173, 93, 30]
    assert 94 + 12 + 1 + 2*counts[0] + sum(counts[1:]) == len(FACES)**2
    assert JOBS.count((face, 'BDC')) == 1
    pending = [job for job in jobs if job != (face, 'BDC')
               and not job[0](data, *job[1:])]
    # For earlier UBC and later BDC use the UBC plane.
    assert dot(n, D).lo > 0
    assert {f for f in FACES if f != 'BDC' and 'B' in f and
            len(set(f) & set('BDC')) == 2} == {'UBC', 'BED'}
    return pending


def cover(x):
    return I(int(x.lo*SCALE)-1, int(x.hi*SCALE)+1)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    box = certify(R, q(3, 1000), q(34, 10), q(35, 10))
    assert not backward(R, W, box)
    print(len(JOBS), 'limit tests with the BDC corner handled separately')
    _, o0, a0, b0, c0, _ = old()
    r0, w0 = dot(a0, c0), dot(o0, b0)
    rb, wb = cover(r0), cover(w0)
    assert R.lo < rb.lo <= rb.hi < R.hi and W.lo < wb.lo <= wb.hi < W.hi
    certify(rb, q(1, 10**6), q(343616, 10**5), q(343618, 10**5))
