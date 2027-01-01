"""Three repeating partner pairs and the turn at 569 when 311 or 343 moves."""

from itertools import combinations, product

from long_straight_turn313 import (together, complete, repair, start, read, scope, filters,
                                   trial, tests, blocked, complement, adjacent, paired, Q)
from long_straight_turn551 import force551
from long_straight_turn601 import broad
from long_straight_turn569 import run_native
from long_straight_turn592 import enclose


def two_scopes(p, f, projection, *, fine=False):
    # Both proofs take the same necessary arc at 291-385 as input.
    (edge, rows, keep), second = read("partners569")
    l, r, cases = second
    assert l[0] == [345, 566, 175] and r[0] == [345, 569, 176]
    assert r[2] == [[-1, -1, 0, 24], [-1, 1, 0, 118], [1, 1, 0, 16]]
    filters(p, f, l, r)
    fixed = projection | scope(second)
    assert 569 not in set(l[0]).union(*l[1])
    # Fixed 569 requires no assumption on 344. To let 569 turn,
    # constrain it via the unit edge to a free 568 anchored at 344.
    assert edge == [176, 345, 569] and tuple(edge) in f
    assert keep == [[1, -1, 0, 79], [1, 1, 0, 8]]
    mobile = {311, 531, 532, 343, 407, 465}
    pool = [t for t in f if {568, 569}.isdisjoint(t)]
    tests(pool+[(176, 345, 617)], rows)
    print("old 569", blocked(p, edge, rows, complement(keep), tip=617))
    used = set(edge[:2]).union(*rows) - {617}
    _, contacts, more = read("turn569")
    contacts = [row for row in contacts if mobile.isdisjoint(row)]
    u = Q//1000
    used |= adjacent(p, f, edge, (1, -1, 26*u, 79*u), [568, 344, contacts], test=paired)
    assert used.isdisjoint({568, 569})
    widened = [[-1, -1, 0, 60], [-1, 1, 0, 150], [1, 1, 0, 110]]
    rows = r[1] + [row for row in more if row not in r[1]]
    tests(f+[(345, 569, 617)], rows)
    cuts = [-26, -23, -19, -15, -11, -4, 0, 4, 8]
    for lo, hi in zip(cuts, cuts[1:]):
        w = enclose(p, edge, lo, hi)
        print("569 band", lo, hi, blocked(w, r[0], rows, complement(widened), tip=617))
    moving = projection | used | (scope([l, [r[0], rows, widened], cases]) - {569})
    assert moving.isdisjoint(mobile | {568, 569, 552, 553})
    assert fixed.isdisjoint(mobile | {344, 568, 550, 551, 552, 553})

    # This also covers the fixed case. Zero is in the turn interval
    # and the three fixed right arcs are contained in the widened arcs.
    trial(f, 345, 566, 569, 617, cases)
    x, y = (291, 385, 620), (345, 569, 618)
    crossings = [(*e, *t) for a, t in ((x, y), (y, x)) for e in combinations(a, 2)]
    tests(f+[x, y], crossings)
    jobs = list(product([[1, -1, 0, 26], [1, 1, 0, 8]], l[2], widened))
    counts = run_native(p, cases, crossings, [-1, -1, 322, 372], jobs, fine=fine)
    assert counts == (18, 128342, 2, 846, 63332)
    print("fixed 569", len(fixed), sorted(fixed))
    print("moving 569", len(moving), sorted(moving))
    return fixed, moving


def force(q, g, *, fine=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    # Reuse the actual geometric implications, independent of the
    # earlier six-change enumeration in which they were first used.
    first = broad(p, f)
    projection = force551(p, f, read("turn551"))
    return first, *two_scopes(p, f, projection, fine=fine)


def reduce569(q, g, rows, *, fine=False):
    assert len(rows) == 24
    for used, expected in zip(force(q, g, fine=fine), [(18, 15), (15, 12), (13, 10)]):
        rows = [r for r in rows if used.intersection(r["pair"]+r["triple"]+[552, 553])]
        counts = len(rows), sum(r["with292"] for r in rows)
        print("remaining, with 292", *counts)
        assert counts == expected
    assert rows == read("remaining13")
    return rows


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    reduce569(q, g, read("remaining24"))
