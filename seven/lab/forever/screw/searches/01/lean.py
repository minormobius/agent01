"""Two-site transport through R and a bound on the angle between its old sectors."""
import json
from itertools import product
import gate
from branch import ONE, TWO, HALF, HEIGHT, basis, circle, radius
from phase import (A, B, HERE, SITES, H, G, I, Jet, jets, inner, const, frame,
                   grid, interval_points, sub, scale, cross)

RATIO = const(17)/TWO
LOWER = const(4)
TAU = (851*G//1000, 853*G//1000)


def targets(p, ids, upper=True):
    X = sub(p[A], p[B])
    u, w = basis(X)
    for a, b in ((4900, 5575), (5575, 6250)):
        cs, sn = circle(I(a*G//10000, b*G//10000))
        for x, y in product((cs.lo, cs.hi), (sn.lo, sn.hi)):
            r = sub(scale(HALF, X), scale(HEIGHT, radius(u, w, (I(x, x), I(y, y)))))
            target = [const(0)]*(3*len(ids))
            target[ids[A]:ids[A]+3] = sub(r, X) if upper else sub(X, r)
            target[ids[B]:ids[B]+3] = scale(-RATIO if upper else LOWER, r)
            yield target


def lower(p, ids):
    return targets(p, ids, upper=False)


def check(upper=True):
    x, _, old = frame('D')
    p = interval_points(x)
    ids, rows, bars, width = gate.matrix(grid(x), old, SITES)
    name = 'lean.json' if upper else 'lean_low.json'
    weights = json.loads((HERE/name).read_text())
    for target, z in zip(targets(p, ids, upper), weights, strict=True):
        assert len(z) == width and all(type(h) is int for h in z)
        assert min(z[bars:]) >= 4*10**6 and sum(map(abs, z)) < 90*10**10
        den = H**2*10**10
        error = 0
        for row, h in zip(rows, target):
            a = G*sum(d*z[j] for j, d in row.items())
            error += max(abs(a-h.lo*den), abs(a-h.hi*den))
        assert error*10**5 < den*G
    print('Transport through R', name, len(weights))


def skew():
    x, _, _ = frame('D')
    p = interval_points(x)
    X = tuple(Jet(v) for v in sub(p[A], p[B]))

    def products(q):
        r, y = jets(p, q, -1)
        return inner(X, y).c, inner(X, cross(y, r)).c

    def bound(m, a):
        rad = sum(max(abs(y.lo), abs(y.hi)) for y in m[1:-1]+a[-1:])
        return m[0]+I(-rad, rad)

    tau = []
    for i in range(32):
        a = G*(490*32+135*i)//32000
        b = G*(490*32+135*(i+1))//32000
        assert (a+b)%2 == 0
        h, m = (b-a)//2, (a+b)//2
        xy, det = (bound(*t) for t in zip(products(Jet(I(m, m), I(h, h))),
                                          products(Jet(I(a, b), I(h, h)))))
        assert det.lo > 0
        tau.append((const(4)*xy-ONE)/const(3))
    assert all(TAU[0] <= t.lo <= t.hi <= TAU[1] for t in tau)
    print('tau', min(t.lo for t in tau)/G, max(t.hi for t in tau)/G)


if __name__ == '__main__':
    skew()
    check()
    check(False)
