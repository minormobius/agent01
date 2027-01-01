"""Simultaneous turns at 240 and 601 when 592 stays fixed."""

from math import isqrt

from long_straight_turn601 import (update, old_cases, read, adjacent, blocked, complement,
                                   tests, paired, ray, add, Q, reduce_sets, six, together,
                                   complete, repair, start)
from long_straight_turn569 import turn
from check import I, dot, sub, cross, scale, rat


def scaled(d, s, l, h):
    assert Q % 1000 == 0
    return d, s, l*(Q//1000), h*(Q//1000)


def two_turns(q, g):
    p, f = q[:617], g[:847]
    first, cases, keep = read("turn240")
    assert first == [125, 126, 240] and tuple(first) in f
    assert {(126, 240, 600), (126, 600, 601), (126, 241, 601)} <= set(f)
    pool = [r for r in f if {240, 593, 600, 601}.isdisjoint(r)] + [(125, 126, 617)]
    tests(pool, cases)
    used = set(first[:2]).union(*cases) - {617}
    assert keep == [[-1, 1, 587, 1000], [1, -1, 0, 22],
                    [1, -1, 671, 1000], [1, 1, 0, 108]]
    print("240 filter", blocked(p, first, cases, complement(keep), tip=617))

    # At 593 the two distant arcs are empty. Old face crossings also
    # exclude most of the remaining positive turn at 240.
    for box in (keep[0], keep[2]):
        used.update(adjacent(p, f, first, scaled(*box), [593, 592, []]))
    hits = [(81, 124, 125, 240, 593), (81, 124, 125, 592, 593),
            (116, 589, 125, 240, 593), (125, 593, 77, 81, 124),
            (240, 593, 81, 124, 125), (592, 593, 77, 81, 124),
            (592, 593, 81, 124, 125), (592, 593, 124, 125, 239)]
    used.update(adjacent(p, f, first, scaled(1, 1, 12, 108), [593, 592, hits]))
    assert used.isdisjoint({240, 593, 600, 601})

    # Reuse the 601 filter and the two short-arc triangle clashes from
    # close_extra. Only these three ranges need a replacement for its
    # fixed-240 argument. The new label 617 now denotes the bridge tip.
    second = [126, 241, 601]
    edge = [291, 385, 106]
    far, _, hits = old_cases()
    rows = tests(f+[(291, 385, 617)], hits+far)
    used.update(set(second[:2]+edge).union(*hits, *far)-{240, 600, 601, 617})
    assert used.isdisjoint({240, 593, 600, 601})

    def visit(u, v, z, depth=0):
        w = p.copy()
        w[240] = add(p[125], ray(p, first, u))
        w[601] = add(p[126], ray(p, second, v))
        w.append(add(p[291], ray(p, edge, z)))
        a, b = sub(w[240], p[126]), sub(w[601], p[126])
        d = dot(a, b)
        if 2*d.hi < -Q:
            return 0, 1
        if -Q < d.lo and d.hi < Q:
            h = I(max(0, 2*Q+4*d.lo), 2*Q+4*d.hi)*(rat(1)-d).inv()
            r = h.root() if h.lo else I(0, isqrt(h.hi*Q)+1)
            for sign in (1, -1):
                x = add(add(a, b), scale(cross(a, b), rat(sign)*r))
                w[600] = add(p[126], scale(x, (rat(2)*(rat(1)+d)).inv()))
                if not paired(w, rows):
                    break
            else:
                return 1, 0
        assert depth < 27
        boxes = [u, v, z]
        i = max(range(3), key=lambda j: (boxes[j][3]-boxes[j][2])*(12 if j < 2 else 1))
        chart, sign, l, h = boxes[i]
        mid = (l+h)//2
        boxes[i] = chart, sign, l, mid
        left = visit(*boxes, depth+1)
        boxes[i] = chart, sign, mid, h
        right = visit(*boxes, depth+1)
        return tuple(x+y for x, y in zip(left, right))

    results = [visit(scaled(1, s, 0, h), scaled(*box), scaled(1, -1, 382, 522))
               for s, h in ((-1, 22), (1, 12))
               for box in ((-1, -1, 371, 418), (-1, 1, 195, 1000), (1, -1, 330, 1000))]
    print("contact and empty boxes", results)
    return used


def apply(q, g, result, *, details=False):
    first, second, full, forced = result
    # The common part of the 601 argument was checked in update().
    # Keep all of its labels except 240, even those no longer needed.
    extra = two_turns(q, g)
    used = (full - {240}) | extra
    print("second required set", len(used), sorted(used))
    assert used.isdisjoint({240, 593, 600, 601})
    remain = [[s for s in group if not used.isdisjoint(s)] for group in (first, second)]
    print("remaining sets", *map(len, remain))
    assert list(map(len, remain)) == [81, 65]
    # The projected arc at 291–385 also drives the independent 569
    # test. Use it once with 240 pinned, then with the enlarged proof.
    assert 240 in forced and forced <= full
    stronger = turn(q[:617], g[:847], projection=forced)
    assert stronger.isdisjoint({464, 465})
    # Include 464 here to reproduce the earlier counts. The smaller
    # required set is returned separately for the subsequent reduction.
    sites = stronger | {464}
    assert sites.isdisjoint({434, 435, 568, 569, 600, 601})
    other = (sites - {240}) | extra
    print("required sets for moving 569", len(sites), len(other))
    assert other.isdisjoint({240, 434, 435, 568, 569, 593, 600, 601})
    out = [[s for s in group if sites.intersection(s) and other.intersection(s)]
           for group in remain]
    print("remaining sets after 569", *map(len, out))
    assert list(map(len, out)) == [72, 56]
    for s in out[1]:
        print("seven-center candidate", *s)
    return (out, stronger) if details else out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    apply(q, g, update(q, g, reduce_sets(q, g, six(q, g)), details=True))
