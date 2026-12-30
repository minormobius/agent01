"""Local change at U in the shut-hinge problem. Run python3 -BS uzp.py."""
from contextlib import redirect_stdout
from io import StringIO

import fourth
import peak
from arc07 import ZERO, ONE, P, exact, segment
from fourth import E, restrict, outward, bounds
from fringe import inverse as precondition, norm
from neighbor import I, SCALE, point, cross, dot, minus, mul
from shift import EDGES

LEFT, RIGHT = -385350000000, -385320000000
START = (357748532592, 447177413211, 855308753739, -385334915066)
REGION = (I(357710000000, 357790000000), I(446900000000, 447450000000),
          I(855220000000, 855330000000), I(LEFT, RIGHT), I(-10**9, 10**9))


def rows(args, directions=E):
    params = [peak.Jet(x, d, (ZERO,)*7) for x, d in zip(args, directions, strict=True)]
    X = peak.geometry(*params)
    Y = peak.inverse(X)
    return dot(peak.normal(X, 'ART'), Y['T']), dot(peak.normal(X, 'UZP'), Y['U'])


def system(x, r, active):
    s, h = rows((*x, r, ZERO))
    a, b, c, d, e = s.dd[:5]
    f = (s.v, s.d[1], h.v if active else s.d[0])
    J = (s.d[:3], (b, c, e), h.d[:3] if active else (a, b, d))
    dr = (s.d[3], s.dd[6], h.d[3] if active else s.dd[5])
    return f, J, dr


def root(active):
    r = segment(LEFT, RIGHT, SCALE)
    dr = r-exact(START[3], SCALE)
    slope = (-932000, 3296000, 302929) if active else (-1285448, 1554267, 302929)
    x = tuple(exact(m, SCALE)+dr*exact(n, 10**6)
              for m, n in zip(START[:3], slope, strict=True))
    for _ in range(3):
        f, J, _ = system(x, r, active)
        x = tuple(v.polynomial() for v in minus(x, peak.solve(*J, *f)))
    f, J, _ = system(x, r, active)
    C = [tuple(t.polynomial() for t in peak.solve(*zip(*J, strict=True), *b[:3]))
         for b in E[:3]]
    rad = P//10**21
    box = tuple(t.polynomial(rad) for t in x)
    _, B, d = system(box, r, active)
    for j, row in enumerate(C):
        res = dot(row, f).norm
        lip = sum((dot(row, col)-int(i == j)).norm
                  for i, col in enumerate(zip(*B, strict=True)))
        assert res*P+lip*rad < rad*P
    slope = mul(peak.solve(*B, *d), -1)
    return (*box, r, ZERO), slope


# The third corner row and the single maximum of its weighted sum
# with the ART row. The denominators and all signs from peak.high
# are checked again over this whole parameter rectangle.
def signs(box):
    peak.high(box)
    peak.hessian((*box[:4], point(0)))
    data = peak.data(box)
    X = peak.geometry(*data)
    total = 0
    for i, key in enumerate(peak.KEYS[1:], 1):
        Y = peak.inverse(X, [peak.ONE if j == i else peak.ZERO
                             for j in range(len(peak.KEYS))])
        b = dot(peak.normal(X, 'UZP'), Y['U'])
        if key not in {'BGFF', 'CLVC', 'gap', 'AORR', 'ATJJ'}:
            assert b.hi < 0
        total += b.lo
    Q = peak.P
    assert total > -7*Q
    args = [peak.Jet(x, tuple(peak.ONE if i == j else peak.ZERO for j in range(5)))
            for i, x in enumerate(data)]
    X = peak.geometry(*args)
    Y = peak.inverse(X)
    s = dot(peak.normal(X, 'ART'), Y['T'])
    h = dot(peak.normal(X, 'UZP'), Y['U'])
    assert -4*Q < h.d[0].lo and h.d[0].hi*10 < -28*Q
    assert -9*Q < h.d[2].lo and h.d[2].hi < -8*Q
    assert h.dd[0].hi < -540*Q
    assert -38*Q < s.d[0].lo and s.d[0].hi < 38*Q
    assert s.d[2].hi < -800*Q


def cells():
    start, end = REGION[2].lo, REGION[2].hi
    step = (end-start)//5
    assert end-start == 5*step
    return [I(w, w+step) for w in range(start, end, step)]


