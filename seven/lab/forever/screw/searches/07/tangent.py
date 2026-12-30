"""Five stars at the sharp threshold. Run with python3 -BS tangent.py."""
from fifth import FACES, separator, topology
from fourstars import WBOX, distinct, link, normal, turn
from neighbor import (R, SCALE, a, b, common, cross, dot, frame, h, half, k, minus,
                      mul, plus, point, q, span, split, spoke, tip_speed, zero)

END = q(1, 100000)
TIME = span(point(0), END)
EXTRA = span(point(0), q(1, 10000))
STILL = 'UAOSZP'
GAP = END*END
LARGE = span(point(-12), point(12))


def tube(p, rhs):
    pos = plus(p, mul((LARGE,)*3, TIME))
    for _ in range(3):
        vel = rhs(pos)
        assert all(LARGE.lo < v.lo and v.hi < LARGE.hi for v in vel)
        pos = plus(p, mul(vel, TIME))
    return pos, vel


def spin(p, axis, velocity, rate):
    angular = plus(cross(axis, velocity), mul(axis, rate))
    return tube(p, lambda x: cross(angular, x))


def bridge(p, l, r, lp, rp):
    return tube(p, lambda x: tip_speed(l, r, x, lp, rp))


def extend(X, V, data, left, right):
    i, j, l, u, v, w, _, _, p, m, z = data
    a1 = minus(X[j], X[i])
    a2 = minus(X[l], X[i])
    x, xp = spin(p, a1, minus(V[j], V[i]), left)
    y, yp = spin(z, a2, minus(V[l], V[i]), right)
    t, tp = bridge(m, x, y, xp, yp)
    for key, pos, vel in zip((u, v, w), (x, t, y), (xp, tp, yp), strict=True):
        X[key] = plus(X[i], pos)
        V[key] = plus(V[i], vel)


def build(r, w):
    c, e, n, j = frame(r)
    tau = c[2]*(2*n[2]).reciprocal()
    x = (1+tau*tau).sqrt()-tau-EXTRA
    assert x.lo > 0
    y = (w-q(1, 4))*h.reciprocal()
    o = (half, y, (q(3, 4)-y*y).sqrt())
    p = minus(mul(o, half), cross(o, a))
    s = turn(c, b, point(10))
    z = common(s, p)[0]
    l = spoke(q(17, 20))
    d = mul(plus(minus(c, mul(b, x*x)), mul(n, 2*x)), (1+x*x).reciprocal())
    u = common(l, d)[0]
    X = dict(U=zero, O=o, A=a, B=b, C=c, D=plus(b, d), S=s, P=p, Z=z,
             G=plus(b, a), F=plus(b, l), E=plus(b, u))
    Arow = link(X, 'AOUBGRTJ', (point(5), q(-7, 2), -1))
    Crow = link(X, 'CDBUSILV', (point(8), point(-3), -1))
    Drow = link(X, 'DEBCIXYW', (point(-8), point(-15), -1))

    # Initial spin of D-B about C-B.
    M = cross(d, j)
    cp = tip_speed(b, s, c, k, zero)
    rho = half-h*c[2]*(1-c[2]*c[2]).sqrt().reciprocal()
    sigma = rho*dot(M, cp)*half
    base = plus(k, cross(cross(j, minus(cp, k)), d))
    omega = (dot(M, base)-sigma)*q(4, 3)

    # Motion before translation.
    rate = mul(a, h.reciprocal())
    B, bp = tube(b, lambda t: cross(rate, t))
    C, cv = bridge(c, B, s, bp, zero)
    J, jp = minus(C, B), minus(cv, bp)
    D, dp = spin(d, J, jp, omega)
    F, fp = spin(l, a, zero, q(1, 4))
    E, ep = bridge(u, F, D, fp, dp)
    X.update(B=B, C=C, D=plus(B, D), G=plus(B, a), F=plus(B, F), E=plus(B, E))
    V = dict.fromkeys(X, zero)
    V.update(B=bp, C=cv, D=plus(bp, dp), G=bp, F=plus(bp, fp), E=plus(bp, ep))
    extend(X, V, Arow, 3, q(3, 10))
    extend(X, V, Crow, 4, 0)
    extend(X, V, Drow, q(3, 2), 2)

    drift = plus(minus(o, mul(a, q(1, 5))), mul(cross(o, a), q(1, 16)))
    tr = mul(drift, TIME*TIME*q(1, 8))
    tp = mul(drift, TIME*q(1, 4))
    pos = {i: plus(val, tr) for i, val in X.items()}
    vel = {i: plus(val, tp) for i, val in V.items()}
    normals = {f: normal(X, f) for f in FACES}
    mp = plus(cross(dp, J), cross(D, jp))
    bpp = plus(cross(rate, bp), mul(drift, q(1, 4)))
    return pos, vel, normals, drift, mp, bpp


