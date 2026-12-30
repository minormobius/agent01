"""The second placement gets across the edge but cannot finish 2161 with strict motion."""
from itertools import combinations

import rail
from gate import sphere_pair, circle_cover
from joins import links, grid
from patch import H, dot, cross, sub
from turn import I, G, scale, const, add, unit


def exclude(x, t):
    center = 2161
    f = links(t)[center]
    assert f == [2164, 1702, 888, 2162, 2168]
    p = grid(x)

    def point(i):
        return tuple(I(d*G//H-G//10**8, d*G//H+G//10**8) for d in p[i])

    g = [sub(point(i), point(center)) for i in f]
    b, _, d, _, e = g
    normals = [cross(u, w) for u, w in zip(g, g[1:])]
    # Opposite projections of b and e are impossible in the open cone.
    for a in (b, e):
        assert dot(normals[1], a).lo > 0 > dot(normals[2], a).hi
    # A test direction puts the old four-sector turn strictly past pi.
    witness = tuple(map(const, (-561, -864, -490)))
    assert all(dot(n, witness).lo > 0 for n in normals)
    assert dot(cross(b, d), witness).hi < 0
    normals.append(cross(e, b))
    assert dot(normals[-1], witness).lo > 0
    rays = generators(normals)
    assert len(rays) == 4
    counts = complete(b, e, rays)
    print('Through 2161, excluded strict one-sided completion', dict(counts), sum(counts.values()))


def generators(normals):
    """Outer list of signed extreme rays of a pointed three-dimensional cone."""
    assert dot(normals[0], cross(normals[1], normals[2])).lo > 0
    rays = []
    for j, k in combinations(range(len(normals)), 2):
        r = cross(normals[j], normals[k])
        for w in (r, scale(const(-1), r)):
            if all(dot(n, w).hi >= 0 for n in normals):
                rays.append(w)
    return rays


def complete(b, e, rays):
    """Reject three remaining sectors when their turn must be less than pi."""
    def fails(n):
        return all(dot(n, w).hi < 0 for w in rays)

    one, two = const(1), const(2)
    u = unit(cross(e, (const(0), const(0), one)))
    w = cross(e, u)
    height = const(3).root()/two

    def blocked(side, q):
        cs, sn = (one-q*q)/(one+q*q), two*q/(one+q*q)
        r = add(scale(one/two, e), scale(const(side)*height, add(scale(cs, u), scale(sn, w))))
        if fails(cross(e, r)) or fails(cross(r, b)):
            return 'first'
        pair = sphere_pair(r, b)
        if not pair:
            return 'span'
        for y in pair:
            if not any(fails(n) for n in (cross(r, y), cross(y, b), cross(e, y))):
                return None
        return 'last'

    return circle_cover(blocked)


if __name__ == '__main__':
    x, _, t, *_ = rail.run(through=True)
    exclude(x, t)
