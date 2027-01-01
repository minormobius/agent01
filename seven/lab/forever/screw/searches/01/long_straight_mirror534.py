"""An isolated change at 534 cannot be rescued by turning 572 and 573."""

from long_straight_turn593 import read, tests, blocked, complement, paired, adjacent, Q
from long_straight_fiveofsix import refine
from long_straight_repair6 import reflected, edges


def mirror534(p, f):
    (edge, rows, arcs), cases = read("mirror534")
    assert edge == [202, 308, 572] and tuple(edge) in f and Q % 1000 == 0
    assert len(arcs) == len(cases) == 6
    anchors = (207, 313, 535)
    w = reflected(p, 534, anchors, edges(f))
    w[534] = refine(w[534], *(p[i] for i in anchors))
    pool = [r for r in f if {572, 573}.isdisjoint(r)] + [(202, 308, 617)]
    tests(pool, rows)
    print("572 after reflecting 534", blocked(w, edge, rows, complement(arcs), tip=617))
    used = set(anchors+tuple(edge[:2])).union(*rows) - {617}
    for (d, s, l, h), contacts in zip(arcs, cases):
        used |= adjacent(w, f, edge, (d, s, l*(Q//1000), h*(Q//1000)),
                         [573, 309, contacts], test=paired)
    used.discard(534)
    assert used.isdisjoint({572, 573})
    print("if 534 changes, one must change among", sorted(used))
    return used


def mirror313(p, f):
    """If 313 reflects with its other neighbors fixed, test both 534 roots."""
    (edge, rows, arcs), cases = read("mirror313")
    assert edge == [207, 314, 535] and tuple(edge) in f and Q % 1000 == 0
    assert len(arcs) == len(cases) == 4
    anchors = (206, 207, 415)
    w = reflected(p, 313, anchors, edges(f))
    w[313] = refine(w[313], *(p[i] for i in anchors))
    pool = [r for r in f if {534, 535}.isdisjoint(r)] + [(207, 314, 617)]
    tests(pool, rows)
    print("535 after reflecting 313", blocked(w, edge, rows, complement(arcs), tip=617))
    used = set(anchors+tuple(edge[:2])).union(*rows) - {617}
    for (d, s, l, h), contacts in zip(arcs, cases):
        used |= adjacent(w, f, edge, (d, s, l*(Q//1000), h*(Q//1000)),
                         [534, 313, contacts], test=paired)
    used.discard(313)
    assert used.isdisjoint({534, 535})
    return used
