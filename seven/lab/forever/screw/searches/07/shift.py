"""Local shut-hinge threshold with mark error. Run python3 -BS shift.py."""
from itertools import combinations

import peak
import series
from affine07 import Bound, P
from neighbor import cross, dot, minus, mul, plus, point
from peak import ONE, ZERO, Jet, RB

# Vertex order U,A,B,O,C. Unit bars in multiplier order.
EDGES = [(0, 1), (0, 2), (1, 2), (0, 3), (1, 3), (0, 4), (2, 4)]
IDENTITY = tuple(tuple(ONE if i == j else ZERO for j in range(5)) for i in range(5))


def target(pars, directions):
    args = [Jet(x, d) for x, d in zip(pars, directions, strict=True)]
    X = peak.geometry(*args)
    return dot(peak.normal(X, 'ART'), peak.inverse(X)['T'])


def independent(x):
    return Bound(x.c, e=x.width)


def slopes(p):
    # Differentiate S = S_u = S_t = 0 in r.
    k = -p.d[3]*p.d[2].reciprocal()
    a, b, c, d, e, f, g = p.dd
    m, n = f+k*d, g+k*e
    det = (a*c-b*b).reciprocal()
    return (b*n-c*m)*det, (b*m-a*n)*det, k


def locus(root):
    # Enclose the critical point at the middle r, using an interval
    # on the averaged Jacobian between it and the seed.
    assert all(v.lo <= t.lo <= t.hi <= v.hi
               for t, v in zip(peak.CENTER[:3], root, strict=True))
    center = peak.data(peak.CENTER)
    args = peak.data((*root, RB, point(0)))
    p = target(args, IDENTITY)
    f = target(center, IDENTITY)
    a, b, c, d, e = p.dd[:5]
    J = [tuple(map(independent, row)) for row in (p.d[:3], (a, b, d), (b, c, e))]
    dx = peak.solve(*J, -f.v, -f.d[0], -f.d[1])
    mid = plus(center[:3], dx)
    dr = args[3]-center[3]
    # Recenter on the tangent in r. Drop correlations for the mean slope.
    for _ in range(2):
        args = plus(mid, mul(tuple(map(independent, slopes(p))), dr))+args[3:]
        p = target(args, IDENTITY)

    # Evaluate the Hessian on a nearby direction. The error in the
    # first two coordinates enters quadratically by stationarity.
    up, tp, k = slopes(p)
    anchor = Bound(-1193200*(P//10**6)), Bound(1496220*(P//10**6))
    du, dt = minus((up, tp), anchor)
    a, b, c = p.dd[:3]
    error = a*du*du+2*b*du*dt+c*dt*dt
    velocity = anchor+(k, ONE, ZERO)
    second = target(args, [(d, ZERO, ZERO, ZERO, ZERO) for d in velocity])
    return args, k, (error-second.dd[0])*p.d[2].reciprocal()


def bars(X, k):
    # Eliminate A by UA, AB, AO, then U by UB, UO, UC.
    U, A, B, O, C = X
    F, G = minus(O, B), mul(minus(C, A), k)
    forces = [mul(U, 0), G, mul(F, -1), F, mul(G, -1)]
    edges = [None]*7

    def resolve(i, targets):
        rows = [minus(X[i], X[j]) for j in targets]
        inv = dot(rows[0], cross(rows[1], rows[2])).reciprocal()
        for j, m in enumerate(targets):
            n = cross(rows[(j+1) % 3], rows[(j+2) % 3])
            z = dot(n, forces[i])*inv
            forces[m] = plus(forces[m], mul(rows[j], z))
            edges[EDGES.index(tuple(sorted((i, m))))] = z

    resolve(1, (0, 2, 3))
    resolve(0, (2, 3, 4))

    def length(v):
        return dot(v, v).sqrt()

    # B and C have the same projection on e. Align each remaining
    # component with its own transverse force.
    e = minus(B, C)
    f, g = forces[2], forces[4]
    x, y = dot(f, e), dot(g, e)
    f, g = minus(f, mul(e, x)), minus(g, mul(e, y))
    a, b = length(f), length(g)
    d = a+b
    L = ((x+y)*(x+y)+d*d).sqrt()
    t = (x+y)*L.reciprocal()
    m = L*d.reciprocal()
    weights = (m*a, length(forces[3]), m*b)
    v = [None, None, plus(mul(e, t), mul(f, weights[0].reciprocal())),
         mul(forces[3], weights[1].reciprocal()),
         plus(mul(e, t), mul(g, weights[2].reciprocal()))]
    edges[6] = x-weights[0]*t
    for i, group in [(0, (2, 3, 4)), (1, (0, 2, 3))]:
        rows = [minus(X[i], X[j]) for j in group]
        rhs = [dot(row, v[j]) for row, j in zip(rows, group, strict=True)]
        v[i] = peak.solve(*rows, *rhs)
    return v, edges, weights


def between(name, x, low, high, scale=10**6):
    assert low*P < x.lo*scale and x.hi*scale < high*P, (name, x.lo, x.hi)
    print(name, 'in', (low, high), '/', scale)


def coefficients(args, k, k2):
    Xp = peak.geometry(*args)
    X = [Xp[i] for i in 'UABOC']
    v, edges, weights = bars(X, k)
    between('U squared', dot(v[0], v[0]), 450, 451, 1000)
    between('A squared', dot(v[1], v[1]), 99912, 99914, 10**5)
    assert all(t.lo*10 > P for t in weights)
    assert dot(v[2], peak.inverse(Xp)['B']).hi < -3*P

    def norm2(i, j):
        x = minus(v[i], v[j])
        return dot(x, x)

    speed = sum(weights)
    dr = -dot(minus(X[1], X[4]), minus(v[1], v[4]))
    bend = norm2(3, 2)-k*norm2(1, 4)+k2*dr*dr
    bend -= sum(t*norm2(*e) for t, e in zip(edges, EDGES, strict=True))
    beta = bend*(2*ONE).reciprocal()
    h, o, c = X[2][1], X[3], X[4]
    od = (ZERO, h.reciprocal(), -o[1]*(h*o[2]).reciprocal())
    dw = dot(od, minus(v[3], v[2]))
    for i, t in enumerate(edges[3:5]):
        dw -= t*dot(od, minus(v[3], v[i]))
    y = -(2*h).reciprocal()
    cd = ONE, y, -(c[0]+c[1]*y)*c[2].reciprocal()
    partial = k2*dr-k*dot(cd, minus(v[4], v[1]))
    for i, t in zip((0, 2), edges[5:], strict=True):
        partial -= t*dot(cd, minus(v[4], v[i]))
    between('peak second derivative', k2, -368654, -368635, 10**5)
    between('shift slope', speed, 13406896, 13406899, 10**7)
    between('r drift', dr, 1306377, 1306380)
    between('partial w', dw, -3286859, -3286857)
    between('slope derivative', partial+k*dw, -478169, -478145, 10**5)
    between('second coefficient', beta+speed*dw, -532668, -532651, 10**5)


def single(root):
    # A single embedded copy, even above the packing threshold.
    u, t, _ = root
    X = peak.geometry(*peak.data((u, t, peak.W, RB, point(0))))
    Q = [ONE]+[Bound(P//10000) if k == 'gap' else ZERO for k in peak.KEYS[1:]]
    Y = peak.inverse(X, Q)
    assert dot(cross(X['B'], X['C']), minus(Y['C'], Y['Z'])).lo > 0
    det = dot(peak.normal(X, 'BGE'), minus(X['F'], X['B']))
    assert det.lo > 0 or det.hi < 0
    X, Y = peak.enclose(X), peak.enclose(Y)
    peak.finish(X, Y)
    # At a C,E match divide out the positive factor 1/10000.
    alt = Y | {'E': plus(Y['C'], cross(X['B'], X['C']))}
    for f, g in combinations(peak.FACES, 2):
        ce = ('E' in f and 'C' in g) or ('C' in f and 'E' in g)
        assert series.separates(X, alt if ce else Y, f, g, False, peak.LIMIT), (f, g)
    print('325 same-copy tests passed')


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    root = peak.station()
    coefficients(*locus(root))
    single(root)
