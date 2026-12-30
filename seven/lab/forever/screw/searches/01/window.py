"""Which side of the R,888,Y plane must L occupy to fill R?"""
from collections import Counter
from functools import lru_cache
import json

import rail
from rim import force_arcs
from patch import HERE, dot, cross, sub
from turn import I, G, const, scale, add, unit, bounds
from gate import sphere_pair


def cover(x, t, positive=False):
    weights = json.loads((HERE/'window.json').read_text())
    left, right, earlier = weights
    pt, axis, half, height, _, _, verify = force_arcs(x, t, (left, right), cut=True)
    c, d, f = (sub(pt(i), pt(2161)) for i in (1702, 888, 2162))
    one, two = const(1), const(2)
    z = const(0), const(0), one
    u = unit(cross(c, z))
    w = cross(c, u)
    n1, n2 = cross(c, d), cross(d, f)
    assert dot(n1, f).lo > 0

    def rad(q, u, w):
        return scale(height, add(scale((one-q*q)/(one+q*q), u), scale(two*q/(one+q*q), w)))

    # L lies on a circle about R--1702. The old point 888 lies on both
    # this circle and the plane. The other crossing is between high and end.
    center = scale(one/two, c)
    initial = sub(d, center)
    low = scale(const(-1), rad(const(-13)/const(100), u, w))
    high = scale(const(-1), rad(const(1839)/const(10000), u, w))
    end = scale(const(-1), rad(one/const(5), u, w))
    for p, q in ((initial, low), (low, high), (high, end), (initial, end)):
        assert dot(c, cross(p, q)).lo > 0
    assert dot(n2, add(center, low)).hi < 0
    assert dot(n2, add(center, high)).hi < 0
    assert dot(n2, add(center, end)).lo > 0
    verify(2161, cross(c, low), earlier)

    # The radial projection of each reference L is strictly inside the
    # forbidden arc. Distance to its complement is minimized at an endpoint.
    mid = add(pt(2161), scale(one/two, c))
    for name, limit in [('rail', 2659), ('through', 792)]:
        ref = json.loads((HERE/(name+'.json')).read_text())['x'][3]
        r = sub(bounds(ref, G//10**10), mid)
        assert dot(c, cross(low, r)).lo > 0 and dot(c, cross(r, high)).lo > 0
        for endpoint in (low, high):
            delta = sub(endpoint, r)
            assert dot(delta, delta).lo > G*limit**2//10**8

    def base(q):
        if positive:
            # On the other side of the plane use the projection inherited
            # from 888 along the bar to R, as checked in incoming.py.
            b = sub(scale(one/two, c), rad(q, u, w))
            if dot(b, d).hi >= 0 or dot(n1, b).lo <= 0:
                return None
            return b, [d, sub(c, scale(one/two, d)), sub(f, scale(one/two, d))]

        b = sub(scale(one/two, c), rad(q, u, w))
        if dot(n1, b).lo <= 0:
            return None
        # Only need the side with first coefficient nonpositive in c,d,f.
        h = dot(cross(b, c), f)
        if h.lo <= 0:
            return None
        alpha = dot(n2, b)
        if alpha.lo > 0:
            return 'positive'
        lam = h/dot(n1, b)
        mu = -I(alpha.lo, min(0, alpha.hi))/h
        return b, [c, f, sub(f, scale(lam, d)), add(d, scale(mu, c))]

    # Rotate the chart by a quarter turn. Endpoints are -9/31 and 8/17.
    uu = unit(cross(axis, z))
    ww = scale(const(-1), cross(axis, uu))

    @lru_cache(maxsize=4096)
    def around(lo, hi):
        e = sub(rad(I(lo, hi), ww, uu), half)
        a = unit(cross(e, z))
        return e, a, cross(e, a)

    def test(b, rays, frame, side, q):
        e, a, g = frame
        if positive and (dot(e, d).hi >= 0 or max(dot(e, n1).lo, dot(e, n2).lo) <= 0):
            return None

        def neg(n):
            return all(dot(n, h).hi < 0 for h in rays)

        # For a cross with b, the product on ray 3 is a nonnegative
        # multiple of the product on c, including when alpha is zero.
        def before_b(a):
            n = cross(a, b)
            return neg(n) if positive else all(dot(n, h).hi < 0 for h in (c, f, rays[3]))

        if before_b(e):
            return 'edge'
        r = add(scale(one/two, e), scale(const(side), rad(q, a, g)))
        if neg(cross(e, r)) or before_b(r):
            return 'first'
        pair = sphere_pair(r, b)
        if not pair:
            return 'span'
        for y in pair:
            if before_b(y) or neg(cross(e, y)) or neg(cross(r, y)):
                continue
            if positive and (neg(add(cross(e, r), cross(y, b))) or
                             neg(add(cross(r, b), cross(e, y))) or
                             neg(add(cross(r, b), cross(r, y)))):
                continue
            return None
        return 'last'

    counts = Counter()
    lrange = (1839*G//10000, 35*G//100) if positive else (-13*G//100, G//5)
    stack = [(lrange, (-9*G//31, -(-8*G//17)), side, (a, a+G), 0)
             for side in (-1, 1) for a in (-G, 0)]
    bases = {}
    while stack:
        l, angle, side, q, depth = stack.pop()
        if l not in bases:
            bases[l] = base(I(*l))
        bg = bases[l]
        why = None
        if bg == 'positive':
            why = 'positive'
        elif bg:
            try:
                why = test(*bg, around(*angle), side, I(*q))
            except ZeroDivisionError:
                pass
        if why:
            counts[why] += 1
            continue
        assert depth < 44, (l, angle, side, q)
        widths = [(a[1]-a[0])*k for a, k in zip((l, angle, q), (1, 3, 1))]
        which = widths.index(max(widths)) if bg else 0
        vals = [l, angle, q]
        a, b = vals[which]
        m = (a+b)//2
        for piece in ((a, m), (m, b)):
            vals[which] = piece
            stack.append((vals[0], vals[1], side, vals[2], depth+1))
    return counts


if __name__ == '__main__':
    x, _, t, *_ = rail.run()
    counts = cover(x, t)
    print('R plane, boxes', sum(counts.values()), dict(counts))
    print('L must move >0.2659 from the first fit or >0.0792 from the second')
