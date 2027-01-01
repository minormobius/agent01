"""Exclude all four partners of the 345,566,569 triple, using 311 and 344."""

from long_straight_free531 import reduce531, together, complete, repair, start, read
from long_straight_turn531 import constrain531, root, refine
from long_straight_turn532 import (project532, trial, filters, scope, reject,
                                   rescaled, enclose, clash)
from long_straight_turn534 import constrain534


TRIPLE = {345, 566, 569}


def outer(p, f, b):
    # This step uses the given filter outputs. The caller must verify
    # the two single-tip filters on each relevant old-coordinate band.
    left, right, cases = b
    assert left[0] == [344, 568, 176] and right[0] == [344, 407, 177]
    assert left[2][0] in ([-1, 1, 820, 905], [-1, 1, 755, 905])
    assert left[2][1:] == [[1, -1, 0, 24], [1, 1, 0, 22]]
    assert right[2] == [[-1, -1, 166, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    rows = trial(f, 344, 568, 407, 617, cases)
    rest = [[-1, -1, 700, 1000], [1, -1, 0, 90]]
    for sign, width in [(1, 22), (-1, 24)]:
        print("corner", sign, rescaled(p, rows, width, 680, 740, 60, first_sign=sign))
    reject(p, left, right, rows, left[2][:1], rest+[[1, 1, 638, 1000]])
    reject(p, left, right, rows, left[2][1:], rest+[[1, 1, 638, 680], [1, 1, 740, 1000]])


def opposite(p, f):
    # One common 344 calculation for the 464, 530 and 532 partners.
    # The actual 344 filters use 531 but the joint exclusions do not.
    b = read("skip345")[1]
    b[2] = [r for r in b[2] if {465, 532, 533}.isdisjoint(r)]
    assert {530, 531}.isdisjoint(set().union(*b[2]))
    outer(p, f, b)
    filters(p, f, *b[:2])
    used, arcs = project532(p, f, free345=True)
    for arc in arcs:
        clash(p, f, arc, (b[1][0], (-1, -1, 166, 700)))
    used |= scope(b)
    assert used.isdisjoint({464, 465, 532, 533})
    return used, b


def partner530(p, f, b):
    edge, used = constrain531(p, f)
    left, right, cases = a = read("skip345")[0]
    assert left[0] == [311, 531, 204] and right[0] == [311, 532, 205]
    left[2] = [[-1, -1, 315, 1000], [1, 1, 0, 128], [1, 1, 709, 1000]]
    right[2] = [[-1, -1, 630, 730], [1, 1, 0, 50]]
    rows = trial(f, 311, 531, 532, 617, cases)
    # Widen the negative arc below 166. The shared exclusions never
    # use this part, since the range they remove starts at 700.
    b[1][2][0][2] = 150
    for lo, hi in [(-6, 0), (0, 9), (9, 18)]:
        w = enclose(p, edge, lo, hi)
        anchors = w[204], w[310], w[531]
        w[530] = refine(root(*anchors, -1), *anchors)
        filters(w, f, *b[:2])
        filters(w, f, left, right)
        for arc in right[2]:
            reject(w, left, right, rows, left[2][1:2], [arc])
        for arc in left[2][::2]:
            clash(w, f, (left[0], tuple(arc)), (b[1][0], (-1, -1, 150, 700)))
    used |= (scope(a) | scope(b)) - {530, 531}
    assert used.isdisjoint({530, 531})
    return used


def partner534(p, f):
    used, edge, _, prior = constrain534(p, f)
    a, b = read("skip345")
    w = enclose(p, edge, -40, 50)
    l, r, cases = a
    assert l[0] == [311, 531, 204] and r[0] == [311, 532, 205]
    l[2][0][2] = 245
    assert l[2] == [[-1, -1, 245, 1000], [1, 1, 0, 10], [1, 1, 68, 73], [1, 1, 728, 1000]]
    filters(w, f, l, r)
    reject(w, l, r, trial(f, 311, 531, 532, 617, cases), l[2][1:3], r[2])
    b[0][2][0][2] = 755
    cuts = [-40, 5, 27, 38, 44, 50]
    for lo, hi in zip(cuts, cuts[1:]):
        filters(enclose(p, edge, lo, hi), f, *b[:2])
    b[2].extend(row for row in prior[2] if row not in b[2] and TRIPLE.isdisjoint(row))
    outer(w, f, b)
    for arc in (l[2][0], l[2][-1]):
        clash(w, f, (l[0], tuple(arc)), (b[1][0], (-1, -1, 166, 700)))
    used |= (scope(a) | scope(b)) - {534}
    assert used.isdisjoint({534, 535})
    return used


def reduce345(q, g, rows):
    assert len(rows) == 12
    p, f = q[:617], g[:847]
    first, b = opposite(p, f)
    for used, n, size in [(first, 10, 31), (partner530(p, f, b), 9, 35),
                          (partner534(p, f), 8, 49)]:
        assert len(used) == size
        assert used.isdisjoint(TRIPLE | {552, 553})
        print("required change among", len(used), sorted(used))
        rows = [r for r in rows if used.intersection(r["pair"]+r["triple"]+[552, 553])]
        print("remaining, with 292", len(rows), sum(r["with292"] for r in rows))
        assert len(rows) == n and sum(r["with292"] for r in rows) == n-3
    assert all(345 not in r["pair"]+r["triple"] for r in rows)
    assert all(567 in r["pair"]+r["triple"] for r in rows if r["with292"])
    assert rows == read("remaining8")
    return rows


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    reduce345(q, g, reduce531(q, g, read("remaining13")))