def lower(args, i):
    a, b, c, r, _ = map(outward, args)
    delta = I(i*10000000, (i+1)*10000000)
    j = peak.jet((a, b, c-delta, r, 4*delta))
    assert j.d[2].hi < -800*peak.P and j.d[4].lo > -20*peak.P
    u, t, w, r, dt = peak.data((a, b, c, r, delta))
    X = peak.geometry(u, t, w-dt, r, 4*dt)
    art, ajg = peak.coeff(X)
    assert sum(v.lo for v in art[1:]) > -900*peak.P
    assert (ajg[3]+ajg[11]).lo > -3*peak.P
    Q = [peak.ONE]+[peak.ZERO if k == 'strain' else dt*(4*peak.ONE).reciprocal()
                    for k in peak.KEYS[1:]]
    Y = peak.inverse(X, Q)
    fourth.finish(X, Y)
    # On the selected half of each branch UZPU is strictly positive
    # for delta > 0 by the row estimate in uzp.md.
    saved = peak.POSITIVE
    try:
        peak.POSITIVE = saved | {'UZPU'}
        peak.check_all(X, Y)
    finally:
        peak.POSITIVE = saved


def bridge():
    # Reach fan §1 without any restriction on the limiting link.
    u, t, c = [I(i, i) for i in START[:3]]
    rate = I(2500000, 2500000)
    assert START[2]-60000000 > 855313280000-80000000
    assert 3*(START[2]-5460000000-845000000000) < LEFT+400000000000
    for i in range(4, 364):
        w = c-I(i*15000000, (i+1)*15000000)
        data = peak.data((u, t, w, REGION[3], 16*rate))
        X = peak.geometry(*data)
        m = peak.Bound(START[2]*(peak.P//SCALE))-data[2]
        small = peak.Bound(rate.lo*(peak.P//SCALE))
        Q = dict.fromkeys(peak.KEYS, small)
        Q.update(D=peak.ONE, strain=peak.ZERO, BGFF=20*m if i < 40 else m*(38+1500*m))
        assert Q["BGFF"].lo > 0
        Y = peak.inverse(X, [Q[key] for key in peak.KEYS])
        fourth.finish(X, Y)
        for key in ('ARTT', 'AJGA', 'UZPU'):
            assert dot(peak.normal(X, key[:3]), Y[key[3]]).lo > 0, (key, i)
        with redirect_stdout(StringIO()):
            peak.check_all(X, Y)
    print('360 cells from the fan bound, 1001 comparisons per cell')


# U,A,B,O,C velocities, seven bar multipliers, four weights A,B,O,C.
SEED = (464199254338, 118773072432, -513577579079, 464199254338, 470225015991,
        750604747259, 159832943006, 294499044212, -942190927195, -427874972256,
        -253492057906, 867562553765, 894498955227, -199609693762, 400034485080,
        -256334931331, 54116797559, -61821982845, 247028009344, -267853285737,
        -274469101409, -179263433388, 3262585408, 630275489372, 601672601189,
        173490835902)


def mark(args, k, k2, radius):
    Y = peak.geometry(*args)
    X = [tuple(map(outward, Y[i])) for i in 'UABOC']
    k, k2 = outward(k), outward(k2)
    seed = [I(n, n) for n in SEED]
    pad = I(-radius, radius)
    J = [[point(0)]*26 for _ in range(26)]
    f = [point(0)]*26
    for i, (a, b) in enumerate(EDGES, 15):
        for j, d in enumerate(minus(X[a], X[b])):
            J[i][3*a+j] = J[3*a+j][i] = d
            J[i][3*b+j] = J[3*b+j][i] = -d
        f[i] = dot(J[i][:15], seed[:15])
    for i in range(15):
        f[i] = dot(J[i][15:22], seed[15:22])
    for a, b, t in [(3, 2, -1), (1, 4, k)]:
        for j, d in enumerate(minus(X[a], X[b])):
            f[3*a+j] += t*d
            f[3*b+j] -= t*d
    half = I(SCALE//2, SCALE//2)
    for i in range(1, 5):
        j = i+21
        v = seed[3*i:3*i+3]
        f[j] = (dot(v, v)-1)*half
        for l in range(3*i, 3*i+3):
            f[l] += seed[j]*seed[l]
            J[l][l] = seed[j]+pad
            J[j][l] = J[l][j] = seed[l]+pad
    sol = []
    for i, row in enumerate(precondition(J)):
        lip = sum(norm(dot(row, col)-int(i == j))
                  for j, col in enumerate(zip(*J, strict=True)))
        err = (lip*radius+SCALE-1)//SCALE
        step = -dot(row, f)+I(-err, err)
        assert norm(step) < radius, (i, norm(step), radius)
        sol.append(seed[i]+step)
    v = [sol[i:i+3] for i in range(0, 15, 3)]
    edges = sol[15:22]
    assert dot(v[0], v[0]).hi*2 < SCALE
    assert dot(v[2], tuple(map(outward, peak.inverse(Y)['B']))).hi < -2*SCALE
    ob = minus(v[3], v[2])
    dr = -dot(minus(X[1], X[4]), minus(v[1], v[4]))
    speed = dot(minus(X[3], X[2]), ob)+k*dr

    def sq(i, j):
        t = minus(v[i], v[j])
        return dot(t, t)

    bend = sq(3, 2)-k*sq(1, 4)+k2*dr*dr
    bend -= sum(t*sq(*e) for t, e in zip(edges, EDGES, strict=True))
    h, o = X[2][1], X[3]
    od = point(0), h.reciprocal(), -o[1]*(h*o[2]).reciprocal()
    dw = dot(od, ob)
    for i, t in enumerate(edges[3:5]):
        dw -= t*dot(od, minus(v[3], v[i]))
    gamma = bend*half+speed*dw
    assert sol[22].lo > 2*SCALE//1000 and sol[22].hi < 4*SCALE//1000
    assert all(x.lo > SCALE//10 for x in sol[23:])
    assert 1405*SCALE < speed.lo*1000 and speed.hi*1000 < 1412*SCALE
    assert 128*SCALE < dr.lo*100 and dr.hi*100 < 131*SCALE
    return speed, dr, gamma


# Restrict the polynomial parameter by specifying r directly.
def part(a, lo, hi):
    assert LEFT*10**3 <= lo <= hi <= RIGHT*10**3
    t = (2*segment(lo, hi, 10**15)-exact(LEFT+RIGHT, SCALE))
    return restrict(a, t*exact(RIGHT-LEFT, SCALE).reciprocal())


LO, HI = -385334915065070, -385334915065069


def branch(active):
    args, slope = root(active)
    s, h = rows(args)
    bounds('u', args[0], 357729, 357768, 10**6)
    bounds('t', args[1], 447120, 447240, 10**6)
    bounds('w', args[2], 85530418, 85531328, 10**8)
    k = slope[2]
    bounds('w derivative', k, 3027, 3032, 10000)
    if active:
        du = dot((*s.dd[:2], s.dd[3], s.dd[5]), (*slope, ONE))
        bounds('S_u derivative', du, -18871, -18866, 1)
        nu = -s.d[0]*h.d[0].reciprocal()
    else:
        dh = dot(h.d[:4], (*slope, ONE))
        bounds('H derivative', dh, 10428, 10431, 10000)
        nu = ZERO
        assert part(h.v, LO, LO).hi < 0 < part(h.v, HI, HI).lo
        print('r at switch in', (LO, HI), '/', 10**15)
    dirs = [(v, ZERO, ZERO, ZERO, ZERO) for v in (*slope, ONE, ZERO)]
    a, b = rows(args, dirs)
    k2 = -(a.dd[0]+nu*b.dd[0])*(s.d[2]+nu*h.d[2]).reciprocal()
    X = peak.geometry(*args)
    Y = peak.inverse(X)
    H, N = peak.normal(X, 'UZP'), cross(X['B'], X['C'])
    assert dot(N, Y['U']).lo > 0 and dot(H, N).lo > 0
    assert dot(Y['B'], Y['B']).lo > 0
    l, f = [dot(minus(X[i], X['C']), Y['C']) for i in 'LF']
    assert (2*l-f).lo > 0 and (2*f-l).lo > 0
    small = tuple(part(a, LO, HI) for a in (*args, k, k2))
    bounds('w at switch', small[2], 855308753739077, 855308753739079, 10**15)
    bounds('slope at switch', small[5], 302928967835, 302928967836, SCALE)
    # Restrict the parameter before recomputing the four-mark certificate.
    speed, dr, gamma = mark(small[:5], *small[5:], 100000)
    assert 1408701511*1000 < speed.lo and speed.hi < 1408701513*1000
    assert 1293197014*1000 < dr.lo and dr.hi < 1293197016*1000
    if active:
        assert -125043962*SCALE < gamma.lo*10**7 and gamma.hi*10**7 < -125043961*SCALE
        bounds('constrained curvature', k2, -1254, -1252, 100)
    else:
        assert -59072690*SCALE < gamma.lo*10**7 and gamma.hi*10**7 < -59072688*SCALE
        bounds('free curvature', k2, -465, -463, 100)
    print('shift, mark drift, quadratic coefficient at switch in units 1e-12',
          [(v.lo, v.hi) for v in (speed, dr, gamma)])
    mark(args, k, k2, 2400000000)
    u, t, _, r, _ = map(outward, args)
    for w in cells():
        fourth.single(u, t, w, r)
    for i in range(8):
        lower(args, i)
    return small[-1]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    for w in cells():
        signs((*REGION[:2], w, *REGION[3:]))
    jump = branch(False)-branch(True)
    bounds('curvature jump', jump, 788960876, 788960879, 10**8)
    bridge()
