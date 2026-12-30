"""Intersect the plane condition with the required closure at 1702."""
from itertools import product
import json

import fan
import gate
import other
import rail
import window
import workbar
from joins import HERE, grid, frame, links
from patch import H, vertices, dot, cross, sub
from rim import SITES
from turn import I, G, add, scale, const, unit, bounds


def narrow(x, t, k0, finish=False):
    p = grid(x)
    _, _, old = frame('D')
    weights = json.loads((HERE/'gate.json').read_text())
    for idx, site in enumerate((1702, 1700), 1):
        gate.check_forces(p, old, weights[idx], site, gate.BOXES[idx])
    cones = [[tuple(map(const, (-100, -v, -z))) for v, z in product(*box)]
             for box in gate.BOXES[1:]]
    labels = set(vertices([f for f in t[:-8] if set(SITES).intersection(f)]))
    more = set(vertices([f for f in old if (set(gate.SITES) | {1700}).intersection(f)]))
    assert len(labels) == 26 and more-labels == {1698, 1699}
    if finish:
        assert other.check(x, t) <= labels | more
        assert workbar.check(x) <= labels | more
        gate.check_forces(p, old, weights[0], 888, gate.BOXES[0])

    def pt(i):
        assert i in labels
        return tuple(I(q*G//H-G//10**11, q*G//H+G//10**11) for q in p[i])

    if finish:
        d = sub(pt(888), pt(2161))
        for v, z in product(*gate.BOXES[0]):
            assert dot(d, tuple(map(const, (-100, -v, -z)))).lo > 0
        counts = window.cover(x, t, positive=True)
        print('Positive side', sum(counts.values()), dict(counts))

    a = pt(1702)
    r, c = sub(pt(2161), a), sub(pt(1700), a)
    normal = cross(sub(pt(888), pt(2161)), sub(pt(2162), pt(2161)))
    one, two = const(1), const(2)
    u = unit(cross(c, (const(0), const(0), one)))
    w = cross(c, u)
    height = const(3).root()/two
    refs = [bounds(k0, G//10**10), bounds(x[2163], G//10**10),
            bounds(json.loads((HERE/'through.json').read_text())['x'][2], G//10**10)]

    def possible(n, cone):
        return any(dot(n, v).hi > 0 for v in cone)

    # L circle based at R, with axis pointing to A.
    axis = scale(const(-1), r)
    z = unit(cross(axis, (const(0), const(0), one)))
    g = cross(axis, z)

    def radial(num, den):
        q = const(num)/const(den)
        return scale(const(-1), add(scale(one-q*q, z), scale(two*q, g)))

    start = radial(1839, 10000)
    end = radial(35, 100)
    assert dot(axis, cross(start, end)).lo > 0

    def classify(side, q):
        cs, sn = (one-q*q)/(one+q*q), two*q/(one+q*q)
        k = add(scale(one/two, c), scale(height*const(side), add(scale(cs, u), scale(sn, w))))
        if any(not possible(cross(k, c), cone) for cone in cones):
            return 'shared'
        ts = gate.sphere_pair(r, k)
        if not ts:
            return 'span'
        kept = []
        for j, l in enumerate(ts):
            if dot(normal, sub(l, r)).hi <= 0:
                continue
            if all(possible(n, cones[0]) for n in (cross(r, l), cross(l, k))):
                kept.append(j)
        if not kept:
            return 'tip'
        if side == 1 or q.lo <= -8*G//1000 or q.hi >= 96*G//1000:
            return None
        if 1 in kept and q.hi >= 27*G//1000:
            return None
        for ref, low, high in zip(refs, (748, 195, 52), (903, 2000, 2000)):
            d = sub(add(a, k), ref)
            if dot(d, d).lo <= low**2*G//10**6 or dot(d, d).hi >= high**2*G//10**6:
                return None
        if not finish:
            return 'restricted'
        kinds = set()
        for j in kept:
            l = ts[j]
            radius = sub(l, scale(one/two, r))
            if min(dot(axis, cross(start, radius)).lo, dot(axis, cross(radius, end)).lo) > 0:
                kinds.add('turn')
            elif dot(l, c).lo > G//4 and dot(c, cross(l, k)).hi < 0:
                kinds.add('bar')
            else:
                return None
        return '+'.join(sorted(kinds))

    counts = gate.circle_cover(classify)
    print('K circle', dict(counts), sum(counts.values()))


def third(x, t):
    p = grid(x)
    _, _, old = frame('D')
    gate.check_forces(p, old, json.loads((HERE/'gate.json').read_text())[0], 888, gate.BOXES[0])

    def around(i):
        return tuple(I(q*G//H-G//10**8, q*G//H+G//10**8) for q in p[i])

    f = links(t)[2161]
    assert f == [2164, 1702, 888, 2162, 2168]
    g = [sub(around(i), around(2161)) for i in f]
    b, _, d, _, e = g
    # The axial equation transports this strictly positive projection to R.
    for v, w in product(*gate.BOXES[0]):
        assert dot(d, tuple(map(const, (-100, -v, -w)))).lo > 0
    normals = [cross(u, w) for u, w in zip(g, g[1:])]
    rays = fan.generators(normals+[d])
    assert len(rays) == 5 and all(dot(cross(e, b), h).lo > 0 for h in rays)
    counts = fan.complete(b, e, rays)
    print('Third fit, five rays, excluded completion', dict(counts), sum(counts.values()))


if __name__ == '__main__':
    x, _, t, *_ = rail.run()
    print('Plane condition', dict(window.cover(x, t)))
    x0, v0, t0, *_ = rail.check('D', json.loads((HERE/'joins.json').read_text())['D'])
    for step in rail.STEPS['D'][:2]:
        rail.extend(x0, v0, t0, *step)
    narrow(x, t, x0[2163])
    narrow(x, t, x0[2163], finish=True)
    print('No joint closure of 888, 1702 and R on either Y branch with strict motion')
    x, _, t, *_ = rail.run(over=True)
    third(x, t)
