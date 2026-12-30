"""No next triangle over 2162--2161 of the new rail with one-sided motion."""
import json

import rail
from joins import HERE, grid, links
from patch import H, sub, cross, dot, vertices
from gate import matrix
from turn import I, G, const, add, scale, unit


SITES = [204, 205, 335, 546, 547, 888, 1441, 1442, 1702, 2161, 2162]


def force_arcs(x, t, weights, cut=False):
    i, j = 2162, 2161
    assert links(t)[i] == [2161, 888, 1441]
    assert links(t)[j] == [2164, 1702, 888, 2162]
    assert (888, i, j) in t and (1702, j, 2164) in t
    p = grid(x)
    if cut:
        t = t[:-8]
        assert links(t)[j] == [1702, 888, 2162]
    ids, rows, bars, width = matrix(p, t, SITES)
    assert (len(rows), bars, width) == (33, 20, 77 if cut else 81)

    def point(k):
        return tuple(I(v*G//H-G//10**11, v*G//H+G//10**11) for v in p[k])

    a = sub(point(j), point(i))
    u = unit(cross(a, (const(0), const(0), const(1))))
    v = cross(a, u)
    height = const(3).root()/const(2)
    half = scale(const(1)/const(2), a)

    def verify(site, direction, w):
        target = [const(0)]*len(rows)
        target[ids[site]:ids[site]+3] = direction
        assert len(w) == width and all(type(h) is int for h in w)
        assert min(w[bars:]) >= 10**6 and sum(map(abs, w)) < 14*10**10
        den = H**2*10**10
        error = 0
        for row, h in zip(rows, target):
            z = G*sum(d*w[k] for k, d in row.items())
            error += max(abs(z-h.lo*den), abs(z-h.hi*den))
        assert error*10**7 < den*G

    def support(site, q, side, w):
        cs = const(side)*(const(1)-q*q)/(const(1)+q*q)
        sn = const(2*side)*q/(const(1)+q*q)
        r = scale(height, add(scale(cs, u), scale(sn, v)))
        # Target minus the proposed new face normal at one of its endpoints.
        verify(site, cross(a, r), w)
        return r

    left, right = weights
    r1 = support(i, const(-9)/const(25), 1, left)
    r2 = support(j, const(11)/const(20) if cut else const(1)/const(2), -1, right)
    r0 = sub(sub(point(888), point(i)), half)
    for b, c in ((r1, r0), (r0, r2), (r2, r1)):
        assert dot(a, cross(b, c)).lo > 0

    return point, a, half, height, r1, r2, verify


def exclude(x, t, weights):
    j = 2161
    point, a, half, height, r1, r2, _ = force_arcs(x, t, weights)

    def sector(tau):
        r = scale(height, unit(add(scale(tau, r1), scale(const(1)-tau, r2))))
        # At j, two steps in the new face and the negatives of the old ones.
        rays = [scale(const(-1), a), sub(r, half),
                sub(point(j), point(1702)), sub(point(j), point(2164))]
        minors = []
        for k in range(4):
            b, c, d = rays[:k]+rays[k+1:]
            s = dot(b, cross(c, d))
            minors.append(-s if k % 2 else s)
        return all(h.lo > 0 for h in minors) or all(h.hi < 0 for h in minors)

    stack, count = [(0, G, 0)], 0
    while stack:
        lo, hi, depth = stack.pop()
        try:
            if sector(I(lo, hi)):
                count += 1
                continue
        except ZeroDivisionError:
            pass
        assert depth < 30, (lo/G, hi/G)
        mid = (lo+hi)//2
        stack.extend(((lo, mid, depth+1), (mid, hi, depth+1)))
    print('Rim 2162--2161, labels', len(vertices([f for f in t if set(SITES).intersection(f)])),
          'two force arcs and', count, 'sector intervals')


if __name__ == '__main__':
    x, _, t, *_ = rail.run()
    exclude(x, t, json.loads((HERE/'rim.json').read_text()))
