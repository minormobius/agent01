"""Constrain L with the shared K face and the two bars joining K to A,C."""
from collections import Counter
from itertools import product
import json

import gate
import workbar
from phase import A, B, HERE, SITES, frame, grid, links, interval_points, vertices
from patch import dot, cross, sub
from turn import I, G, const, unit, scale, add
from port import BANDS, coeffs

C = 1700
ONE, TWO = const(1), const(2)
HALF, HEIGHT = ONE/TWO, const(3).root()/TWO
TMAX = 900


def circle(z):
    """Cosine and sine of twice atan(z), for |z| <= 1."""
    assert -G <= z.lo <= z.hi <= G
    l, r = I(z.lo, z.lo), I(z.hi, z.hi)
    x, y = coeffs(l), coeffs(r)
    return (I(min(-x[0].hi, -y[0].hi), G if z.lo <= 0 <= z.hi else max(-x[0].lo, -y[0].lo)),
            I(x[1].lo, y[1].hi))


def basis(a):
    u = unit(cross(a, (const(0), const(0), ONE)))
    return u, cross(a, u)


def radius(u, w, pair):
    return add(scale(pair[0], u), scale(pair[1], w))


def pair(a, b):
    h = dot(a, b)
    if h.hi < -G//2:
        return ()
    h = I(max(-G//2, h.lo), min(G, h.hi))
    m = scale(ONE/(TWO*(ONE+h)), add(a, b))
    v = scale(((ONE+TWO*h)/(TWO*(ONE+h)*(ONE+h)*(ONE-h))).root(), cross(a, b))
    return add(m, v), sub(m, v)


def cover():
    x, _, old = frame('D')
    assert links(old)[A] == [C, 1701, 1442, B]
    labels = set(vertices([f for f in old if set(SITES).intersection(f)]))
    assert workbar.check(x, wide=True) <= labels
    weights = json.loads((HERE/'gate.json').read_text())
    for idx, site in enumerate((A, C), 1):
        gate.check_forces(grid(x), old, weights[idx], site, gate.BOXES[idx])
    cones = [[tuple(map(const, (-100, -v, -z))) for v, z in product(*box)]
             for box in gate.BOXES[1:]]
    points = interval_points(x)
    p, X = sub(points[C], points[A]), sub(points[A], points[B])
    U, W = basis(p)
    u, w = basis(X)

    def possible(n, cone):
        return any(dot(n, v).hi >= 0 for v in cone)

    def test(side, q, z):
        cs, sn = circle(z)
        k = add(scale(HALF, p), scale(const(side)*HEIGHT, radius(U, W, (cs, sn))))
        if any(not possible(cross(k, p), cone) for cone in cones):
            return 'shared'
        c = add(scale(HALF, X), scale(HEIGHT, radius(u, w, circle(q))))
        a, d = scale(const(-1), c), sub(c, X)
        tips = pair(a, k)
        if not tips:
            return 'span'
        bar = (side < 0 and cs.lo >= 98*G//100 and cs.hi <= G and
               sn.lo >= -4*G//100 and sn.hi <= 20*G//100)
        kinds = set()
        for l in tips:
            if not all(possible(n, cones[0]) for n in (cross(a, l), cross(l, k))):
                continue
            if bar and dot(l, p).lo > G//4 and dot(p, cross(l, k)).hi < 0:
                kinds.add('bar')
                continue
            # b=l+c. Radial coordinates along d-c/2 and c x d.
            h, j = dot(l, sub(d, scale(HALF, c))), dot(l, cross(c, d))
            if (start[0]*j-start[1]*h).lo <= 0 or (h*end[1]-j*end[0]).lo <= 0:
                return None
            kinds.add('turn')
        return '+'.join(sorted(kinds)) or 'tips'

    for lo, hi, lmin, _ in BANDS:
        start, end = (coeffs(const(t)/const(1000)) for t in (TMAX, lmin))
        assert (start[0]*end[1]-start[1]*end[0]).lo > 0
        counts = Counter()
        stack = [(sign, I(lo*G//1000, hi*G//1000), I(-G, G)) for sign in (1, -1)]
        while stack:
            sign, q, z = stack.pop()
            try:
                result = test(sign, q, z)
            except ZeroDivisionError:
                result = None
            if result:
                counts[result] += 1
                continue
            assert max(q.hi-q.lo, z.hi-z.lo) > G//10**8, (sign, q.lo/G, z.lo/G)
            split = q.hi-q.lo > z.hi-z.lo
            a = q if split else z
            mid = (a.lo+a.hi)//2
            for part in (I(a.lo, mid), I(mid, a.hi)):
                stack.append((sign, part, z) if split else (sign, q, part))
        print(lo, hi, dict(counts), sum(counts.values()), flush=True)


if __name__ == '__main__':
    cover()
