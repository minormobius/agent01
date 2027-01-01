"""Eliminate 346/405/566/567 without following any of the four old turns."""

from long_straight_turn345 import (reduce345, reduce531, reduce_both, through532,
                                   together, complete, repair, start, read)
from long_straight_pair6 import filters, trial, reject, rescaled, clash, scope


def force346(q, g, *, omit535=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847)
    first, second = read("drop346")
    l, r, cases = first
    assert l[0] == [311, 531, 204] and r[0] == [311, 532, 205]
    assert l[2] == [[-1, -1, 328, 1000], [1, 1, 0, 10],
                    [1, 1, 68, 614], [1, 1, 728, 1000]]
    assert r[2] == [[-1, -1, 683, 1000], [1, 1, 0, 2],
                    [1, 1, 21, 45], [1, 1, 697, 1000]]
    filters(p, f, l, r)
    rows = trial(f, 311, 531, 532, 617, cases)
    reject(p, l, r, rows, l[2][1:3], r[2])

    if omit535:
        second[2] = [r for r in second[2] if 535 not in r]
    a, b, cases = second
    assert a[0] == [344, 568, 176] and b[0] == [344, 407, 177]
    assert a[2] == [[-1, 1, 820, 905], [1, -1, 0, 24]]
    assert b[2] == [[-1, -1, 166, 1000], [-1, 1, 777, 1000], [1, -1, 0, 90],
                    [1, -1, 466, 1000], [1, 1, 638, 1000]]
    filters(p, f, a, b)
    rows = trial(f, 344, 568, 407, 617, cases)
    rest = [[-1, -1, 700, 1000]] + b[2][1:-1]
    reject(p, a, b, rows, a[2][:1], rest+b[2][-1:])
    reject(p, a, b, rows, a[2][1:], rest+[[1, 1, 638, 680], [1, 1, 740, 1000]])
    print("corner", rescaled(p, rows, 24, 680, 740, 60))
    for arc in l[2][::3]:
        clash(p, f, (l[0], tuple(arc)), (b[0], (-1, -1, 166, 700)))

    used = scope(first) | scope(second)
    print("required change among", len(used), sorted(used))
    assert len(used) == 39 - int(omit535) and (not omit535 or 535 not in used)
    assert used.isdisjoint({346, 405, 552, 553, 566, 567})
    return used


def reduce346(q, g, groups):
    used = force346(q, g)
    out = [[s for s in group if used.intersection(s)] for group in groups]
    assert out == [[[344, 407, 552, 553, 568, 569]]] * 2
    print("only remaining support", out[0][0])
    return out


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    groups = reduce531(q, g, reduce_both(q, g, through532(q, g)))
    reduce346(q, g, reduce345(q, g, groups))
