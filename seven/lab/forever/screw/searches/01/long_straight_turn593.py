"""Force the 235/236 collision even with 240, 593, 600 and 601 all moving."""

from long_straight_turn592 import (read, scope, tests, filters, trial, reject, clash,
                                   adjacent, blocked, complement, enclose, project, Q)
from long_straight_pair6 import paired


def force593(q, g):
    p, f = q[:617], g[:847]
    (edge, first, keep), far, wide = read("turn593")
    assert edge == [125, 592, 593] and tuple(edge) in f and Q % 1000 == 0
    assert keep == [[1, -1, 0, 14], [1, -1, 892, 989], [1, 1, 0, 145]]
    moving = {240, 593, 600, 601}
    pool = [r for r in f if moving.isdisjoint(r)] + [(125, 592, 617)]
    tests(pool, first)
    print("old filter", edge, blocked(p, edge, first, complement(keep), tip=617))
    used = set(edge[:2]).union(*first) - {617}
    for (_, s, l, h), rows in [(keep[1], far), ([1, 1, 27, 145], wide)]:
        used |= adjacent(p, f, edge, (1, s, l*(Q//1000), h*(Q//1000)),
                         [240, 126, rows], test=paired)

    a, b = read("pair6")[2:4]
    a[2] = [r for r in a[2] if moving.isdisjoint(r)]
    first_bridge = project(p, f, a)
    _, _, left, right = read("turn592")
    assert left[0] == [236, 589, 116] and right[0] == [236, 388, 117]
    assert left[2] == [[-1, 1, 511, 616], [1, -1, 701, 881], [1, 1, 0, 118]]
    assert scope([left, right, []]).isdisjoint(moving)
    filters(p, f, left, right)
    # Only the joint tests at 236 use 593. Keep its full remaining band.
    w = enclose(p, edge, -14, 27)
    rows = trial(f, 236, 589, 388, 617, b[2])
    reject(w, left, right, rows, left[2][:1]+[left[2][2], [1, -1, 701, 755]], right[2])
    clash(w, f, first_bridge, (left[0], (1, -1, 755, 881)))
    used |= scope(a) | (scope([left, right, b[2]]) - {593})
    print("required change among", len(used), sorted(used))
    assert used.isdisjoint(moving)
    return used
