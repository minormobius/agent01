"""A bound on the shared tip at 888 with the entire velocity field free."""
from collections import Counter
from itertools import product
import json

from chain import STEPS, extend
from joins import frame, links, grid, check
from patch import H, HERE, S, edges, vertices, normal, sub, cross, dot
from turn import I, G, bounds, scale, add, unit, const
from verify import propose_inverse

SITES = [204, 205, 335, 546, 547, 888, 1441, 1442, 1701, 1702]
BOXES = [((36, 62), (33, 47)), ((5, 61), (55, 115)), ((-85, -43), (75, 240))]


def matrix(p, t, sites):
    """Force columns, with a checked bound on the norm of a right inverse."""
    ids = {i: 3*j for j, i in enumerate(sites)}
    bars = [e for e in edges(t) if e[0] in ids and e[1] in ids]
    cols = [{ids[i]+k: H*d for i, j in (e, e[::-1])
             for k, d in enumerate(sub(p[i], p[j]))} for e in bars]
    for f in t:
        for i in f:
            if i in ids:
                cols.append({ids[i]+k: d for k, d in enumerate(normal(p, f))})
    rows = [{} for _ in range(3*len(ids))]
    for j, col in enumerate(cols):
        for i, d in col.items():
            rows[i][j] = d
    b = propose_inverse([{j: d//H for j, d in row.items()} for row in rows], len(cols))
    assert len(b) == len(cols) and all(len(r) == len(rows) for r in b)
    for j in range(len(rows)):
        assert sum(abs(r[j]) for r in b) < 10*S
        residual = sum(abs(sum(d*b[k][j] for k, d in row.items())-int(i == j)*H**2*S)
                       for i, row in enumerate(rows))
        assert residual*100 < H**2*S
    return ids, rows, len(bars), len(cols)


def check_forces(p, t, weights, site, box):
    """Verify four bounds on one velocity using the ten or eleven old sites."""
    sites = SITES if site == 888 else sorted(SITES+[1700])
    (a, b), (c, d) = box
    directions = [(a, -100, 0), (-b, 100, 0), (c, 0, -100), (-d, 0, 100)]
    ids, rows, bars, width = matrix(p, t, sites)
    assert (len(rows), bars, width) == ((30, 17, 68) if site == 888 else (33, 19, 73))
    for q, w in zip(directions, weights, strict=True):
        assert len(w) == width and all(type(c) is int for c in w)
        assert min(w[bars:]) >= 5*10**6 and sum(map(abs, w)) < 22*10**10
        target = [0]*len(rows)
        target[ids[site]:ids[site]+3] = [d*H**2*10**8 for d in q]
        assert sum(abs(sum(x*w[j] for j, x in row.items()) - target[i])
                   for i, row in enumerate(rows)) < H**2*100
    print('Old patch', len(vertices([f for f in t if set(ids).intersection(f)])),
          'labels, motion sites', len(sites), 'verified box at', site, box)


def sphere_pair(r, d):
    """Both unit steps joining r to d, restricted to the feasible part of the box."""
    one, two = const(1), const(2)
    h = dot(r, d)
    if h.hi < -G//2:
        return ()
    h = I(max(-G//2, h.lo), min(G, h.hi))
    base = scale(one/(two*(one+h)), add(r, d))
    axis = cross(r, d)
    off = scale(((one+two*h)/(two*(one+h)*dot(axis, axis))).root(), axis)
    return add(base, off), sub(base, off)


def circle_cover(classify):
    counts = Counter()
    stack = [(side, -G, G, 0) for side in (-1, 1)]
    while stack:
        side, lo, hi, depth = stack.pop()
        try:
            result = classify(side, I(lo, hi))
        except ZeroDivisionError:
            result = None
        if result:
            counts[result] += 1
        else:
            assert depth < 30, (side, lo/G, hi/G)
            mid = (lo+hi)//2
            stack.extend(((side, lo, mid, depth+1), (side, mid, hi, depth+1)))
    return counts


def tips(origin, a, d, tip):
    """Use a continuous circle parameter and both intersections of the outer spheres."""
    a, d, c = sub(a, origin), sub(d, origin), sub(tip, origin)
    one, two = const(1), const(2)
    u = unit(cross(a, (const(0), const(0), one)))
    w = cross(a, u)
    height = const(3).root()/two
    corners = [tuple(map(const, (-100, -v, -z))) for v, z in product(*BOXES[0])]

    def blocked(n):
        return all(dot(n, v).hi < 0 for v in corners)

    def classify(side, q):
        cs, sn = (one-q*q)/(one+q*q), two*q/(one+q*q)
        r = add(scale(one/two, a), scale(height*const(side), add(scale(cs, u), scale(sn, w))))
        diff = sub(r, c)
        if dot(diff, diff).lo > 187**2*G//10000:
            return 'distant'
        shared = cross(r, a)
        if blocked(shared):
            return 'shared'
        pair = sphere_pair(r, d)
        if not pair:
            return 'no tip'
        mixed = False
        for y in pair:
            n = cross(y, r)
            if blocked(n) or blocked(cross(d, y)):
                continue
            if not blocked(add(shared, scale(two, n))):
                return None
            mixed = True
        return 'combined' if mixed else 'outer'

    return circle_cover(classify)


def propagation(o, a, c, e, k0, p0):
    """Use two pairwise circle covers to propagate the necessary turn."""
    one, two = const(1), const(2)
    height = const(3).root()/two

    def circle(i, j):
        b = sub(j, i)
        u = unit(cross(b, (const(0), const(0), one)))
        w = cross(b, u)
        center = add(i, scale(one/two, b))

        def arc(side, q):
            cs = const(side)*(one-q*q)/(one+q*q)
            sn = const(2*side)*q/(one+q*q)
            return add(center, scale(height, add(scale(cs, u), scale(sn, w)))), cs, sn

        return arc

    def square(x, y):
        d = sub(x, y)
        return dot(d, d)

    r_arc, k_arc, p_arc = circle(o, a), circle(a, c), circle(c, e)
    cap = 4*G//100
    cones = [[tuple(map(const, (-100, -v, -z))) for v, z in product(*box)]
             for box in BOXES[1:]]

    def first(r, k):
        if square(r[0], k0).hi <= 187**2*G//10000:
            return '888'
        if square(r[0], k[0]).lo > 3*G:
            return 'span'
        n = cross(sub(k[0], a), sub(c, a))
        for cone in cones:
            if all(dot(n, v).hi < 0 for v in cone):
                return 'normal'
        if k[1].hi < cap and k[2].hi < cap and square(k[0], k0).lo > 72**2*G//10000:
            return 'forced'

    def second(k, p):
        if k[1].lo >= cap or k[2].lo >= cap:
            return '1702'
        if square(k[0], p[0]).lo > 3*G:
            return 'span'
        if square(p[0], p0).lo > 22**2*G//10000:
            return 'forced'

    def cover(f, g, classify):
        counts = Counter()
        stack = [(i, j, a, a+G, b, b+G, 0)
                 for i, j, a, b in product((-1, 1), (-1, 1), (-G, 0), (-G, 0))]
        while stack:
            i, j, l, h, u, v, depth = stack.pop()
            result = classify(f(i, I(l, h)), g(j, I(u, v)))
            if result:
                counts[result] += 1
                continue
            assert depth < 50, (i, j, l/G, h/G, u/G, v/G)
            if depth % 2 == 0:
                m = (l+h)//2
                stack.extend(((i, j, l, m, u, v, depth+1), (i, j, m, h, u, v, depth+1)))
            else:
                m = (u+v)//2
                stack.extend(((i, j, l, h, u, m, depth+1), (i, j, l, h, m, v, depth+1)))
        print('Pair cover', classify.__name__, dict(counts), 'rectangles', sum(counts.values()))

    cover(r_arc, k_arc, first)
    cover(k_arc, p_arc, second)


def replay():
    x, v, t = frame('D')
    assert links(t)[1700] == [1698, 1699, 1701, 1702]
    assert links(t)[1702] == [1700, 1701, 1442, 888]
    assert links(t)[888] == [1702, 1442, 335, 546, 1441]
    p = grid(x)
    weights = json.loads((HERE/'gate.json').read_text())
    for i, region, w in zip((888, 1702, 1700), BOXES, weights, strict=True):
        check_forces(p, t, w, i, region)
    # Only the reference tips use the two previous steps.
    data = json.loads((HERE/'joins.json').read_text())
    x, v, t, *_ = check('D', data['D'])
    for step in STEPS['D'][:2]:
        extend(x, v, t, *step)
    assert links(t)[1702] == [2163, 1700, 1701, 1442, 888]

    def around(i):
        return tuple(I(k*G//H-G//10**7, k*G//H+G//10**7) for k in p[i])

    count = tips(around(888), around(1702), around(1441), bounds(x[2163], G//10**10))
    print('Shared-tip circle', dict(count), 'intervals', sum(count.values()))
    assert 1732051**2 > 3*10**12 and 1870000-1732051 == 137949
    print('Any compatible tip 2163 must move more than 0.137949')
    propagation(around(888), around(1702), around(1700), around(1698),
                bounds(x[2163], G//10**10), bounds(x[2161], G//10**10))
    print('With the incoming bridge edges, old 2163 must move >0.72 and old 2161 >0.22')
    return x, v, t


if __name__ == '__main__':
    replay()
