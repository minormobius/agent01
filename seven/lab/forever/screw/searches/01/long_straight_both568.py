"""The 311/344 obstruction with both 532/533 and 568/569 allowed to move."""

from long_straight_turn532 import (project532, reduce532, reduce568, reduce567, reduce588,
                                   reduce590, reduce592, reduce551, finish, together,
                                   complete, repair, start, read, tests, blocked, complement,
                                   adjacent, Q, scope, clash, paired)
from long_straight_turn568 import distance_leaves, project568


def constrain568(p, f):
    (d, cases, arcs), (e, first, keep), far, near = read("both568")
    assert d == [176, 344, 568] and e == [176, 345, 569] and Q % 1000 == 0
    assert tuple(d) in f and tuple(e) in f and (176, 568, 569) in f
    assert arcs == [[-1, -1, 146, 247], [-1, 1, 507, 510], [1, -1, 0, 38], [1, 1, 0, 69]]
    assert keep == [[1, -1, 0, 79], [1, 1, 0, 8]]
    pool = [r for r in f if {568, 569}.isdisjoint(r)]
    used = set()
    for edge, rows, bounds in [(d, cases, arcs), (e, first, keep)]:
        tests(pool+[(*edge[:2], 617)], rows)
        print("old filter", edge, blocked(p, edge, rows, complement(bounds), tip=617))
        used |= set(edge[:2]).union(*rows) - {617}
    # Keep the full filtered 569 angle in the first test. For the other
    # two tests solve for 569 from scratch, following both last roots.
    assert distance_leaves(p, d, e, *arcs[0], -79, 8) == 99
    for (a, s, l, h), rows in [(arcs[1], far), ([1, -1, 14, 38], near)]:
        used |= adjacent(p, f, d, (a, s, l*(Q//1000), h*(Q//1000)),
                         [569, 345, rows], test=paired)
    return d, used


def force_both(q, g, *, fine=False, omit405=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847)
    used, arms = project532(p, f)
    d, required = constrain568(p, f)
    _, left = read("turn568")
    _, right, joint = read("skip345")[1]
    drop = {532, 533, 569}
    if omit405:
        drop.add(405)
    left[1] = [r for r in left[1] if drop.isdisjoint(r)]
    joint = [r for r in joint if drop.isdisjoint(r)]
    joint += [[618, 619, 175, 176, 345], [344, 617, 175, 176, 345]]
    labels = scope([left, right, joint])
    assert labels.isdisjoint(drop)
    counts = project568(p, f, d, left, right, joint, fine=fine)
    # Both binary precisions give the same subdivision.
    assert counts == (22, 46920, 30, 1741, 21700)
    for arm in arms:
        clash(p, f, arm, (right[0], (-1, -1, 166, 700)))
    used |= required | (labels - {568})
    print("required change among", len(used), sorted(used))
    assert len(used) == 40 - int(omit405) and (not omit405 or 405 not in used)
    assert used <= set(range(617)) and used.isdisjoint({532, 533, 552, 553, 568, 569})
    return used


def reduce_both(q, g, groups, *, fine=False):
    used = force_both(q, g, fine=fine)
    out = [[s for s in group if used.intersection(s)] for group in groups]
    print("after both turns", *map(len, out))
    assert list(map(len, out)) == [5, 4]
    assert [s for s in out[1] if {344, 345, 346}.isdisjoint(s)] == [[530, 531, 552, 553, 566, 567]]
    return out


def through532(q, g):
    groups = reduce592(q, g, reduce551(q, g, finish(q, g)))
    groups = reduce588(q, g, reduce590(q, g, groups))
    return reduce532(q, g, reduce568(q, g, reduce567(q, g, groups)))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    reduce_both(q, g, through532(q, g))
