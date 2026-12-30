"""Interval checks for fourstars.md. Run with python3 -BS fourstars.py."""
from collections import Counter
from itertools import combinations
from neighbor import (I, R, SCALE, a, b, common, cross, dot, frame, h, half, k,
                      minus, mul, plus, point, q, span, split, spoke, tip_speed, zero)

W = q(30, 100), q(88, 100), q(37, 100)
WBOX = span(q(83, 100), q(87, 100))
OLD = 'UOA UAB UBC BDC UCS USZ UZP UPO AGB BGF BFE BED'.split()
ADD = 'AOR ART ATJ AJG CDI CIL CLV CVS'.split()
BOUNDARY = 'SZPORTJGFEDILV'
PAIRS = [(f, g) for i, f in enumerate(ADD) for g in OLD+ADD[:i]]


def turn(x, y, t):
    """Rotate y about x, for unit inputs with product 1/2."""
    return mul(plus(plus(y, mul(minus(x, y), t*t)), mul(cross(x, y), 2*t)),
               (1+t*t).reciprocal())


def link(X, labels, params):
    # center, left end, old neighbors, right end, three new tips
    i, l, m, n, r, p, z, s = labels
    u, v, sign = params
    L, B, C, D = (minus(X[j], X[i]) for j in (l, m, n, r))
    P, S = turn(L, B, u), turn(D, C, v)
    Z = common(P, S)[int(sign > 0)]
    for j, val in zip((p, z, s), (P, Z, S), strict=True):
        X[j] = plus(X[i], val)
    return i, l, r, p, z, s, L, D, P, Z, S


def speeds(Y, data, left, right):
    i, l, r, p, z, s, L, D, P, Z, S = data
    dp = cross(plus(cross(L, minus(Y[l], Y[i])), mul(L, left)), P)
    ds = cross(plus(cross(D, minus(Y[r], Y[i])), mul(D, right)), S)
    dz = tip_speed(P, S, Z, dp, ds)
    for j, val in zip((p, z, s), (dp, dz, ds), strict=True):
        Y[j] = plus(Y[i], val)


def nxt(f):
    return zip(f, f[1:]+f[:1], strict=True)


def disk(faces, centers):
    # Check oriented edges, one link cycle/path per vertex, and Euler number.
    edges = Counter(edge for f in faces for edge in nxt(f))
    vertices = set(''.join(faces))
    assert vertices == set(centers+BOUNDARY)
    assert len(vertices)-len(set(frozenset(e) for e in edges))+len(faces) == 1
    assert max(edges.values()) == 1
    assert {e for e in edges if e[::-1] not in edges} == set(nxt(BOUNDARY))
    for v in vertices:
        link = {}
        for f in faces:
            if v in f:
                i = f.index(v)
                link[f[(i+1) % 3]] = f[i-1]
        if v in centers:
            assert len(link) == (7 if len(centers) == 4 or v == 'A' else 5)
            start = end = next(iter(link))
        else:
            i = BOUNDARY.index(v)
            start, end = BOUNDARY[(i+1) % len(BOUNDARY)], BOUNDARY[i-1]
        while start in link:
            start = link.pop(start)
        assert start == end and not link


def normal(X, f):
    i, j, l = f
    return cross(minus(X[j], X[i]), minus(X[l], X[i]))


def sectors(X, v, p, f, g):
    # A supporting projected edge separates the two sectors.
    for tri, other in ((f, g), (g, f)):
        for i, j in nxt(tri):
            if p in (i, j):
                axis = cross(v, minus(X[j], X[i]))
                if all(dot(axis, minus(X[t], X[i])).hi < 0 for t in other if t != p):
                    return True
    # Opposite rays can defeat a supporting-edge test. Search also
    # for a separator strictly between the two projected sectors.
    first = [minus(X[j], X[p]) for j in f if j != p]
    second = [minus(X[j], X[p]) for j in g if j != p]
    for u in first:
        for w in second:
            axis = cross(v, plus(u, w))
            for t in (axis, mul(axis, -1)):
                if all(dot(t, x).lo > 0 for x in first) and all(dot(t, x).hi < 0 for x in second):
                    return True
    return False


