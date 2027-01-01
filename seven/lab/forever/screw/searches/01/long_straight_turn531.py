"""The moving bridge on 311-531 still cuts the bridge on 344-407."""

from long_straight_both568 import (reduce_both, through532, together, complete, repair, start,
                                   read, tests, blocked, complement, paired, adjacent, Q,
                                   clash, scope)
from long_straight_turn532 import filters, trial, reject, rescaled, enclose
from long_straight_fiveofsix import root, refine


def constrain531(p, f, omit543=False):
    (edge, rows, keep), far, middle, near = read("turn531")
    assert edge == [204, 311, 531] and tuple(edge) in f and Q % 1000 == 0
    assert keep == [[-1, -1, 710, 713], [1, -1, 0, 594], [1, 1, 0, 18]]
    if omit543:
        middle = [r for r in middle if 543 not in r]
    pool = [r for r in f if {530, 531}.isdisjoint(r)] + [(204, 311, 617)]
    tests(pool, rows)
    print("old 531 filter", blocked(p, edge, rows, complement(keep), tip=617))
    used = set(edge[:2]).union(*rows) - {617}
    for (a, s, l, h), contacts, signs in [
            (keep[0], far, (1, -1)), ([1, -1, 6, 594], middle, (1, -1)),
            ([1, -1, 0, 6], near, (1,)), (keep[2], near, (1,))]:
        used |= adjacent(p, f, edge, (a, s, l*(Q//1000), h*(Q//1000)),
                         [530, 310, contacts], signs=signs, test=paired)
    return edge, used


def force531(q, g, *, omit543=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847)
    edge, used = constrain531(p, f, omit543)
    left, right, joint = read("skip345")[0]
    assert left[0] == [311, 531, 204] and right[0] == [311, 532, 205]
    left[2] = [[-1, -1, 315, 1000], [1, 1, 0, 128], [1, 1, 709, 1000]]
    right[2] = [[-1, -1, 630, 730], [1, 1, 0, 50]]
    joint = [r for r in joint if 567 not in r]
    rows = trial(f, 311, 531, 532, 617, joint)

    a, b, cases = read("pair6")[5]
    assert a[0] == [344, 568, 176] and b[0] == [344, 407, 177]
    assert a[2] == [[-1, 1, 820, 905], [1, -1, 0, 24]]
    b[2] = [[-1, -1, 150, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    # The single-tip filters at 344 depend on 531. The following joint
    # exclusions do not, so check them once on a common outer domain.
    assert {530, 531}.isdisjoint(set().union(*cases))
    other = trial(f, 344, 568, 407, 617, cases)
    rest = [[-1, -1, 700, 1000], [1, -1, 0, 90]]
    reject(p, a, b, other, a[2][:1], rest+[[1, 1, 638, 1000]])
    reject(p, a, b, other, a[2][1:], rest+[[1, 1, 638, 680], [1, 1, 740, 1000]])
    print("corner", rescaled(p, other, 24, 680, 740, 60))
    for lo, hi in [(-6, 0), (0, 9), (9, 18)]:
        w = enclose(p, edge, lo, hi)
        anchors = w[204], w[310], w[531]
        w[530] = refine(root(*anchors, -1), *anchors)
        filters(w, f, a, b)
        filters(w, f, left, right)
        for arc in right[2]:
            reject(w, left, right, rows, left[2][1:2], [arc])
        for arc in left[2][::2]:
            clash(w, f, (left[0], tuple(arc)), (b[0], (-1, -1, 150, 700)))
    used |= (scope([left, right, joint]) | scope([a, b, cases])) - {530, 531}
    print("required change among", len(used), sorted(used))
    assert len(used) == 38 - int(omit543) and (not omit543 or 543 not in used)
    assert used <= set(range(617)) and used.isdisjoint({292, 385, 530, 531, 552, 553, 566, 567})
    return used


def reduce531(q, g, groups):
    used = force531(q, g)
    out = [[s for s in group if used.intersection(s)] for group in groups]
    expected = [[344, 407, 552, 553, 568, 569], [345, 552, 553, 566, 568, 569],
                [346, 405, 552, 553, 566, 567]]
    assert all(sorted(group) == expected for group in out)
    print("after turning 531", *map(len, out))
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    reduce531(q, g, reduce_both(q, g, through532(q, g)))
