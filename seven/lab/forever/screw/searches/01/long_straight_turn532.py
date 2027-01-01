"""Turn 532 through its full domain and discard all 532/533 contacts at 344."""

from long_straight_turn568 import (reduce568, reduce567, reduce588, reduce590,
                                   reduce592, reduce551, finish, together, complete,
                                   repair, start, read, scope, filters, trial, tests,
                                   blocked, complement, adjacent, enclose, clash,
                                   rescaled, Q)
from long_straight_pair6 import reject, paired


def project532(p, f, *, free345=False):
    (edge, cases, keep), witnesses, left = read("turn532")
    assert edge == [205, 311, 532] and tuple(edge) in f and Q % 1000 == 0
    assert keep == [[1, -1, 0, 28], [1, -1, 421, 489], [1, 1, 0, 268]]
    if free345:
        cases = [r for r in cases if 345 not in r]
        keep[-1][-1] = 1000
    pool = [r for r in f if {532, 533}.isdisjoint(r)] + [(205, 311, 617)]
    tests(pool, cases)
    print("old 532 filter", blocked(p, edge, cases, complement(keep), tip=617))
    used = set(edge[:2]).union(*cases) - {617}
    ranges = [(-1, 421, 489), (1, 26, 268)]
    if free345:
        ranges.append((1, 268, 1000))
    for s, lo, hi in ranges:
        used |= adjacent(p, f, edge, (1, s, lo*(Q//1000), hi*(Q//1000)),
                         [533, 312, witnesses], test=paired)

    _, right, joint = read("skip345")[0]
    joint = [r for r in joint if 567 not in r]
    assert left[0] == [311, 531, 204] and right[0] == [311, 532, 205]
    assert left[2] == [[-1, -1, 328, 1000], [1, 1, 0, 73], [1, 1, 728, 1000]]
    assert 533 not in scope([left, right, joint])
    rows = trial(f, 311, 531, 532, 617, joint)
    for lo, hi, a, b in [(-28, -14, 65, 790), (-14, 0, 545, 780),
                         (0, 14, 645, 770), (14, 26, 635, 755)]:
        w = enclose(p, edge, lo, hi)
        new = right[:2] + [[[-1, -1, a, b], [1, 1, 0, 47]]]
        filters(w, f, left, new)
        for arc in new[2]:
            reject(w, left, new, rows, left[2][1:2], [arc])
    used |= scope([left, right, joint]) - {532}
    assert len(used) == 27-int(free345) and used.isdisjoint({532, 533, 552, 553, 566, 567, 568, 569})
    return used, [(left[0], tuple(r)) for r in left[2][::2]]


def force532(q, g):
    p, f = q[:617], g[:847]
    used, arcs = project532(p, f)
    left, right, joint = read("pair6")[5]
    assert left[0] == [344, 568, 176] and right[0] == [344, 407, 177]
    assert left[2] == [[-1, 1, 820, 905], [1, -1, 0, 24]]
    assert right[2] == [[-1, -1, 166, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    joint = [r for r in joint if {532, 533}.isdisjoint(r)]
    filters(p, f, left, right)
    rows = trial(f, 344, 568, 407, 617, joint)
    far = [[-1, -1, 700, 1000], [1, -1, 0, 90]]
    reject(p, left, right, rows, left[2][:1], far+[[1, 1, 638, 1000]])
    reject(p, left, right, rows, left[2][1:], far+[[1, 1, 638, 680], [1, 1, 740, 1000]])
    print("corner", rescaled(p, rows, 24, 680, 740, 60))
    for arc in arcs:
        clash(p, f, arc, (right[0], (-1, -1, 166, 700)))
    used |= scope([left, right, joint])
    print("required change among", len(used), sorted(used))
    assert len(used) == 34 and used.isdisjoint({292, 385, 532, 533, 552, 553, 566, 567})
    return used


def reduce532(q, g, groups):
    used = force532(q, g)
    out = [[s for s in group if used.intersection(s)] for group in groups]
    expected = {(344, 407, 568, 569), (346, 405, 566, 567), (530, 531, 566, 567),
                (532, 533, 568, 569), (345, 566, 568, 569)}
    for group, quartets in zip(out, (expected | {(292, 385, 530, 531)}, expected)):
        assert {tuple(sorted(s)) for s in group} == {tuple(sorted(t+(552, 553))) for t in quartets}
    assert list(map(len, out)) == [6, 5]
    print("after turning 532", *map(len, out))
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    groups = reduce592(q, g, reduce551(q, g, finish(q, g)))
    groups = reduce588(q, g, reduce590(q, g, groups))
    reduce532(q, g, reduce568(q, g, reduce567(q, g, groups)))