def apart(X, f, g):
    # Strict point separation on all distinct ordered pairs. A shared vertex
    # gives two cones with a common apex. Midpoints only suggest a normal.
    pairs = [(X[i], X[j]) for i in f for j in g if i != j]
    bounds = [tuple((u.lo-v.hi, u.hi-v.lo) for u, v in zip(p, q0, strict=True))
              for p, q0 in pairs]
    if any(all(v[i][0] > 0 for v in bounds) or all(v[i][1] < 0 for v in bounds)
           for i in range(3)):
        return True
    mids = [(u+v, w+x, y+z) for ((u,v),(w,x),(y,z)) in bounds]

    def passes(t):
        co = [(i, int(x < 0), x) for i, x in enumerate(t)]
        return all(sum(x*v[i][j] for i, j, x in co) > 0 for v in bounds)

    axis = (0, 0, 0)
    for u, v in combinations(mids, 2):
        x, y, z = cross(u, v)
        vals = [x*i+y*j+z*l for i, j, l in mids]
        if min(vals) >= 0:
            axis = plus(axis, (x, y, z))
        elif max(vals) <= 0:
            axis = minus(axis, (x, y, z))
    return passes(axis)


def distinct(X, f, g):
    i, = set(f)-set(g)
    j, = set(g)-set(f)
    return any(v.lo > 0 or v.hi < 0 for v in minus(X[i], X[j]))


def patch(r, w, u, mode, variant):
    c, e, n, j = frame(r)
    y = (w-q(1, 4))*h.reciprocal()
    o = (half, y, (q(3, 4)-y*y).sqrt())
    p = minus(mul(o, half), cross(o, a))
    neg = mode in ('back1', 'back2', 'shut')
    s = turn(c, b, point(-20 if neg else 10))
    z = common(s, p)[0]
    last = mode in ('back2', 'shut')
    if neg:
        x = -u
        l = spoke(point(-1) if last else -half)
    else:
        tau = c[2]*(2*n[2]).reciprocal()
        top = (1+tau*tau).sqrt()-tau
        if mode == 'critical':
            x = top
        elif mode == 'front':
            if u.lo > top.hi:
                return None
            x = I(u.lo, min(u.hi, top.hi))
        else:
            assert mode == 'single'
            x = u
        l = spoke(q(17, 20))
    fac = (1+x*x).reciprocal()
    if last or mode == 'single':
        d = mul(plus(minus(mul(c, x*x), b), mul(n, 2*x)), fac)
    else:
        d = mul(plus(minus(c, mul(b, x*x)), mul(n, 2*x)), fac)
    tip = common(l, d)[int(last)]
    X = dict(U=zero, O=o, A=a, B=b, C=c, D=plus(b, d), S=s, Z=z, P=p,
             G=plus(b, a), F=plus(b, l), E=plus(b, tip))
    Arow = (q(17, 20), point(3), -1) if neg else (point(5), q(-7, 2), -1)
    Adata = link(X, 'AOUBGRTJ', Arow)
    Cdata = link(X, 'CDBUSILV', variant)
    if mode == 'single':
        # Q in neighbor section 3 is zero on B,D and negative on O for t > t0.
        plane = minus(minus(mul(c, 2), b), mul(n, x))
        assert dot(plane, X['R']).hi < 0
        return X, None, plane
    if neg:
        if mode != 'shut':
            return X, None, e
        Y = {i: e for i in X}
        Y['D'] = minus(e, n)
        Y['E'] = plus(e, tip_speed(l, d, tip, zero, mul(n, -1)))
        speeds(Y, Cdata, 0, 0)
        assert dot(X['I'], n).hi < 0
        assert sectors(X, Y['D'], 'D', 'CDI', 'BED')
        return X, Y, e

    m = mul(minus(mul(n, 1-x*x), mul(e, x)), fac)
    axis = cross(c, s)
    cp = mul(axis, -c[2]*dot(b, axis).reciprocal())
    if mode == 'critical':
        rho = half-h*c[2]*(1-c[2]*c[2]).sqrt().reciprocal()
        sigma = rho*dot(m, cp)*half
    else:
        sigma = q(7, 5)
    dp = mul(plus(mul(minus(j, mul(d, half)), dot(d, minus(k, cp))),
                  mul(m, sigma-m[2])), q(4, 3))
    Y = dict(U=zero, O=zero, A=zero, B=k, C=cp, D=plus(k, dp), S=zero,
             Z=zero, P=zero, G=k)
    speeds(Y, Adata, 3, q(3, 10))
    rates = (6, -6) if variant[0].lo == 5*SCALE else (4, -3)
    speeds(Y, Cdata, *rates)
    for i in 'UAOSZP':
        Y[i] = W
    return X, Y, None


