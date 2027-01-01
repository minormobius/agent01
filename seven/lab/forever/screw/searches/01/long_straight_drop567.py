"""A crossing between 311 and 344 with the entire 345/566/567/569 quartet free."""

from long_straight_turn588 import (reduce588, reduce590, reduce592, reduce551, finish,
                                   together, complete, repair, start, read, scope,
                                   filters, trial, QUARTETS)
from long_straight_pairsix import force344
from long_straight_pair6 import clash, reject


def project311(p, f):
    (l, r, rows), b = read("skip345")
    assert l[0] == [311, 531, 204] and r[0] == [311, 532, 205]
    assert l[2] == [[-1, -1, 328, 1000], [1, 1, 0, 10],
                    [1, 1, 68, 73], [1, 1, 728, 1000]]
    filters(p, f, l, r)
    rows = [row for row in rows if 567 not in row]
    reject(p, l, r, trial(f, 311, 531, 532, 617, rows), l[2][1:3], r[2])
    return l, scope([l, r, rows]), b


def force567(q, g):
    p, f = q[:617], g[:847]
    l, required, b = project311(p, f)
    other = force344(p, f, b)
    for box in (l[2][0], l[2][-1]):
        clash(p, f, (l[0], tuple(box)), other)
    used = required | scope(b)
    assert len(used) == 33 and used.isdisjoint({345, 552, 553, 566, 567, 569})
    print("required change among", len(used), sorted(used))
    return used


def reduce567(q, g, groups):
    used = force567(q, g)
    out = [[s for s in group if used.intersection(s)] for group in groups]
    expected = {tuple(sorted((552, 553)+b)) for b in QUARTETS
                if {464, 534, 550}.isdisjoint(b) and b != (345, 566, 567, 569)}
    assert len(expected) == 7 and {tuple(sorted(s)) for s in out[1]} == expected
    assert list(map(len, out)) == [10, 7]
    print("after dropping 567", *map(len, out))
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    groups = reduce592(q, g, reduce551(q, g, finish(q, g)))
    reduce567(q, g, reduce588(q, g, reduce590(q, g, groups)))
