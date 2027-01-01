"""Seven old changes are necessary, even for the six original target stars."""

from itertools import combinations, product

from long_straight_drop346 import (reduce346, reduce345, reduce531, reduce_both, through532,
                                   together, complete, repair, start, read, trial, scope)
from long_straight_turn345 import old_pair, tests, blocked, complement
from long_straight_turn569 import run_native
from long_straight_turn592 import enclose
from long_straight_pair6 import project


def constrain344(p, f):
    (x, first, keep), main, other = read("turn344")
    (y, second, arcs), _, more = read("turn569")
    assert x == [176, 177, 344] and y == [176, 345, 569]
    assert keep == [[1, -1, 0, 266], [1, 1, 0, 6], [1, 1, 728, 731]]
    assert arcs == [[1, -1, 0, 79], [1, 1, 0, 4]]
    moving = {344, 568, 569}
    pool = [r for r in f if moving.isdisjoint(r)]
    used = set()
    for edge, rows, bounds in [(x, first, keep), (y, second, arcs)]:
        tests(pool+[(*edge[:2], 617)], rows)
        print("old filter", edge, blocked(p, edge, rows, complement(bounds), tip=617))
        used |= set(edge[:2]).union(*rows) - {617}
    for interval, contacts, n in [((-266, 6), main, 402), ((728, 731), other, 33)]:
        ids, count = old_pair(p, f, x, y, 568, interval, [1, -1, 36, 79], contacts)
        assert count == n
        used |= ids - moving
    return y, more, used


def force344(q, g, *, fine=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847)
    edge, more, used = constrain344(p, f)
    prior, (left, right, cases) = read("pair6")[:2]
    prior_edge, bound = project(p, f, prior)
    assert prior_edge == [291, 385, 106] and bound == (-1, -1, 322, 372)
    used |= scope(prior)
    assert left[0] == [345, 566, 175] and right[0] == [345, 569, 176]
    assert left[2] == [[-1, 1, 705, 1000], [1, -1, 707, 1000], [1, 1, 0, 83]]
    assert {r for r in f if 345 in r} == {(175, 345, 566), (175, 176, 345), (176, 345, 569)}
    assert all(569 not in r for r in left[1])
    tests(f+[(345, 566, 617)], left[1])
    print("left filter", blocked(p, left[0], left[1], complement(left[2]), tip=617))

    # Recheck every band without the old 344/407 contacts.
    drop = {344, 407, 568}
    rows = right[1] + [r for r in more if r not in right[1]]
    rows = [r for r in rows if drop.isdisjoint(r)]
    keep = [[-1, -1, 0, 60], [-1, 1, 0, 150], [1, 1, 0, 110]]
    tests(f+[(345, 569, 617)], rows)
    cuts = [-36, -34, -32, -29, -26, -23, -19, -15, -11, -4, 0, 4]
    for lo, hi in zip(cuts, cuts[1:]):
        w = enclose(p, edge, lo, hi)
        print("right filter", lo, hi, blocked(w, right[0], rows, complement(keep), tip=617))
    cases = [r for r in cases if drop.isdisjoint(r)]
    trial(f, 345, 566, 569, 617, cases)
    x, y = (291, 385, 620), (345, 569, 618)
    crossings = [(*e, *t) for s, t in ((x, y), (y, x)) for e in combinations(s, 2)]
    tests(f+[x, y], crossings)
    used |= scope([left, [right[0], rows, keep], cases]) - {569}
    print("required change among", len(used), sorted(used))
    assert len(used) == 58 and used <= set(range(617)) and used.isdisjoint({344, 407, 552, 553, 568, 569})
    turns = [[1, -1, 0, 26], [1, 1, 0, 4], [1, -1, 26, 36]]
    jobs = list(product(turns, left[2], keep))
    counts = run_native(p, cases, crossings, bound, jobs, fine=fine)
    # The 40- and 44-bit enclosures give identical counts.
    assert counts == (27, 264903, 3, 1166, 131296)
    return used


def seven(q, g, groups):
    used = force344(q, g)
    assert groups == [[[344, 407, 552, 553, 568, 569]]] * 2
    assert all(used.isdisjoint(s) for group in groups for s in group)
    print("six-change supports for six and seven centers", 0, 0)


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    groups = reduce531(q, g, reduce_both(q, g, through532(q, g)))
    seven(q, g, reduce346(q, g, reduce345(q, g, groups)))
