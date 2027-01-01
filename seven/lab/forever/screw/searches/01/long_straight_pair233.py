"""Retaining just the two triples at 378 and 236 blocks the pair 233/234."""

from itertools import product
import json
from pathlib import Path

from long_straight_paths import add, sub, ray, Q, dot, cross, rat, I
from long_straight_threeangles import root
from long_straight_force305 import retained, filters, trial
from long_straight_locks6 import joint, paired


def project(p, f, t, data):
    left, right, *checks = data
    filters(p, f, left, right)
    if t == 233:
        assert left[0] == [233, 386, 109] and right[0] == [233, 553, 110]
        assert left[2] == [[-1, -1, 605, 907], [1, 1, 0, 231]]
        assert right[2] == [[-1, 1, 72, 149], [1, 1, 0, 47]]
        x = [[-1, -1, 800, 907]]
        jobs = [
            ([[-1, -1, 605, 800], left[2][1]], right[2], 0),
            (x, right[2][1:], 0),
            (x, right[2][:1], 1)]
    else:
        assert t == 234 and left[0] == [234, 386, 109] and right[0] == [234, 590, 115]
        assert left[2] == [[-1, -1, 654, 909]]
        assert right[2] == [[-1, 1, 302, 1000], [1, -1, 714, 1000], [1, 1, 0, 2]]
        # Leave [-1, +1, 302, 350] unrestricted, even in the sign.
        jobs = [
            (left[2], [[-1, 1, 350, 1000], [1, -1, 800, 1000], [1, 1, 0, 2]], 0),
            (left[2], [[1, -1, 714, 800]], -1)]

    def permitted_or_blocked(w, rows):
        if allow:
            a, b, z = [sub(x, w[t]) for x in w[-3:]]
            d = dot(cross(a, b), z)
            if (allow == 1 and d.lo > 0) or (allow == -1 and d.hi < 0):
                return True
        return paired(w, rows)

    for (xs, ys, allow), cases in zip(jobs, checks, strict=True):
        rows = trial(f, t, left[0][1], right[0][1], len(p), cases)
        counts = joint(p, left[:2]+[xs], right[:2]+[ys], rows,
                       test=permitted_or_blocked, depth_limit=42)
        print('project', t, 'allowed sign', allow, counts)


def scale1000(x):
    assert Q % 1000 == 0
    return x*(Q//1000)


def hull233(p):
    # Enclose the whole edge direction P at once, retaining no correlations.
    def arcs(e, s, a, b):
        lo, hi = scale1000(a), scale1000(b)
        points = [lo+(hi-lo)*i//6 for i in range(7)]
        return [ray(p, e, (-1, s, x, y)) for x, y in zip(points, points[1:])]

    left = arcs([233, 386, 109], -1, 800, 907)
    right = arcs([233, 553, 110], 1, 72, 149)
    vs = [root([rat(0)]*3, a, b, 1) for a, b in product(left, right)]
    return [I(min(v[i].lo for v in vs), max(v[i].hi for v in vs)) for i in range(3)]


def pierce(d, r, a, b):
    # Edge from 0 to r against the face (d, d+a, d+b).
    n = cross(a, b)
    signs = [dot(d, n), dot(sub(r, d), n), dot(r, cross(d, a)),
             dot(r, cross(add(d, a), add(d, b))), dot(r, cross(b, d))]
    return all(z.lo > 0 for z in signs) or all(z.hi < 0 for z in signs)


def obstruction(patch):
    p, f = retained(*patch, [378, 236])
    data = json.loads(Path(__file__).with_suffix('.json').read_text())
    for t in (233, 234):
        project(p, f, t, data[str(t)])
    r = hull233(p)
    d = sub(p[234], p[233])
    short = ray(p, [234, 590, 115], (-1, 1, scale1000(302), scale1000(350)))
    assert pierce(d, r, short, sub(p[590], p[234]))

    def visit(x, y, u, v, depth=0):
        a = ray(p, [234, 386, 109], (-1, -1, x, y))
        b = ray(p, [234, 590, 115], (1, -1, u, v))
        q = dot(a, b)
        if 2*q.lo > -Q and q.hi < Q and pierce(d, r, a, root([rat(0)]*3, a, b, -1)):
            return 1
        assert depth < 27
        if y-x > v-u:
            m = (x+y)//2
            return visit(x, m, u, v, depth+1)+visit(m, y, u, v, depth+1)
        m = (u+v)//2
        return visit(x, y, u, m, depth+1)+visit(x, y, m, v, depth+1)

    print('233 edge pierces 234, short and negative', 1, visit(*map(scale1000, (654, 909, 714, 800))))
    return {236, 378}
