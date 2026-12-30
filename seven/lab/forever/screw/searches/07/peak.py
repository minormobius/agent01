"""Local packing threshold at the shut hinge. Run with python3 -BS peak.py."""
from itertools import combinations, product

import fan
import series
from fourstars import ADD, OLD, normal, turn
from narrow import RB
from neighbor import SCALE, I, common, cross, dot, minus, mul, plus, q, split, tip_speed
from pole import interval, val
from shrink import Form
from affine07 import Bound, P, variable

# Columns of the differential followed by selected second derivatives.
# Order u, t, w, r, z.
PAIRS = ((0, 0), (0, 1), (1, 1), (0, 2), (1, 2), (0, 3), (1, 3))
ZERO = Bound(0)
ONE = Bound(P)


class Jet:
    def __init__(self, v, d=(ZERO,)*5, dd=(ZERO,)*7):
        self.v, self.d, self.dd = v, d, dd

    def __neg__(self):
        return Jet(-self.v, mul(self.d, -1), mul(self.dd, -1))

    def __add__(self, y):
        if isinstance(y, int):
            return Jet(self.v+y, self.d, self.dd)
        return Jet(self.v+y.v, plus(self.d, y.d), plus(self.dd, y.dd))

    __radd__ = __add__

    def __sub__(self, y):
        return self+(-y)

    def __rsub__(self, y):
        return -self+y

    def __mul__(self, y):
        if isinstance(y, int):
            return Jet(self.v*y, mul(self.d, y), mul(self.dd, y))
        extra = tuple(self.d[i]*y.d[j]+self.d[j]*y.d[i] for i, j in PAIRS)
        return Jet(self.v*y.v, plus(mul(self.d, y.v), mul(y.d, self.v)),
                   plus(extra, plus(mul(self.dd, y.v), mul(y.dd, self.v))))

    __rmul__ = __mul__

    def chain(self, y, d, dd):
        extra = tuple(self.d[i]*self.d[j]*dd for i, j in PAIRS)
        return Jet(y, mul(self.d, d), plus(extra, mul(self.dd, d)))

    def reciprocal(self):
        t = self.v.reciprocal()
        return self.chain(t, -t*t, 2*t*t*t)

    def sqrt(self):
        t = self.v.sqrt()
        d = (2*t).reciprocal()
        return self.chain(t, d, -2*d*d*d)


def geometry(u, t, w, r, z):
    # All points in one frame. R,J,T are tips and l,g are spokes.
    one = u*0+1
    zero = one*0
    half = (2*one).reciprocal()
    h = (3*half*half).sqrt()
    a, b = (one, zero, zero), (half, h, zero)
    y = (w-half*half)*h.reciprocal()
    o = (half, y, (h*h-y*y).sqrt())
    v = (1-r)*(2*h).reciprocal()
    c = (r, v, (1-r*r-v*v).sqrt())
    N = cross(b, c)
    p = common(c, o)[0]
    F = mul(plus(plus(b, c), mul(N, 2*u)), (1+u*u).reciprocal())
    G = plus(b, common(minus(a, b), minus(F, b))[0])
    L = plus(c, common(minus(p, c), minus(F, c))[1])
    l, g = minus(o, a), minus(G, a)
    R = turn(l, mul(a, -1), t)
    e = cross(l, g)
    j0 = minus(mul(g, half), mul(cross(g, e), h*dot(e, e).sqrt().reciprocal()))
    # Rotation of j0 about g by -2 atan z. The axial product is 1/2.
    J = turn(g, j0, -z)
    T = common(R, J)[0]
    X = dict(U=mul(a, 0), A=a, B=b, C=c, G=G, L=L, F=F, P=p, O=o,
             R=plus(a, R), T=plus(a, T), J=plus(a, J))
    X.update({i: X[i.translate(series.LABEL)] for i in 'DSZEIV'})
    return X


def solve(x, y, z, p, q, r):
    # Products against the three given vectors.
    d = cross(y, z)
    return mul(plus(mul(d, p), plus(mul(cross(z, x), q), mul(cross(x, y), r))),
               dot(x, d).reciprocal())


KEYS = 'D UOAU UOAO UOAA UZPZ UPOP BGFB BGFF CLVC gap strain AORA AORR ATJJ'.split()