def spatial(data, f, g):
    X, Y, _ = data
    joint = set(f)&set(g)
    if len(joint) == 2:
        return distinct(X, f, g)
    if joint and Y is not None:
        p, = joint
        return sectors(X, Y[p], p, f, g)
    return apart(X, f, g)


def boundary(data, f, g):
    X, _, e = data
    for first, second in ((f, g), (g, f)):
        i, j = first
        ax = cross(e, minus(X[j], X[i]))
        x, y = (dot(ax, minus(X[t], X[i])) for t in second)
        if min(x.lo, y.lo) > 0 or max(x.hi, y.hi) < 0:
            return True
    return False


def area(data, f):
    X, Y, e = data
    axis = normal(X, f)
    if e is not None and dot(axis, e).lo <= 0:
        return False
    return Y is None or all(dot(axis, Y[p]).lo > 0 for p in f)


def tasks(mode):
    if mode in ('back1', 'back2', 'shut'):
        edges = [i+j for i, j in nxt(BOUNDARY)]
        return [(area, f) for f in ADD]+[(boundary, f, g) for f,g in combinations(edges, 2)
                                        if not set(f)&set(g)]
    jobs = [] if mode == 'single' else [(area, f) for f in ADD]
    for f, g in PAIRS:
        if mode == 'single' and f == 'AOR' and g in ('BDC', 'BED'):
            continue
        jobs.append((spatial, f, g))
    return jobs


def verify(mode, variant, domain, jobs=None, depth=0):
    if jobs is None:
        jobs = tasks(mode)
    try:
        data = patch(*domain, mode, variant)
        if data is None:
            return 1
        jobs = [job for job in jobs if not job[0](data, *job[1:])]
        if not jobs:
            return 1
    except AssertionError:
        if depth > 36:
            print(mode,[(x.lo, x.hi) for x in domain])
            raise
    if depth > 36:
        print(mode,[(x.lo, x.hi) for x in domain], jobs[:3])
        raise AssertionError
    labels = set(''.join(f for job in jobs for f in job[1:]))
    # Avoid subdividing a passive parameter in the remaining comparisons.
    weights = (2 if set('CSDEILVZ') & labels or mode.startswith('back') else 0,
               0.25 if set('OPZRT') & labels else 0,
               1 if set('DEIL') & labels else 0)
    i = max(range(3), key=lambda i: (domain[i].hi-domain[i].lo)*weights[i])
    if domain[i].lo == domain[i].hi:
        i = max(range(3), key=lambda i: domain[i].hi-domain[i].lo)
    return sum(verify(mode, variant, domain[:i]+(t,)+domain[i+1:], jobs, depth+1)
               for t in split(domain[i]))


def rows():
    front = q(3, 2), point(-4), -1
    yield 'critical', zero[0], front
    yield 'front', span(q(35, 100), q(4, 5)), front
    yield 'front', span(point(0), q(35, 100)), (point(5), point(-7), -1)
    yield 'single', span(q(65, 100), q(3, 2)), front
    yield 'back1', span(point(0), q(1, 3)), (q(7, 10), point(-2), 1)
    middle = q(5, 4), q(-5, 2), 1
    yield 'back1', span(q(1, 3), point(1)), middle
    yield 'back2', span(q(4, 5), point(1)), middle
    yield 'back2', span(q(1, 4), q(4, 5)), (point(-1), point(-2), -1)
    end = q(-4, 5), q(-3, 2), 1
    yield 'back2', span(point(0), q(1, 4)), end
    yield 'shut', point(0), end


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Assertions required')
    disk(OLD+ADD, 'UBAC')
    disk([f.replace('U', 'D') for f in OLD+ADD if f not in ('UBC', 'BDC')], 'BAC')
    print('disk and shut contraction passed', flush=True)
    for mode, u, variant in rows():
        print(mode, verify(mode, variant, (R, WBOX, u)), 'cells passed', flush=True)
