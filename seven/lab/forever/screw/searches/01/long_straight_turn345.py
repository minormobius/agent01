"""Eliminate 345/566/568/569 by solving for 569 on two old circles."""

from math import isqrt

from long_straight_turn531 import (reduce531, reduce_both, through532, together, complete,
                                   repair, start, read, tests, blocked, complement, paired)
from long_straight_turn568 import conflict568, ray
from long_straight_turn240 import scaled
from long_straight_fiveofsix import intersect
from check import I, Q, rat, add, sub, cross, dot, norm2, scale


def old_pair(p, f, x, y, z, interval, arc, contacts):
    # Two rotating old sites at 176 and their common adjacent site z.
    i, j = x[2], y[2]
    assert x[0] == y[0] == 176 and len({i, j, z, 176}) == 4
    assert all(tuple(sorted(t)) in f for t in (x, y, (176, i, z), (176, j, z)))
    early = [[*sorted(y[1:]), *sorted(x)], [*sorted(x[1:]), *sorted(y)]]
    first = tests(f, early)
    rows = tests(f, contacts)
    assert all(z not in r for r in early)

    def visit(u, v, depth=0):
        w = p.copy()
        a, b = ray(p, x, u), ray(p, y, v)
        w[x[2]], w[y[2]] = add(p[176], a), add(p[176], b)
        if paired(w, first):
            return 1, 0, 0
        q = intersect([dot(a, b), rat(1)-rat(1, 2)*norm2(sub(a, b)),
                       rat(1, 2)*norm2(add(a, b))-rat(1)])
        if 2*q.hi < -Q:
            return 0, 1, 0
        if -Q < q.lo and q.hi < Q:
            h = I(max(0, 2*Q+4*q.lo), 2*Q+4*q.hi)*(rat(1)-q).inv()
            k = h.root() if h.lo else I(0, isqrt(h.hi*Q)+1)
            for sign in (1, -1):
                numerator = add(add(a, b), scale(cross(a, b), rat(sign)*k))
                w[z] = add(p[176], scale(numerator, (rat(2)*(rat(1)+q)).inv()))
                if not paired(w, rows):
                    break
            else:
                return 0, 0, 1
        assert depth < 28
        boxes = [u, v]
        i = int(u[3]-u[2] < v[3]-v[2])
        d, s, lo, hi = boxes[i]
        m = (lo+hi)//2
        boxes[i] = (d, s, lo, m)
        left = visit(*boxes, depth+1)
        boxes[i] = (d, s, m, hi)
        right = visit(*boxes, depth+1)
        return tuple(a+b for a, b in zip(left, right))

    counts = visit(scaled(1, 1, *interval), scaled(*arc))
    print("turns, early, infeasible, both roots", interval, arc, *counts)
    return set().union(*early, *contacts), sum(counts)


def constrain345(p, f):
    (x, first, keep), *contacts = read("turn345")
    (y, second, arcs), left = read("turn568")
    assert x == [176, 175, 345] and y == [176, 344, 568]
    assert {(175, 176, 345), (176, 344, 568), (176, 345, 569), (176, 568, 569)} <= set(f)
    assert keep == [[1, -1, 0, 120], [1, 1, 0, 8]]
    assert arcs == [[-1, -1, 138, 235], [-1, 1, 507, 510], [1, -1, 0, 38], [1, 1, 0, 69]]
    moving = {345, 568, 569}
    pool = [r for r in f if moving.isdisjoint(r)]
    used = set()
    for edge, rows, bounds in [(x, first, keep), (y, second, arcs)]:
        tests(pool+[tuple(sorted((*edge[:2], 617)))], rows)
        print("old filter", edge, blocked(p, edge, rows, complement(bounds), tip=617))
        used |= set(edge[:2]).union(*rows) - {617}
    assert len(contacts) == 3
    for arc, cases, n in zip(arcs[:2]+[[1, -1, 14, 38]], contacts, (2930, 77, 349)):
        labels, count = old_pair(p, f, x, y, 569, (-120, 8), arc, cases)
        assert count == n
        used |= labels - moving
    # The 568 parameter is now in [-14,69] on chart +.
    return y, left, used


def reduce345(q, g, groups):
    used = conflict568(q, g, constrain345)
    assert len(used) == 44 and 345 not in used
    out = [[s for s in group if used.intersection(s)] for group in groups]
    expected = [[344, 407, 552, 553, 568, 569], [346, 405, 552, 553, 566, 567]]
    assert all(sorted(group) == expected for group in out)
    print("after turning 345", *map(len, out))
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    groups = reduce531(q, g, reduce_both(q, g, through532(q, g)))
    reduce345(q, g, groups)