def face(data, f):
    X, V, N, drift, mp, bpp = data
    n = N[f]
    # Only UOA has its exact product substituted analytically.
    if f == 'UOA':
        return True
    if f == 'BDC':
        if mp[2].lo <= 0 or dot(n, bpp).lo <= q(1, 16).hi:
            return False
        return (dot(n, V['C']).lo > END.hi and dot(n, V['D']).lo > END.hi and
                dot(n, minus(X['U'], X['B'])).lo > GAP.hi and
                dot(n, minus(X['E'], X['B'])).hi < -GAP.hi)
    return all(dot(n, drift).lo > q(3, 64).hi if p in STILL else
               dot(n, V[p]).lo > END.hi for p in f)


def cycle(data, center, seq, cut):
    X, _, _, drift, _, _ = data
    start = minus(X[seq[0]], X[center])
    for index, i in enumerate(seq[1:], 1):
        v = dot(cross(start, minus(X[i], X[center])), drift)
        if (index <= cut and v.lo <= 0) or (index > cut and v.hi >= 0):
            return False
    return True


AXES = {('USZ', 'CVS'): (-43, 100, 100), ('CVS', 'USZ'): (41, -55, 100),
        ('UPO', 'AOR'): (100, 90, -100), ('AOR', 'UPO'): (-100, 41, 34)}


def pair(data, f, g):
    X, V, N, drift, _, _ = data
    joint = set(f)&set(g)
    if not joint:
        return separator([], [(minus(X[j], X[i]), GAP) for j in g for i in f])
    if len(joint) == 1:
        p, = joint
        rays = [minus(X[j], X[p]) for j in g if j != p]
        rays += [minus(X[p], X[i]) for i in f if i != p]
        if p in STILL:
            axis = AXES[f, g]
            return (all(dot(axis, ray).lo > 0 for ray in rays)
                    and dot(axis, drift).lo > sum(map(abs, axis))*q(1, 16).hi)
        return separator(rays, [(V[p], END)])
    i, = set(f)-joint
    j, = set(g)-joint
    p = min(joint)
    return distinct(X, f, g) and (dot(N[f], minus(X[j], X[p])).lo > GAP.hi or
                                  dot(N[g], minus(X[i], X[p])).hi < -GAP.hi)


JOBS = [(cycle, 'U', 'OABCSZP', 2), (cycle, 'A', 'GBUORTJ', 3)]
JOBS += [(face, f) for f in FACES]
JOBS += [(pair, f, g) for f in FACES for g in FACES if f != g and
         not set(f).intersection(g, 'UA') and (f, g) != ('BED', 'UBC') and
         (set(f).intersection(g) or f < g)]


def verify(r, w, jobs=JOBS, depth=0):
    try:
        data = build(r, w)
        jobs = [job for job in jobs if not job[0](data, *job[1:])]
        if not jobs:
            return 1
    except AssertionError:
        if depth > 30:
            print('build error', r.lo, r.hi, w.lo, w.hi)
            raise
    if depth > 30:
        raise AssertionError((r.lo, r.hi, w.lo, w.hi, jobs[:6]))
    # Heuristic only. Split w less often if the remaining labels allow it.
    labels = set(''.join(f for job in jobs for f in job[1:] if isinstance(f, str)))
    if w.hi-w.lo > 10*(r.hi-r.lo) and labels.intersection('OPZRT'):
        return sum(verify(r, v, jobs, depth+1) for v in split(w))
    return sum(verify(v, w, jobs, depth+1) for v in split(r))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    topology()
    # Graphs on the U and A stars, other self-pairs, BED against UBC,
    # and explicit tests (a disjoint-vertex test works in both orders).
    counts = [sum(1 for job in JOBS if job[0] == pair and
                  len(set(job[1]) & set(job[2])) == n) for n in range(3)]
    assert counts == [173, 93, 30]
    assert 94 + 12 + 1 + 2*counts[0] + sum(counts[1:]) == len(FACES)**2
    print(len(JOBS), 'tests covering', len(FACES)**2, 'ordered pairs')
    print(verify(R, WBOX), 'cells passed')
