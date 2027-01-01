"""One fixed set excludes all cases involving 310 and all but one at 312."""

from long_straight_turn313 import (together, complete, repair, start, reduce313, last,
                                   read, scope, filters, compiler, cover, Q)


def force(q, g, *, fine=False):
    p, f = q[:617], g[:847]
    assert (len(p), len(f)) == (617, 847) and Q % 1000 == 0
    _, _, first, second = read("turn534")
    for left, right, cases in (first, second):
        for rows in (left[1], right[1], cases):
            rows[:] = [r for r in rows if {310, 530, 312, 415, 533}.isdisjoint(r)]
    l, r, cases = first
    a, b, _ = second
    l[1] += [[199, 305, 311, 531, 617], [311, 617, 199, 305, 542]]
    l[2] = [[-1, -1, 328, 1000], [1, 1, 0, 10], [1, 1, 68, 73], [1, 1, 728, 1000],
            [1, -1, 0, 36], [1, -1, 173, 584]]
    filters(p, f, l, r)
    filters(p, f, a, b)
    last(p, f, first, second)
    with compiler(fine) as exe:
        # Every nonempty leaf in the two new ranges fails at 311 alone.
        local = cover(p, cases, f, l[2][4:], r[2], b[2][-1], fine, binary=exe)
        assert local == (6, 90, 0, 0, 48)
        joint = cover(p, cases, f, l[2][:1], r[2], b[2][-1], fine, binary=exe)
        assert joint == (3, 95, 0, 8, 41)
    used = scope(first) | scope(second)
    assert len(used) == 37 and used.isdisjoint({310, 426, 530, 312, 415, 533, 552, 553})
    print("fixed positions excluding 311 and 344", len(used), sorted(used))
    return used


def reduce310(q, g, rows, *, fine=False):
    used = force(q, g, fine=fine)
    rest = [r for r in rows if used.intersection(r["pair"]+r["triple"]+[552, 553])]
    assert (len(rows), len(rest), sum(r["with292"] for r in rest)) == (34, 25, 22)
    assert all(310 not in r["triple"] for r in rest)
    assert [r["pair"] for r in rest if 312 in r["triple"]] == [[568, 569]]
    print("remaining, with 292", len(rest), sum(r["with292"] for r in rest))
    return rest


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    from long_straight_mirror346 import reduce346
    from long_straight_mirror314 import reduce314
    q, g = together(*complete(*repair(*start())))
    reduce310(q, g, reduce313(q, g, reduce314(q, g, reduce346(q, g))))
