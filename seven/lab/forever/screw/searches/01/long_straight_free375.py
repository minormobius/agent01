"""Two neighboring single fans are incompatible even with all new vertices free."""

import json
from pathlib import Path

from long_straight_pair233 import (dot, cross, sub, ray, rat, I, root, scale1000, pierce,
                                    trial, filters, paired, joint)
from long_straight_repair6 import edges, implies, reflected
from long_straight_paths import add, scale, pierces, Q
from long_straight_force305 import tests
from long_straight_compat6 import partition
from long_straight_threegains import build, together, complete, repair, start, gains
from long_straight_switch142 import exchange, fans


def project(p, f, data, jobs):
    left, right, *checks = data
    t = left[0][0]
    filters(p, f, left, right)

    def test(w, rows):
        if allow:
            a, b, z = [sub(x, w[t]) for x in w[-3:]]
            d = dot(cross(a, b), z)
            if (allow == 1 and d.lo > 0) or (allow == -1 and d.hi < 0):
                return True
        return paired(w, rows)

    for (xs, ys, allow), cases in zip(jobs, checks, strict=True):
        rows = trial(f, t, left[0][1], right[0][1], len(p), cases)
        counts = joint(p, left[:2]+[xs], right[:2]+[ys], rows,
                       test=test, depth_limit=42)
        print('project', t, 'allowed sign', allow, counts)
    return {*left[0], *right[0]}.union(*left[1], *right[1],
                                       *(r for cases in checks for r in cases)) & set(range(len(p)))


def restrict(p, f, a, b):
    l, r = a[:2]
    assert l[0] == [375, 427, 114] and r[0] == [375, 579, 118]
    assert l[2] == [[-1, -1, 91, 141]]
    assert r[2] == [[-1, -1, 0, 106], [-1, 1, 0, 731], [1, -1, 0, 124], [1, 1, 0, 94]]
    used = project(p, f, a, [
        (l[2], [r[2][0], [-1, 1, 0, 550], *r[2][2:]], 0),
        (l[2], [[-1, 1, 550, 731]], -1)])
    l, r = b[:2]
    assert l[0] == [376, 427, 114] and r[0] == [376, 480, 113]
    assert l[2] == [[-1, -1, 83, 133]]
    assert r[2] == [[-1, -1, 0, 186], [-1, 1, 0, 608], [1, -1, 0, 118]]
    # No restriction on the final root for the remaining positive arc.
    return used | project(p, f, b, [
        (l[2], [[-1, -1, 0, 50], [-1, 1, 0, 430], r[2][2]], 0),
        (l[2], [[-1, -1, 50, 186]], 1)])


def hulls(p):
    def arcs(e, s, a, b):
        lo, hi = scale1000(a), scale1000(b)
        points = [lo+(hi-lo)*i//6 for i in range(7)]
        return [ray(p, e, (-1, s, x, y)) for x, y in zip(points, points[1:])]

    a = arcs([376, 427, 114], -1, 83, 133)
    b = arcs([376, 480, 113], -1, 50, 186)
    last = [root([rat(0)]*3, x, y, 1) for x in a for y in b]
    bridge = arcs([376, 480, 113], 1, 430, 608)
    return [[I(min(v[i].lo for v in vs), max(v[i].hi for v in vs)) for i in range(3)]
            for vs in (last, bridge)]


def incompatible(p):
    h = hulls(p)
    d = sub(p[375], p[376])

    def visit(x, y, u, v, depth=0):
        a = ray(p, [375, 427, 114], (-1, -1, x, y))
        b = ray(p, [375, 579, 118], (-1, 1, u, v))
        z = root([rat(0)]*3, a, b, -1)
        if all(pierce(d, r, a, z) for r in h):
            return 1
        assert depth < 16
        if y-x > v-u:
            m = (x+y)//2
            return visit(x, m, u, v, depth+1)+visit(m, y, u, v, depth+1)
        m = (u+v)//2
        return visit(x, y, u, m, depth+1)+visit(x, y, m, v, depth+1)

    print('376 edge through 375 face, both alternatives', visit(*map(scale1000, (91, 141, 550, 731))))


def sharp(p, f, i, o, a, b, case):
    # The reflection through the three unit anchors is twice the
    # circumcenter minus p[i]. Avoid dividing by a tiny squared area.
    assert {tuple(sorted((i, o, j))) for j in (a, b)} <= set(f)
    u, v = sub(p[a], p[o]), sub(p[b], p[o])
    q = dot(u, v)
    assert -Q < q.lo and dot(sub(u, v), sub(u, v)).lo > 0
    w = p.copy()
    w[i] = sub(add(scale(p[o], rat(2)), scale(add(u, v), (rat(1)+q).inv())), p[i])
    assert i in case and pierces(w, tests(f, [case]))
    return ({o, a, b} | set(case)) - {i}


def check(p, f):
    assert len(p) == 617 and len(f) == 847
    a, b, pins, flipped = json.loads(Path(__file__).with_suffix('.json').read_text())
    used = restrict(p, f, a, b)
    incompatible(p)
    assert used == set(map(int, pins)) and len(used) == 23
    es = edges(f)
    rules = {int(i): implies(p, f, es, int(i), v) for i, v in pins.items() if v}
    rules[427] = sharp(p, f, 427, 114, 375, 376, [114, 427, 115, 234, 590])
    rules[480] = sharp(p, f, 480, 113, 376, 481, [114, 118, 113, 376, 480])
    anchors = [142, 256, 495]
    w = reflected(p, 494, anchors, es)
    l, r = flipped[:2]
    assert (l[0], r[0]) == (a[0][0], a[1][0])
    other = project(w, f, flipped, [(l[2], r[2], 0)])
    rules[494] = (other | set(anchors)) - {494}
    assert set(rules) == used
    print('375/376 direct and with anchors', len(used), len(used.union(*rules.values())))
    return used, rules


def controls():
    base = together(*complete(*repair(*start())))
    patch = gains(*build(*base))[-1]
    alt = exchange(patch, 15)
    links = partition(patch[1])
    for t, ends in [(354, {610, 404}), (355, {458, 404}), (375, {427, 579}), (376, {427, 480})]:
        assert {j for i, j, k in patch[1][847:1232] if i == t and k in links[t]} == ends
    for (w, h), expected in zip((patch, alt), ({355, 376}, {354, 375})):
        centers = set(fans(w, h)[1])
        assert centers & {354, 355, 375, 376} == expected
        print('controls', len(centers), sorted(expected))
    assert base[1][:847] == patch[1][:847]
    return base, patch[0][:617], patch[1][:847]


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Run without -O')
    base, p, f = controls()
    used, rules = check(p, f)
    assert rules[427] == sharp(base[0], f, 427, 114, 375, 376, [114, 427, 115, 234, 590])
    assert all(base[0][i] is p[i] for i in used.union(*rules.values()) - {590})
