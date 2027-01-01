"""The far 567 branch of the 346 triple blocks 345, even with 569 free to turn."""

from itertools import product

from long_straight_far291 import (together, complete, repair, start, read, gap, far, native,
                                  Q, blocked, adjacent, paired, complement, tests, trial,
                                  scope, add, ray, root, refine)
from long_straight_turn592 import enclose


def bound569(p, f, free):
    (edge, rows, keep), _ = read("partners569")
    assert edge == [176, 345, 569] and tuple(edge) in f
    assert keep == [[1, -1, 0, 79], [1, 1, 0, 8]]
    assert free.isdisjoint(set(edge[:2]).union(*rows))
    tests([t for t in f if free.isdisjoint(t)]+[(176, 345, 617)], rows)
    print("old 569", blocked(p, edge, rows, complement(keep), tip=617))
    contacts = [r for r in read("turn569")[1] if (free-{568, 569}).isdisjoint(r)]
    used = adjacent(p, f, edge, (1, -1, 26*(Q//1000), 79*(Q//1000)),
                    [568, 344, contacts], test=paired)
    assert used.isdisjoint(free)
    return edge


def band(p, lo, hi):
    # Signed ten-thousandths at 567 on its far branch.
    w = p.copy()
    v = ray(p, [175, 566, 567], (1, 1, lo*(Q//10000), hi*(Q//10000)))
    w[567] = add(p[175], v)
    a = w[175], w[171], w[567]
    w[346] = refine(root(*a, -1), *a)
    return w


def far345(q, g, *, fine=False):
    # gap(q,g) supplies the old 567 range and the negative root at 346.
    p, f = q[:617], g[:847]
    assert Q % 10000 == 0
    rows = [r for r in read("remaining8") if r["triple"] == [346, 405, 567]]
    assert {tuple(r["pair"]) for r in rows} == {(532, 533), (568, 569)}
    free = {346, 405, 567, 532, 533, 568, 569, 552, 553}
    edge = bound569(p, f, free)
    l, r, cases = read("far345")
    assert l[0] == [345, 566, 175] and r[0] == [345, 569, 176]
    assert {t for t in f if 345 in t} == {(175, 345, 566), (175, 176, 345), (176, 345, 569)}
    assert scope([l, r, cases]) & free == {346, 567, 569}
    assert not any(569 in row for row in l[1])
    tests(f+[(345, 566, 617)], l[1])
    tests(f+[(345, 569, 617)], r[1])
    for lo in range(-7070, -6910, 5):
        blocked(band(p, lo, lo+5), l[0], l[1], complement(l[2]), tip=617)
    cuts = [-26, -23, -19, -15, -11, -4, 0, 4, 8]
    for lo in range(-7070, -6910, 20):
        w = band(p, lo, lo+20)
        for a, b in zip(cuts, cuts[1:]):
            blocked(enclose(w, edge, a, b), r[0], r[1], complement(r[2]), tip=617)
    print("345 left and right filter bands", 32, 64)
    # The joint cover omits 346 and 567 entirely after the filters.
    early = [row for row in l[1] if free.isdisjoint(row)]
    early += [[618 if x == 617 else x for x in row] for row in r[1]
              if (free-{569}).isdisjoint(row)]
    assert (free-{569}).isdisjoint(set().union(*cases, *early))
    tests(f+[(345, 566, 617), (345, 569, 618)], early)
    trial(f, 345, 566, 569, 617, cases)
    jobs = list(product([[1, -1, 0, 26], [1, 1, 0, 8]], l[2], r[2]))
    assert native(p, 3, jobs, cases, early, fine) == (18, 8358, 1, 469, 3718)
    assert 3*20**2*10**6 < 35**2*(10**6+20**2)
    print("far triple supports excluded", len(rows))


if __name__ == "__main__":
    if not __debug__:
        raise RuntimeError("Run without -O")
    q, g = together(*complete(*repair(*start())))
    gap(q, g)
    far(q, g)
    far345(q, g)