def inverse(X, a0=None):
    a, b, c, o, p = (X[i] for i in 'ABCOP')
    N = cross(b, c)
    l = minus(o, a)
    one = a[0]
    zero = one*0
    n0, k, n = (normal(X, f) for f in ('UOA', 'BGF', 'AOR'))
    if a0 is None:
        d = one
        wa = mul(l, 2)
        row = dict.fromkeys(KEYS, zero)
    else:
        row = dict(zip(KEYS, a0, strict=True))
        d = row['D']
        wa = solve(a, n0, n, -d, row['UOAA'], row['AORA'])

    def start(wu, v, mO, mB, mZ, strain):
        wo = solve(o, l, n0, dot(o, wu), dot(l, v), mO)
        ab = minus(a, b)
        wb = solve(b, ab, k, dot(b, wu), dot(ab, v), mB)
        cb = minus(c, b)
        wz = solve(c, cb, cross(c, p), dot(c, wu), dot(cb, wb)+strain, mZ)
        po, pc = minus(p, o), minus(p, c)
        wp = solve(p, po, pc, dot(p, wu), dot(po, wo), dot(pc, wz))
        return dict(U=wu, A=v, O=wo, B=wb, Z=wz, P=wp)

    fixed = start((-d, zero, -row['UOAU']*o[1].reciprocal()), wa, row['UOAO'],
                  row['BGFB'], row['UZPZ'], row['strain'])
    free = start((zero, o[1], o[2]), X['U'], zero, zero, zero, zero)
    rp = cross(p, o)
    s = (row['UPOP']-dot(rp, fixed['P']))*dot(rp, free['P']).reciprocal()
    Y = {i: plus(fixed[i], mul(free[i], s)) for i in fixed}

    def add(i, j, m, n, val):
        x, y = minus(X[i], X[j]), minus(X[i], X[m])
        Y[i] = solve(x, y, n, dot(x, Y[j]), dot(y, Y[m]), val)

    def third(i, j, m, p):
        n = minus(X[i], X[p])
        add(i, j, m, n, dot(n, Y[p]))

    add('C', 'U', 'B', mul(normal(X, 'CLV'), -1), row['CLVC'])
    Y['E'] = plus(Y['C'], mul(N, row['gap']))
    add('F', 'B', 'E', k, row['BGFF'])
    third('G', 'A', 'B', 'F')
    add('R', 'A', 'O', n, row['AORR'])
    add('J', 'A', 'G', normal(X, 'ATJ'), row['ATJJ'])
    third('T', 'A', 'R', 'J')
    return Y


def data(inputs):
    return tuple(variable(x, i) for x, i in zip(inputs, range(5), strict=True))


def jet(inputs):
    pars = data(inputs)
    args = [Jet(p, tuple(ONE if i == j else ZERO for j in range(5)))
            for i, p in enumerate(pars)]
    X = geometry(*args)
    return dot(normal(X, 'ART'), inverse(X)['T'])


CENTER = tuple(q(i, 10**12) for i in
               (341683934331, 466961401795, 858877961911, -372359000000, 0))


def finish(X, Y):
    # The four remaining rates of series §4.
    b, c = X['B'], X['C']
    n = cross(b, c)
    Y['S'] = minus(Y['B'], mul(n, val(7, 100)))
    Y['D'] = plus(Y['U'], n)
    for j, k, s in (('D', 'I', -4), ('S', 'V', val(58, 100))):
        axis = minus(X[j], c)
        rot = plus(cross(axis, minus(Y[j], Y['C'])), mul(axis, s))
        Y[k] = plus(Y['C'], cross(rot, minus(X[k], c)))
    Y['L'] = plus(Y['C'], tip_speed(minus(X['I'], c), minus(X['V'], c), minus(X['L'], c),
                                    minus(Y['I'], Y['C']), minus(Y['V'], Y['C'])))
    fan.extend(X, Y)


