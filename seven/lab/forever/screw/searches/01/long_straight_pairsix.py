"""Omit the 345 or 346 region entirely to eliminate the five-site sets."""

from long_straight_pair6 import (read, project, scope, filters, trial, reject, clash,
                                 rescaled, together, complete, repair, start)
from long_straight_turn569 import certify, exclude_small
from long_straight_repair6 import edges, implies


def force344(p, f, b):
    left, right, cases = b
    assert left[0] == [344, 568, 176] and right[0] == [344, 407, 177]
    assert left[2] == [[-1, 1, 820, 905], [1, -1, 0, 24], [1, 1, 0, 22]]
    assert right[2] == [[-1, -1, 166, 1000], [1, -1, 0, 90], [1, 1, 638, 1000]]
    filters(p, f, left, right)
    rows = trial(f, 344, 568, 407, 617, cases)
    for s, h in ((1, 22), (-1, 24)):
        print("344 sign and boxes", s, rescaled(p, rows, h, 680, 740, 60, first_sign=s))
    rest = [[-1, -1, 340, 1000], [1, -1, 0, 90]]
    reject(p, left, right, rows, left[2][:1], rest+[[1, 1, 638, 1000]])
    reject(p, left, right, rows, left[2][1:], rest+[[1, 1, 638, 680], [1, 1, 740, 1000]])
    return right[0], (-1, -1, 166, 340)


def projections(p, f):
    # First omit 345 and its two outer neighbors. Both signs of the
    # small turn at 344 now need the rescaled calculation.
    a, b = read("skip345")
    assert a[0][0][0] == 311
    x = project(p, f, a)
    clash(p, f, x, force344(p, f, b))
    first = scope(a) | scope(b)
    assert first.isdisjoint({345, 566, 569})

    # Now keep 345 but drop 346 and its two outer neighbors.
    a, b = read("skip346")
    left, right, cases = a
    assert left[0] == [291, 551, 105] and right[0] == [291, 385, 106]
    assert left[2] == [[-1, -1, 0, 471], [-1, 1, 0, 534],
                       [1, -1, 0, 53], [1, 1, 0, 69], [1, 1, 212, 344]]
    assert right[2] == [[-1, -1, 322, 426], [1, -1, 0, 49]]
    filters(p, f, left, right)
    rows = trial(f, 291, 551, 385, 617, cases)
    reject(p, left, right, rows, left[2][:-1], right[2])
    reject(p, left, right, rows, left[2][-1:], [[1, -1, 0, 49], [-1, -1, 372, 426]])
    assert b[0][0][0] == 345
    clash(p, f, (right[0], (-1, -1, 322, 372)), project(p, f, b))
    second = scope(a) | scope(b)
    assert second.isdisjoint({346, 405, 567})
    return first, second


def six(q, g):
    p, f = q[:617], g[:847]
    previous, required, rules = certify(q, g, details=True)
    more = projections(p, f)
    assert all(any(s.isdisjoint(r) for s in more) for r in previous)
    required.extend(more)
    print("exclude five changes", exclude_small(required, rules, 5))
    es = edges(f)
    for i, entries in read("sixpins"):
        for anchors, row in entries:
            rules[i].append(implies(p, f, es, i, [anchors, row]))
    found = []
    nodes = exclude_small(required, rules, 6, supports=found)
    print("six changes, nodes and distinct sets", nodes, len(set(found)))
    assert len(found) == len(set(found)) == 202
    return found


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    six(*together(*complete(*repair(*start()))))
