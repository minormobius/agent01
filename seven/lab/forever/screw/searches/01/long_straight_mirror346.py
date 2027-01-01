"""Exclude the discrete 346/567 pair using the stars at 291 and 345."""

from itertools import combinations, product

from long_straight_fiveofsix import refine, root
from long_straight_repair6 import reflected, edges
from long_straight_pair6 import (read, scope, project, filters, tests, trial,
                                 together, complete, repair, start)
from long_straight_paths import pierces
from long_straight_turn569 import run_native


def force(q, g, *, fine=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847)
    es = edges(f)
    anchors = (171, 175, 405)
    w = reflected(p, 346, anchors, es)
    w[346] = refine(w[346], *(p[i] for i in anchors))
    assert all(tuple(sorted(e)) in es for e in
               [(175, 346), (175, 566), (175, 567), (346, 567), (566, 567)])
    row = [311, 531, 175, 346, 567]
    args = w[175], w[346], w[566]
    w[567] = root(*args, -1)
    assert pierces(w, tests(f, [row]))
    w[567] = refine(root(*args, 1), *args)

    first, second = read("mirror346")
    used = (set(anchors) | set(row) | scope(first) | scope(second)) - {346, 567}
    assert len(used) == 47 and used.isdisjoint({343, 344, 407, 465, 552, 553, 568})
    edge, bound = project(w, f, first)
    assert edge == [291, 385, 106] and bound == (-1, -1, 322, 372)
    left, right, cases = second
    assert left[0] == [345, 566, 175] and right[0] == [345, 569, 176]
    assert left[2] == [[-1, 1, 705, 1000], [1, -1, 683, 1000], [1, 1, 0, 83]]
    assert right[2] == [[-1, 1, 5, 118], [1, 1, 0, 16]]
    filters(w, f, left, right)
    trial(f, 345, 566, 569, 617, cases)
    x, y = (291, 385, 620), (345, 569, 618)
    crossings = [(*e, *t) for a, t in ((x, y), (y, x)) for e in combinations(a, 2)]
    tests(f+[x, y], crossings)
    # h=0 is the unchanged 569. The kernel covers [0,1/1000] as a superset.
    jobs = list(product([[1, 1, 0, 1]], left[2], right[2]))
    counts = run_native(w, cases, crossings, bound, jobs, fine=fine)
    assert counts == (6, 7654, 0, 43, 3787)
    print("fixed positions forcing agreement at 346", len(used), sorted(used))
    return used


def reduce346(q, g, *, fine=False):
    used = force(q, g, fine=fine)
    rows = read("boundary7")["cases"]

    def excluded(row):
        t = set(row["pair"]+row["triple"]+[552, 553])
        return 346 in t and used.isdisjoint(t)

    removed = [row for row in rows if excluded(row)]
    assert [r["triple"] for r in removed] == [[343, 407, 465], [344, 407, 568]]
    assert all(r["pair"] == [346, 567] for r in removed)
    rest = [row for row in rows if not excluded(row)]
    assert len(rest) == 42 and sum(r["with292"] for r in rest) == 35
    assert all(r['angles'] == 1 + int(r['with292']) for r in rest)
    print("remaining, with 292", 42, 35)
    return rest


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    reduce346(*together(*complete(*repair(*start()))))