def enclose(m):
    def convert(v):
        c = v.c*SCALE//P
        return Form(c, e=2+v.width*SCALE//P)
    return {i: tuple(map(convert, p)) for i, p in m.items()}


FACES = OLD+ADD+fan.LEFT+fan.RIGHT
POSITIVE = set(KEYS[1:]) | {'ARTT', 'AJGA'}
LIMIT = {f: f.translate(fan.LABEL) for f in FACES}


def supports_old(X, Y, f, g):
    # For comparison against the limit use the first plane if the
    # unmatched tips of the other triangle lie strictly above it.
    sign = -1 if f == 'CLV' else 1
    n = mul(normal(X, f), sign)
    anchors = set(LIMIT[f]) & set(LIMIT[g])
    if not anchors:
        return False
    p = X[min(anchors)]
    if any(dot(n, minus(X[i], p)).lo <= 0 for i in LIMIT[g] if i not in anchors):
        return False
    for i in f:
        if i.translate(fan.LABEL) in anchors:
            if f+i not in POSITIVE and dot(n, Y[i]).lo <= 0:
                return False
    return True


def check_all(X, Y):
    X, Y = enclose(X), enclose(Y)
    finish(X, Y)
    # The oriented link at A winds once around Y_A. See peak §5.
    star = {f for f in FACES if 'A' in f}
    assert len(star) == 7
    for f in star:
        assert f+'A' in POSITIVE or dot(normal(X, f), Y['A']).lo > 0
    for i in 'TJGBU':
        d = cross(minus(X['R'], X['A']), minus(X[i], X['A']))
        assert (dot(d, Y['A'])*(1 if i in 'TJG' else -1)).lo > 0

    assert len(FACES) == len(set(FACES)) == 26
    assert all(len(set(f)) == 3 for f in LIMIT.values())
    # In a same-copy test matching E to C only the direction of
    # Y_E - Y_C matters. Remove its strict factor delta/4.
    alt = Y | {'E': plus(Y['C'], cross(X['B'], X['C']))}
    for f, g in combinations(FACES, 2):
        ce = ('E' in f and 'C' in g) or ('C' in f and 'E' in g)
        assert series.separates(X, alt if ce else Y, f, g, False, LIMIT), (f, g)
    for f, g in product(FACES, repeat=2):
        if series.separates(X, Y, f, g, True, LIMIT):
            continue
        if supports_old(X, Y, f, g) or supports(X, Y, f, g):
            continue
        assert f in star and g in star
        assert set(LIMIT[f]) & set(LIMIT[g]) == {'A'}, (f, g)
    print('325 same-copy and 676 ordered comparisons certified')


def supports(X, Y, f, g):
    common_labels = set(f) & set(g)
    if not common_labels or common_labels != set(LIMIT[f]) & set(LIMIT[g]):
        return False
    if not series.separates(X, Y, f, g, False, LIMIT):
        return False
    p = X[min(common_labels)]
    for face in [f, g, 'UOA']:
        if not common_labels <= set(face):
            continue
        n = mul(normal(X, face), -1 if face == 'CLV' else 1)
        if any(dot(n, minus(X[i], p)).hi >= 0 for i in f if i not in face):
            continue
        if any(dot(n, minus(X[i], p)).lo <= 0 for i in g if i not in face):
            continue
        if all(face+i in POSITIVE or dot(n, Y[i]).lo > 0
               for i in common_labels):
            return True
    return False


def outer(b):
    return I(b.lo*SCALE//P, -(-b.hi*SCALE//P))


def station():
    from fringe import inverse as precondition, norm
    from radius import cube
    radii = (30000, 50000, 5000)
    box = tuple(x+I(-k, k) for x, k in zip(CENTER[:3], radii, strict=True))+(RB, q(0, 1))
    f = jet(CENTER)
    ep = tuple(map(outer, (f.v, *f.d[:2])))
    j = jet(box)
    a, b, c, d, e, g, h = j.dd
    J = [tuple(map(outer, row)) for row in (j.d[:3], (a, b, d), (b, c, e))]
    C = precondition(J)
    dr = tuple(map(outer, (j.d[3], g, h)))
    result = []
    for i, row in enumerate(C):
        rem = [int(i == k)-dot(row, col) for k, col in enumerate(zip(*J, strict=True))]
        err = sum(norm(t)*n for t, n in zip(rem, radii, strict=True))
        assert err < radii[i]*SCALE
        y = CENTER[i]-dot(row, ep)-dot(row, dr)*(RB-CENTER[3])+cube(q(err, SCALE**2))
        assert box[i].lo < y.lo <= y.hi < box[i].hi
        result.append(y)
    dw = -j.d[3]*j.d[2].reciprocal()
    assert 858877959000 < result[2].lo and result[2].hi < 858877965000
    assert dw.lo*100000 > 24925*P and dw.hi*100000 < 24926*P
    print('root', [(v.lo, v.hi) for v in result], 'derivative', dw.lo/P, dw.hi/P)
    return result


def coeff(X):
    # Read the target rows as linear forms on the inputs of inverse.
    art, ajg = normal(X, 'ART'), normal(X, 'AJG')
    a, j = [], []
    for i in range(len(KEYS)):
        Y = inverse(X, [ONE if i == k else ZERO for k in range(len(KEYS))])
        a.append(dot(art, Y['T']))
        j.append(dot(ajg, Y['A']))
    return a, j


def boundary(root):
    X = geometry(*data((*root, RB, q(0, 1))))
    Y = inverse(X)
    assert dot(Y['B'], Y['B']).lo > 0
    N, H = normal(X, 'UBC'), normal(X, 'UZP')
    assert dot(N, Y['U']).lo > 0 and dot(H, Y['U']).lo > 0
    assert dot(H, N).lo > 0
    # Both coefficients of the C velocity in the CLV triangle
    # are positive. The two unit spokes have product 1/2.
    l, f = [dot(minus(X[i], X['C']), Y['C']) for i in 'LF']
    assert (2*l-f).lo > 0 and (2*f-l).lo > 0


def lower(root):
    delta = interval(0, 3, 10**6)
    a, b, c = root
    j = jet((a, b, c-delta, RB, 4*delta))
    assert j.d[2].hi < -900*P and j.d[4].lo > -20*P
    u, t, w, r, dt = data([*root, RB, delta])
    X = geometry(u, t, w-dt, r, 4*dt)
    art, ajg = coeff(X)
    assert sum(v.lo for v in art[1:]) > -900*P
    assert (ajg[3]+ajg[11]).lo > -3*P
    Q = [ONE]+[ZERO if k == 'strain' else dt*(4*ONE).reciprocal() for k in KEYS[1:]]
    Y = inverse(X, Q)
    assert dot(cross(X['B'], X['C']), minus(Y['C'], Y['Z'])).lo > 0
    # F is a regular common tip of G,E relative to B.
    d = dot(normal(X, 'BGE'), minus(X['F'], X['B']))
    assert d.lo > 0 or d.hi < 0
    check_all(X, Y)


U = interval(341384, 341984, 10**6)
TURN = interval(462, 472)
W = interval(858875, 858900, 10**6)
Z = interval(-2, 2)
REGION = (U, TURN, W, RB, Z)


def high(box):
    X = geometry(*data(box))
    a, b, c, o, g = (X[i] for i in 'ABCOG')
    assert o[2].lo * 2 > P
    l = minus(o, a)
    ar, ja = coeff(X)
    assert all(v.hi < 0 for v in ar[1:])
    assert ja[3].hi < 0 and ja[11].hi < 0
    j = normal(X, 'AGB')
    assert j[0].hi < 0 and j[2].lo > 0 and (j[1]*o[1]+j[2]*o[2]).hi < 0
    # Opposite tips along the fan and the special-limit branches.
    for i, k in ('UR', 'OT', 'RJ', 'TG', 'JB'):
        d = minus(X[i], X[k])
        assert dot(d, d).lo > 0
    cl = mul(normal(X, 'CLV'), -1)
    assert dot(cl, cross(b, c)).lo > 0 and dot(cl, minus(b, c)).lo > 0
    h = b[1]
    sn = dot(cross(l, minus(g, a)), cross(l, minus(g, a))).sqrt()
    z = variable(box[4], 4)
    assert (4*h*sn*(1+z*z).reciprocal()).lo > 2*P
    j = jet(box)
    assert j.d[2].hi < 0 and j.d[4].hi < 0


def hessian(box):
    j = jet(box)
    a, b, c = j.dd[:3]
    assert a.hi < 0 and (a*c-b*b).lo > 0


def cover(f, box, depth=0):
    try:
        f(box)
        return 1
    except AssertionError:
        if depth >= 14:
            print(f.__name__, [(x.lo, x.hi) for x in box])
            raise
    i = max(range(5), key=lambda i: (box[i].hi-box[i].lo)*(100, 3, 10, 1, 4)[i])
    return sum(cover(f, box[:i]+(t,)+box[i+1:], depth+1) for t in split(box[i]))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    print('sign cells', cover(high, REGION))
    print('concavity cells', cover(hessian, REGION[:4]+(q(0, 1),)))
    root = station()
    boundary(root)
    lower(root)
